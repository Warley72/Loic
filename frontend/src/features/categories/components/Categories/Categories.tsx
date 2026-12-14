import { PageHeader } from "@/components/layout/PageHeader/PageHeader";
import { StatCard } from "@/components/shared/StatCard/StatCard";
import { formatMoney } from "@/utils/format-money";
import { type Category, categoriesMock } from "../../data/categories.mock";

import styles from "./Categories.module.scss";

type CategoryCardProps = {
  category: Category;
  amountLabel: string;
  // Only expense categories have a share of the month's spending.
  share?: number;
};

function CategoryCard({ category, amountLabel, share }: CategoryCardProps) {
  const { name, icon, origin, transactionCount, monthTotal } = category;

  return (
    <article className={styles.card}>
      <header className={styles.cardHeader}>
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>

        <div className={styles.identity}>
          <strong>{name}</strong>
          <span>
            {transactionCount}{" "}
            {transactionCount === 1 ? "transaction" : "transactions"}
          </span>
        </div>

        <span className={styles.origin}>
          {origin === "default" ? "Default" : "Custom"}
        </span>
      </header>

      <div className={styles.amount}>
        <span>{amountLabel}</span>
        <strong>{formatMoney(monthTotal)}</strong>
      </div>

      {share !== undefined && (
        <div className={styles.share}>
          <div
            className={styles.progress}
            role="progressbar"
            aria-valuenow={share}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Share of spending: ${name}`}
          >
            <span style={{ width: `${share}%` }} />
          </div>

          <span>{share}% of spending</span>
        </div>
      )}
    </article>
  );
}

export function Categories() {
  const { summary, expenses, income } = categoriesMock;

  return (
    <>
      <PageHeader
        title="Categories"
        subtitle="How your income and expenses are organized."
      />

      <div className={styles.page}>
        <div className={styles.grid}>
          <StatCard
            variant="savings"
            icon="◇"
            title="Categories"
            value={String(expenses.length + income.length)}
          />
          <StatCard
            variant="savings"
            icon="↓"
            title="Spent this month"
            value={formatMoney(summary.spentThisMonth)}
          />
          <StatCard
            variant="trend"
            icon="⌑"
            title="Top expense"
            value={formatMoney(summary.topExpense.total)}
            variation={summary.topExpense.name}
          />
        </div>

        <section className={styles.section} aria-labelledby="expenses-title">
          <h2 id="expenses-title">Expense categories</h2>

          <div className={styles.grid}>
            {expenses.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                amountLabel="Spent this month"
                share={category.share}
              />
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="income-title">
          <h2 id="income-title">Income categories</h2>

          <div className={styles.grid}>
            {income.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                amountLabel="Received this month"
              />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
