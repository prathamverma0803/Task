"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppLoggerService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const winston_1 = require("winston");
const async_context_js_1 = require("../common/context/async-context.js");
let AppLoggerService = class AppLoggerService {
    configService;
    winston;
    serviceName;
    constructor(configService) {
        this.configService = configService;
        this.serviceName = configService.get('SERVICE_NAME', 'payment-provider');
        const isProduction = configService.get('NODE_ENV') === 'production';
        this.winston = (0, winston_1.createLogger)({
            level: isProduction ? 'info' : 'debug',
            format: winston_1.format.combine(winston_1.format.timestamp(), winston_1.format.errors({ stack: true }), (0, winston_1.format)((info) => {
                const store = async_context_js_1.asyncLocalStorage.getStore();
                if (store?.correlationId) {
                    info['correlationId'] = store.correlationId;
                }
                if (store?.userId) {
                    info['userId'] = store.userId;
                }
                return info;
            })(), winston_1.format.json()),
            defaultMeta: { service: this.serviceName },
            transports: [new winston_1.transports.Console()],
        });
    }
    buildMeta(context, extra) {
        const store = async_context_js_1.asyncLocalStorage.getStore();
        return {
            context,
            correlationId: store?.correlationId,
            userId: store?.userId,
            ...extra,
        };
    }
    log(message, context, extra) {
        this.winston.info(message, this.buildMeta(context, extra));
    }
    error(message, trace, context, extra) {
        this.winston.error(message, this.buildMeta(context, { ...extra, errorDetails: trace }));
    }
    warn(message, context, extra) {
        this.winston.warn(message, this.buildMeta(context, extra));
    }
    debug(message, context, extra) {
        this.winston.debug(message, this.buildMeta(context, extra));
    }
    logEvent(event) {
        const { level, message, ...meta } = event;
        this.winston[level](message, { ...this.buildMeta(meta['context']), ...meta });
    }
};
exports.AppLoggerService = AppLoggerService;
exports.AppLoggerService = AppLoggerService = __decorate([
    (0, common_1.Injectable)({ scope: common_1.Scope.DEFAULT }),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AppLoggerService);
//# sourceMappingURL=logger.service.js.map