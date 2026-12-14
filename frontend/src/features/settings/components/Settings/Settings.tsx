"use client";

import { PageHeader } from "@/components/layout/PageHeader/PageHeader";
import { useLogout } from "@/features/auth/hooks/use-logout";
import { settingsMock } from "../../data/settings.mock";

import styles from "./Settings.module.scss";

type Row = { label: string; value: string };

function SettingsList({ rows }: { rows: Row[] }) {
  return (
    <dl className={styles.list}>
      {rows.map((row) => (
        <div key={row.label}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// Read-only for now: the values can only change once the API exists.
export function Settings() {
  const logout = useLogout();
  const { profile, preferences, security } = settingsMock;

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Your profile, preferences and security."
      />

      <div className={styles.page}>
        <section className={styles.card} aria-labelledby="profile-title">
          <h2 id="profile-title">Profile</h2>

          <div className={styles.profile}>
            <span className={styles.avatar} aria-hidden="true">
              {profile.name.charAt(0)}
            </span>

            <div className={styles.identity}>
              <strong>{profile.name}</strong>
              <span>{profile.email}</span>
            </div>
          </div>

          <SettingsList
            rows={[{ label: "Member since", value: profile.memberSince }]}
          />
        </section>

        <section className={styles.card} aria-labelledby="preferences-title">
          <h2 id="preferences-title">Preferences</h2>

          <SettingsList
            rows={[
              { label: "Language", value: preferences.language },
              { label: "Currency", value: preferences.currency },
              { label: "Date format", value: preferences.dateFormat },
              { label: "Theme", value: preferences.theme },
            ]}
          />
        </section>

        <section className={styles.card} aria-labelledby="security-title">
          <h2 id="security-title">Security</h2>

          <SettingsList
            rows={[
              { label: "Password", value: security.password },
              { label: "Two-factor authentication", value: security.twoFactor },
              { label: "Active sessions", value: security.activeSessions },
            ]}
          />
        </section>

        <section className={styles.card} aria-labelledby="session-title">
          <h2 id="session-title">Session</h2>

          <div className={styles.session}>
            <p>Leave the app on this device.</p>

            <button type="button" className={styles.signOut} onClick={logout}>
              Sign out
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
