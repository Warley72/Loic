import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { toMoneyString } from '../common/money.js';
import { isPrismaError, PrismaErrorCode } from '../database/prisma-errors.js';
import { PrismaService } from '../database/prisma.service.js';
import {
  type Account,
  Prisma,
  TransactionStatus,
  TransactionType,
} from '../generated/prisma/client.js';
import type {
  CreateAccountInput,
  ListAccountsQuery,
  UpdateAccountInput,
} from './accounts.schemas.js';

// An account as the API returns it. Amounts are decimal strings.
export interface AccountResponse {
  id: string;
  name: string;
  institution: string | null;
  type: Account['type'];
  currency: string;
  lastDigits: string | null;
  initialBalance: string;
  // Computed on every read, never stored.
  balance: string;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AccountListResponse {
  accounts: AccountResponse[];
  // Sum of the balances of the accounts in use. Archived accounts are left
  // out, even when the list includes them.
  totalBalance: string;
}

// Every query filters by the user's id in its `where`, so an account of
// another user is indistinguishable from one that does not exist: 404.
@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    userId: string,
    { status }: ListAccountsQuery,
  ): Promise<AccountListResponse> {
    const accounts = await this.prisma.account.findMany({
      where: {
        userId,
        ...(status === 'active' && { archivedAt: null }),
        ...(status === 'archived' && { archivedAt: { not: null } }),
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    const balances = await this.balances(userId, accounts);

    const total = accounts
      .filter((account) => account.archivedAt === null)
      .reduce(
        (sum, account) => sum.plus(balances.get(account.id)!),
        new Prisma.Decimal(0),
      );

    return {
      accounts: accounts.map((account) =>
        toResponse(account, balances.get(account.id)!),
      ),
      totalBalance: toMoneyString(total),
    };
  }

  async get(userId: string, id: string): Promise<AccountResponse> {
    return this.withBalance(userId, await this.find(userId, id));
  }

  async create(
    userId: string,
    input: CreateAccountInput,
  ): Promise<AccountResponse> {
    const account = await this.prisma.account.create({
      data: { ...input, userId },
    });

    // A new account has no transactions: its balance is the opening one.
    return toResponse(account, account.initialBalance);
  }

  async update(
    userId: string,
    id: string,
    input: UpdateAccountInput,
  ): Promise<AccountResponse> {
    try {
      const account = await this.prisma.account.update({
        where: { id, userId },
        data: input,
      });

      return await this.withBalance(userId, account);
    } catch (error) {
      throw notFoundOr(error);
    }
  }

  // Archiving takes the account out of the lists and of the total, and keeps
  // its transactions. Archiving twice keeps the first date.
  async archive(userId: string, id: string): Promise<AccountResponse> {
    await this.prisma.account.updateMany({
      where: { id, userId, archivedAt: null },
      data: { archivedAt: new Date() },
    });

    return this.get(userId, id);
  }

  async unarchive(userId: string, id: string): Promise<AccountResponse> {
    await this.prisma.account.updateMany({
      where: { id, userId, archivedAt: { not: null } },
      data: { archivedAt: null },
    });

    return this.get(userId, id);
  }

  // Only an account without transactions can be deleted (one created by
  // mistake). The foreign key from transactions decides, in the same
  // statement as the delete, so a transaction added meanwhile is never lost.
  async remove(userId: string, id: string): Promise<void> {
    try {
      await this.prisma.account.delete({ where: { id, userId } });
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.ForeignKeyViolation)) {
        throw new ConflictException(
          'Esta conta tem lançamentos e não pode ser excluída. Arquive a conta para tirá-la das listas.',
        );
      }

      throw notFoundOr(error);
    }
  }

  private async find(userId: string, id: string): Promise<Account> {
    const account = await this.prisma.account.findFirst({
      where: { id, userId },
    });

    if (!account) {
      throw accountNotFound();
    }

    return account;
  }

  private async withBalance(
    userId: string,
    account: Account,
  ): Promise<AccountResponse> {
    const balances = await this.balances(userId, [account]);

    return toResponse(account, balances.get(account.id)!);
  }

  // Balance = opening balance + what came in - what went out, in one query
  // for all the accounts given. Pending transactions (reported by the bank
  // but not settled, so they may still change) are not counted.
  private async balances(
    userId: string,
    accounts: Account[],
  ): Promise<Map<string, Prisma.Decimal>> {
    const balances = new Map(
      accounts.map((account) => [account.id, account.initialBalance]),
    );

    if (accounts.length === 0) {
      return balances;
    }

    const movements = await this.prisma.transaction.groupBy({
      by: ['accountId', 'type'],
      where: {
        userId,
        accountId: { in: accounts.map((account) => account.id) },
        status: TransactionStatus.POSTED,
      },
      _sum: { amount: true },
    });

    for (const { accountId, type, _sum } of movements) {
      if (accountId === null || _sum.amount === null) {
        continue;
      }

      const balance = balances.get(accountId)!;
      balances.set(
        accountId,
        isIncoming(type)
          ? balance.plus(_sum.amount)
          : balance.minus(_sum.amount),
      );
    }

    return balances;
  }
}

// Amounts are always positive; the type gives the direction.
function isIncoming(type: TransactionType): boolean {
  return (
    type === TransactionType.INCOME || type === TransactionType.TRANSFER_IN
  );
}

function toResponse(
  account: Account,
  balance: Prisma.Decimal,
): AccountResponse {
  return {
    id: account.id,
    name: account.name,
    institution: account.institution,
    type: account.type,
    currency: account.currency,
    lastDigits: account.lastDigits,
    initialBalance: toMoneyString(account.initialBalance),
    balance: toMoneyString(balance),
    archivedAt: account.archivedAt,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
  };
}

function accountNotFound() {
  return new NotFoundException('Conta não encontrada.');
}

// Turns "no such row for this user" into a 404 and leaves other errors as
// they are.
function notFoundOr(error: unknown) {
  return isPrismaError(error, PrismaErrorCode.NotFound)
    ? accountNotFound()
    : error;
}
