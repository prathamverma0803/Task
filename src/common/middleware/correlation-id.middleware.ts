import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { asyncLocalStorage } from '../context/async-context.js';

export class CorrelationIdMiddleware {
  static middleware() {
    return (req: Request, res: Response, next: NextFunction): void => {
      const correlationId =
        (req.headers['x-correlation-id'] as string) || randomUUID();
      res.setHeader('X-Correlation-ID', correlationId);
      asyncLocalStorage.run({ correlationId }, () => {
        next();
      });
    };
  }
}
