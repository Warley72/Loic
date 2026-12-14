import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type MfaState,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import './auth.types.js';

const withUser = {
  user: { select: { id: true, name: true, email: true } },
} satisfies Prisma.SessionInclude;

type SessionRow = Prisma.SessionGetPayload<object>;
type SessionRowWithUser = Prisma.SessionGetPayload<{
  include: typeof withUser;
}>;

// Keeps sessions in PostgreSQL, so they survive a restart and work with more
// than one instance of the API. Each method follows the rule written on
// SessionStore in @nestjs/authentication; the ones that matter for safety
// are single conditional statements, never a read followed by a write.
@Injectable()
export class PrismaSessionStore implements SessionStore {
  constructor(
    private readonly prisma: PrismaService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  // Reads the user in the same query, so an authenticated request costs one
  // read instead of two.
  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row = await this.prisma.session.findUnique({
      where: { id },
      include: withUser,
    });

    return row ? { ...toRecord(row), extra: { user: row.user } } : undefined;
  }

  async createSession(record: SessionRecord): Promise<void> {
    await this.prisma.session.create({
      data: {
        id: record.id,
        userId: record.userId,
        createdAt: record.createdAt,
        expiresAt: record.expiresAt,
        lastActiveAt: record.lastActiveAt,
        mfa: record.mfa,
        metadata: record.metadata as Prisma.InputJsonObject | undefined,
      },
    });

    // Keeps the table bounded: drops the sessions that expired before this
    // one started. The clock is the record's, not the database's.
    await this.prisma.session.deleteMany({
      where: { expiresAt: { lte: record.createdAt } },
    });
  }

  // Only forward and only if the row still exists, in one statement: a
  // request that read the session before a sign-out must not bring it back.
  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id, lastActiveAt: { lt: lastActiveAt } },
      data: { lastActiveAt },
    });
  }

  // Resolves whether this call deleted the row: of two concurrent deletes,
  // only one gets true.
  async deleteSession(id: string): Promise<boolean> {
    const { count } = await this.prisma.session.deleteMany({ where: { id } });

    return count === 1;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.prisma.session.findMany({ where: { userId } });

    return rows.map(toRecord);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { userId } });
  }
}

// Optional fields are left out when empty: the contract wants them absent,
// never null.
function toRecord(row: SessionRow | SessionRowWithUser): SessionRecord {
  return {
    id: row.id,
    userId: row.userId,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    lastActiveAt: row.lastActiveAt,
    ...(row.mfa !== null && { mfa: row.mfa as MfaState }),
    ...(row.metadata !== null && {
      metadata: row.metadata as Record<string, unknown>,
    }),
  };
}
