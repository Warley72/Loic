import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import { PrismaSessionStore } from '../src/auth/prisma-session.store.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { createTestPrisma, hasDatabase } from './database.js';

// The contract suite names its users `user-<uuid>` and never creates them,
// while sessions.user_id is a UUID that must exist in users. This wrapper
// bridges the two for the suite, and only that: it creates the user a
// session is about to point at and translates the id on the way in and out.
// Every query under test is PrismaSessionStore's own.
class ContractSessionStore implements SessionStore {
  readonly userIds = new Set<string>();

  constructor(
    private readonly store: PrismaSessionStore,
    private readonly prisma: PrismaService,
  ) {}

  async getSession(id: string) {
    const record = await this.store.getSession(id);

    return record && fromDatabase(record);
  }

  async createSession(record: SessionRecord) {
    const userId = toDatabase(record.userId);
    this.userIds.add(userId);
    await this.prisma.user.createMany({
      data: [
        {
          id: userId,
          name: 'Contract suite',
          email: `${userId}@contract.test`,
          passwordHash: 'not-a-hash',
        },
      ],
      skipDuplicates: true,
    });

    await this.store.createSession({ ...record, userId });
  }

  touchSession(id: string, lastActiveAt: Date) {
    return this.store.touchSession(id, lastActiveAt);
  }

  deleteSession(id: string) {
    return this.store.deleteSession(id);
  }

  async listUserSessions(userId: string) {
    const records = await this.store.listUserSessions(toDatabase(userId));

    return records.map(fromDatabase);
  }

  deleteUserSessions(userId: string) {
    return this.store.deleteUserSessions(toDatabase(userId));
  }
}

const toDatabase = (userId: string) => userId.replace(/^user-/, '');
const fromDatabase = (record: SessionRecord): SessionRecord => ({
  ...record,
  userId: `user-${record.userId}`,
});

// The rules @nestjs/authentication sets for a session store, checked on
// PostgreSQL, including the cases that race two calls against each other.
const describeWithDatabase = describe.skipIf(!hasDatabase);

describeWithDatabase('PrismaSessionStore (contract, needs a database)', () => {
  let prisma: PrismaService;
  let store: ContractSessionStore;

  beforeAll(() => {
    prisma = createTestPrisma();
    store = new ContractSessionStore(
      new PrismaSessionStore(prisma, new AuthenticationStorage()),
      prisma,
    );
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [...store.userIds] } } });
    await prisma.$disconnect();
  });

  const cases = authenticationStoreContract(() => ({ sessions: store }), {
    contracts: ['sessions'],
    concurrent: true,
  });

  for (const contractCase of cases) {
    it(contractCase.name, () => contractCase.run(), 30_000);
  }
});
