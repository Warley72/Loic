import { dashboardMock } from "../../data/dashboard.mock";
import { formatCurrency } from "../../utils/format-currency";

import styles from "./RecentTransactions.module.scss";

const icons: Record<string, string> = {
  Income: "▣",
  Food: "⌑",
  Housing: "⌂",
  Transport: "↔",
  Health: "✚",
};

export function RecentTransactions() {
  return (
    <section className={styles.card} aria-labelledby="recent-transactions-title">
      <header className={styles.header}>
        <h2 id="recent-transactions-title">Recent transactions</h2>
      </header>

      <ul className={styles.list}>
        {dashboardMock.transactions.map((transaction) => {
          const isIncome = transaction.type === "income";

          return (
            <li key={transaction.id}>
              <span className={styles.icon} aria-hidden="true">
                {icons[transaction.category] ?? "•"}
              </span>

              <div className={styles.description}>
                <strong>{transaction.description}</strong>
                <span>{transaction.category}</span>
              </div>

              <div className={styles.value}>
                <strong className={isIncome ? styles.incomeValue : undefined}>
                  {isIncome ? "+" : "−"}{" "}
                  {formatCurrency(Math.abs(transaction.amount))}
                </strong>
                <span>{transaction.date}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
