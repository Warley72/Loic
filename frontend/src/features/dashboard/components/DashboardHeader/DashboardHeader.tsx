import { dashboardMock } from "../../data/dashboard.mock";

import styles from "./DashboardHeader.module.scss";

type DashboardHeaderProps = {
  onLogout: () => void;
  onAddTransaction: () => void;
};

export function DashboardHeader({
  onLogout,
  onAddTransaction,
}: DashboardHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.notification}
          aria-label="Notificações"
        >
          {"\u{1F514}︎"}
        </button>

        <button
          type="button"
          className={styles.profile}
          onClick={onLogout}
          aria-label="Logout"
        >
          C
        </button>
      </div>

      <div className={styles.greeting}>
        <div className={styles.greetingContent}>
          <h1>Good evening, {dashboardMock.user.name}</h1>
          <p>Here&apos;s what&apos;s happening with your finances.</p>
        </div>

        <button
          type="button"
          className={styles.addTransaction}
          onClick={onAddTransaction}
        >
          + Add transaction
        </button>
      </div>
    </header>
  );
}
