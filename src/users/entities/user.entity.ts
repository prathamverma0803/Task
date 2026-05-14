import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Card } from '../../cards/entities/card.entity.js';
import { Transaction } from '../../payments/entities/transaction.entity.js';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column({ name: 'password_hash' })
  passwordHash!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @OneToMany(() => Card, (card) => card.user)
  cards?: Card[];

  @OneToMany(() => Transaction, (transaction) => transaction.user)
  transactions?: Transaction[];
}
