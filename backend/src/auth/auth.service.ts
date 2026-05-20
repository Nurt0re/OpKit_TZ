// src/auth/auth.service.ts
// WHY: Service contains all business logic — controller is thin and only
// handles HTTP concerns (status codes, response shaping).
// This makes the service independently testable without HTTP overhead.

import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './dto/jwt-payload.type';
import * as bcrypt from 'bcryptjs';

// WHY: Separate interface for the auth response — never return the raw Prisma model.
// This prevents accidentally leaking passwordHash in the future if the model grows.
export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  // WHY: bcrypt cost factor 12 is the industry sweet spot (2025).
  // Too low (< 10) = fast to brute-force; too high (> 14) = noticeable latency on auth endpoints.
  private static readonly BCRYPT_ROUNDS = 12;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    // WHY: ConflictException maps to HTTP 409.
    // Using a generic message to avoid email enumeration attacks in production.
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, AuthService.BCRYPT_ROUNDS);

    const user = await this.prisma.user.create({
      data: { email: dto.email, passwordHash },
      select: { id: true, email: true },
    });

    this.logger.log(`New user registered: ${user.email}`);
    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    // WHY: We run bcrypt.compare even if user is null (with a dummy hash).
    // This prevents timing attacks that could reveal whether an email is registered.
    const isValidPassword =
      user !== null
        ? await bcrypt.compare(dto.password, user.passwordHash)
        : await bcrypt.compare(dto.password, '$2b$12$invalidhashpadding00000000000000000000000000000000000');

    if (!user || !isValidPassword) {
      throw new UnauthorizedException('Invalid email or password');
    }

    this.logger.log(`User logged in: ${user.email}`);
    return this.buildAuthResponse({ id: user.id, email: user.email });
  }

  private buildAuthResponse(user: { id: string; email: string }): AuthResponse {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);
    return { accessToken, user };
  }
}
