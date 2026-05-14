import { User } from '../../users/entities/user.entity.js';
import { TransactionStatus } from '../enums/transaction-status.enum.js';
import { TransactionHistory } from './transaction-history.entity.js';
export declare class Transaction {
    id: string;
    userId: string;
    user?: User;
    cardToken: string;
    amount: number;
    currency: string;
    status: TransactionStatus;
    idempotencyKey: string;
    authCode?: string | null;
    errorCode?: string | null;
    retryCount: number;
    createdAt: Date;
    updatedAt: Date;
    history?: TransactionHistory[];
    responseSnapshot?: string | null;
}
