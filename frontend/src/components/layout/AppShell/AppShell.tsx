import type { ReactNode } from "react";
import { Sidebar } from "../Sidebar/Sidebar";

import styles from "./AppShell.module.scss";

// Frame shared by the logged-in screens: sidebar on the left, page on the right.
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <main className={styles.shell}>
      <Sidebar />

      <section className={styles.content}>{children}</section>
    </main>
  );
}
