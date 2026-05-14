import { Injectable, LoggerService, Scope } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createLogger, format, transports, Logger } from 'winston';
import { asyncLocalStorage } from '../common/context/async-context.js';

@Injectable({ scope: Scope.DEFAULT })
export class AppLoggerService implements LoggerService {
  private readonly winston: Logger;
  private readonly serviceName: string;

  constructor(private readonly configService: ConfigService) {
    this.serviceName = configService.get<string>('SERVICE_NAME', 'payment-provider');
    const isProduction = configService.get<string>('NODE_ENV') === 'production';

    this.winston = createLogger({
      level: isProduction ? 'info' : 'debug',
      format: format.combine(
        format.timestamp(),
        format.errors({ stack: true }),
        format((info) => {
          const store = asyncLocalStorage.getStore();
          if (store?.correlationId) {
            info['correlationId'] = store.correlationId;
          }
          if (store?.userId) {
            info['userId'] = store.userId;
          }
          return info;
        })(),
        format.json(),
      ),
      defaultMeta: { service: this.serviceName },
      transports: [new transports.Console()],
    });
  }

  private buildMeta(context?: string, extra?: Record<string, unknown>): Record<string, unknown> {
    const store = asyncLocalStorage.getStore();
    return {
      context,
      correlationId: store?.correlationId,
      userId: store?.userId,
      ...extra,
    };
  }

  log(message: string, context?: string, extra?: Record<string, unknown>): void {
    this.winston.info(message, this.buildMeta(context, extra));
  }

  error(message: string, trace?: string, context?: string, extra?: Record<string, unknown>): void {
    this.winston.error(message, this.buildMeta(context, { ...extra, errorDetails: trace }));
  }

  warn(message: string, context?: string, extra?: Record<string, unknown>): void {
    this.winston.warn(message, this.buildMeta(context, extra));
  }

  debug(message: string, context?: string, extra?: Record<string, unknown>): void {
    this.winston.debug(message, this.buildMeta(context, extra));
  }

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
  }): void {
    const { level, message, ...meta } = event;
    this.winston[level](message, { ...this.buildMeta(meta['context'] as string), ...meta });
  }
}
