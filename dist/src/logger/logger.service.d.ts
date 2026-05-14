import { LoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class AppLoggerService implements LoggerService {
    private readonly configService;
    private readonly winston;
    private readonly serviceName;
    constructor(configService: ConfigService);
    private buildMeta;
    log(message: string, context?: string, extra?: Record<string, unknown>): void;
    error(message: string, trace?: string, context?: string, extra?: Record<string, unknown>): void;
    warn(message: string, context?: string, extra?: Record<string, unknown>): void;
    debug(message: string, context?: string, extra?: Record<string, unknown>): void;
    logEvent(event: {
        level: 'info' | 'error' | 'warn' | 'debug';
        message: string;
        eventType: string;
        context?: string;
        transactionId?: string;
        correlationId?: string;
        userId?: string;
        duration?: number;
        errorDetails?: string;
        [key: string]: unknown;
    }): void;
}
