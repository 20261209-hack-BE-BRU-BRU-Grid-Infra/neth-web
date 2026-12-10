"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { COPY } from "@/features/shell/copy";
import s from "@/features/shell/ShellStyles.module.css";
import { registerAccount, signedInDestination, signIn, type AccountError } from "./session";
import { registerCopy } from "./registerCopy";

export function SignIn({ showForm = false }: { showForm?: boolean }) {
  const { locale } = usePreferences();
  const copy = { ...COPY[locale], ...registerCopy[locale] };
  const router = useRouter();
  const formId = useId();
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState<AccountError | null>(null);
  const [pending, setPending] = useState<"account" | "demo" | null>(null);
  async function enter(credentials?: { username: string; password: string }) {
    if (pending) return;
    setPending(credentials ? "account" : "demo");
    setError(null);
    const result = registering && credentials ? await registerAccount(credentials) : await signIn(credentials);
    if (!result) { router.replace(signedInDestination(window.location.search, window.location.hash)); return; }
    setError(result);
    setPending(null);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void enter({ username: String(data.get("username")), password: String(data.get("password")) });
  }
  return <div className={s.authActions} aria-busy={pending !== null}>
    {showForm && <><form key={registering ? "register" : "login"} method="post" action={registering ? "/api/auth/register" : "/api/auth/login"}
      onSubmit={submit} className={s.form} aria-label={registering ? copy.createAccount : copy.signIn}>
      <label>{copy.user}<input name="username" required autoComplete="username" autoCapitalize="none" spellCheck={false}
        maxLength={registering ? 64 : 320} pattern={registering ? "[a-z0-9][a-z0-9._\\-]{2,63}" : undefined}
        aria-describedby={registering ? formId + "-username" : undefined} /></label>
      {registering && <small id={formId + "-username"}>{copy.usernameHint}</small>}
      <label>{copy.password}<input type="password" required name="password" autoComplete={registering ? "new-password" : "current-password"}
        maxLength={registering ? 128 : 1024} aria-describedby={registering ? formId + "-password" : undefined} /></label>
      {registering && <small id={formId + "-password"}>{copy.passwordHint}</small>}
      <button type="submit" disabled={pending !== null} className={s.primary}>
        {registering ? (pending === "account" ? copy.creatingAccount : copy.createAccount) : (pending === "account" ? copy.signing : copy.signIn)}
        <Icon name="login" size={18} />
      </button>
    </form><button type="button" className={s.secondary} disabled={pending !== null}
      onClick={() => { setRegistering(!registering); setError(null); }}>
      {registering ? copy.existingAccount : copy.createAccount}
    </button><div className={s.divider}>{copy.or}</div></>}
    <button type="button" disabled={pending !== null} data-action="demo" onClick={() => void enter()} className={showForm ? s.secondary : s.primary}>
      {pending === "demo" ? copy.signing : copy.demo} <Icon name="arrow-right" size={18}/>
    </button>
    {error && <p className={s.error} role="alert">{copy[error]}</p>}
  </div>;
}
