import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnprocessableEntityException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Transaction } from './entities/transaction.entity.js';
import { TransactionHistory } from './entities/transaction-history.entity.js';
import { TransactionStatus } from './enums/transaction-status.enum.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { CardsService } from '../cards/cards.service.js';
import { MockBankService } from '../mock-bank/mock-bank.service.js';
import { StateMachineService } from './services/state-machine.service.js';
import { RetryService, isRetriableError } from './services/retry.service.js';
import { AppLoggerService } from '../logger/logger.service.js';
import { asyncLocalStorage } from '../common/context/async-context.js';

export interface PaymentResponse {
  transactionId: string;
  status: TransactionStatus;
  amount: number;
  currency: string;
  authCode?: string | null;
  errorCode?: string | null;
  idempotencyKey: string;
  createdAt: Date;
}

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
    @InjectRepository(TransactionHistory)
    private readonly historyRepo: Repository<TransactionHistory>,
    private readonly cardsService: CardsService,
    private readonly mockBankService: MockBankService,
    private readonly stateMachine: StateMachineService,
    private readonly retryService: RetryService,
    private readonly logger: AppLoggerService,
  ) {}

  async processPayment(
    userId: string,
    dto: CreatePaymentDto,
    idempotencyKeyHeader?: string,
  ): Promise<PaymentResponse> {
    const idempotencyKey = idempotencyKeyHeader ?? dto.idempotencyKey ?? randomUUID();
    const startTime = Date.now();

    // Step 1: Idempotency check
    const existing = await this.transactionRepo.findOne({
      where: { idempotencyKey },
    });

    if (existing) {
      if (existing.userId !== userId) {
        throw new UnprocessableEntityException(
          'Idempotency key already used by a different user',
        );
      }
      this.logger.logEvent({
        level: 'info',
        message: `Idempotency hit for key ${idempotencyKey}`,
        eventType: 'IDEMPOTENCY_HIT',
        context: 'PaymentsService',
        transactionId: existing.id,
        userId,
      });
      return this.toResponse(existing);
    }

    // Step 2: Verify card belongs to user
    const card = await this.cardsService.findByToken(dto.cardToken);
    if (!card) throw new NotFoundException('Card token not found');
    if (card.userId !== userId) {
      throw new ForbiddenException('Card does not belong to authenticated user');
    }

    // Step 3: Create transaction in INITIATED state
    let transaction = this.transactionRepo.create({
      userId,
      cardToken: dto.cardToken,
      amount: dto.amount,
      currency: dto.currency.toUpperCase(),
      idempotencyKey,
      status: TransactionStatus.INITIATED,
      retryCount: 0,
    });
    transaction = await this.transactionRepo.save(transaction);

    // Record INITIATED history entry
    await this.historyRepo.save(
      this.historyRepo.create({
        transactionId: transaction.id,
        fromStatus: TransactionStatus.INITIATED,
        toStatus: TransactionStatus.INITIATED,
        reason: 'Transaction created',
      }),
    );

    // Attach transactionId to context
    const store = asyncLocalStorage.getStore();
    if (store) {
      Object.assign(store, { transactionId: transaction.id });
    }

    this.logger.logEvent({
      level: 'info',
      message: 'Payment initiated',
      eventType: 'PAYMENT_INITIATED',
      context: 'PaymentsService',
      transactionId: transaction.id,
      userId,
      amount: dto.amount,
      currency: dto.currency,
    });

    try {
      // Step 4: INITIATED → PROCESSING
      transaction = await this.stateMachine.transition(
        transaction,
        TransactionStatus.PROCESSING,
      );

      // Step 5: Call mock bank with retry
      let bankErrorCode: string | null = null;
      let authCode: string | null = null;

      const callBank = async () => {
        const result = await this.mockBankService.authorize(
          dto.amount,
          dto.currency,
        );
        if (!result.success) {
          const error = new Error(result.errorCode);
          throw error;
        }
        return result.authCode;
      };

      try {
        authCode = await this.retryService.executeWithRetry(callBank, {
          transactionId: transaction.id,
        });
      } catch (err) {
        // Bank call ultimately failed
        if (isRetriableError(err)) {
          // Transition to RETRYING during retry cycles (already done inside executeWithRetry)
          // Final failure after all retries
          transaction = await this.stateMachine.transition(
            transaction,
            TransactionStatus.FAILED,
            err instanceof Error ? err.message : 'Retry exhausted',
          );
          transaction.errorCode = err instanceof Error ? err.message : 'unknown';
          await this.transactionRepo.save(transaction);
        } else {
          // Permanent failure
          transaction = await this.stateMachine.transition(
            transaction,
            TransactionStatus.FAILED,
            err instanceof Error ? err.message : 'Payment declined',
          );
          bankErrorCode = err instanceof Error ? err.message : 'unknown';
          transaction.errorCode = bankErrorCode;
          await this.transactionRepo.save(transaction);
        }

        const response = this.toResponse(transaction);
        await this.saveResponseSnapshot(transaction, response);
        this.logDuration(userId, transaction.id, startTime, 'PAYMENT_FAILED');
        return response;
      }

      // Step 6: PROCESSING → AUTHORIZED → CAPTURED
      transaction.authCode = authCode;
      await this.transactionRepo.save(transaction);

      transaction = await this.stateMachine.transition(
        transaction,
        TransactionStatus.AUTHORIZED,
        `Auth code: ${authCode ?? ''}`,
      );

      transaction = await this.stateMachine.transition(
        transaction,
        TransactionStatus.CAPTURED,
        'Payment captured',
      );

      const response = this.toResponse(transaction);
      await this.saveResponseSnapshot(transaction, response);
      this.logDuration(userId, transaction.id, startTime, 'PAYMENT_CAPTURED');
      return response;
    } catch (err) {
      // Unexpected error — transition to FAILED if possible
      this.logger.error(
        `Unexpected payment error: ${err instanceof Error ? err.message : String(err)}`,
        err instanceof Error ? err.stack : undefined,
        'PaymentsService',
      );
      try {
        if (
          transaction.status !== TransactionStatus.FAILED &&
          transaction.status !== TransactionStatus.CAPTURED
        ) {
          transaction = await this.stateMachine.transition(
            transaction,
            TransactionStatus.FAILED,
            'Unexpected error',
          );
        }
      } catch (_) {
        // ignore double-transition errors
      }
      throw err;
    }
  }

  private async saveResponseSnapshot(
    transaction: Transaction,
    response: PaymentResponse,
  ): Promise<void> {
    transaction.responseSnapshot = JSON.stringify(response);
    await this.transactionRepo.save(transaction);
  }

  private toResponse(transaction: Transaction): PaymentResponse {
    return {
      transactionId: transaction.id,
      status: transaction.status,
      amount: Number(transaction.amount),
      currency: transaction.currency,
      authCode: transaction.authCode ?? null,
      errorCode: transaction.errorCode ?? null,
      idempotencyKey: transaction.idempotencyKey,
      createdAt: transaction.createdAt,
    };
  }

  private logDuration(
    userId: string,
    transactionId: string,
    startTime: number,
    eventType: string,
  ): void {
    const duration = Date.now() - startTime;
    this.logger.logEvent({
      level: 'info',
      message: `Payment completed with event ${eventType} in ${duration}ms`,
      eventType,
      context: 'PaymentsService',
      transactionId,
      userId,
      duration,
    });
  }
}
