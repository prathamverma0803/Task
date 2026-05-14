import { MockBankService } from '../../src/mock-bank/mock-bank.service';
import { AppLoggerService } from '../../src/logger/logger.service';

describe('MockBankService', () => {
  let service: MockBankService;
  let loggerMock: jest.Mocked<AppLoggerService>;

  beforeEach(() => {
    loggerMock = {
      logEvent: jest.fn(),
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    } as unknown as jest.Mocked<AppLoggerService>;

    service = new MockBankService(loggerMock);

    // Remove latency for speed
    jest.spyOn(global, 'setTimeout').mockImplementation((fn: TimerHandler) => {
      if (typeof fn === 'function') fn();
      return 0 as unknown as ReturnType<typeof setTimeout>;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should return success or failure response', async () => {
    const result = await service.authorize(100, 'USD').catch((e) => e);
    if (result instanceof Error) {
      expect(result.message).toBe('network_timeout');
    } else {
      expect(result).toHaveProperty('success');
    }
  });

  describe('probability distribution over 1000 samples', () => {
    it('should match expected distribution within ±3% tolerance', async () => {
      const N = 1000;
      const TOLERANCE = 0.03;

      const counts = {
        success: 0,
        insufficient_funds: 0,
        invalid_card: 0,
        card_expired: 0,
        network_timeout: 0,
        rate_limit_exceeded: 0,
      };

      for (let i = 0; i < N; i++) {
        try {
          const result = await service.authorize(100, 'USD');
          if (result.success) {
            counts.success++;
          } else {
            const code = result.errorCode as keyof typeof counts;
            if (code in counts) counts[code]++;
          }
        } catch (err) {
          if (err instanceof Error && err.message === 'network_timeout') {
            counts.network_timeout++;
          }
        }
      }

      const expected = {
        success: 0.85,
        insufficient_funds: 0.08,
        invalid_card: 0.02,
        card_expired: 0.02,
        network_timeout: 0.02,
        rate_limit_exceeded: 0.01,
      };

      for (const [key, expectedRate] of Object.entries(expected)) {
        const actualRate = counts[key as keyof typeof counts] / N;
        expect(Math.abs(actualRate - expectedRate)).toBeLessThanOrEqual(
          TOLERANCE,
          // @ts-ignore — Jest toEqual message overload
        );
      }
    }, 60000); // 60s timeout for 1000 samples
  });
});
