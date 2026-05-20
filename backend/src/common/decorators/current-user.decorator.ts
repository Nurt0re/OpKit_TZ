// src/common/decorators/current-user.decorator.ts
// WHY: @CurrentUser() is cleaner than manually pulling request.user in every handler.
// It's also type-safe — the return type is AuthenticatedUser, not unknown.
// This pattern is standard in production NestJS codebases.

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { AuthenticatedUser } from '../../auth/dto/jwt-payload.type';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest<Request & { user: AuthenticatedUser }>();
    return request.user;
  },
);
