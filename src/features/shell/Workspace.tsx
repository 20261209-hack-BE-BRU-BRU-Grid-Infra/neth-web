"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authDestination, readUser, type User } from "@/features/auth/session";
import { usePreferences } from "@/features/preferences/Preferences";
import { WorkspaceScopeProvider } from "@/features/scope/WorkspaceScope";
import { WorkspaceChrome } from "./WorkspaceChrome";
import { COPY } from "./copy";
import s from "./ShellStyles.module.css";

export function Workspace({ children }: { children: ReactNode }) {
  const {locale} = usePreferences();
  const copy = COPY[locale];
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const refreshIdentity = useCallback(() => {
    setUser(null);
    setAttempt(value => value + 1);
  }, []);
  useEffect(() => {
    const abort = new AbortController();
    setError(false);
    readUser(abort.signal).then(nextUser => {
      if (abort.signal.aborted) return;
      setUser(nextUser);
      if (!nextUser) {
        router.replace(authDestination("/login", window.location.hash, window.location.pathname + window.location.search));
      }
    }).catch(() => { if (!abort.signal.aborted) { setUser(null); setError(true); } });
    return () => abort.abort();
  }, [attempt, router]);
  if (!user) return <main id="main-content" className={s.page} aria-live="polite"><p>{error ? copy.unavailable : copy.loading}</p>
    {error && <button className={s.secondary} type="button" onClick={() => setAttempt(value => value + 1)}>{copy.retry}</button>}</main>;
  return <WorkspaceScopeProvider><WorkspaceChrome user={user} onIdentityChange={refreshIdentity}>{children}</WorkspaceChrome></WorkspaceScopeProvider>;
}
