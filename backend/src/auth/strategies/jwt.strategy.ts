// src/auth/strategies/jwt.strategy.ts
// WHY: Passport strategies decouple auth mechanism from business logic.
// Swapping JWT for another scheme (OAuth, API keys) only touches this file.
// The strategy validates the token and returns the user — guards decide if route is accessible.

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtPayload, AuthenticatedUser } from '../dto/jwt-payload.type';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      // WHY: Bearer token from Authorization header is the standard.
      // Cookie-based auth would use fromExtractors — different tradeoffs for XSS vs CSRF.
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // WHY: We query the DB here to ensure the user still exists.
  // Without this, a deleted user could still make requests with a valid token
  // until it expires. Trade-off: extra DB query per request.
  // At scale, use Redis to store invalidated tokens (token blacklist) instead.
  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true },
    });

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return user;
  }
}
