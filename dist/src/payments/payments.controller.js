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
exports.PaymentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const payments_service_js_1 = require("./payments.service.js");
const create_payment_dto_js_1 = require("./dto/create-payment.dto.js");
const jwt_auth_guard_js_1 = require("../auth/guards/jwt-auth.guard.js");
let PaymentsController = class PaymentsController {
    paymentsService;
    constructor(paymentsService) {
        this.paymentsService = paymentsService;
    }
    async processPayment(req, dto, idempotencyKey) {
        return this.paymentsService.processPayment(req.user.id, dto, idempotencyKey);
    }
};
exports.PaymentsController = PaymentsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Process a payment using a card token' }),
    (0, swagger_1.ApiHeader)({
        name: 'X-Idempotency-Key',
        description: 'Unique key per request for idempotent payments',
        required: false,
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment processed (or idempotency replay)' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Card not owned by user' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Card token not found' }),
    (0, swagger_1.ApiResponse)({ status: 422, description: 'Idempotency key used by different user' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-idempotency-key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_payment_dto_js_1.CreatePaymentDto, String]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "processPayment", null);
exports.PaymentsController = PaymentsController = __decorate([
    (0, swagger_1.ApiTags)('payments'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_js_1.JwtAuthGuard, throttler_1.ThrottlerGuard),
    (0, common_1.Controller)('payments'),
    __metadata("design:paramtypes", [payments_service_js_1.PaymentsService])
], PaymentsController);
//# sourceMappingURL=payments.controller.js.map