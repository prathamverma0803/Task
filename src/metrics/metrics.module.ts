import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transaction } from '../payments/entities/transaction.entity.js';
import { MetricsService } from './metrics.service.js';
import { MetricsController } from './metrics.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Transaction])],
  controllers: [MetricsController],
  providers: [MetricsService],
})
export class MetricsModule {}
