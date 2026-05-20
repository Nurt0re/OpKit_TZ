// src/prisma/prisma.service.ts
// WHY: Wrapping PrismaClient in a NestJS service lets us:
// 1. Hook into lifecycle events (onModuleInit for connect, onModuleDestroy for disconnect)
// 2. Inject it anywhere via DI — no global singletons
// 3. Easily mock in tests

import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Database connection established');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
