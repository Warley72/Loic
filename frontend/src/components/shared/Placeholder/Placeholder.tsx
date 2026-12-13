import type { ReactNode } from "react";
import styles from "./Placeholder.module.scss";

type PlaceholderProps = {
  title: string;
  children?: ReactNode;
};

// Temporary page body for routes that exist but are not built yet.
export function Placeholder({ title, children }: PlaceholderProps) {
  return (
    <main className={styles.root}>
      <h1>{title}</h1>
      <p className={styles.note}>Em construção.</p>
      {children}
    </main>
  );
}
