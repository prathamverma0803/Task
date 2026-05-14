export declare class CreatePaymentDto {
    cardToken: string;
    amount: number;
    currency: string;
    idempotencyKey?: string;
}
