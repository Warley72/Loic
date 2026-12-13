"use client";

import type { FormEvent } from "react";

import styles from "./AddTransactionModal.module.scss";

type AddTransactionModalProps = {
  onClose: () => void;
};

export function AddTransactionModal({ onClose }: AddTransactionModalProps) {
  // Layout only: there is no API to save to yet, so submitting does nothing
  // besides closing the modal.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onClose();
  }

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-transaction-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={styles.form}>
          <header className={styles.header}>
            <button
              type="button"
              className={styles.backButton}
              onClick={onClose}
              aria-label="Close"
            />

            <h1 id="add-transaction-title">Add transaction</h1>
          </header>

          <form onSubmit={handleSubmit}>
            <div className={styles.field}>
              <span>Type</span>

              <div className={styles.typeOptions}>
                <button type="button">↑ Income</button>

                <button type="button">↓ Expense</button>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="amount">Amount</label>

              <input id="amount" type="number" placeholder="$ 0.00" />
            </div>

            <div className={styles.field}>
              <label htmlFor="description">Description</label>

              <input
                id="description"
                type="text"
                placeholder="Enter description"
              />
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="category">Category</label>

                <select id="category" defaultValue="">
                  <option value="" disabled>
                    Select category
                  </option>
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="account">Account</label>

                <select id="account" defaultValue="">
                  <option value="" disabled>
                    Select account
                  </option>
                </select>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="date">Date</label>

              <input id="date" type="date" />
            </div>

            <div className={styles.field}>
              <label htmlFor="notes">Notes (optional)</label>

              <textarea id="notes" placeholder="Add a note..." />
            </div>

            <div className={styles.actions}>
              <button type="button" onClick={onClose}>
                Cancel
              </button>

              <button type="submit">Save transaction</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
