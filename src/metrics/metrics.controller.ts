import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MetricsService } from './metrics.service.js';

@ApiTags('metrics')
@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get payment system metrics (no auth required)' })
  @ApiResponse({
    status: 200,
    description: 'Metrics snapshot from the transactions table',
    schema: {
      example: {
        totalTransactions: 1000,
        successRate: 0.85,
        averageResponseTimeMs: 1500,
        byStatus: {
          INITIATED: 5,
          PROCESSING: 10,
          AUTHORIZED: 20,
          CAPTURED: 850,
          FAILED: 100,
          RETRYING: 15,
        },
        last24hTransactions: 200,
      },
    },
  })
  getMetrics() {
    return this.metricsService.getMetrics();
  }
}
