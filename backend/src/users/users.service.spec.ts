import { ConflictException } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { DEFAULT_CATEGORIES } from './default-categories.js';
import { registerSchema } from './users.schemas.js';
import { UsersService } from './users.service.js';

describe('UsersService.register', () => {
  const hasher = new PasswordHasher({ logN: 10 });
  const input = {
    name: 'Maria',
    email: 'maria@example.com',
    password: 'correct horse',
  };

  const userCreate = vi.fn();
  const categoryCreateMany = vi.fn();
  // Runs the callback like prisma.$transaction, with the two calls it makes.
  const transaction = vi.fn((run: (tx: unknown) => unknown) =>
    run({
      user: { create: userCreate },
      category: { createMany: categoryCreateMany },
    }),
  );
  let service: UsersService;

  beforeEach(() => {
    vi.clearAllMocks();
    userCreate.mockResolvedValue({
      id: 'user-1',
      name: input.name,
      email: input.email,
    });
    service = new UsersService(
      { $transaction: transaction } as unknown as PrismaService,
      hasher,
    );
  });

  it('stores a hash of the password, never the password', async () => {
    await service.register(input);

    const { data } = userCreate.mock.calls[0][0] as {
      data: { passwordHash: string };
    };
    expect(data.passwordHash).not.toContain(input.password);
    await expect(
      hasher.verify(input.password, data.passwordHash),
    ).resolves.toBe(true);
  });

  it('gives the new user their own copy of the default categories', async () => {
    const user = await service.register(input);

    expect(user).toEqual({ id: 'user-1', name: 'Maria', email: input.email });
    const { data } = categoryCreateMany.mock.calls[0][0] as {
      data: { userId: string; isDefault: boolean }[];
    };
    expect(data).toHaveLength(DEFAULT_CATEGORIES.length);
    expect(data.every((c) => c.userId === 'user-1' && c.isDefault)).toBe(true);
  });

  it('answers 409 when the email is already registered', async () => {
    userCreate.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    await expect(service.register(input)).rejects.toThrow(ConflictException);
    expect(categoryCreateMany).not.toHaveBeenCalled();
  });

  it('does not hide other database errors', async () => {
    userCreate.mockRejectedValue(new Error('connection refused'));

    await expect(service.register(input)).rejects.toThrow('connection refused');
  });
});

describe('registerSchema', () => {
  it('trims and lowercases the email, and trims the name', () => {
    expect(
      registerSchema.parse({
        name: '  Maria  ',
        email: '  Maria@Example.COM ',
        password: 'correct horse',
      }),
    ).toEqual({
      name: 'Maria',
      email: 'maria@example.com',
      password: 'correct horse',
    });
  });

  it('refuses a password shorter than 8 characters', () => {
    const result = registerSchema.safeParse({
      name: 'Maria',
      email: 'maria@example.com',
      password: '1234567',
    });

    expect(result.success).toBe(false);
  });

  it('does not trim the password', () => {
    const { password } = registerSchema.parse({
      name: 'Maria',
      email: 'maria@example.com',
      password: '  spaces  ',
    });

    expect(password).toBe('  spaces  ');
  });
});
