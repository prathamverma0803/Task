import { AppLoggerService } from '../../logger/logger.service.js';
export interface RetryOptions {
    maxAttempts?: number;
    baseDelayMs?: number;
    transactionId?: string;
}
export declare function isRetriableError(error: unknown): boolean;
export declare function isPermanentError(error: unknown): boolean;
export declare class RetryService {
    private readonly logger;
    private readonly MAX_ATTEMPTS;
    private readonly BASE_DELAY_MS;
    constructor(logger: AppLoggerService);
    executeWithRetry<T>(fn: () => Promise<T>, options?: RetryOptions): Promise<T>;
    private delay;
}
