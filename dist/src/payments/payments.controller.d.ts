import { PaymentsService } from './payments.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy.js';
interface RequestWithUser extends Request {
    user: AuthenticatedUser;
}
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    processPayment(req: RequestWithUser, dto: CreatePaymentDto, idempotencyKey?: string): Promise<import("./payments.service.js").PaymentResponse>;
}
export {};
