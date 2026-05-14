import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Card } from './entities/card.entity.js';
import { CreateCardDto } from './dto/create-card.dto.js';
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
export declare class CardsService {
    private readonly cardsRepository;
    private readonly configService;
    private readonly logger;
    private readonly encryptionService;
    constructor(cardsRepository: Repository<Card>, configService: ConfigService, logger: AppLoggerService);
    createCard(userId: string, dto: CreateCardDto): Promise<CardMetadata>;
    findUserCards(userId: string): Promise<CardMetadata[]>;
    softDelete(userId: string, cardId: string): Promise<void>;
    findByToken(token: string): Promise<Card | null>;
    private toMetadata;
    private detectBrand;
}
