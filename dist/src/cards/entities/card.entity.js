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
exports.Card = void 0;
const typeorm_1 = require("typeorm");
const user_entity_js_1 = require("../../users/entities/user.entity.js");
let Card = class Card {
    id;
    userId;
    user;
    token;
    panEncrypted;
    panIv;
    panTag;
    last4;
    expiryMonth;
    expiryYear;
    cardholderName;
    brand;
    createdAt;
    deletedAt;
};
exports.Card = Card;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Card.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    __metadata("design:type", String)
], Card.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_js_1.User, (user) => user.cards),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_js_1.User)
], Card.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ unique: true }),
    __metadata("design:type", String)
], Card.prototype, "token", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pan_encrypted' }),
    __metadata("design:type", String)
], Card.prototype, "panEncrypted", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pan_iv' }),
    __metadata("design:type", String)
], Card.prototype, "panIv", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pan_tag' }),
    __metadata("design:type", String)
], Card.prototype, "panTag", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 4 }),
    __metadata("design:type", String)
], Card.prototype, "last4", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expiry_month', type: 'smallint' }),
    __metadata("design:type", Number)
], Card.prototype, "expiryMonth", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expiry_year', type: 'smallint' }),
    __metadata("design:type", Number)
], Card.prototype, "expiryYear", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cardholder_name' }),
    __metadata("design:type", String)
], Card.prototype, "cardholderName", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 20 }),
    __metadata("design:type", String)
], Card.prototype, "brand", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Card.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', nullable: true }),
    __metadata("design:type", Date)
], Card.prototype, "deletedAt", void 0);
exports.Card = Card = __decorate([
    (0, typeorm_1.Entity)('cards')
], Card);
//# sourceMappingURL=card.entity.js.map