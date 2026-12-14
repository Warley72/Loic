"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader/PageHeader";
import { AddTransactionModal } from "@/features/transactions/components/AddTransactionModal/AddTransactionModal";
import { dashboardMock } from "../../data/dashboard.mock";
import { MonthlyProgress } from "../MonthlyProgress/MonthlyProgress";
import { Overview } from "../Overview/Overview";
import { RecentTransactions } from "../RecentTransactions/RecentTransactions";
import { SpendingOverview } from "../SpendingOverview/SpendingOverview";

import styles from "./Dashboard.module.scss";

export function Dashboard() {
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

  return (
    <>
      <PageHeader
        title={`Good evening, ${dashboardMock.user.name}`}
        subtitle="Here's what's happening with your finances."
        action={{
          label: "+ Add transaction",
          onClick: () => setIsTransactionModalOpen(true),
        }}
      />

      <Overview />

      <section className={styles.widgetsGrid}>
        <SpendingOverview />
        <RecentTransactions />
      </section>

      <section className={styles.progressSection}>
        <MonthlyProgress />
      </section>

      {isTransactionModalOpen && (
        <AddTransactionModal onClose={() => setIsTransactionModalOpen(false)} />
      )}
    </>
  );
}
