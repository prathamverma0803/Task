import { User } from '../../users/entities/user.entity.js';
export declare class Card {
    id: string;
    userId: string;
    user?: User;
    token: string;
    panEncrypted: string;
    panIv: string;
    panTag: string;
    last4: string;
    expiryMonth: number;
    expiryYear: number;
    cardholderName: string;
    brand: string;
    createdAt: Date;
    deletedAt?: Date;
}
