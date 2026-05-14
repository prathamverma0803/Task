import { Card } from '../../cards/entities/card.entity.js';
import { Transaction } from '../../payments/entities/transaction.entity.js';
export declare class User {
    id: string;
    email: string;
    passwordHash: string;
    createdAt: Date;
    cards?: Card[];
    transactions?: Transaction[];
}
