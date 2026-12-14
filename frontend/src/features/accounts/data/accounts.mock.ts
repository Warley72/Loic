// MOCK DATA. Placeholder values so the screen can be built before the API
// exists. Amounts are decimal strings, as they should arrive from the API,
// and totals come ready-made instead of being added up in the browser.
export type BankAccount = {
  id: number;
  name: string;
  institution: string;
  type: "Checking" | "Savings";
  lastDigits: string;
  balance: string;
};

export type CreditCard = {
  id: number;
  name: string;
  institution: string;
  lastDigits: string;
  currentInvoice: string;
  limit: string;
  closingDay: number;
  dueDay: number;
};

export const accountsMock = {
  summary: {
    totalBalance: "12540.00",
    openInvoices: "1285.40",
  },

  bankAccounts: [
    {
      id: 1,
      name: "Nubank",
      institution: "Nu Pagamentos",
      type: "Checking",
      lastDigits: "4821",
      balance: "8240.00",
    },
    {
      id: 2,
      name: "Emergency fund",
      institution: "Banco Inter",
      type: "Savings",
      lastDigits: "1093",
      balance: "4300.00",
    },
  ] satisfies BankAccount[],

  creditCards: [
    {
      id: 1,
      name: "Nubank card",
      institution: "Nu Pagamentos",
      lastDigits: "7754",
      currentInvoice: "1285.40",
      limit: "6000.00",
      closingDay: 25,
      dueDay: 5,
    },
  ] satisfies CreditCard[],
};
