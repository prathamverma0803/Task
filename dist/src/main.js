"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const fs = __importStar(require("fs"));
const helmet_1 = __importDefault(require("helmet"));
const app_module_js_1 = require("./app.module.js");
const global_exception_filter_js_1 = require("./common/filters/global-exception.filter.js");
const correlation_id_middleware_js_1 = require("./common/middleware/correlation-id.middleware.js");
const logger_service_js_1 = require("./logger/logger.service.js");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_js_1.AppModule, { bufferLogs: true });
    const config = app.get(config_1.ConfigService);
    const logger = app.get(logger_service_js_1.AppLoggerService);
    app.use((0, helmet_1.default)());
    app.use(correlation_id_middleware_js_1.CorrelationIdMiddleware.middleware());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    app.useGlobalFilters(new global_exception_filter_js_1.GlobalExceptionFilter(logger));
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('Payment Provider API')
        .setDescription('Production-grade payment processing REST API')
        .setVersion('1.0')
        .addBearerAuth()
        .addApiKey({ type: 'apiKey', name: 'X-Idempotency-Key', in: 'header' }, 'idempotency-key')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup('api/docs', app, document);
    if (process.env.NODE_ENV !== 'production') {
        fs.writeFileSync('./swagger-spec.json', JSON.stringify(document, null, 2));
        logger.log('Swagger spec written to ./swagger-spec.json', 'Bootstrap');
    }
    const port = config.get('PORT', 3000);
    await app.listen(port);
    logger.log(`Payment Provider API listening on port ${port}`, 'Bootstrap');
}
bootstrap();
//# sourceMappingURL=main.js.map