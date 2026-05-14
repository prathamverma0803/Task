import { AppLoggerService } from '../logger/logger.service.js';
import type { BankResponse } from './interfaces/bank-response.interface.js';
export declare class MockBankService {
    private readonly logger;
    constructor(logger: AppLoggerService);
    authorize(amount: number, currency: string): Promise<BankResponse>;
    private pickWeighted;
    private simulateLatency;
}
