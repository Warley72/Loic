import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, SignInService } from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import type { LoginInput } from './auth.schemas.js';
import type { AuthUser } from './auth.types.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly signInService: SignInService,
  ) {}

  // Checks the password and starts a session; SignInService sets the session
  // cookie on the response. An unknown email and a wrong password get the
  // same answer in the same time, so the API does not reveal which emails
  // have an account: verify() checks a dummy hash when there is no user.
  async login({ email, password }: LoginInput): Promise<AuthUser> {
    const found = await this.users.findCredentials(email);
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );

    if (!found || !valid) {
      throw new UnauthorizedException('E-mail ou senha incorretos.');
    }

    const { passwordHash, ...user } = found;

    // The hashing cost was raised since this password was stored: store it
    // again at the current cost, while the password is at hand.
    if (this.passwordHasher.needsRehash(passwordHash)) {
      await this.users.updatePasswordHash(
        user.id,
        await this.passwordHasher.hash(password),
      );
    }

    await this.signInService.signIn(user.id, { method: 'password' });

    return user;
  }

  // Ends the session of this browser and clears its cookie.
  async logout(): Promise<void> {
    await this.signInService.signOut();
  }
}
