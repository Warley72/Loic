import styles from "./StatCard.module.scss";

type StatCardProps = {
  variant: "balance" | "trend" | "savings";
  title: string;
  value: string;
  icon: string;
  variation?: string;
};

export function StatCard({
  variant,
  title,
  value,
  icon,
  variation,
}: StatCardProps) {
  if (variant === "balance") {
    return (
      <div className={`${styles.card} ${styles.balance}`}>
        <div className={styles.header}>
          <span className={styles.title}>{title}</span>
        </div>

        <div>
          <div>
            <strong className={styles.value}>{value}</strong>
          </div>
          <div>
            <span
              className={`${styles.icon} ${styles.iconBalance}`}
              aria-hidden="true"
            >
              {icon}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const isTrend = variant === "trend";

  return (
    <div className={styles.card}>
      <div className={styles.content}>
        <span className={styles.title}>{title}</span>

        <div className={`${styles.data} ${isTrend ? styles.dataTrend : ""}`}>
          <strong className={styles.value}>{value}</strong>
          {variation && <small className={styles.variation}>{variation}</small>}
        </div>
      </div>

      <span
        className={`${styles.icon} ${isTrend ? styles.iconTrend : styles.iconSavings}`}
        aria-hidden="true"
      >
        {icon}
      </span>
    </div>
  );
}
