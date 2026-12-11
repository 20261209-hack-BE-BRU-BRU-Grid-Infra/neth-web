"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, IconButton, Select } from "neth-web-ui-components";
import type { User } from "@/features/auth/session";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { COPY } from "./copy";
import { ProjectChats } from "./ProjectChats";
import { navigation, sectionFor, sections } from "./workspaceNav";
import s from "./WorkspaceStyles.module.css";

export function Sidebar({ user, onLogout, logoutFailure, onClose }: {
  user: User; onLogout: () => void; logoutFailure: boolean; onClose?: () => void;
}) {
  const {locale} = usePreferences();
  const copy = COPY[locale], t = navigation[locale];
  const {customers, customer, selectCustomer, href} = useWorkspaceScope();
  const pathname = usePathname();
  const section = sectionFor(pathname);
  return <div className={s.railContent}>
    <div className={s.railHead}>
      <Link className={s.brand} href="/" onClick={onClose} aria-label={`Neth · ${copy.back}`}>
        <img src="/icons/neth-192.png" alt="" width={26} height={26}/><span>Neth</span>
      </Link>
      {onClose && <IconButton icon="panel-left-close" label={t.closeMenu} onClick={onClose} placement="left" className={s.panelButton}/>}
    </div>
    <div className={s.customerControl}>
      <Select className={s.customerPicker} label={t.customerChoice} caption={t.customers}
        icon="layers" data-scope="customer" placeholder="—" value={customer?.id ?? ""} disabled={!customers.length}
        options={customers.map(entry => ({ value: entry.id, label: entry.name }))}
        onChange={id => { if (id !== customer?.id) selectCustomer(id); }}/>
    </div>
    <div className={s.railScroll}>
      {(["work","manage"] as const).map(group => <div key={group}>
        <nav aria-label={t[group]} className={s.nav}><div className={s.group}>
          <p>{t[group]}</p>
          {sections.filter(item => item.group === group).map(item => <Link key={item.key}
            href={href(item.path)} className={s.navLink} onClick={onClose}
            aria-current={section?.key === item.key ? "page" : undefined}>
            <Icon name={item.icon} size={16}/><span>{t[item.key]}</span>
          </Link>)}
        </div></nav>
        {group === "work" && <ProjectChats title={t.projects} onNavigate={onClose}/>}
      </div>)}
    </div>
    <div className={s.railFoot}>
      <span className={s.avatar} aria-hidden="true"><Icon name="user" size={17}/></span>
      <span className={s.identity}><small>{copy.account}</small><b title={user.name}>{user.name}</b></span>
      <button type="button" data-action="logout" aria-label={copy.signedOut} title={copy.signedOut}
        className={s.iconButton} onClick={onLogout}><Icon name="logout" size={18}/></button>
    </div>
    {logoutFailure && <p role="alert" className={s.error}>{copy.unavailable}</p>}
  </div>;
}
