"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CorrelationIdMiddleware = void 0;
const crypto_1 = require("crypto");
const async_context_js_1 = require("../context/async-context.js");
class CorrelationIdMiddleware {
    static middleware() {
        return (req, res, next) => {
            const correlationId = req.headers['x-correlation-id'] || (0, crypto_1.randomUUID)();
            res.setHeader('X-Correlation-ID', correlationId);
            async_context_js_1.asyncLocalStorage.run({ correlationId }, () => {
                next();
            });
        };
    }
}
exports.CorrelationIdMiddleware = CorrelationIdMiddleware;
//# sourceMappingURL=correlation-id.middleware.js.map