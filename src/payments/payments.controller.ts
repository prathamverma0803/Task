import {
  Controller,
  Post,
  Body,
  Headers,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiHeader,
} from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { PaymentsService } from './payments.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy.js';

interface RequestWithUser extends Request {
  user: AuthenticatedUser;
}

@ApiTags('payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, ThrottlerGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Process a payment using a card token' })
  @ApiHeader({
    name: 'X-Idempotency-Key',
    description: 'Unique key per request for idempotent payments',
    required: false,
  })
  @ApiResponse({ status: 200, description: 'Payment processed (or idempotency replay)' })
  @ApiResponse({ status: 403, description: 'Card not owned by user' })
  @ApiResponse({ status: 404, description: 'Card token not found' })
  @ApiResponse({ status: 422, description: 'Idempotency key used by different user' })
  async processPayment(
    @Request() req: RequestWithUser,
    @Body() dto: CreatePaymentDto,
    @Headers('x-idempotency-key') idempotencyKey?: string,
  ) {
    return this.paymentsService.processPayment(req.user.id, dto, idempotencyKey);
  }
}
