import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { asyncLocalStorage } from '../context/async-context.js';
import { AppLoggerService } from '../../logger/logger.service.js';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private configService?: ConfigService;

  constructor(private readonly logger: AppLoggerService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const store = asyncLocalStorage.getStore();
    const correlationId = store?.correlationId ?? 'unknown';

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const resp = exceptionResponse as Record<string, unknown>;
        message = Array.isArray(resp['message'])
          ? (resp['message'] as string[]).join(', ')
          : String(resp['message'] ?? message);
        error = String(resp['error'] ?? error);
      }
      error = exception.name || error;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const isProduction = process.env['NODE_ENV'] === 'production';

    this.logger.error(
      `${request.method} ${request.url} → ${statusCode}: ${message}`,
      isProduction ? undefined : (exception instanceof Error ? exception.stack : String(exception)),
      'GlobalExceptionFilter',
    );

    response.status(statusCode).json({
      statusCode,
      error,
      message,
      correlationId,
      timestamp: new Date().toISOString(),
    });
  }
}
