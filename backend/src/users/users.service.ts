import { ConflictException, Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { AuthUser } from '../auth/auth.types.js';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { DEFAULT_CATEGORIES } from './default-categories.js';
import type { RegisterInput } from './users.schemas.js';

// What leaves this service about a user. The password hash is selected only
// by findCredentials(), for the sign-in check.
const publicFields = {
  id: true,
  name: true,
  email: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  // Creates the user and their default categories together: either both
  // exist afterwards or neither does.
  async register({ name, email, password }: RegisterInput): Promise<AuthUser> {
    const passwordHash = await this.passwordHasher.hash(password);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: { name, email, passwordHash },
          select: publicFields,
        });

        await tx.category.createMany({
          data: DEFAULT_CATEGORIES.map((category) => ({
            ...category,
            userId: user.id,
            isDefault: true,
          })),
        });

        return user;
      });
    } catch (error) {
      // The unique index on users.email decides, not a read before the
      // insert: two sign-ups with one email at the same time cannot both win.
      if (isUniqueViolation(error)) {
        throw new ConflictException('Este e-mail já está cadastrado.');
      }

      throw error;
    }
  }

  findById(id: string): Promise<AuthUser | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: publicFields,
    });
  }

  // For the sign-in check only: the one place the password hash is read.
  findCredentials(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: { ...publicFields, passwordHash: true },
    });
  }

  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await this.prisma.user.update({ where: { id }, data: { passwordHash } });
  }
}

function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}
