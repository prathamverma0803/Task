import { AsyncLocalStorage } from 'async_hooks';
export interface RequestContext {
    correlationId: string;
    userId?: string;
}
export declare const asyncLocalStorage: AsyncLocalStorage<RequestContext>;
