"use client";

import { useLogout } from "@/features/auth/hooks/use-logout";

import styles from "./PageHeader.module.scss";

type PageHeaderProps = {
  title: string;
  subtitle: string;
  action?: {
    label: string;
    onClick: () => void;
  };
};

// Top of every screen inside the app shell: notification and profile
// buttons, the page title and an optional main action.
export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  const logout = useLogout();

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
          onClick={logout}
          aria-label="Logout"
        >
          C
        </button>
      </div>

      <div className={styles.greeting}>
        <div className={styles.greetingContent}>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        {action && (
          <button
            type="button"
            className={styles.addTransaction}
            onClick={action.onClick}
          >
            {action.label}
          </button>
        )}
      </div>
    </header>
  );
}
