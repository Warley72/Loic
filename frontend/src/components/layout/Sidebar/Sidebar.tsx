"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLogout } from "@/features/auth/hooks/use-logout";

import styles from "./Sidebar.module.scss";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "⌂" },
  { href: "/transactions", label: "Transactions", icon: "⇄" },
  { href: "/accounts", label: "Accounts", icon: "▢" },
  { href: "/categories", label: "Categories", icon: "◇" },
  { href: "/reports", label: "Reports", icon: "▥" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

export function Sidebar() {
  const pathname = usePathname();
  const logout = useLogout();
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
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={isActive ? styles.active : undefined}
                    aria-current={isActive ? "page" : undefined}
                    onClick={closeSidebar}
                  >
                    <span className={styles.icon} aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.logout}>
          <button type="button" onClick={logout}>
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
