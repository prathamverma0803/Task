"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const async_context_js_1 = require("../context/async-context.js");
const logger_service_js_1 = require("../../logger/logger.service.js");
let GlobalExceptionFilter = class GlobalExceptionFilter {
    logger;
    configService;
    constructor(logger) {
        this.logger = logger;
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const store = async_context_js_1.asyncLocalStorage.getStore();
        const correlationId = store?.correlationId ?? 'unknown';
        let statusCode = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';
        let error = 'Internal Server Error';
        if (exception instanceof common_1.HttpException) {
            statusCode = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            if (typeof exceptionResponse === 'string') {
                message = exceptionResponse;
            }
            else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
                const resp = exceptionResponse;
                message = Array.isArray(resp['message'])
                    ? resp['message'].join(', ')
                    : String(resp['message'] ?? message);
                error = String(resp['error'] ?? error);
            }
            error = exception.name || error;
        }
        else if (exception instanceof Error) {
            message = exception.message;
        }
        const isProduction = process.env['NODE_ENV'] === 'production';
        this.logger.error(`${request.method} ${request.url} → ${statusCode}: ${message}`, isProduction ? undefined : (exception instanceof Error ? exception.stack : String(exception)), 'GlobalExceptionFilter');
        response.status(statusCode).json({
            statusCode,
            error,
            message,
            correlationId,
            timestamp: new Date().toISOString(),
        });
    }
};
exports.GlobalExceptionFilter = GlobalExceptionFilter;
exports.GlobalExceptionFilter = GlobalExceptionFilter = __decorate([
    (0, common_1.Catch)(),
    __metadata("design:paramtypes", [logger_service_js_1.AppLoggerService])
], GlobalExceptionFilter);
//# sourceMappingURL=global-exception.filter.js.map