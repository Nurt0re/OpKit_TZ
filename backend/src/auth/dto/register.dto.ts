// src/auth/dto/register.dto.ts
import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Provide a valid email address' })
  email: string;

  // WHY: MinLength 8 is a baseline security requirement.
  // In production, add @Matches for password complexity rules.
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(72, { message: 'Password must not exceed 72 characters' })
  // bcrypt silently truncates at 72 bytes — cap explicitly
  password: string;
}
