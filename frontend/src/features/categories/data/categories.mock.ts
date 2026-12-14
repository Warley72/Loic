// MOCK DATA. Placeholder values so the screen can be built before the API
// exists. Amounts are decimal strings, as they should arrive from the API,
// and totals and shares come ready-made instead of being computed in the
// browser.
export type Category = {
  id: number;
  name: string;
  icon: string;
  // "default" ships with the app; "custom" was created by the user.
  origin: "default" | "custom";
  transactionCount: number;
  // Total moved in the current month.
  monthTotal: string;
};

export type ExpenseCategory = Category & {
  // Percentage of the month's spending, 0-100.
  share: number;
};

export const categoriesMock = {
  summary: {
    spentThisMonth: "3370.00",
    topExpense: { name: "Food", total: "980.00" },
  },

  expenses: [
    {
      id: 1,
      name: "Food",
      icon: "⌑",
      origin: "default",
      transactionCount: 14,
      monthTotal: "980.00",
      share: 29,
    },
    {
      id: 2,
      name: "Housing",
      icon: "⌂",
      origin: "default",
      transactionCount: 3,
      monthTotal: "850.00",
      share: 25,
    },
    {
      id: 3,
      name: "Transport",
      icon: "↔",
      origin: "default",
      transactionCount: 9,
      monthTotal: "720.00",
      share: 21,
    },
    {
      id: 4,
      name: "Health",
      icon: "✚",
      origin: "default",
      transactionCount: 4,
      monthTotal: "460.00",
      share: 14,
    },
    {
      id: 5,
      name: "Others",
      icon: "•",
      origin: "custom",
      transactionCount: 6,
      monthTotal: "360.00",
      share: 11,
    },
  ] satisfies ExpenseCategory[],

  income: [
    {
      id: 6,
      name: "Salary",
      icon: "▣",
      origin: "default",
      transactionCount: 1,
      monthTotal: "3250.00",
    },
    {
      id: 7,
      name: "Freelance",
      icon: "✎",
      origin: "custom",
      transactionCount: 1,
      monthTotal: "1800.00",
    },
    {
      id: 8,
      name: "Interest",
      icon: "↑",
      origin: "default",
      transactionCount: 1,
      monthTotal: "42.18",
    },
  ] satisfies Category[],
};
