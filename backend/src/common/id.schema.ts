import { z } from 'zod';

// For `:id` route parameters. A value that is not a UUID is answered with
// 400 here instead of reaching the database, which would reject it.
export const idSchema = z.uuid('Identificador inválido.');
