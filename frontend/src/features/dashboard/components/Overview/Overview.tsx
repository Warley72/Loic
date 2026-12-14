import { StatCard } from "@/components/shared/StatCard/StatCard";
import { dashboardMock } from "../../data/dashboard.mock";

import styles from "./Overview.module.scss";

export function Overview() {
  const { totalBalance, income, expenses, savings } = dashboardMock.overview;

  return (
    <section className={styles.overview}>
      <h2>Overview</h2>

      <div className={styles.cards}>
        <StatCard variant="balance" icon="▣" {...totalBalance} />
        <StatCard variant="trend" icon="↑" {...income} />
        <StatCard variant="trend" icon="↓" {...expenses} />
        <StatCard variant="savings" icon="♧" {...savings} />
      </div>
    </section>
  );
}
