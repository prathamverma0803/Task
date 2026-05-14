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
exports.TransactionHistory = void 0;
const typeorm_1 = require("typeorm");
const transaction_entity_js_1 = require("./transaction.entity.js");
const transaction_status_enum_js_1 = require("../enums/transaction-status.enum.js");
let TransactionHistory = class TransactionHistory {
    id;
    transactionId;
    transaction;
    fromStatus;
    toStatus;
    reason;
    createdAt;
};
exports.TransactionHistory = TransactionHistory;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], TransactionHistory.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'transaction_id' }),
    __metadata("design:type", String)
], TransactionHistory.prototype, "transactionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => transaction_entity_js_1.Transaction, (t) => t.history),
    (0, typeorm_1.JoinColumn)({ name: 'transaction_id' }),
    __metadata("design:type", transaction_entity_js_1.Transaction)
], TransactionHistory.prototype, "transaction", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'from_status', type: 'enum', enum: transaction_status_enum_js_1.TransactionStatus }),
    __metadata("design:type", String)
], TransactionHistory.prototype, "fromStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'to_status', type: 'enum', enum: transaction_status_enum_js_1.TransactionStatus }),
    __metadata("design:type", String)
], TransactionHistory.prototype, "toStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, type: 'varchar' }),
    __metadata("design:type", Object)
], TransactionHistory.prototype, "reason", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], TransactionHistory.prototype, "createdAt", void 0);
exports.TransactionHistory = TransactionHistory = __decorate([
    (0, typeorm_1.Entity)('transaction_history')
], TransactionHistory);
//# sourceMappingURL=transaction-history.entity.js.map