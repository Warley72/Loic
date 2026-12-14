import { z } from 'zod';
import { Prisma } from '../generated/prisma/client.js';

// Money travels as a decimal string ("1200.50"), never as a JSON number: a
// number would go through floating point on the way. Up to 12 digits before
// the point and 2 after, which is what NUMERIC(14,2) holds.
const MONEY = /^-?\d{1,12}(\.\d{1,2})?$/;

// An amount that may be negative, such as an overdrawn opening balance.
export const signedMoneySchema = z
  .string('Informe o valor como texto decimal, por exemplo "1200.50".')
  .regex(MONEY, 'Informe o valor como texto decimal, por exemplo "1200.50".');

// How every amount leaves the API: always two decimal places.
export function toMoneyString(amount: Prisma.Decimal): string {
  return amount.toFixed(2);
}
