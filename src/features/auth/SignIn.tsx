"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { COPY } from "@/features/shell/copy";
import s from "@/features/shell/ShellStyles.module.css";
import { authDestination, signIn, type AuthError } from "./session";

export function SignIn({ showForm = false }: { showForm?: boolean }) {
  const { locale } = usePreferences();
  const copy = COPY[locale];
  const router = useRouter();
  const [error, setError] = useState<AuthError | null>(null);
  const [busy, setBusy] = useState(false);
  async function enter(credentials?: { username: string; password: string }) {
    if (busy) return;
    setBusy(true);
    setError(null);
    const result = await signIn(credentials);
    if (!result) { router.replace(authDestination("/workspace", window.location.hash)); return; }
    setError(result);
    setBusy(false);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void enter({ username: String(data.get("username")), password: String(data.get("password")) });
  }
  return <div className={s.authActions}>
    {showForm && <><form onSubmit={submit} className={s.form}>
      <label>{copy.user}<input name="username" required autoComplete="username" maxLength={320} /></label>
      <label>{copy.password}<input type="password" required name="password" autoComplete="current-password" maxLength={1024} /></label>
      <button type="submit" disabled={busy} className={s.primary}>{busy ? copy.signing : copy.signIn} <Icon name="login" size={18} /></button>
    </form><div className={s.divider}>{copy.or}</div></>}
    <button type="button" disabled={busy} data-action="demo" onClick={() => void enter()} className={showForm ? s.secondary : s.primary}>
      {busy ? copy.signing : copy.demo} <Icon name="arrow-right" size={18}/>
    </button>
    {error && <p className={s.error} role="alert">{copy[error]}</p>}
  </div>;
}
