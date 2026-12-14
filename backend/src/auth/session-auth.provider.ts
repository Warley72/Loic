import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import type { AuthUser } from './auth.types.js';

// Turns the session cookie of a request into its user. Registered with the
// module's global guard, which then requires a signed-in user on every route
// not marked @Public().
@Injectable()
export class SessionAuth extends SessionCookieProvider<AuthUser> {
  constructor(
    private readonly users: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  // The store reads the user along with the session; the lookup is the
  // fallback for a store that does not. No user (deleted) ends the session.
  protected validate(session: SessionRecord) {
    return session.extra?.user ?? this.users.findById(session.userId);
  }
}
