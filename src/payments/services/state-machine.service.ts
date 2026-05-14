import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../entities/transaction.entity.js';
import { TransactionHistory } from '../entities/transaction-history.entity.js';
import { TransactionStatus } from '../enums/transaction-status.enum.js';
import { AppLoggerService } from '../../logger/logger.service.js';

type TransitionMap = Partial<Record<TransactionStatus, TransactionStatus[]>>;

const VALID_TRANSITIONS: TransitionMap = {
  [TransactionStatus.INITIATED]: [TransactionStatus.PROCESSING],
  [TransactionStatus.PROCESSING]: [
    TransactionStatus.AUTHORIZED,
    TransactionStatus.FAILED,
    TransactionStatus.RETRYING,
  ],
  [TransactionStatus.AUTHORIZED]: [TransactionStatus.CAPTURED],
  [TransactionStatus.RETRYING]: [
    TransactionStatus.PROCESSING,
    TransactionStatus.FAILED,
  ],
};

@Injectable()
export class StateMachineService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
    @InjectRepository(TransactionHistory)
    private readonly historyRepo: Repository<TransactionHistory>,
    private readonly logger: AppLoggerService,
  ) {}

  async transition(
    transaction: Transaction,
    toStatus: TransactionStatus,
    reason?: string,
  ): Promise<Transaction> {
    const fromStatus = transaction.status;
    const allowedNext = VALID_TRANSITIONS[fromStatus] ?? [];

    if (!allowedNext.includes(toStatus)) {
      throw new BadRequestException(
        `Invalid state transition: ${fromStatus} → ${toStatus}`,
      );
    }

    transaction.status = toStatus;
    await this.transactionRepo.save(transaction);

    const historyEntry = this.historyRepo.create({
      transactionId: transaction.id,
      fromStatus,
      toStatus,
      reason: reason ?? null,
    });
    await this.historyRepo.save(historyEntry);

    this.logger.logEvent({
      level: 'info',
      message: `Transaction ${transaction.id}: ${fromStatus} → ${toStatus}`,
      eventType: 'STATE_TRANSITION',
      context: 'StateMachineService',
      transactionId: transaction.id,
      reason,
    });

    return transaction;
  }

  isValidTransition(from: TransactionStatus, to: TransactionStatus): boolean {
    return (VALID_TRANSITIONS[from] ?? []).includes(to);
  }
}
