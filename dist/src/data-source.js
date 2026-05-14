"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("dotenv/config");
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./users/entities/user.entity");
const card_entity_1 = require("./cards/entities/card.entity");
const transaction_entity_1 = require("./payments/entities/transaction.entity");
const transaction_history_entity_1 = require("./payments/entities/transaction-history.entity");
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    url: process.env['DATABASE_URL'] ?? 'postgres://postgres:postgres@localhost:5432/payment_provider',
    ssl: process.env['NODE_ENV'] === 'production' || !!process.env['DATABASE_URL']?.includes('.neon.tech') ? true : false,
    entities: [user_entity_1.User, card_entity_1.Card, transaction_entity_1.Transaction, transaction_history_entity_1.TransactionHistory],
    migrations: ['src/migrations/*.ts'],
    synchronize: false,
});
//# sourceMappingURL=data-source.js.map