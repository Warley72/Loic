import { PageHeader } from "@/components/layout/PageHeader/PageHeader";
import { StatCard } from "@/components/shared/StatCard/StatCard";
import { formatMoney } from "@/utils/format-money";
import { accountsMock } from "../../data/accounts.mock";

import styles from "./Accounts.module.scss";

// Share of the limit already used, only to size the bar. A rounded ratio is
// fine here; money shown as text never goes through a number.
function getUsagePercent(used: string, limit: string) {
  const ratio = (Number(used) / Number(limit)) * 100;

  return Math.min(Math.max(Math.round(ratio), 0), 100);
}

export function Accounts() {
  const { summary, bankAccounts, creditCards } = accountsMock;

  return (
    <>
      <PageHeader
        title="Accounts"
        subtitle="Your bank accounts, cards and balances."
      />

      <div className={styles.page}>
        <div className={styles.grid}>
          <StatCard
            variant="balance"
            icon="▣"
            title="Total balance"
            value={formatMoney(summary.totalBalance)}
          />
          <StatCard
            variant="savings"
            icon="▢"
            title="Bank accounts"
            value={String(bankAccounts.length)}
          />
          <StatCard
            variant="savings"
            icon="↓"
            title="Open invoices"
            value={formatMoney(summary.openInvoices)}
          />
        </div>

        <section className={styles.section} aria-labelledby="bank-accounts-title">
          <h2 id="bank-accounts-title">Bank accounts</h2>

          <div className={styles.grid}>
            {bankAccounts.map((account) => (
              <article key={account.id} className={styles.card}>
                <header className={styles.cardHeader}>
                  <span className={styles.icon} aria-hidden="true">
                    {account.type === "Savings" ? "♧" : "▢"}
                  </span>

                  <div className={styles.identity}>
                    <strong>{account.name}</strong>
                    <span>
                      {account.type} · {account.institution}
                    </span>
                  </div>

                  <span className={styles.digits}>
                    •••• {account.lastDigits}
                  </span>
                </header>

                <div className={styles.amount}>
                  <span>Balance</span>
                  <strong>{formatMoney(account.balance)}</strong>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="credit-cards-title">
          <h2 id="credit-cards-title">Credit cards</h2>

          <div className={styles.grid}>
            {creditCards.map((card) => {
              const usage = getUsagePercent(card.currentInvoice, card.limit);

              return (
                <article key={card.id} className={styles.card}>
                  <header className={styles.cardHeader}>
                    <span className={styles.icon} aria-hidden="true">
                      ▭
                    </span>

                    <div className={styles.identity}>
                      <strong>{card.name}</strong>
                      <span>Credit card · {card.institution}</span>
                    </div>

                    <span className={styles.digits}>•••• {card.lastDigits}</span>
                  </header>

                  <div className={styles.amount}>
                    <span>Current invoice</span>
                    <strong>{formatMoney(card.currentInvoice)}</strong>
                  </div>

                  <div className={styles.usage}>
                    <div
                      className={styles.progress}
                      role="progressbar"
                      aria-valuenow={usage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Credit limit used"
                    >
                      <span style={{ width: `${usage}%` }} />
                    </div>

                    <div className={styles.usageDetails}>
                      <span>
                        {usage}% of {formatMoney(card.limit)} limit
                      </span>
                      <span>
                        Closes on day {card.closingDay} · Due on day{" "}
                        {card.dueDay}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
