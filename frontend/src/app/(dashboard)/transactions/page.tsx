import type { Metadata } from "next";
import { Transactions } from "@/features/transactions/components/Transactions/Transactions";

export const metadata: Metadata = {
  title: "Transactions",
};

export default function TransactionsPage() {
  return <Transactions />;
}
