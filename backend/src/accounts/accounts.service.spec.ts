import { ConflictException, NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../database/prisma.service.js';
import { type Account, Prisma } from '../generated/prisma/client.js';
import {
  createAccountSchema,
  updateAccountSchema,
} from './accounts.schemas.js';
import { AccountsService } from './accounts.service.js';

const USER = 'user-1';

function account(overrides: Partial<Account> = {}): Account {
  return {
    id: 'account-1',
    userId: USER,
    name: 'Nubank',
    institution: 'Nu Pagamentos',
    type: 'CHECKING',
    currency: 'BRL',
    initialBalance: new Prisma.Decimal('1000.00'),
    lastDigits: '4821',
    archivedAt: null,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    ...overrides,
  };
}

const sum = (accountId: string, type: string, amount: string) => ({
  accountId,
  type,
  _sum: { amount: new Prisma.Decimal(amount) },
});

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError('database error', {
    code,
    clientVersion: 'test',
  });
}

describe('AccountsService', () => {
  const findMany = vi.fn();
  const findFirst = vi.fn();
  const update = vi.fn();
  const remove = vi.fn();
  const groupBy = vi.fn();
  let service: AccountsService;

  beforeEach(() => {
    vi.resetAllMocks();
    groupBy.mockResolvedValue([]);
    service = new AccountsService({
      account: { findMany, findFirst, update, delete: remove },
      transaction: { groupBy },
    } as unknown as PrismaService);
  });

  describe('balance', () => {
    it('adds what came in and subtracts what went out of the opening balance', async () => {
      findFirst.mockResolvedValue(account());
      groupBy.mockResolvedValue([
        sum('account-1', 'INCOME', '2500.00'),
        sum('account-1', 'EXPENSE', '300.10'),
        sum('account-1', 'TRANSFER_IN', '50.00'),
        sum('account-1', 'TRANSFER_OUT', '200.20'),
      ]);

      const result = await service.get(USER, 'account-1');

      // 1000.00 + 2500.00 - 300.10 + 50.00 - 200.20
      expect(result.balance).toBe('3049.70');
      expect(result.initialBalance).toBe('1000.00');
    });

    it('does the arithmetic in decimal, with no floating point error', async () => {
      findFirst.mockResolvedValue(
        account({ initialBalance: new Prisma.Decimal('0.10') }),
      );
      groupBy.mockResolvedValue([sum('account-1', 'INCOME', '0.20')]);

      // In floating point 0.1 + 0.2 is 0.30000000000000004.
      await expect(service.get(USER, 'account-1')).resolves.toMatchObject({
        balance: '0.30',
      });
    });

    it('can go negative', async () => {
      findFirst.mockResolvedValue(
        account({ initialBalance: new Prisma.Decimal('100.00') }),
      );
      groupBy.mockResolvedValue([sum('account-1', 'EXPENSE', '250.00')]);

      await expect(service.get(USER, 'account-1')).resolves.toMatchObject({
        balance: '-150.00',
      });
    });

    it('counts only posted transactions of this user', async () => {
      findFirst.mockResolvedValue(account());

      await service.get(USER, 'account-1');

      expect(groupBy).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId: USER,
            accountId: { in: ['account-1'] },
            status: 'POSTED',
          },
        }),
      );
    });
  });

  describe('list', () => {
    it('totals the accounts in use and leaves the archived ones out', async () => {
      findMany.mockResolvedValue([
        account({ id: 'a', initialBalance: new Prisma.Decimal('8240.00') }),
        account({ id: 'b', initialBalance: new Prisma.Decimal('4300.00') }),
        account({
          id: 'c',
          initialBalance: new Prisma.Decimal('999.00'),
          archivedAt: new Date(),
        }),
      ]);
      groupBy.mockResolvedValue([sum('a', 'EXPENSE', '40.00')]);

      const result = await service.list(USER, { status: 'all' });

      expect(result.accounts.map((a) => a.balance)).toEqual([
        '8200.00',
        '4300.00',
        '999.00',
      ]);
      expect(result.totalBalance).toBe('12500.00');
    });

    it('asks only for the user’s accounts, filtered by status', async () => {
      findMany.mockResolvedValue([]);

      await service.list(USER, { status: 'active' });
      await service.list(USER, { status: 'archived' });
      await service.list(USER, { status: 'all' });

      const wheres = findMany.mock.calls.map(
        ([args]) => (args as { where: unknown }).where,
      );
      expect(wheres).toEqual([
        { userId: USER, archivedAt: null },
        { userId: USER, archivedAt: { not: null } },
        { userId: USER },
      ]);
    });

    it('answers zero and runs no balance query when there are no accounts', async () => {
      findMany.mockResolvedValue([]);

      await expect(service.list(USER, { status: 'active' })).resolves.toEqual({
        accounts: [],
        totalBalance: '0.00',
      });
      expect(groupBy).not.toHaveBeenCalled();
    });
  });

  describe('ownership', () => {
    it('answers 404 for an account that is not the user’s', async () => {
      findFirst.mockResolvedValue(null);

      await expect(service.get(USER, 'account-1')).rejects.toThrow(
        NotFoundException,
      );
      expect(findFirst).toHaveBeenCalledWith({
        where: { id: 'account-1', userId: USER },
      });
    });

    it('updates and deletes only with the user’s id in the where clause', async () => {
      update.mockResolvedValue(account());

      await service.update(USER, 'account-1', { name: 'Novo nome' });
      await service.remove(USER, 'account-1');

      const where = { id: 'account-1', userId: USER };
      expect(update).toHaveBeenCalledWith({
        where,
        data: { name: 'Novo nome' },
      });
      expect(remove).toHaveBeenCalledWith({ where });
    });

    it('answers 404 when the update or the delete finds no such account', async () => {
      update.mockRejectedValue(prismaError('P2025'));
      remove.mockRejectedValue(prismaError('P2025'));

      await expect(
        service.update(USER, 'account-1', { name: 'x' }),
      ).rejects.toThrow(NotFoundException);
      await expect(service.remove(USER, 'account-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('answers 409 when the account has transactions', async () => {
      remove.mockRejectedValue(prismaError('P2003'));

      await expect(service.remove(USER, 'account-1')).rejects.toThrow(
        ConflictException,
      );
    });

    it('does not hide other database errors', async () => {
      remove.mockRejectedValue(new Error('connection refused'));

      await expect(service.remove(USER, 'account-1')).rejects.toThrow(
        'connection refused',
      );
    });
  });
});

