// Runs before each e2e file is imported. It has to: AppModule reads and
// validates the environment the moment it is imported, so a variable set
// inside a test would come too late.
//
// With TEST_DATABASE_URL the app under test uses that database. Without it,
// the tests that need a database are skipped and the others replace
// PrismaService, so the placeholder below is never connected to; it only
// lets the app start on a machine without a .env file.
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
} else {
  process.env.DATABASE_URL ??= 'postgresql://user:pass@localhost:5432/test';
}

process.env.CORS_ORIGIN = 'http://localhost:3000';
