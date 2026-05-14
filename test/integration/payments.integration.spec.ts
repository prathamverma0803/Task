import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService, ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { PaymentsModule } from '../../src/payments/payments.module';
import { AuthModule } from '../../src/auth/auth.module';
import { CardsModule } from '../../src/cards/cards.module';
import { MockBankModule } from '../../src/mock-bank/mock-bank.module';
import { LoggerModule } from '../../src/logger/logger.module';
import { MockBankService } from '../../src/mock-bank/mock-bank.service';
import { Transaction } from '../../src/payments/entities/transaction.entity';
import { TransactionHistory } from '../../src/payments/entities/transaction-history.entity';
import { Card } from '../../src/cards/entities/card.entity';
import { User } from '../../src/users/entities/user.entity';
import { TransactionStatus } from '../../src/payments/enums/transaction-status.enum';

/**
 * Creates a full in-memory NestJS testing module with TypeORM repositories mocked.
 * MockBankService is overridden per test.
 */
async function createTestApp(
  mockBankOverride?: Partial<MockBankService>,
): Promise<{ app: INestApplication; accessToken: string; cardToken: string }> {
  const userId = 'user-uuid-1';
  const cardId = 'card-uuid-1';
  const cardToken = '123e4567-e89b-12d3-a456-426614174000';

  const fakeUser: Partial<User> = {
    id: userId,
    email: 'test@example.com',
    passwordHash: 'hashed',
  };

  const fakeCard: Partial<Card> = {
    id: cardId,
    userId,
    token: cardToken,
    last4: '1111',
    expiryMonth: 12,
    expiryYear: 2028,
    cardholderName: 'John Doe',
    brand: 'VISA',
  };

  // Repo mocks
  const transactionRepo = {
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockImplementation((data) => ({ ...data, id: 'txn-id', retryCount: 0 })),
    save: jest.fn().mockImplementation((t) => Promise.resolve({ ...t, id: t.id ?? 'txn-id' })),
    createQueryBuilder: jest.fn(),
  };

  const historyRepo = {
    create: jest.fn().mockImplementation((d) => d),
    save: jest.fn().mockResolvedValue({}),
  };

  const cardRepo = {
    find: jest.fn().mockResolvedValue([fakeCard]),
    findOne: jest.fn().mockResolvedValue(fakeCard),
    create: jest.fn(),
    save: jest.fn(),
    softDelete: jest.fn(),
  };

  const userRepo = {
    findOne: jest.fn().mockResolvedValue(fakeUser),
    create: jest.fn(),
    save: jest.fn(),
  };

  const module: TestingModule = await Test.createTestingModule({
    imports: [
      ConfigModule.forRoot({
        isGlobal: true,
        ignoreEnvFile: true,
        ignoreEnvVars: true,
        load: [() => ({
          JWT_SECRET: 'test-secret-that-is-long-enough-32ch',
          JWT_EXPIRES_IN: '1h',
          CARD_ENCRYPTION_KEY: '0'.repeat(64),
          SERVICE_NAME: 'test',
          NODE_ENV: 'test',
        })],
      }),
      ThrottlerModule.forRoot([{
        ttl: 60000,
        limit: 100,
      }]),
      LoggerModule, 
      PaymentsModule, 
      CardsModule, 
      MockBankModule,
      AuthModule
    ],
    providers: [JwtService],
  })
    .overrideProvider(getRepositoryToken(Transaction))
    .useValue(transactionRepo)
    .overrideProvider(getRepositoryToken(TransactionHistory))
    .useValue(historyRepo)
    .overrideProvider(getRepositoryToken(Card))
    .useValue(cardRepo)
    .overrideProvider(getRepositoryToken(User))
    .useValue(userRepo)
    .overrideProvider(MockBankService)
    .useValue({
      authorize: jest.fn().mockResolvedValue({ success: true, authCode: 'AUTH-TEST' }),
      ...mockBankOverride,
    })
    .compile();

  const app = module.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  await app.init();

  // Generate a real JWT for test user
  const jwtService = module.get(JwtService);
  const accessToken = jwtService.sign(
    { sub: userId, email: 'test@example.com' },
    { secret: 'test-secret-that-is-long-enough-32ch' },
  );

  return { app, accessToken, cardToken };
}

describe('POST /payments (integration)', () => {
  describe('success flow', () => {
    it('should process payment end-to-end and return CAPTURED status', async () => {
      const { app, accessToken, cardToken } = await createTestApp({
        authorize: jest.fn().mockResolvedValue({ success: true, authCode: 'AUTH-ABCD' }),
      });

      const res = await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('X-Idempotency-Key', 'idem-key-success-1')
        .send({ cardToken, amount: 100, currency: 'USD' });

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        status: TransactionStatus.CAPTURED,
        authCode: 'AUTH-ABCD',
      });

      await app.close();
    });
  });

  describe('idempotency', () => {
    it('should return stored response on duplicate idempotency key (same user)', async () => {
      const cachedTxn = {
        id: 'cached-txn',
        userId: 'user-uuid-1',
        status: TransactionStatus.CAPTURED,
        amount: 200,
        currency: 'USD',
        authCode: 'AUTH-CACHED',
        errorCode: null,
        idempotencyKey: 'idem-dup-key',
        createdAt: new Date(),
        responseSnapshot: null,
      };

      const { app, accessToken, cardToken } = await createTestApp();

      // Override the findOne to return an existing transaction
      const transactionRepo = app.get(getRepositoryToken(Transaction));
      (transactionRepo.findOne as jest.Mock).mockResolvedValue(cachedTxn);

      const res = await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('X-Idempotency-Key', 'idem-dup-key')
        .send({ cardToken, amount: 200, currency: 'USD' });

      expect(res.status).toBe(200);
      expect(res.body.transactionId).toBe('cached-txn');

      await app.close();
    });

    it('should return 422 when same idempotency key used by different user', async () => {
      const cachedTxn = {
        id: 'other-txn',
        userId: 'OTHER-USER-ID',
        status: TransactionStatus.CAPTURED,
        idempotencyKey: 'idem-diff-user',
        createdAt: new Date(),
      };

      const { app, accessToken, cardToken } = await createTestApp();
      const transactionRepo = app.get(getRepositoryToken(Transaction));
      (transactionRepo.findOne as jest.Mock).mockResolvedValue(cachedTxn);

      const res = await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('X-Idempotency-Key', 'idem-diff-user')
        .send({ cardToken, amount: 100, currency: 'USD' });

      expect(res.status).toBe(422);

      await app.close();
    });
  });

  describe('retry flow', () => {
    it('should retry on network_timeout and eventually fail after 3 attempts', async () => {
      const { app, accessToken, cardToken } = await createTestApp({
        authorize: jest.fn().mockRejectedValue(new Error('network_timeout')),
      });

      const res = await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('X-Idempotency-Key', 'idem-timeout-1')
        .send({ cardToken, amount: 50, currency: 'USD' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(TransactionStatus.FAILED);
      expect(res.body.errorCode).toMatch(/network_timeout/);

      await app.close();
    }, 30000);
  });
});
