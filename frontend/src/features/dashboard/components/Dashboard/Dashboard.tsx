"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AddTransactionModal } from "../AddTransactionModal/AddTransactionModal";
import { DashboardHeader } from "../DashboardHeader/DashboardHeader";
import { MonthlyProgress } from "../MonthlyProgress/MonthlyProgress";
import { Overview } from "../Overview/Overview";
import { RecentTransactions } from "../RecentTransactions/RecentTransactions";
import { Sidebar } from "../Sidebar/Sidebar";
import { SpendingOverview } from "../SpendingOverview/SpendingOverview";

import styles from "./Dashboard.module.scss";

export function Dashboard() {
  const router = useRouter();
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

  // No session handling yet: this only leaves the screen. Ending the session
  // comes with the backend auth contract.
  function handleLogout() {
    router.replace("/login");
  }

  return (
    <main className={styles.dashboard}>
      <Sidebar onLogout={handleLogout} />

      <section className={styles.content}>
        <DashboardHeader
          onLogout={handleLogout}
          onAddTransaction={() => setIsTransactionModalOpen(true)}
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
      </section>
    </main>
  );
}
