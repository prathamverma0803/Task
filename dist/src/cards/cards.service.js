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
exports.CardsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const config_1 = require("@nestjs/config");
const crypto_1 = require("crypto");
const card_entity_js_1 = require("./entities/card.entity.js");
const encryption_service_js_1 = require("../common/services/encryption.service.js");
const logger_service_js_1 = require("../logger/logger.service.js");
let CardsService = class CardsService {
    cardsRepository;
    configService;
    logger;
    encryptionService;
    constructor(cardsRepository, configService, logger) {
        this.cardsRepository = cardsRepository;
        this.configService = configService;
        this.logger = logger;
        const key = configService.get('CARD_ENCRYPTION_KEY');
        if (!key)
            throw new Error('CARD_ENCRYPTION_KEY is not configured');
        this.encryptionService = new encryption_service_js_1.EncryptionService(key);
    }
    async createCard(userId, dto) {
        const { cardNumber, expiryMonth, expiryYear, cardholderName } = dto;
        const last4 = cardNumber.slice(-4);
        const brand = this.detectBrand(cardNumber);
        const { encrypted, iv, tag } = this.encryptionService.encrypt(cardNumber);
        const token = (0, crypto_1.randomUUID)();
        const card = this.cardsRepository.create({
            userId,
            token,
            panEncrypted: encrypted,
            panIv: iv,
            panTag: tag,
            last4,
            expiryMonth,
            expiryYear,
            cardholderName,
            brand,
        });
        await this.cardsRepository.save(card);
        this.logger.logEvent({
            level: 'info',
            message: 'Card added',
            eventType: 'CARD_ADDED',
            context: 'CardsService',
            userId,
        });
        return this.toMetadata(card);
    }
    async findUserCards(userId) {
        const cards = await this.cardsRepository.find({
            where: { userId },
            order: { createdAt: 'DESC' },
        });
        return cards.map((c) => this.toMetadata(c));
    }
    async softDelete(userId, cardId) {
        const card = await this.cardsRepository.findOne({
            where: { id: cardId },
        });
        if (!card)
            throw new common_1.NotFoundException('Card not found');
        if (card.userId !== userId)
            throw new common_1.ForbiddenException('Card does not belong to user');
        await this.cardsRepository.softDelete(cardId);
        this.logger.logEvent({
            level: 'info',
            message: 'Card deleted',
            eventType: 'CARD_DELETED',
            context: 'CardsService',
            userId,
        });
    }
    async findByToken(token) {
        return this.cardsRepository.findOne({ where: { token } });
    }
    toMetadata(card) {
        return {
            id: card.id,
            last4: card.last4,
            expiryMonth: card.expiryMonth,
            expiryYear: card.expiryYear,
            cardholderName: card.cardholderName,
            brand: card.brand,
            createdAt: card.createdAt,
        };
    }
    detectBrand(pan) {
        if (/^4/.test(pan))
            return 'VISA';
        if (/^5[1-5]/.test(pan))
            return 'MASTERCARD';
        if (/^3[47]/.test(pan))
            return 'AMEX';
        if (/^6(?:011|5)/.test(pan))
            return 'DISCOVER';
        return 'UNKNOWN';
    }
};
exports.CardsService = CardsService;
exports.CardsService = CardsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(card_entity_js_1.Card)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        config_1.ConfigService,
        logger_service_js_1.AppLoggerService])
], CardsService);
//# sourceMappingURL=cards.service.js.map