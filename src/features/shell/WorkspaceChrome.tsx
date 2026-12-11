"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Icon, IconButton, Select } from "neth-web-ui-components";
import { clearChatDrafts } from "neth-web-ui-chat";
import { clearEditorialDrafts } from "@/features/briefs/review/draftStorage";
import { authDestination, type User } from "@/features/auth/session";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { COPY } from "./copy";
import { navigation, sectionFor, sections } from "./workspaceNav";
import { PreferenceTools } from "./PreferenceTools";
import { Sidebar } from "./Sidebar";
import s from "./WorkspaceStyles.module.css";

function keepFocusInDrawer(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab" || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
  const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("a[href],button,select,input,textarea,[tabindex]"))
    .filter(control => control.tabIndex >= 0 && !control.matches(":disabled") && control.getClientRects().length > 0);
  const first = controls[0], last = controls[controls.length - 1];
  if (!first || !last) return;
  if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}

export function WorkspaceChrome({user, onIdentityChange, children}: {
  user: User; onIdentityChange: () => void; children: ReactNode;
}) {
  const pathname = usePathname();
  const explicitProject = useSearchParams().get("project");
  const {locale} = usePreferences();
  const {snapshot, customer, project, projects, selectProject, selectCustomer, refresh, error, href} = useWorkspaceScope();
  const t = navigation[locale], copy = COPY[locale];
  const active = sectionFor(pathname);
  const tabs = sections.slice(0, 4);
  const [logoutFailure, setLogoutFailure] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  const priorActor = useRef<string | null>(null);
  useEffect(() => {
    if (!snapshot?.actor) return;
    if (priorActor.current && priorActor.current !== snapshot.actor) onIdentityChange();
    priorActor.current = snapshot.actor;
  }, [snapshot?.actor, onIdentityChange]);
  const closeMenu = useCallback(() => dialog.current?.close(), []);
  useEffect(() => { closeMenu(); }, [pathname, closeMenu]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 58rem)");
    const resize = () => { if (desktop.matches) closeMenu(); };
    desktop.addEventListener("change", resize);
    return () => desktop.removeEventListener("change", resize);
  }, [closeMenu]);
  function openMenu() {
    if (!dialog.current?.open) { dialog.current?.showModal(); setMenuOpen(true); }
  }
  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", {method:"POST", cache:"no-store"});
      if (!response.ok && response.status !== 401) throw new Error("Logout failed");
      clearChatDrafts();
      clearEditorialDrafts();
      closeMenu();
      window.location.replace("/login");
    } catch { setLogoutFailure(true); }
  }
  const common = { user, onLogout: logout, logoutFailure };
  const blocked = !snapshot || error === "session" || error === "forbidden";
  function signIn() {
    const { pathname, search, hash } = window.location;
    window.location.assign(authDestination("/login", hash, pathname + search));
  }
  return <div className={s.frame} data-rail={railOpen ? "open" : "closed"} data-conversation={active?.key === "chat" || undefined}>
    <a className={s.skip} href="#main-content">{copy.skip}</a>
    <div className={s.railToggle}>
      <IconButton icon={railOpen ? "panel-left-close" : "panel-left-open"} label={railOpen ? t.closeMenu : t.openMenu}
        className={s.panelButton} placement={railOpen ? "left" : "right"}
        data-action="toggle-workspace-sidebar" aria-controls="workspace-sidebar"
        aria-expanded={railOpen} onClick={() => setRailOpen(value => !value)}/>
    </div>
    <aside id="workspace-sidebar" className={s.desktop} inert={!railOpen}><Sidebar {...common}/></aside>
    <section className={s.body}>
      <header className={s.toolbar}>
        <button className={s.menuTrigger} type="button" onClick={openMenu} data-action="workspace-menu"
          aria-expanded={menuOpen} aria-controls="workspace-navigation-dialog" title={t.openMenu} aria-label={t.openMenu}>
          <Icon name="panel-left-open" size={18}/>
        </button>
        <div className={s.context}>
          <Select className={s.projectPicker} label={t.projectChoice} caption={t.currentProject}
            value={project?.id ?? ""} icon="project" data-scope="project" placeholder={t.noProject}
            options={projects.map(item => ({ value: item.id, label: item.title }))}
            disabled={!projects.length} onChange={id => { if (id !== project?.id) selectProject(id); }}/>
        </div>
        <div className={s.preferences}><PreferenceTools/></div>
        {active?.key === "chat" && <div id="neth-chat-inspector-control" className={s.inspectorControl}/>}
      </header>
      <main id="main-content" tabIndex={-1} className={s.content}>
        {blocked ? <section className={s.access} aria-live="polite">
          <span className={s.contextIcon}><Icon name="layers" size={20}/></span>
          <h1>{active ? t[active.key] : copy.workspace}</h1>
          <p role={error ? "alert" : "status"}>{error === "session" ? t.expired : error === "forbidden" ? t.forbidden : error ? copy.unavailable : copy.loading}</p>
          {error && <div className={s.accessActions}>
            {error === "session"
              ? <button type="button" onClick={signIn}>{copy.signIn}</button>
              : <><button type="button" onClick={() => void refresh()}>{copy.retry}</button>
                <button type="button" onClick={() => selectCustomer(null)}>{t.recover}</button></>}
          </div>}
        </section> : <div key={[snapshot?.actor, customer?.id, explicitProject].join("/")}>{children}</div>}
      </main>
    </section>
    <nav className={s.mobileTabs} aria-label={t.work}>
      {tabs.map(item => <Link href={href(item.path)} key={item.key}
        aria-current={active?.key === item.key ? "page" : undefined}>
        <Icon name={item.icon} size={18}/><span>{t[item.key]}</span></Link>)}
      <button type="button" aria-controls="workspace-navigation-dialog" aria-expanded={menuOpen} onClick={openMenu}
        data-current={active && !tabs.includes(active) ? "true" : undefined} title={active && !tabs.includes(active) ? t[active.key] : t.more}>
        <Icon name="menu" size={18}/><span>{t.more}</span>
      </button>
    </nav>
    <dialog ref={dialog} id="workspace-navigation-dialog" className={s.drawer} aria-label={copy.nav} onKeyDown={keepFocusInDrawer}
      onClose={() => setMenuOpen(false)} onClick={event => { if (event.target === dialog.current) closeMenu(); }}>
      <Sidebar {...common} onClose={closeMenu}/>
    </dialog>
  </div>;
}
