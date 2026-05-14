import { BadRequestException } from '@nestjs/common';
import { StateMachineService } from '../../src/payments/services/state-machine.service';
import { TransactionStatus } from '../../src/payments/enums/transaction-status.enum';
import { Transaction } from '../../src/payments/entities/transaction.entity';
import { AppLoggerService } from '../../src/logger/logger.service';

describe('StateMachineService', () => {
  let service: StateMachineService;
  let transactionRepoMock: { save: jest.Mock };
  let historyRepoMock: { create: jest.Mock; save: jest.Mock };
  let loggerMock: jest.Mocked<AppLoggerService>;

  beforeEach(() => {
    transactionRepoMock = { save: jest.fn().mockImplementation((t) => Promise.resolve(t)) };
    historyRepoMock = {
      create: jest.fn().mockImplementation((data) => data),
      save: jest.fn().mockResolvedValue({}),
    };
    loggerMock = {
      logEvent: jest.fn(),
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    } as unknown as jest.Mocked<AppLoggerService>;

    service = new StateMachineService(
      transactionRepoMock as any,
      historyRepoMock as any,
      loggerMock,
    );
  });

  function makeTransaction(status: TransactionStatus): Transaction {
    return { id: 'txn-1', status } as Transaction;
  }

  describe('valid transitions', () => {
    const validTransitions: [TransactionStatus, TransactionStatus][] = [
      [TransactionStatus.INITIATED, TransactionStatus.PROCESSING],
      [TransactionStatus.PROCESSING, TransactionStatus.AUTHORIZED],
      [TransactionStatus.PROCESSING, TransactionStatus.FAILED],
      [TransactionStatus.PROCESSING, TransactionStatus.RETRYING],
      [TransactionStatus.AUTHORIZED, TransactionStatus.CAPTURED],
      [TransactionStatus.RETRYING, TransactionStatus.PROCESSING],
      [TransactionStatus.RETRYING, TransactionStatus.FAILED],
    ];

    test.each(validTransitions)(
      '%s → %s should succeed',
      async (from, to) => {
        const txn = makeTransaction(from);
        const result = await service.transition(txn, to);
        expect(result.status).toBe(to);
        expect(transactionRepoMock.save).toHaveBeenCalled();
        expect(historyRepoMock.save).toHaveBeenCalled();
      },
    );
  });

  describe('invalid transitions', () => {
    const invalidTransitions: [TransactionStatus, TransactionStatus][] = [
      [TransactionStatus.INITIATED, TransactionStatus.CAPTURED],
      [TransactionStatus.INITIATED, TransactionStatus.FAILED],
      [TransactionStatus.CAPTURED, TransactionStatus.PROCESSING],
      [TransactionStatus.FAILED, TransactionStatus.AUTHORIZED],
      [TransactionStatus.AUTHORIZED, TransactionStatus.INITIATED],
      [TransactionStatus.PROCESSING, TransactionStatus.INITIATED],
    ];

    test.each(invalidTransitions)(
      '%s → %s should throw BadRequestException',
      async (from, to) => {
        const txn = makeTransaction(from);
        await expect(service.transition(txn, to)).rejects.toThrow(
          BadRequestException,
        );
      },
    );
  });

  describe('isValidTransition', () => {
    it('should return true for valid transitions', () => {
      expect(
        service.isValidTransition(TransactionStatus.INITIATED, TransactionStatus.PROCESSING),
      ).toBe(true);
    });

    it('should return false for invalid transitions', () => {
      expect(
        service.isValidTransition(TransactionStatus.CAPTURED, TransactionStatus.INITIATED),
      ).toBe(false);
    });
  });
});
