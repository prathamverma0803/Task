import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter.js';
import { CorrelationIdMiddleware } from './common/middleware/correlation-id.middleware.js';
import { AppLoggerService } from './logger/logger.service.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);
  const logger = app.get(AppLoggerService);

  // Security
  app.use(helmet());

  // Correlation ID middleware
  app.use(CorrelationIdMiddleware.middleware());

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Global filters
  app.useGlobalFilters(new GlobalExceptionFilter(logger));

  // Swagger
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Payment Provider API')
    .setDescription('Production-grade payment processing REST API')
    .setVersion('1.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'X-Idempotency-Key', in: 'header' }, 'idempotency-key')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  // Automatically output Swagger JSON for Postman imports
  if (process.env.NODE_ENV !== 'production') {
    fs.writeFileSync('./swagger-spec.json', JSON.stringify(document, null, 2));
    logger.log('Swagger spec written to ./swagger-spec.json', 'Bootstrap');
  }

  const port = config.get<number>('PORT', 3000);
  await app.listen(port);
  logger.log(`Payment Provider API listening on port ${port}`, 'Bootstrap');
}

bootstrap();
