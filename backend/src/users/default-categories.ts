import { CategoryType } from '../generated/prisma/client.js';

// The categories every new user starts with. Each user gets their own copy,
// so renaming or archiving one never affects anybody else.
export const DEFAULT_CATEGORIES = [
  { type: CategoryType.EXPENSE, name: 'Food', icon: '⌑' },
  { type: CategoryType.EXPENSE, name: 'Housing', icon: '⌂' },
  { type: CategoryType.EXPENSE, name: 'Transport', icon: '↔' },
  { type: CategoryType.EXPENSE, name: 'Health', icon: '✚' },
  { type: CategoryType.EXPENSE, name: 'Others', icon: '•' },
  { type: CategoryType.INCOME, name: 'Salary', icon: '▣' },
  { type: CategoryType.INCOME, name: 'Others', icon: '•' },
] as const;
