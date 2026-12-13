import { dashboardMock } from "../../data/dashboard.mock";
import { formatCurrency } from "../../utils/format-currency";

import styles from "./SpendingOverview.module.scss";

export function SpendingOverview() {
  const { categories, total } = dashboardMock.spending;

  return (
    <section className={styles.card} aria-labelledby="spending-title">
      <header className={styles.header}>
        <h2 id="spending-title">Spending overview</h2>
      </header>

      <div className={styles.content}>
        <div
          className={styles.donut}
          role="img"
          aria-label={`Total spending: ${formatCurrency(total)}`}
        />

        <ul className={styles.legend}>
          {categories.map((category, index) => (
            <li key={category.name}>
              <i className={styles[`tone${index + 1}`]} />
              <span>{category.name}</span>
              <strong>{formatCurrency(category.value)}</strong>
              <em>{category.percentage}%</em>
            </li>
          ))}
        </ul>
      </div>

      <footer className={styles.footer}>
        <span>Total</span>
        <strong>{formatCurrency(total)}</strong>
      </footer>
    </section>
  );
}
