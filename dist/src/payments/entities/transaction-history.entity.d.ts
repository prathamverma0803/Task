import { Transaction } from './transaction.entity.js';
import { TransactionStatus } from '../enums/transaction-status.enum.js';
export declare class TransactionHistory {
    id: string;
    transactionId: string;
    transaction?: Transaction;
    fromStatus: TransactionStatus;
    toStatus: TransactionStatus;
    reason?: string | null;
    createdAt: Date;
}
