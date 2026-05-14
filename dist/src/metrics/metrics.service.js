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
exports.MetricsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_entity_js_1 = require("../payments/entities/transaction.entity.js");
const transaction_status_enum_js_1 = require("../payments/enums/transaction-status.enum.js");
let MetricsService = class MetricsService {
    transactionRepo;
    constructor(transactionRepo) {
        this.transactionRepo = transactionRepo;
    }
    async getMetrics() {
        const all = await this.transactionRepo
            .createQueryBuilder('t')
            .select('t.status', 'status')
            .addSelect('COUNT(*)::int', 'count')
            .groupBy('t.status')
            .getRawMany();
        const byStatus = {
            [transaction_status_enum_js_1.TransactionStatus.INITIATED]: 0,
            [transaction_status_enum_js_1.TransactionStatus.PROCESSING]: 0,
            [transaction_status_enum_js_1.TransactionStatus.AUTHORIZED]: 0,
            [transaction_status_enum_js_1.TransactionStatus.CAPTURED]: 0,
            [transaction_status_enum_js_1.TransactionStatus.FAILED]: 0,
            [transaction_status_enum_js_1.TransactionStatus.RETRYING]: 0,
        };
        let totalTransactions = 0;
        for (const row of all) {
            byStatus[row.status] = Number(row.count);
            totalTransactions += Number(row.count);
        }
        const captured = byStatus[transaction_status_enum_js_1.TransactionStatus.CAPTURED];
        const successRate = totalTransactions > 0 ? captured / totalTransactions : 0;
        const avgResult = await this.transactionRepo
            .createQueryBuilder('t')
            .select(`COALESCE(AVG(EXTRACT(EPOCH FROM (t.updated_at - t.created_at)) * 1000), 0)`, 'avgMs')
            .where('t.status = :status', { status: transaction_status_enum_js_1.TransactionStatus.CAPTURED })
            .getRawOne();
        const averageResponseTimeMs = Number(avgResult?.avgMs ?? 0);
        const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const last24h = await this.transactionRepo
            .createQueryBuilder('t')
            .where('t.created_at >= :cutoff', { cutoff })
            .getCount();
        return {
            totalTransactions,
            successRate: Math.round(successRate * 10000) / 10000,
            averageResponseTimeMs: Math.round(averageResponseTimeMs),
            byStatus,
            last24hTransactions: last24h,
        };
    }
};
exports.MetricsService = MetricsService;
exports.MetricsService = MetricsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_js_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], MetricsService);
//# sourceMappingURL=metrics.service.js.map