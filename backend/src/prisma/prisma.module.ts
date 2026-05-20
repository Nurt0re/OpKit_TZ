// src/prisma/prisma.module.ts
// WHY: Global module so PrismaService can be injected in any module
// without explicitly importing PrismaModule each time.

import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
