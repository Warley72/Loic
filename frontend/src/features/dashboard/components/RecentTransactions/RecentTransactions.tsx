import { dashboardMock } from "../../data/dashboard.mock";
import { formatCurrency } from "../../utils/format-currency";

import { getCategoryIcon } from "@/features/transactions/utils/category-icons";

import styles from "./RecentTransactions.module.scss";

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
                {getCategoryIcon(transaction.category)}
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
