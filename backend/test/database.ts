import type { ConfigService } from '@nestjs/config';
import type { Env } from '../src/config/env.js';
import { PrismaService } from '../src/database/prisma.service.js';

// The tests that need a real PostgreSQL run only when TEST_DATABASE_URL is
// set, and are skipped otherwise. The database must have the migrations
// applied. The tests add their own users and delete them at the end; they
// never touch other rows, but point them at a development database, not at
// one with real data.
export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

// Use as `describe.skipIf(!hasDatabase)(...)`.
export const hasDatabase = Boolean(TEST_DATABASE_URL);

// A PrismaService outside Nest, for tests that talk to the database directly.
export function createTestPrisma(): PrismaService {
  return new PrismaService({
    get: () => TEST_DATABASE_URL,
  } as unknown as ConfigService<Env, true>);
}
