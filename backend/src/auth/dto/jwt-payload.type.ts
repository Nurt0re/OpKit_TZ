// src/auth/dto/jwt-payload.type.ts
// WHY: Explicit type for JWT payload prevents subtle bugs where
// you'd accidentally put sensitive data (passwordHash) into the token.
// Keep payload minimal — only what guards need to identify the user.

export interface JwtPayload {
  sub: string; // user UUID — 'sub' is the OIDC standard claim
  email: string;
}

// WHY: Separate type for the authenticated request user.
// Guards attach this to request.user after verifying the JWT.
export interface AuthenticatedUser {
  id: string;
  email: string;
}
