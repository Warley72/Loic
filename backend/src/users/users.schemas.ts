import { z } from 'zod';

// Emails are compared as stored, so they are stored in one form: trimmed and
// lowercase.
export const emailSchema = z
  .string('Informe o e-mail.')
  .trim()
  .toLowerCase()
  .pipe(z.email('Informe um e-mail válido.').max(254, 'E-mail muito longo.'));

// Length is the only rule (NIST SP 800-63B): at least 8 characters, and a
// ceiling so a huge value cannot be used to keep the hashing busy.
export const newPasswordSchema = z
  .string('Informe a senha.')
  .min(8, 'A senha deve ter pelo menos 8 caracteres.')
  .max(128, 'A senha deve ter no máximo 128 caracteres.');

export const registerSchema = z.object({
  name: z
    .string('Informe o nome.')
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(100, 'O nome deve ter no máximo 100 caracteres.'),
  email: emailSchema,
  password: newPasswordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
