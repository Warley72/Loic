// MOCK DATA. Placeholder values so the screen can be built before the API
// exists. Amounts are decimal strings, as they should arrive from the API,
// and totals come ready-made instead of being added up in the browser.
export type MonthlyResult = {
  month: string;
  income: string;
  expenses: string;
  net: string;
};

export type CategorySpending = {
  name: string;
  total: string;
};

export const reportsMock = {
  period: "Dec 2024 – May 2025",

  summary: {
    income: "31492.18",
    expenses: "21950.00",
    net: "9542.18",
    // Share of the income that was not spent, 0-100.
    savingsRate: 30,
  },

  // Oldest first.
  months: [
    { month: "Dec", income: "5200.00", expenses: "4100.00", net: "1100.00" },
    { month: "Jan", income: "5200.00", expenses: "3650.00", net: "1550.00" },
    { month: "Feb", income: "5350.00", expenses: "3900.00", net: "1450.00" },
    { month: "Mar", income: "5200.00", expenses: "3480.00", net: "1720.00" },
    { month: "Apr", income: "5450.00", expenses: "3450.00", net: "2000.00" },
    { month: "May", income: "5092.18", expenses: "3370.00", net: "1722.18" },
  ] satisfies MonthlyResult[],

  // Largest first.
  spendingByCategory: [
    { name: "Food", total: "6210.00" },
    { name: "Housing", total: "5400.00" },
    { name: "Transport", total: "4380.00" },
    { name: "Others", total: "3000.00" },
    { name: "Health", total: "2960.00" },
  ] satisfies CategorySpending[],
};
