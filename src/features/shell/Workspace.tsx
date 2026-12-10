"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "neth-web-ui-components";
import { authDestination, readUser, type User } from "@/features/auth/session";
import { usePreferences } from "@/features/preferences/Preferences";
import { WorkspaceScopeProvider } from "@/features/scope/WorkspaceScope";
import { COPY } from "./copy";
import s from "./ShellStyles.module.css";

function WorkspaceNav({ user }: { user: User }) {
  const {locale} = usePreferences();
  const copy = COPY[locale];
  const pathname = usePathname();
  const router = useRouter();
  const [failure,setFailure] = useState(false);
  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", {method:"POST", cache:"no-store"});
      if (!response.ok && response.status !== 401) throw new Error("Logout failed");
      router.replace("/login");
      router.refresh();
    } catch { setFailure(true); }
  }
  return <nav aria-label={copy.nav} className={s.workspaceNav}>
    <Link href="/workspace" aria-current={pathname === "/workspace" ? "page" : undefined}><Icon name="market" size={19}/>{copy.overview}</Link>
    <Link href="/workspace/chat" aria-current={pathname === "/workspace/chat" ? "page" : undefined}><Icon name="chat" size={19}/>{copy.chat}</Link>
    <span className={s.account} title={copy.account}>{user.name}</span>
    <button type="button" data-action="logout" aria-label={copy.signedOut} title={copy.signedOut} onClick={logout}><Icon name="logout" size={18}/></button>
    {failure && <span role="alert">{copy.unavailable}</span>}
  </nav>;
}

export function Workspace({ children }: { children: ReactNode }) {
  const { locale } = usePreferences();
  const copy = COPY[locale];
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [error,setError] = useState(false);
  const [attempt,setAttempt] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    setError(false);
    readUser(abort.signal).then(user => {
      if (abort.signal.aborted) return;
      setUser(user);
      if (!user) router.replace(authDestination("/login", window.location.hash));
    }).catch(() => { if (!abort.signal.aborted) { setUser(null); setError(true); } });
    return () => abort.abort();
  }, [attempt, router, pathname]);
  if (!user) return <main id="main-content" className={s.page} aria-live="polite"><p>{error ? copy.unavailable : copy.loading}</p>
    {error && <button className={s.secondary} type="button" onClick={() => setAttempt(a => a + 1)}>{copy.retry}</button>}</main>;
  return <WorkspaceScopeProvider><main className={s.workspace} id="main-content"><WorkspaceNav user={user}/>
    {pathname === "/workspace" && <h1>{copy.overview}</h1>}{children}</main></WorkspaceScopeProvider>;
}
