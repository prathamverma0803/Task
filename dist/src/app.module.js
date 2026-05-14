"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const throttler_1 = require("@nestjs/throttler");
const joi_1 = __importDefault(require("joi"));
const auth_module_js_1 = require("./auth/auth.module.js");
const users_module_js_1 = require("./users/users.module.js");
const cards_module_js_1 = require("./cards/cards.module.js");
const payments_module_js_1 = require("./payments/payments.module.js");
const mock_bank_module_js_1 = require("./mock-bank/mock-bank.module.js");
const metrics_module_js_1 = require("./metrics/metrics.module.js");
const logger_module_js_1 = require("./logger/logger.module.js");
const user_entity_js_1 = require("./users/entities/user.entity.js");
const card_entity_js_1 = require("./cards/entities/card.entity.js");
const transaction_entity_js_1 = require("./payments/entities/transaction.entity.js");
const transaction_history_entity_js_1 = require("./payments/entities/transaction-history.entity.js");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                validationSchema: joi_1.default.object({
                    NODE_ENV: joi_1.default.string()
                        .valid('development', 'production', 'test')
                        .default('development'),
                    PORT: joi_1.default.number().default(3000),
                    SERVICE_NAME: joi_1.default.string().default('payment-provider'),
                    DATABASE_URL: joi_1.default.string().required(),
                    JWT_SECRET: joi_1.default.string().min(32).required(),
                    JWT_EXPIRES_IN: joi_1.default.string().default('1h'),
                    CARD_ENCRYPTION_KEY: joi_1.default.string().length(64).required(),
                    THROTTLE_TTL: joi_1.default.number().default(60),
                    THROTTLE_LIMIT: joi_1.default.number().default(100),
                }),
                validationOptions: { allowUnknown: true, abortEarly: true },
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: (config) => ({
                    type: 'postgres',
                    url: config.get('DATABASE_URL'),
                    ssl: true,
                    entities: [user_entity_js_1.User, card_entity_js_1.Card, transaction_entity_js_1.Transaction, transaction_history_entity_js_1.TransactionHistory],
                    migrations: ['dist/migrations/*.js'],
                    migrationsRun: true,
                    synchronize: true,
                    logging: config.get('NODE_ENV') === 'development',
                }),
                inject: [config_1.ConfigService],
            }),
            throttler_1.ThrottlerModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: (config) => [
                    {
                        ttl: config.get('THROTTLE_TTL', 60) * 1000,
                        limit: config.get('THROTTLE_LIMIT', 100),
                    },
                ],
                inject: [config_1.ConfigService],
            }),
            logger_module_js_1.LoggerModule,
            auth_module_js_1.AuthModule,
            users_module_js_1.UsersModule,
            cards_module_js_1.CardsModule,
            payments_module_js_1.PaymentsModule,
            mock_bank_module_js_1.MockBankModule,
            metrics_module_js_1.MetricsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map