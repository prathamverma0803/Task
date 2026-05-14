import { Repository } from 'typeorm';
import { Transaction } from '../payments/entities/transaction.entity.js';
import { TransactionStatus } from '../payments/enums/transaction-status.enum.js';
export interface MetricsResponse {
    totalTransactions: number;
    successRate: number;
    averageResponseTimeMs: number;
    byStatus: Record<TransactionStatus, number>;
    last24hTransactions: number;
}
export declare class MetricsService {
    private readonly transactionRepo;
    constructor(transactionRepo: Repository<Transaction>);
    getMetrics(): Promise<MetricsResponse>;
}
