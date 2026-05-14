import { ExceptionFilter, ArgumentsHost } from '@nestjs/common';
import { AppLoggerService } from '../../logger/logger.service.js';
export declare class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger;
    private configService?;
    constructor(logger: AppLoggerService);
    catch(exception: unknown, host: ArgumentsHost): void;
}
