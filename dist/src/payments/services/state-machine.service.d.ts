import { Repository } from 'typeorm';
import { Transaction } from '../entities/transaction.entity.js';
import { TransactionHistory } from '../entities/transaction-history.entity.js';
import { TransactionStatus } from '../enums/transaction-status.enum.js';
import { AppLoggerService } from '../../logger/logger.service.js';
export declare class StateMachineService {
    private readonly transactionRepo;
    private readonly historyRepo;
    private readonly logger;
    constructor(transactionRepo: Repository<Transaction>, historyRepo: Repository<TransactionHistory>, logger: AppLoggerService);
    transition(transaction: Transaction, toStatus: TransactionStatus, reason?: string): Promise<Transaction>;
    isValidTransition(from: TransactionStatus, to: TransactionStatus): boolean;
}
