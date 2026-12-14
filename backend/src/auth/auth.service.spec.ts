import { UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, type SignInService } from '@nestjs/authentication';
import type { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  // The cheapest scrypt cost: the tests check the logic, not the hashing.
  const hasher = new PasswordHasher({ logN: 10 });
  const user = { id: 'user-1', name: 'Maria', email: 'maria@example.com' };

  const findCredentials = vi.fn();
  const updatePasswordHash = vi.fn();
  const signIn = vi.fn();
  const signOut = vi.fn();
  let service: AuthService;

  beforeEach(async () => {
    vi.resetAllMocks();
    findCredentials.mockResolvedValue({
      ...user,
      passwordHash: await hasher.hash('correct horse'),
    });

    service = new AuthService(
      { findCredentials, updatePasswordHash } as unknown as UsersService,
      hasher,
      { signIn, signOut } as unknown as SignInService,
    );
  });

  it('starts a session and returns the user without the password hash', async () => {
    await expect(
      service.login({ email: user.email, password: 'correct horse' }),
    ).resolves.toEqual(user);

    expect(signIn).toHaveBeenCalledWith(user.id, { method: 'password' });
    expect(updatePasswordHash).not.toHaveBeenCalled();
  });

  it('refuses a wrong password and starts no session', async () => {
    await expect(
      service.login({ email: user.email, password: 'wrong password' }),
    ).rejects.toThrow(UnauthorizedException);

    expect(signIn).not.toHaveBeenCalled();
  });

  it('answers an unknown email like a wrong password, and still does the hashing work', async () => {
    findCredentials.mockResolvedValue(null);
    const verify = vi.spyOn(hasher, 'verify');

    await expect(
      service.login({ email: 'nobody@example.com', password: 'correct horse' }),
    ).rejects.toThrow('E-mail ou senha incorretos.');

    // undefined makes the hasher check a dummy hash, so the answer takes as
    // long as for a registered email.
    expect(verify).toHaveBeenCalledWith('correct horse', undefined);
    expect(signIn).not.toHaveBeenCalled();
    verify.mockRestore();
  });

  it('stores the password again when the hashing cost was raised', async () => {
    const stronger = new PasswordHasher({ logN: 11 });
    service = new AuthService(
      { findCredentials, updatePasswordHash } as unknown as UsersService,
      stronger,
      { signIn, signOut } as unknown as SignInService,
    );

    await service.login({ email: user.email, password: 'correct horse' });

    expect(updatePasswordHash).toHaveBeenCalledTimes(1);
    const [id, newHash] = updatePasswordHash.mock.calls[0] as [string, string];
    expect(id).toBe(user.id);
    expect(stronger.needsRehash(newHash)).toBe(false);
    await expect(stronger.verify('correct horse', newHash)).resolves.toBe(true);
    expect(signIn).toHaveBeenCalled();
  });

  it('ends the session of the browser on logout', async () => {
    await service.logout();

    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
