import { Body, Controller, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { minutes, Throttle } from '@nestjs/throttler';
import { type RegisterInput, registerSchema } from './users.schemas.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  // Sign-up. It does not sign the user in: the web app sends them to the
  // login screen afterwards.
  @Public()
  @Throttle({ default: { limit: 5, ttl: minutes(1) } })
  @Post()
  register(@Body({ schema: registerSchema }) input: RegisterInput) {
    return this.users.register(input);
  }
}
