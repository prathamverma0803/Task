import { Repository } from 'typeorm';
import { Transaction } from './entities/transaction.entity.js';
import { TransactionHistory } from './entities/transaction-history.entity.js';
import { TransactionStatus } from './enums/transaction-status.enum.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { CardsService } from '../cards/cards.service.js';
import { MockBankService } from '../mock-bank/mock-bank.service.js';
import { StateMachineService } from './services/state-machine.service.js';
import { RetryService } from './services/retry.service.js';
import { AppLoggerService } from '../logger/logger.service.js';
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
export declare class PaymentsService {
    private readonly transactionRepo;
    private readonly historyRepo;
    private readonly cardsService;
    private readonly mockBankService;
    private readonly stateMachine;
    private readonly retryService;
    private readonly logger;
    constructor(transactionRepo: Repository<Transaction>, historyRepo: Repository<TransactionHistory>, cardsService: CardsService, mockBankService: MockBankService, stateMachine: StateMachineService, retryService: RetryService, logger: AppLoggerService);
    processPayment(userId: string, dto: CreatePaymentDto, idempotencyKeyHeader?: string): Promise<PaymentResponse>;
    private saveResponseSnapshot;
    private toResponse;
    private logDuration;
}
