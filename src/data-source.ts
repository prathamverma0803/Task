import 'dotenv/config';
import { DataSource } from 'typeorm';
import { User } from './users/entities/user.entity';
import { Card } from './cards/entities/card.entity';
import { Transaction } from './payments/entities/transaction.entity';
import { TransactionHistory } from './payments/entities/transaction-history.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env['DATABASE_URL'] ?? 'postgres://postgres:postgres@localhost:5432/payment_provider',
  ssl: process.env['NODE_ENV'] === 'production' || !!process.env['DATABASE_URL']?.includes('.neon.tech') ? true : false,
  entities: [User, Card, Transaction, TransactionHistory],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
});
