// MOCK DATA. Placeholder values so the screen can be built before the API
// exists. Amounts are decimal strings, as they should arrive from the API;
// a leading "-" marks an expense.
export type TransactionType = "income" | "expense";

export type Transaction = {
  id: number;
  description: string;
  category: string;
  account: string;
  amount: string;
  date: string;
  type: TransactionType;
};

export const transactionsMock: Transaction[] = [
  {
    id: 1,
    description: "Salary",
    category: "Income",
    account: "Checking",
    amount: "3250.00",
    date: "2025-05-23",
    type: "income",
  },
  {
    id: 2,
    description: "Grocery store",
    category: "Food",
    account: "Checking",
    amount: "-85.40",
    date: "2025-05-22",
    type: "expense",
  },
  {
    id: 3,
    description: "Rent",
    category: "Housing",
    account: "Checking",
    amount: "-1200.00",
    date: "2025-05-20",
    type: "expense",
  },
  {
    id: 4,
    description: "Gas station",
    category: "Transport",
    account: "Credit card",
    amount: "-60.00",
    date: "2025-05-19",
    type: "expense",
  },
  {
    id: 5,
    description: "Gym",
    category: "Health",
    account: "Credit card",
    amount: "-45.00",
    date: "2025-05-18",
    type: "expense",
  },
  {
    id: 6,
    description: "Freelance project",
    category: "Income",
    account: "Checking",
    amount: "1800.00",
    date: "2025-05-16",
    type: "income",
  },
  {
    id: 7,
    description: "Restaurant",
    category: "Food",
    account: "Credit card",
    amount: "-132.90",
    date: "2025-05-15",
    type: "expense",
  },
  {
    id: 8,
    description: "Electricity bill",
    category: "Housing",
    account: "Checking",
    amount: "-210.35",
    date: "2025-05-12",
    type: "expense",
  },
  {
    id: 9,
    description: "Pharmacy",
    category: "Health",
    account: "Credit card",
    amount: "-38.70",
    date: "2025-05-10",
    type: "expense",
  },
  {
    id: 10,
    description: "Bus pass",
    category: "Transport",
    account: "Checking",
    amount: "-95.00",
    date: "2025-05-08",
    type: "expense",
  },
  {
    id: 11,
    description: "Interest",
    category: "Income",
    account: "Savings",
    amount: "42.18",
    date: "2025-05-05",
    type: "income",
  },
  {
    id: 12,
    description: "Streaming",
    category: "Others",
    account: "Credit card",
    amount: "-29.90",
    date: "2025-05-02",
    type: "expense",
  },
];
