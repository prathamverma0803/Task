import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CardsService } from './cards.service.js';
import { CreateCardDto } from './dto/create-card.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy.js';

interface RequestWithUser extends Request {
  user: AuthenticatedUser;
}

@ApiTags('cards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, ThrottlerGuard)
@Controller('cards')
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add a new card (PAN encrypted, never returned)' })
  @ApiResponse({ status: 201, description: 'Card metadata returned (no PAN, no raw token)' })
  @ApiResponse({ status: 400, description: 'Invalid card number (Luhn failed)' })
  async create(
    @Request() req: RequestWithUser,
    @Body() dto: CreateCardDto,
  ) {
    return this.cardsService.createCard(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all cards for authenticated user' })
  @ApiResponse({ status: 200, description: 'Card metadata list (no PAN, no raw token)' })
  async findAll(@Request() req: RequestWithUser) {
    return this.cardsService.findUserCards(req.user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete a card by ID' })
  @ApiResponse({ status: 204, description: 'Card deleted' })
  @ApiResponse({ status: 404, description: 'Card not found' })
  @ApiResponse({ status: 403, description: 'Card not owned by user' })
  async delete(
    @Request() req: RequestWithUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.cardsService.softDelete(req.user.id, id);
  }
}
