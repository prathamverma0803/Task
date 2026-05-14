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
exports.StateMachineService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_entity_js_1 = require("../entities/transaction.entity.js");
const transaction_history_entity_js_1 = require("../entities/transaction-history.entity.js");
const transaction_status_enum_js_1 = require("../enums/transaction-status.enum.js");
const logger_service_js_1 = require("../../logger/logger.service.js");
const VALID_TRANSITIONS = {
    [transaction_status_enum_js_1.TransactionStatus.INITIATED]: [transaction_status_enum_js_1.TransactionStatus.PROCESSING],
    [transaction_status_enum_js_1.TransactionStatus.PROCESSING]: [
        transaction_status_enum_js_1.TransactionStatus.AUTHORIZED,
        transaction_status_enum_js_1.TransactionStatus.FAILED,
        transaction_status_enum_js_1.TransactionStatus.RETRYING,
    ],
    [transaction_status_enum_js_1.TransactionStatus.AUTHORIZED]: [transaction_status_enum_js_1.TransactionStatus.CAPTURED],
    [transaction_status_enum_js_1.TransactionStatus.RETRYING]: [
        transaction_status_enum_js_1.TransactionStatus.PROCESSING,
        transaction_status_enum_js_1.TransactionStatus.FAILED,
    ],
};
let StateMachineService = class StateMachineService {
    transactionRepo;
    historyRepo;
    logger;
    constructor(transactionRepo, historyRepo, logger) {
        this.transactionRepo = transactionRepo;
        this.historyRepo = historyRepo;
        this.logger = logger;
    }
    async transition(transaction, toStatus, reason) {
        const fromStatus = transaction.status;
        const allowedNext = VALID_TRANSITIONS[fromStatus] ?? [];
        if (!allowedNext.includes(toStatus)) {
            throw new common_1.BadRequestException(`Invalid state transition: ${fromStatus} → ${toStatus}`);
        }
        transaction.status = toStatus;
        await this.transactionRepo.save(transaction);
        const historyEntry = this.historyRepo.create({
            transactionId: transaction.id,
            fromStatus,
            toStatus,
            reason: reason ?? null,
        });
        await this.historyRepo.save(historyEntry);
        this.logger.logEvent({
            level: 'info',
            message: `Transaction ${transaction.id}: ${fromStatus} → ${toStatus}`,
            eventType: 'STATE_TRANSITION',
            context: 'StateMachineService',
            transactionId: transaction.id,
            reason,
        });
        return transaction;
    }
    isValidTransition(from, to) {
        return (VALID_TRANSITIONS[from] ?? []).includes(to);
    }
};
exports.StateMachineService = StateMachineService;
exports.StateMachineService = StateMachineService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_js_1.Transaction)),
    __param(1, (0, typeorm_1.InjectRepository)(transaction_history_entity_js_1.TransactionHistory)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        logger_service_js_1.AppLoggerService])
], StateMachineService);
//# sourceMappingURL=state-machine.service.js.map