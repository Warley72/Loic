import { z } from 'zod';
import { emailSchema } from '../users/users.schemas.js';

// The password is only checked for presence here: the rules for a new
// password may change, and an older one must still be able to sign in.
export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string('Informe a senha.')
    .min(1, 'Informe a senha.')
    .max(128, 'E-mail ou senha incorretos.'),
});

export type LoginInput = z.infer<typeof loginSchema>;
