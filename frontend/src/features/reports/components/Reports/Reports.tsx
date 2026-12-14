import { PageHeader } from "@/components/layout/PageHeader/PageHeader";
import { StatCard } from "@/components/shared/StatCard/StatCard";
import { formatMoney } from "@/utils/format-money";
import { reportsMock } from "../../data/reports.mock";

import styles from "./Reports.module.scss";

// Top of the chart scale and its tick labels, lowest first.
const SCALE_MAX = 6000;
const SCALE_TICKS = ["0", "2,000", "4,000", "6,000"];

// Size of a mark relative to a maximum, only to draw it. A rounded ratio is
// fine here; money shown as text never goes through a number.
function getPercent(value: string, max: number) {
  return Math.min(Math.max((Number(value) / max) * 100, 0), 100);
}

export function Reports() {
  const { period, summary, months, spendingByCategory } = reportsMock;
  const largestCategory = Number(spendingByCategory[0].total);

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle="Where your money came from and where it went."
      />

      <div className={styles.page}>
        <p className={styles.period}>{period}</p>

        <div className={styles.summary}>
          <StatCard
            variant="savings"
            icon="↑"
            title="Income"
            value={formatMoney(summary.income)}
          />
          <StatCard
            variant="savings"
            icon="↓"
            title="Expenses"
            value={formatMoney(summary.expenses)}
          />
          <StatCard
            variant="savings"
            icon="▣"
            title="Net result"
            value={formatMoney(summary.net)}
          />
          <StatCard
            variant="savings"
            icon="♧"
            title="Savings rate"
            value={`${summary.savingsRate}%`}
          />
        </div>

        <div className={styles.widgets}>
          <section className={styles.card} aria-labelledby="income-expenses-title">
            <header className={styles.cardHeader}>
              <h2 id="income-expenses-title">Income vs expenses</h2>

              <ul className={styles.legend}>
                <li>
                  <i className={`${styles.swatch} ${styles.income}`} />
                  Income
                </li>
                <li>
                  <i className={`${styles.swatch} ${styles.expenses}`} />
                  Expenses
                </li>
              </ul>
            </header>

            <div className={styles.chart}>
              <div className={styles.axis} aria-hidden="true">
                {SCALE_TICKS.map((tick) => (
                  <span key={tick}>{tick}</span>
                ))}
              </div>

              <div className={styles.plot}>
                {months.map((month) => (
                  <div
                    key={month.month}
                    className={styles.group}
                    tabIndex={0}
                    role="img"
                    aria-label={`${month.month}: income ${formatMoney(month.income)}, expenses ${formatMoney(month.expenses)}`}
                  >
                    <span
                      className={`${styles.bar} ${styles.income}`}
                      style={{ height: `${getPercent(month.income, SCALE_MAX)}%` }}
                    />
                    <span
                      className={`${styles.bar} ${styles.expenses}`}
                      style={{
                        height: `${getPercent(month.expenses, SCALE_MAX)}%`,
                      }}
                    />

                    <div className={styles.tooltip} aria-hidden="true">
                      <strong>{month.month}</strong>
                      <span>Income {formatMoney(month.income)}</span>
                      <span>Expenses {formatMoney(month.expenses)}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className={styles.months} aria-hidden="true">
                {months.map((month) => (
                  <span key={month.month}>{month.month}</span>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.card} aria-labelledby="by-category-title">
            <header className={styles.cardHeader}>
              <h2 id="by-category-title">Spending by category</h2>
            </header>

            <ul className={styles.categories}>
              {spendingByCategory.map((category) => (
                <li key={category.name}>
                  <div className={styles.categoryLabel}>
                    <span>{category.name}</span>
                    <span>{formatMoney(category.total)}</span>
                  </div>

                  <div
                    className={styles.categoryBar}
                    style={{
                      width: `${getPercent(category.total, largestCategory)}%`,
                    }}
                  />
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className={styles.card} aria-labelledby="monthly-summary-title">
          <header className={styles.cardHeader}>
            <h2 id="monthly-summary-title">Monthly summary</h2>
          </header>

          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Income</th>
                <th scope="col">Expenses</th>
                <th scope="col">Net</th>
              </tr>
            </thead>

            <tbody>
              {months.map((month) => (
                <tr key={month.month}>
                  <td>{month.month}</td>
                  <td>{formatMoney(month.income)}</td>
                  <td>{formatMoney(month.expenses)}</td>
                  <td>{formatMoney(month.net)}</td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr>
                <td>Total</td>
                <td>{formatMoney(summary.income)}</td>
                <td>{formatMoney(summary.expenses)}</td>
                <td>{formatMoney(summary.net)}</td>
              </tr>
            </tfoot>
          </table>
        </section>
      </div>
    </>
  );
}
