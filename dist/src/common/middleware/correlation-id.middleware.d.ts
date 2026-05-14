import { Request, Response, NextFunction } from 'express';
export declare class CorrelationIdMiddleware {
    static middleware(): (req: Request, res: Response, next: NextFunction) => void;
}
