import { CardsService } from './cards.service.js';
import { CreateCardDto } from './dto/create-card.dto.js';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy.js';
interface RequestWithUser extends Request {
    user: AuthenticatedUser;
}
export declare class CardsController {
    private readonly cardsService;
    constructor(cardsService: CardsService);
    create(req: RequestWithUser, dto: CreateCardDto): Promise<import("./cards.service.js").CardMetadata>;
    findAll(req: RequestWithUser): Promise<import("./cards.service.js").CardMetadata[]>;
    delete(req: RequestWithUser, id: string): Promise<void>;
}
export {};
