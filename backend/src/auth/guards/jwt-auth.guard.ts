// src/auth/guards/jwt-auth.guard.ts
// WHY: A dedicated guard class (rather than using AuthGuard directly in controllers)
// lets us add custom logic later: audit logging, rate limiting checks, etc.
// It also gives a clear name to attach with @UseGuards(JwtAuthGuard).

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
