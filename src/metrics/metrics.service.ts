import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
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

@Injectable()
export class MetricsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
  ) {}

  async getMetrics(): Promise<MetricsResponse> {
    const all = await this.transactionRepo
      .createQueryBuilder('t')
      .select('t.status', 'status')
      .addSelect('COUNT(*)::int', 'count')
      .groupBy('t.status')
      .getRawMany<{ status: TransactionStatus; count: number }>();

    const byStatus: Record<TransactionStatus, number> = {
      [TransactionStatus.INITIATED]: 0,
      [TransactionStatus.PROCESSING]: 0,
      [TransactionStatus.AUTHORIZED]: 0,
      [TransactionStatus.CAPTURED]: 0,
      [TransactionStatus.FAILED]: 0,
      [TransactionStatus.RETRYING]: 0,
    };

    let totalTransactions = 0;
    for (const row of all) {
      byStatus[row.status] = Number(row.count);
      totalTransactions += Number(row.count);
    }

    const captured = byStatus[TransactionStatus.CAPTURED];
    const successRate = totalTransactions > 0 ? captured / totalTransactions : 0;

    // Average time from created_at to updated_at for CAPTURED transactions
    const avgResult = await this.transactionRepo
      .createQueryBuilder('t')
      .select(
        `COALESCE(AVG(EXTRACT(EPOCH FROM (t.updated_at - t.created_at)) * 1000), 0)`,
        'avgMs',
      )
      .where('t.status = :status', { status: TransactionStatus.CAPTURED })
      .getRawOne<{ avgMs: number }>();

    const averageResponseTimeMs = Number(avgResult?.avgMs ?? 0);

    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const last24h = await this.transactionRepo
      .createQueryBuilder('t')
      .where('t.created_at >= :cutoff', { cutoff })
      .getCount();

    return {
      totalTransactions,
      successRate: Math.round(successRate * 10000) / 10000,
      averageResponseTimeMs: Math.round(averageResponseTimeMs),
      byStatus,
      last24hTransactions: last24h,
    };
  }
}
