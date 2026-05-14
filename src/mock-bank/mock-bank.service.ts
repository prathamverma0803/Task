import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '../logger/logger.service.js';
import type { BankResponse } from './interfaces/bank-response.interface.js';

interface WeightedOutcome {
  weight: number;
  outcome: () => BankResponse | never;
}

@Injectable()
export class MockBankService {
  constructor(private readonly logger: AppLoggerService) {}

  async authorize(amount: number, currency: string): Promise<BankResponse> {
    const latencyMs = 100 + Math.floor(Math.random() * 2900);

    this.logger.logEvent({
      level: 'info',
      message: `MockBank authorize called: ${amount} ${currency}, simulating ${latencyMs}ms latency`,
      eventType: 'MOCK_BANK_CALL',
      context: 'MockBankService',
    });

    await this.simulateLatency(latencyMs);

    const outcomes: WeightedOutcome[] = [
      {
        weight: 85,
        outcome: () => ({
          success: true as const,
          authCode: `AUTH-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        }),
      },
      {
        weight: 8,
        outcome: () => ({
          success: false as const,
          errorCode: 'insufficient_funds',
          message: 'Insufficient funds',
        }),
      },
      {
        weight: 2,
        outcome: () => ({
          success: false as const,
          errorCode: 'invalid_card',
          message: 'Invalid card',
        }),
      },
      {
        weight: 2,
        outcome: () => ({
          success: false as const,
          errorCode: 'card_expired',
          message: 'Card has expired',
        }),
      },
      {
        weight: 2,
        outcome: (): never => {
          throw new Error('network_timeout');
        },
      },
      {
        weight: 1,
        outcome: () => ({
          success: false as const,
          errorCode: 'rate_limit_exceeded',
          message: 'Rate limit exceeded, please retry',
        }),
      },
    ];

    const result = this.pickWeighted(outcomes);
    const response = result.outcome();

    this.logger.logEvent({
      level: 'info',
      message: `MockBank result: ${response.success ? 'success' : response.errorCode}`,
      eventType: 'MOCK_BANK_RESULT',
      context: 'MockBankService',
    });

    return response;
  }

  private pickWeighted(outcomes: WeightedOutcome[]): WeightedOutcome {
    const totalWeight = outcomes.reduce((sum, o) => sum + o.weight, 0);
    let rand = Math.random() * totalWeight;
    for (const outcome of outcomes) {
      rand -= outcome.weight;
      if (rand <= 0) return outcome;
    }
    return outcomes[outcomes.length - 1];
  }

  private simulateLatency(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
