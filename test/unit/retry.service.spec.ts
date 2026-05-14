import { RetryService } from '../../src/payments/services/retry.service';
import { AppLoggerService } from '../../src/logger/logger.service';

describe('RetryService', () => {
  let service: RetryService;
  let loggerMock: jest.Mocked<AppLoggerService>;

  beforeEach(() => {
    loggerMock = {
      logEvent: jest.fn(),
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    } as unknown as jest.Mocked<AppLoggerService>;

    service = new RetryService(loggerMock);

    // Remove actual delay from retry backoff
    jest.spyOn(global, 'setTimeout').mockImplementation((fn: TimerHandler) => {
      if (typeof fn === 'function') fn();
      return 0 as unknown as ReturnType<typeof setTimeout>;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should return immediately on success', async () => {
    const fn = jest.fn().mockResolvedValue('success');
    const result = await service.executeWithRetry(fn);
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should retry on network_timeout and eventually succeed', async () => {
    const fn = jest
      .fn()
      .mockRejectedValueOnce(new Error('network_timeout'))
      .mockRejectedValueOnce(new Error('network_timeout'))
      .mockResolvedValueOnce('success');

    const result = await service.executeWithRetry(fn, { transactionId: 'txn-1' });
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('should retry on rate_limit_exceeded', async () => {
    const fn = jest
      .fn()
      .mockRejectedValueOnce(new Error('rate_limit_exceeded'))
      .mockResolvedValueOnce('done');

    const result = await service.executeWithRetry(fn);
    expect(result).toBe('done');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('should NOT retry on insufficient_funds (permanent error)', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('insufficient_funds'));
    await expect(service.executeWithRetry(fn)).rejects.toThrow('insufficient_funds');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should NOT retry on invalid_card (permanent error)', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('invalid_card'));
    await expect(service.executeWithRetry(fn)).rejects.toThrow('invalid_card');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should NOT retry on card_expired (permanent error)', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('card_expired'));
    await expect(service.executeWithRetry(fn)).rejects.toThrow('card_expired');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should exhaust 3 attempts on persistent network_timeout', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('network_timeout'));
    await expect(service.executeWithRetry(fn, { maxAttempts: 3 })).rejects.toThrow(
      'network_timeout',
    );
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('should log each retry attempt', async () => {
    const fn = jest
      .fn()
      .mockRejectedValueOnce(new Error('network_timeout'))
      .mockResolvedValueOnce('ok');

    await service.executeWithRetry(fn, { transactionId: 'txn-retry' });
    expect(loggerMock.logEvent).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'RETRY_ATTEMPT', transactionId: 'txn-retry' }),
    );
  });

  it('should log RETRY_EXHAUSTED after all attempts fail', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('network_timeout'));
    await expect(service.executeWithRetry(fn, { maxAttempts: 3 })).rejects.toThrow();
    expect(loggerMock.logEvent).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'RETRY_EXHAUSTED' }),
    );
  });
});
