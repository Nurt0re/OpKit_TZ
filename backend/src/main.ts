// src/main.ts
// WHY: Centralize all global config here — pipes, filters, interceptors.
// ValidationPipe at global level ensures every DTO is validated automatically.
// whitelist:true strips unknown properties — prevents mass assignment attacks.

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { GlobalHttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // WHY: CORS is configured here, not in individual controllers.
  // In production, replace '*' with explicit allowed origins.
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    credentials: true,
  });

  // WHY: Global prefix keeps REST routes organized.
  // Socket.IO namespace is handled separately in the gateway.
  app.setGlobalPrefix('api');

  // WHY: whitelist removes extra fields silently (no error), forbidNonWhitelisted
  // would throw — whitelist-only is friendlier and still safe.
  // transform:true means NestJS automatically instantiates DTO classes,
  // enabling class-transformer decorators (@Type, @Exclude, etc.)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // WHY: Register after pipes — filter catches validation errors too.
  // Order matters: pipes run first, then filters catch whatever they throw.
  app.useGlobalFilters(new GlobalHttpExceptionFilter());

  const port = process.env.PORT ?? 3001;
  await app.listen(port);
  logger.log(`Application running on http://localhost:${port}/api`);
  logger.log(`WebSocket available on ws://localhost:${port}`);
}

bootstrap();
