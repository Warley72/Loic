"use client";

import Link from "next/link";
import { useState } from "react";

import styles from "./Sidebar.module.scss";

type SidebarProps = {
  onLogout: () => void;
};

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "⌂", active: true },
  { href: "/transactions", label: "Transactions", icon: "⇄", active: false },
  { href: "/accounts", label: "Accounts", icon: "▢", active: false },
  { href: "/categories", label: "Categories", icon: "◇", active: false },
  { href: "/reports", label: "Reports", icon: "▥", active: false },
  { href: "/settings", label: "Settings", icon: "⚙", active: false },
];

export function Sidebar({ onLogout }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  function closeSidebar() {
    setIsOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className={styles.menuButton}
        onClick={() => setIsOpen(true)}
        aria-label="Open menu"
        aria-expanded={isOpen}
      >
        ☰
      </button>

      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayVisible : ""}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.logo}>
          <span>Loic</span>

          <button
            type="button"
            className={styles.closeButton}
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <nav className={styles.navigation}>
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={item.active ? styles.active : undefined}
                  aria-current={item.active ? "page" : undefined}
                  onClick={closeSidebar}
                >
                  <span className={styles.icon} aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.logout}>
          <button type="button" onClick={onLogout}>
            <span className={styles.icon} aria-hidden="true">
              ⇥
            </span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
