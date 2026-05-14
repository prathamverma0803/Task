import { Module } from '@nestjs/common';
import { MockBankService } from './mock-bank.service.js';

@Module({
  providers: [MockBankService],
  exports: [MockBankService],
})
export class MockBankModule {}
