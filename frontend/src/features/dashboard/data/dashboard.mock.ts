// MOCK DATA. Placeholder values copied from the Lyra dashboard so the screen
// can be built before the API exists. Replace with real queries; real money
// values must arrive as decimal strings, never as JS numbers.
export const dashboardMock = {
  user: {
    name: "Carlos",
  },

  overview: {
    totalBalance: { title: "Total balance", value: "$ 15,540.00" },
    income: { title: "Income", value: "$ 8,750.00", variation: "+ 12.5%" },
    expenses: { title: "Expenses", value: "$ 4,320.00", variation: "- 8.3%" },
    savings: { title: "Savings", value: "$ 8,220.00" },
  },

  spending: {
    total: 4320.0,

    categories: [
      { name: "Housing", value: 850.0, percentage: 2.8 },
      { name: "Food", value: 980.0, percentage: 22.7 },
      { name: "Transport", value: 720.0, percentage: 16.7 },
      { name: "Health", value: 460.0, percentage: 10.7 },
      { name: "Others", value: 360.0, percentage: 8.2 },
    ],
  },

  transactions: [
    {
      id: 1,
      description: "Salary",
      category: "Income",
      amount: 3250.0,
      date: "May 23",
      type: "income",
    },
    {
      id: 2,
      description: "Grocery store",
      category: "Food",
      amount: -85.4,
      date: "May 22",
      type: "expense",
    },
    {
      id: 3,
      description: "Rent",
      category: "Housing",
      amount: -1200.0,
      date: "May 20",
      type: "expense",
    },
    {
      id: 4,
      description: "Gas station",
      category: "Transport",
      amount: -60.0,
      date: "May 19",
      type: "expense",
    },
    {
      id: 5,
      description: "Gym",
      category: "Health",
      amount: -45.0,
      date: "May 18",
      type: "expense",
    },
  ],

  monthlyProgress: {
    spent: 2320.0,
    budget: 4500.0,
    remaining: 1180.0,
  },
};
