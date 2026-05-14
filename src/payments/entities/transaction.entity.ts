import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { TransactionStatus } from '../enums/transaction-status.enum.js';
import { TransactionHistory } from './transaction-history.entity.js';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @ManyToOne(() => User, (user) => user.transactions)
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Column({ name: 'card_token' })
  cardToken!: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number;

  @Column({ length: 3 })
  currency!: string;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.INITIATED,
  })
  status!: TransactionStatus;

  @Index()
  @Column({ name: 'idempotency_key', unique: true })
  idempotencyKey!: string;

  @Column({ name: 'auth_code', nullable: true, type: 'varchar' })
  authCode?: string | null;

  @Column({ name: 'error_code', nullable: true, type: 'varchar' })
  errorCode?: string | null;

  @Column({ name: 'retry_count', default: 0 })
  retryCount!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => TransactionHistory, (h) => h.transaction)
  history?: TransactionHistory[];

  // Stored serialized response for idempotency
  @Column({ name: 'response_snapshot', nullable: true, type: 'text' })
  responseSnapshot?: string | null;
}
