import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import Joi from 'joi';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { CardsModule } from './cards/cards.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { MockBankModule } from './mock-bank/mock-bank.module.js';
import { MetricsModule } from './metrics/metrics.module.js';
import { LoggerModule } from './logger/logger.module.js';
import { User } from './users/entities/user.entity.js';
import { Card } from './cards/entities/card.entity.js';
import { Transaction } from './payments/entities/transaction.entity.js';
import { TransactionHistory } from './payments/entities/transaction-history.entity.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),
        PORT: Joi.number().default(3000),
        SERVICE_NAME: Joi.string().default('payment-provider'),
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().min(32).required(),
        JWT_EXPIRES_IN: Joi.string().default('1h'),
        CARD_ENCRYPTION_KEY: Joi.string().length(64).required(),
        THROTTLE_TTL: Joi.number().default(60),
        THROTTLE_LIMIT: Joi.number().default(100),
      }),
      validationOptions: { allowUnknown: true, abortEarly: true },
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        ssl: true,
        entities: [User, Card, Transaction, TransactionHistory],
        migrations: ['dist/migrations/*.js'],
        migrationsRun: true,
        synchronize: false,
        logging: config.get<string>('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('THROTTLE_TTL', 60) * 1000,
          limit: config.get<number>('THROTTLE_LIMIT', 100),
        },
      ],
      inject: [ConfigService],
    }),
    LoggerModule,
    AuthModule,
    UsersModule,
    CardsModule,
    PaymentsModule,
    MockBankModule,
    MetricsModule,
  ],
})
export class AppModule {}
