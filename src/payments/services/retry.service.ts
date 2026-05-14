import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '../../logger/logger.service.js';

export interface RetryOptions {
  maxAttempts?: number;
  baseDelayMs?: number;
  transactionId?: string;
}

const RETRIABLE_ERRORS = new Set([
  'network_timeout',
  'rate_limit_exceeded',
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
]);

const PERMANENT_ERRORS = new Set([
  'insufficient_funds',
  'invalid_card',
  'card_expired',
]);

export function isRetriableError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  for (const code of RETRIABLE_ERRORS) {
    if (message.includes(code.toLowerCase())) return true;
  }
  return false;
}

export function isPermanentError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  for (const code of PERMANENT_ERRORS) {
    if (message.includes(code.toLowerCase())) return true;
  }
  return false;
}

@Injectable()
export class RetryService {
  private readonly MAX_ATTEMPTS = 3;
  private readonly BASE_DELAY_MS = 1000;

  constructor(private readonly logger: AppLoggerService) {}

  async executeWithRetry<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {},
  ): Promise<T> {
    const maxAttempts = options.maxAttempts ?? this.MAX_ATTEMPTS;
    const baseDelay = options.baseDelayMs ?? this.BASE_DELAY_MS;
    const transactionId = options.transactionId ?? 'unknown';

    let lastError: Error = new Error('Unknown error');

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));

        if (isPermanentError(lastError)) {
          this.logger.logEvent({
            level: 'warn',
            message: `Permanent error on attempt ${attempt + 1}, not retrying`,
            eventType: 'RETRY_PERMANENT_FAILURE',
            context: 'RetryService',
            transactionId,
            errorDetails: lastError.message,
            attempt: attempt + 1,
          });
          throw lastError;
        }

        if (!isRetriableError(lastError)) {
          this.logger.logEvent({
            level: 'warn',
            message: `Non-retriable error on attempt ${attempt + 1}`,
            eventType: 'RETRY_NON_RETRIABLE',
            context: 'RetryService',
            transactionId,
            errorDetails: lastError.message,
            attempt: attempt + 1,
          });
          throw lastError;
        }

        if (attempt < maxAttempts - 1) {
          const jitter = Math.floor(Math.random() * 1000);
          const delay = baseDelay * Math.pow(2, attempt) + jitter;
          this.logger.logEvent({
            level: 'info',
            message: `Retrying attempt ${attempt + 1}/${maxAttempts} in ${delay}ms`,
            eventType: 'RETRY_ATTEMPT',
            context: 'RetryService',
            transactionId,
            errorDetails: lastError.message,
            attempt: attempt + 1,
            nextRetryIn: delay,
          });
          await this.delay(delay);
        }
      }
    }

    this.logger.logEvent({
      level: 'error',
      message: `All ${maxAttempts} retry attempts exhausted`,
      eventType: 'RETRY_EXHAUSTED',
      context: 'RetryService',
      transactionId,
      errorDetails: lastError.message,
    });

    throw lastError;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
