import type { Metadata } from "next";
import { Accounts } from "@/features/accounts/components/Accounts/Accounts";

export const metadata: Metadata = {
  title: "Accounts",
};

export default function AccountsPage() {
  return <Accounts />;
}
