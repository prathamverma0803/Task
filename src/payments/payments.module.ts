import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity.js';
import { TransactionHistory } from './entities/transaction-history.entity.js';
import { PaymentsService } from './payments.service.js';
import { PaymentsController } from './payments.controller.js';
import { StateMachineService } from './services/state-machine.service.js';
import { RetryService } from './services/retry.service.js';
import { CardsModule } from '../cards/cards.module.js';
import { MockBankModule } from '../mock-bank/mock-bank.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction, TransactionHistory]),
    CardsModule,
    MockBankModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService, StateMachineService, RetryService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
