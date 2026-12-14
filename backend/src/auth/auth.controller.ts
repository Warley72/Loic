import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { minutes, Throttle } from '@nestjs/throttler';
import { type LoginInput, loginSchema } from './auth.schemas.js';
import { AuthService } from './auth.service.js';
import type { AuthUser } from './auth.types.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  // The session comes back as an HttpOnly cookie, which page scripts cannot
  // read. Limited per IP address to slow down password guessing.
  @Public()
  @Throttle({ default: { limit: 5, ttl: minutes(1) } })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body({ schema: loginSchema }) input: LoginInput) {
    return { user: await this.auth.login(input) };
  }

  // Public so it also answers when the session has already expired: either
  // way the browser ends up signed out.
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout() {
    await this.auth.logout();
  }

  // Who is signed in. 401 without a live session.
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return { user };
  }
}
