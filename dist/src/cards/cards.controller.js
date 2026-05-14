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
exports.CardsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const cards_service_js_1 = require("./cards.service.js");
const create_card_dto_js_1 = require("./dto/create-card.dto.js");
const jwt_auth_guard_js_1 = require("../auth/guards/jwt-auth.guard.js");
const throttler_1 = require("@nestjs/throttler");
let CardsController = class CardsController {
    cardsService;
    constructor(cardsService) {
        this.cardsService = cardsService;
    }
    async create(req, dto) {
        return this.cardsService.createCard(req.user.id, dto);
    }
    async findAll(req) {
        return this.cardsService.findUserCards(req.user.id);
    }
    async delete(req, id) {
        await this.cardsService.softDelete(req.user.id, id);
    }
};
exports.CardsController = CardsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: 'Add a new card (PAN encrypted, never returned)' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Card metadata returned (no PAN, no raw token)' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid card number (Luhn failed)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_card_dto_js_1.CreateCardDto]),
    __metadata("design:returntype", Promise)
], CardsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List all cards for authenticated user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Card metadata list (no PAN, no raw token)' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CardsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: 'Soft-delete a card by ID' }),
    (0, swagger_1.ApiResponse)({ status: 204, description: 'Card deleted' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Card not found' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Card not owned by user' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], CardsController.prototype, "delete", null);
exports.CardsController = CardsController = __decorate([
    (0, swagger_1.ApiTags)('cards'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard, throttler_1.ThrottlerGuard),
    (0, common_1.Controller)('cards'),
    __metadata("design:paramtypes", [cards_service_js_1.CardsService])
], CardsController);
//# sourceMappingURL=cards.controller.js.map