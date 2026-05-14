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
exports.MockBankService = void 0;
const common_1 = require("@nestjs/common");
const logger_service_js_1 = require("../logger/logger.service.js");
let MockBankService = class MockBankService {
    logger;
    constructor(logger) {
        this.logger = logger;
    }
    async authorize(amount, currency) {
        const latencyMs = 100 + Math.floor(Math.random() * 2900);
        this.logger.logEvent({
            level: 'info',
            message: `MockBank authorize called: ${amount} ${currency}, simulating ${latencyMs}ms latency`,
            eventType: 'MOCK_BANK_CALL',
            context: 'MockBankService',
        });
        await this.simulateLatency(latencyMs);
        const outcomes = [
            {
                weight: 85,
                outcome: () => ({
                    success: true,
                    authCode: `AUTH-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
                }),
            },
            {
                weight: 8,
                outcome: () => ({
                    success: false,
                    errorCode: 'insufficient_funds',
                    message: 'Insufficient funds',
                }),
            },
            {
                weight: 2,
                outcome: () => ({
                    success: false,
                    errorCode: 'invalid_card',
                    message: 'Invalid card',
                }),
            },
            {
                weight: 2,
                outcome: () => ({
                    success: false,
                    errorCode: 'card_expired',
                    message: 'Card has expired',
                }),
            },
            {
                weight: 2,
                outcome: () => {
                    throw new Error('network_timeout');
                },
            },
            {
                weight: 1,
                outcome: () => ({
                    success: false,
                    errorCode: 'rate_limit_exceeded',
                    message: 'Rate limit exceeded, please retry',
                }),
            },
        ];
        const result = this.pickWeighted(outcomes);
        const response = result.outcome();
        this.logger.logEvent({
            level: 'info',
            message: `MockBank result: ${response.success ? 'success' : response.errorCode}`,
            eventType: 'MOCK_BANK_RESULT',
            context: 'MockBankService',
        });
        return response;
    }
    pickWeighted(outcomes) {
        const totalWeight = outcomes.reduce((sum, o) => sum + o.weight, 0);
        let rand = Math.random() * totalWeight;
        for (const outcome of outcomes) {
            rand -= outcome.weight;
            if (rand <= 0)
                return outcome;
        }
        return outcomes[outcomes.length - 1];
    }
    simulateLatency(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
};
exports.MockBankService = MockBankService;
exports.MockBankService = MockBankService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logger_service_js_1.AppLoggerService])
], MockBankService);
//# sourceMappingURL=mock-bank.service.js.map