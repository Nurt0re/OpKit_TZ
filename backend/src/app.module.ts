// src/app.module.ts
// WHY: Root module wires everything together.
// ConfigModule is global so env vars are accessible anywhere without re-importing.
// Each feature module is self-contained and imported here.

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { WebsocketModule } from './websocket/websocket.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    TasksModule,
    WebsocketModule,
  ],
})
export class AppModule {}
