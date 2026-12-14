"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader/PageHeader";
import {
  type TransactionType,
  transactionsMock,
} from "../../data/transactions.mock";
import { getCategoryIcon } from "../../utils/category-icons";
import { formatAmount, formatDate } from "../../utils/format";
import { AddTransactionModal } from "../AddTransactionModal/AddTransactionModal";

import styles from "./Transactions.module.scss";

type TypeFilter = "all" | TransactionType;

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "income", label: "Income" },
  { value: "expense", label: "Expenses" },
];

const CATEGORIES = [
  ...new Set(transactionsMock.map((transaction) => transaction.category)),
].sort();

export function Transactions() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState<TypeFilter>("all");
  const [category, setCategory] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const query = search.trim().toLowerCase();
  const transactions = transactionsMock.filter(
    (transaction) =>
      (type === "all" || transaction.type === type) &&
      (category === "" || transaction.category === category) &&
      transaction.description.toLowerCase().includes(query),
  );

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle="All your income and expenses in one place."
        action={{
          label: "+ Add transaction",
          onClick: () => setIsModalOpen(true),
        }}
      />

      <div className={styles.page}>
        <div className={styles.filters}>
          <input
            type="search"
            className={styles.search}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by description"
            aria-label="Search by description"
          />

          <div className={styles.typeFilter} role="group" aria-label="Type">
            {TYPE_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={type === filter.value}
                onClick={() => setType(filter.value)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <select
            className={styles.category}
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Category"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <section className={styles.card} aria-label="Transactions">
          {transactions.length === 0 ? (
            <p className={styles.empty}>No transactions found.</p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Description</th>
                  <th scope="col" className={styles.categoryColumn}>
                    Category
                  </th>
                  <th scope="col" className={styles.accountColumn}>
                    Account
                  </th>
                  <th scope="col" className={styles.dateColumn}>
                    Date
                  </th>
                  <th scope="col" className={styles.amount}>
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>
                      <div className={styles.description}>
                        <span className={styles.icon} aria-hidden="true">
                          {getCategoryIcon(transaction.category)}
                        </span>

                        <div className={styles.descriptionText}>
                          <span>{transaction.description}</span>
                          <span className={styles.meta}>
                            {transaction.category} ·{" "}
                            {formatDate(transaction.date)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td
                      className={`${styles.categoryColumn} ${styles.secondary}`}
                    >
                      {transaction.category}
                    </td>
                    <td
                      className={`${styles.accountColumn} ${styles.secondary}`}
                    >
                      {transaction.account}
                    </td>
                    <td className={`${styles.dateColumn} ${styles.secondary}`}>
                      {formatDate(transaction.date)}
                    </td>
                    <td className={styles.amount}>
                      {formatAmount(transaction.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <p className={styles.footer}>
            Showing {transactions.length} of {transactionsMock.length}{" "}
            transactions
          </p>
        </section>
      </div>

      {isModalOpen && (
        <AddTransactionModal onClose={() => setIsModalOpen(false)} />
      )}
    </>
  );
}
