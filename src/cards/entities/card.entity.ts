import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  DeleteDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';

@Entity('cards')
export class Card {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @ManyToOne(() => User, (user) => user.cards)
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Index()
  @Column({ unique: true })
  token!: string;

  @Column({ name: 'pan_encrypted' })
  panEncrypted!: string;

  @Column({ name: 'pan_iv' })
  panIv!: string;

  @Column({ name: 'pan_tag' })
  panTag!: string;

  @Column({ length: 4 })
  last4!: string;

  @Column({ name: 'expiry_month', type: 'smallint' })
  expiryMonth!: number;

  @Column({ name: 'expiry_year', type: 'smallint' })
  expiryYear!: number;

  @Column({ name: 'cardholder_name' })
  cardholderName!: string;

  @Column({ length: 20 })
  brand!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
