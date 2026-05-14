import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { Card } from './entities/card.entity.js';
import { CreateCardDto } from './dto/create-card.dto.js';
import { EncryptionService } from '../common/services/encryption.service.js';
import { AppLoggerService } from '../logger/logger.service.js';

export interface CardMetadata {
  id: string;
  last4: string;
  expiryMonth: number;
  expiryYear: number;
  cardholderName: string;
  brand: string;
  createdAt: Date;
}

@Injectable()
export class CardsService {
  private readonly encryptionService: EncryptionService;

  constructor(
    @InjectRepository(Card)
    private readonly cardsRepository: Repository<Card>,
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
  ) {
    const key = configService.get<string>('CARD_ENCRYPTION_KEY');
    if (!key) throw new Error('CARD_ENCRYPTION_KEY is not configured');
    this.encryptionService = new EncryptionService(key);
  }

  async createCard(userId: string, dto: CreateCardDto): Promise<CardMetadata> {
    const { cardNumber, expiryMonth, expiryYear, cardholderName } = dto;
    const last4 = cardNumber.slice(-4);
    const brand = this.detectBrand(cardNumber);

    const { encrypted, iv, tag } = this.encryptionService.encrypt(cardNumber);
    const token = randomUUID();

    const card = this.cardsRepository.create({
      userId,
      token,
      panEncrypted: encrypted,
      panIv: iv,
      panTag: tag,
      last4,
      expiryMonth,
      expiryYear,
      cardholderName,
      brand,
    });

    await this.cardsRepository.save(card);

    this.logger.logEvent({
      level: 'info',
      message: 'Card added',
      eventType: 'CARD_ADDED',
      context: 'CardsService',
      userId,
    });

    return this.toMetadata(card);
  }

  async findUserCards(userId: string): Promise<CardMetadata[]> {
    const cards = await this.cardsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return cards.map((c) => this.toMetadata(c));
  }

  async softDelete(userId: string, cardId: string): Promise<void> {
    const card = await this.cardsRepository.findOne({
      where: { id: cardId },
    });
    if (!card) throw new NotFoundException('Card not found');
    if (card.userId !== userId) throw new ForbiddenException('Card does not belong to user');

    await this.cardsRepository.softDelete(cardId);
    this.logger.logEvent({
      level: 'info',
      message: 'Card deleted',
      eventType: 'CARD_DELETED',
      context: 'CardsService',
      userId,
    });
  }

  async findByToken(token: string): Promise<Card | null> {
    return this.cardsRepository.findOne({ where: { token } });
  }

  private toMetadata(card: Card): CardMetadata {
    return {
      id: card.id,
      last4: card.last4,
      expiryMonth: card.expiryMonth,
      expiryYear: card.expiryYear,
      cardholderName: card.cardholderName,
      brand: card.brand,
      createdAt: card.createdAt,
    };
  }

  private detectBrand(pan: string): string {
    if (/^4/.test(pan)) return 'VISA';
    if (/^5[1-5]/.test(pan)) return 'MASTERCARD';
    if (/^3[47]/.test(pan)) return 'AMEX';
    if (/^6(?:011|5)/.test(pan)) return 'DISCOVER';
    return 'UNKNOWN';
  }
}
