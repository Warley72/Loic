import { z } from 'zod';
import { signedMoneySchema } from '../common/money.js';
import { AccountType } from '../generated/prisma/client.js';

const name = z
  .string('Informe o nome da conta.')
  .trim()
  .min(1, 'Informe o nome da conta.')
  .max(60, 'O nome da conta deve ter no máximo 60 caracteres.');

const type = z.enum(
  AccountType,
  'Informe o tipo da conta: CHECKING, SAVINGS ou CASH.',
);

// Optional details. null clears the value on an update.
const institution = z
  .string('Informe a instituição como texto.')
  .trim()
  .min(1, 'Informe a instituição ou deixe o campo vazio.')
  .max(60, 'A instituição deve ter no máximo 60 caracteres.')
  .nullable();

// Only the last four digits, to tell accounts apart on screen. The full
// account number is never asked for or stored.
const lastDigits = z
  .string('Informe os 4 últimos dígitos como texto.')
  .regex(/^\d{4}$/, 'Informe exatamente os 4 últimos dígitos da conta.')
  .nullable();

// The currency is not an input: every account is in BRL for now.
export const createAccountSchema = z.object({
  name,
  type,
  institution: institution.optional(),
  lastDigits: lastDigits.optional(),
  // What the account held before its first transaction here. May be
  // negative (an overdrawn account). Defaults to zero.
  initialBalance: signedMoneySchema.optional(),
});

export const updateAccountSchema = createAccountSchema
  .partial()
  .refine((fields) => Object.keys(fields).length > 0, {
    message: 'Informe ao menos um campo para alterar.',
  });

export const listAccountsQuerySchema = z.object({
  // active (default): the accounts in use. archived: the ones put away.
  status: z
    .enum(
      ['active', 'archived', 'all'],
      'O filtro status aceita active, archived ou all.',
    )
    .default('active'),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
export type ListAccountsQuery = z.infer<typeof listAccountsQuerySchema>;
