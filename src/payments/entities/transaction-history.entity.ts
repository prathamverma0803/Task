import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Transaction } from './transaction.entity.js';
import { TransactionStatus } from '../enums/transaction-status.enum.js';

@Entity('transaction_history')
export class TransactionHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'transaction_id' })
  transactionId!: string;

  @ManyToOne(() => Transaction, (t) => t.history)
  @JoinColumn({ name: 'transaction_id' })
  transaction?: Transaction;

  @Column({ name: 'from_status', type: 'enum', enum: TransactionStatus })
  fromStatus!: TransactionStatus;

  @Column({ name: 'to_status', type: 'enum', enum: TransactionStatus })
  toStatus!: TransactionStatus;

  @Column({ nullable: true, type: 'varchar' })
  reason?: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
