import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { minutes, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AccountsModule } from './accounts/accounts.module.js';
import { AuthModule } from './auth/auth.module.js';
import { createValidationPipe } from './common/validation.pipe.js';
import { type Env, validateEnv } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // Limits requests per IP address. The sign-in and sign-up routes set a
    // tighter limit of their own.
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: minutes(1), limit: 120 }],
      errorMessage: 'Muitas tentativas. Aguarde um minuto e tente de novo.',
    }),
    // Registers a global guard: every route requires a signed-in user unless
    // it is marked @Public().
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        session: {
          // A session ends 14 days after the sign-in, or after 3 days
          // without use, whichever comes first.
          absoluteTtl: '14d',
          idleTtl: '3d',
          // The web app runs on another origin than the API. Only its pages
          // may sign in and send the session cookie on requests that change
          // data; the same request from any other site is refused (CSRF).
          trustedOrigins: [config.get('CORS_ORIGIN', { infer: true })],
          // Kept with each session, for a future "where you're signed in".
          metadata: (request) => ({
            ...(request.headers['user-agent'] && {
              userAgent: request.headers['user-agent'],
            }),
            ...(request.ip && { ip: request.ip }),
          }),
        },
      }),
    }),
    DatabaseModule,
    HealthModule,
    UsersModule,
    AuthModule,
    AccountsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_PIPE, useFactory: createValidationPipe },
  ],
})
export class AppModule {}
