"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { login } from "@/features/auth/services/auth.service";
import { getErrorMessage } from "@/features/auth/utils/get-error-message";

import styles from "./LoginForm.module.scss";

const FALLBACK_ERROR = "Não foi possível entrar. Tente novamente.";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login({ email, password });
      router.replace("/dashboard");
    } catch (error) {
      setError(getErrorMessage(error, FALLBACK_ERROR));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <p className={styles.title}>Loic</p>
        <p className={styles.subtitle}>Welcome back.</p>
      </div>

      <div className={styles.content}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="email">Email</label>

            <div className={styles.inputContainer}>
              <span className={styles.icon} aria-hidden="true">
                ✉
              </span>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className={styles.field}>
            <div className={styles.passwordHeader}>
              <label htmlFor="password">Password</label>

              <a href="#">Forgot password?</a>
            </div>

            <div className={styles.inputContainer}>
              <span className={styles.icon} aria-hidden="true">
                ♙
              </span>

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className={styles.showPassword}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? "◉" : "◌"}
              </button>
            </div>
          </div>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <button type="submit" className={styles.submit} disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className={styles.register}>
          <span>Don&apos;t have an account?</span>

          <Link href="/cadastro">Create account</Link>
        </div>
      </div>
    </div>
  );
}
