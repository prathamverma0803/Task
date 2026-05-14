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
exports.RetryService = void 0;
exports.isRetriableError = isRetriableError;
exports.isPermanentError = isPermanentError;
const common_1 = require("@nestjs/common");
const logger_service_js_1 = require("../../logger/logger.service.js");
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
function isRetriableError(error) {
    if (!(error instanceof Error))
        return false;
    const message = error.message.toLowerCase();
    for (const code of RETRIABLE_ERRORS) {
        if (message.includes(code.toLowerCase()))
            return true;
    }
    return false;
}
function isPermanentError(error) {
    if (!(error instanceof Error))
        return false;
    const message = error.message.toLowerCase();
    for (const code of PERMANENT_ERRORS) {
        if (message.includes(code.toLowerCase()))
            return true;
    }
    return false;
}
let RetryService = class RetryService {
    logger;
    MAX_ATTEMPTS = 3;
    BASE_DELAY_MS = 1000;
    constructor(logger) {
        this.logger = logger;
    }
    async executeWithRetry(fn, options = {}) {
        const maxAttempts = options.maxAttempts ?? this.MAX_ATTEMPTS;
        const baseDelay = options.baseDelayMs ?? this.BASE_DELAY_MS;
        const transactionId = options.transactionId ?? 'unknown';
        let lastError = new Error('Unknown error');
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            try {
                return await fn();
            }
            catch (err) {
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
    delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
};
exports.RetryService = RetryService;
exports.RetryService = RetryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logger_service_js_1.AppLoggerService])
], RetryService);
//# sourceMappingURL=retry.service.js.map