describe('account schemas', () => {
  const valid = { name: 'Nubank', type: 'CHECKING' };

  it('accepts money only as a decimal string with up to two places', () => {
    const parse = (initialBalance: unknown) =>
      createAccountSchema.safeParse({ ...valid, initialBalance }).success;

    expect(parse('1200.50')).toBe(true);
    expect(parse('-300')).toBe(true);
    expect(parse('0.1')).toBe(true);
    expect(parse(1200.5)).toBe(false);
    expect(parse('1200.505')).toBe(false);
    expect(parse('1,200.50')).toBe(false);
    expect(parse('1e3')).toBe(false);
    expect(parse('')).toBe(false);
    expect(parse('1234567890123.00')).toBe(false);
  });

  it('refuses an unknown account type and a wrong number of last digits', () => {
    expect(
      createAccountSchema.safeParse({ ...valid, type: 'CREDIT' }).success,
    ).toBe(false);
    expect(
      createAccountSchema.safeParse({ ...valid, lastDigits: '12345' }).success,
    ).toBe(false);
    expect(
      createAccountSchema.safeParse({ ...valid, lastDigits: '4821' }).success,
    ).toBe(true);
  });

  it('drops fields the API does not accept, such as the owner and the currency', () => {
    expect(
      createAccountSchema.parse({
        ...valid,
        userId: 'someone-else',
        currency: 'USD',
        archivedAt: null,
      }),
    ).toEqual(valid);
  });

  it('requires at least one field on an update, and lets null clear a detail', () => {
    expect(updateAccountSchema.safeParse({}).success).toBe(false);
    expect(updateAccountSchema.safeParse({ userId: 'x' }).success).toBe(false);
    expect(updateAccountSchema.parse({ institution: null })).toEqual({
      institution: null,
    });
  });
});
