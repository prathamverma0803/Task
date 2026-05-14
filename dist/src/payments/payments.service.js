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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto_1 = require("crypto");
const transaction_entity_js_1 = require("./entities/transaction.entity.js");
const transaction_history_entity_js_1 = require("./entities/transaction-history.entity.js");
const transaction_status_enum_js_1 = require("./enums/transaction-status.enum.js");
const cards_service_js_1 = require("../cards/cards.service.js");
const mock_bank_service_js_1 = require("../mock-bank/mock-bank.service.js");
const state_machine_service_js_1 = require("./services/state-machine.service.js");
const retry_service_js_1 = require("./services/retry.service.js");
const logger_service_js_1 = require("../logger/logger.service.js");
const async_context_js_1 = require("../common/context/async-context.js");
let PaymentsService = class PaymentsService {
    transactionRepo;
    historyRepo;
    cardsService;
    mockBankService;
    stateMachine;
    retryService;
    logger;
    constructor(transactionRepo, historyRepo, cardsService, mockBankService, stateMachine, retryService, logger) {
        this.transactionRepo = transactionRepo;
        this.historyRepo = historyRepo;
        this.cardsService = cardsService;
        this.mockBankService = mockBankService;
        this.stateMachine = stateMachine;
        this.retryService = retryService;
        this.logger = logger;
    }
    async processPayment(userId, dto, idempotencyKeyHeader) {
        const idempotencyKey = idempotencyKeyHeader ?? dto.idempotencyKey ?? (0, crypto_1.randomUUID)();
        const startTime = Date.now();
        const existing = await this.transactionRepo.findOne({
            where: { idempotencyKey },
        });
        if (existing) {
            if (existing.userId !== userId) {
                throw new common_1.UnprocessableEntityException('Idempotency key already used by a different user');
            }
            this.logger.logEvent({
                level: 'info',
                message: `Idempotency hit for key ${idempotencyKey}`,
                eventType: 'IDEMPOTENCY_HIT',
                context: 'PaymentsService',
                transactionId: existing.id,
                userId,
            });
            return this.toResponse(existing);
        }
        const card = await this.cardsService.findByToken(dto.cardToken);
        if (!card)
            throw new common_1.NotFoundException('Card token not found');
        if (card.userId !== userId) {
            throw new common_1.ForbiddenException('Card does not belong to authenticated user');
        }
        let transaction = this.transactionRepo.create({
            userId,
            cardToken: dto.cardToken,
            amount: dto.amount,
            currency: dto.currency.toUpperCase(),
            idempotencyKey,
            status: transaction_status_enum_js_1.TransactionStatus.INITIATED,
            retryCount: 0,
        });
        transaction = await this.transactionRepo.save(transaction);
        await this.historyRepo.save(this.historyRepo.create({
            transactionId: transaction.id,
            fromStatus: transaction_status_enum_js_1.TransactionStatus.INITIATED,
            toStatus: transaction_status_enum_js_1.TransactionStatus.INITIATED,
            reason: 'Transaction created',
        }));
        const store = async_context_js_1.asyncLocalStorage.getStore();
        if (store) {
            Object.assign(store, { transactionId: transaction.id });
        }
        this.logger.logEvent({
            level: 'info',
            message: 'Payment initiated',
            eventType: 'PAYMENT_INITIATED',
            context: 'PaymentsService',
            transactionId: transaction.id,
            userId,
            amount: dto.amount,
            currency: dto.currency,
        });
        try {
            transaction = await this.stateMachine.transition(transaction, transaction_status_enum_js_1.TransactionStatus.PROCESSING);
            let bankErrorCode = null;
            let authCode = null;
            const callBank = async () => {
                const result = await this.mockBankService.authorize(dto.amount, dto.currency);
                if (!result.success) {
                    const error = new Error(result.errorCode);
                    throw error;
                }
                return result.authCode;
            };
            try {
                authCode = await this.retryService.executeWithRetry(callBank, {
                    transactionId: transaction.id,
                });
            }
            catch (err) {
                if ((0, retry_service_js_1.isRetriableError)(err)) {
                    transaction = await this.stateMachine.transition(transaction, transaction_status_enum_js_1.TransactionStatus.FAILED, err instanceof Error ? err.message : 'Retry exhausted');
                    transaction.errorCode = err instanceof Error ? err.message : 'unknown';
                    await this.transactionRepo.save(transaction);
                }
                else {
                    transaction = await this.stateMachine.transition(transaction, transaction_status_enum_js_1.TransactionStatus.FAILED, err instanceof Error ? err.message : 'Payment declined');
                    bankErrorCode = err instanceof Error ? err.message : 'unknown';
                    transaction.errorCode = bankErrorCode;
                    await this.transactionRepo.save(transaction);
                }
                const response = this.toResponse(transaction);
                await this.saveResponseSnapshot(transaction, response);
                this.logDuration(userId, transaction.id, startTime, 'PAYMENT_FAILED');
                return response;
            }
            transaction.authCode = authCode;
            await this.transactionRepo.save(transaction);
            transaction = await this.stateMachine.transition(transaction, transaction_status_enum_js_1.TransactionStatus.AUTHORIZED, `Auth code: ${authCode ?? ''}`);
            transaction = await this.stateMachine.transition(transaction, transaction_status_enum_js_1.TransactionStatus.CAPTURED, 'Payment captured');
            const response = this.toResponse(transaction);
            await this.saveResponseSnapshot(transaction, response);
            this.logDuration(userId, transaction.id, startTime, 'PAYMENT_CAPTURED');
            return response;
        }
        catch (err) {
            this.logger.error(`Unexpected payment error: ${err instanceof Error ? err.message : String(err)}`, err instanceof Error ? err.stack : undefined, 'PaymentsService');
            try {
                if (transaction.status !== transaction_status_enum_js_1.TransactionStatus.FAILED &&
                    transaction.status !== transaction_status_enum_js_1.TransactionStatus.CAPTURED) {
                    transaction = await this.stateMachine.transition(transaction, transaction_status_enum_js_1.TransactionStatus.FAILED, 'Unexpected error');
                }
            }
            catch (_) {
            }
            throw err;
        }
    }
    async saveResponseSnapshot(transaction, response) {
        transaction.responseSnapshot = JSON.stringify(response);
        await this.transactionRepo.save(transaction);
    }
    toResponse(transaction) {
        return {
            transactionId: transaction.id,
            status: transaction.status,
            amount: Number(transaction.amount),
            currency: transaction.currency,
            authCode: transaction.authCode ?? null,
            errorCode: transaction.errorCode ?? null,
            idempotencyKey: transaction.idempotencyKey,
            createdAt: transaction.createdAt,
        };
    }
    logDuration(userId, transactionId, startTime, eventType) {
        const duration = Date.now() - startTime;
        this.logger.logEvent({
            level: 'info',
            message: `Payment completed with event ${eventType} in ${duration}ms`,
            eventType,
            context: 'PaymentsService',
            transactionId,
            userId,
            duration,
        });
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_js_1.Transaction)),
    __param(1, (0, typeorm_1.InjectRepository)(transaction_history_entity_js_1.TransactionHistory)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        cards_service_js_1.CardsService,
        mock_bank_service_js_1.MockBankService,
        state_machine_service_js_1.StateMachineService,
        retry_service_js_1.RetryService,
        logger_service_js_1.AppLoggerService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map