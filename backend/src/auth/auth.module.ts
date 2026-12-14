import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { PrismaSessionStore } from './prisma-session.store.js';
import { SessionAuth } from './session-auth.provider.js';

// Sign-in, sign-out and the current user. SessionAuth and PrismaSessionStore
// register themselves with @nestjs/authentication from their constructors.
@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [AuthService, SessionAuth, PrismaSessionStore],
})
export class AuthModule {}
