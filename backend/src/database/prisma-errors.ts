import { Prisma } from '../generated/prisma/client.js';

// The database errors the services turn into HTTP answers.
export const PrismaErrorCode = {
  // A unique index refused the row.
  UniqueViolation: 'P2002',
  // A foreign key refused the change: other rows still point at this one.
  ForeignKeyViolation: 'P2003',
  // The row to update or delete does not exist (for this user).
  NotFound: 'P2025',
} as const;

type PrismaErrorCode = (typeof PrismaErrorCode)[keyof typeof PrismaErrorCode];

export function isPrismaError(error: unknown, code: PrismaErrorCode): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}
