"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "neth-web-ui-components";
import type { User } from "@/features/auth/session";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { COPY } from "./copy";
import { navigation, sectionFor, sections } from "./workspaceNav";
import s from "./WorkspaceStyles.module.css";

export function Sidebar({ user, onLogout, logoutFailure, onClose }: {
  user: User; onLogout: () => void; logoutFailure: boolean; onClose?: () => void;
}) {
  const {locale} = usePreferences();
  const copy = COPY[locale], t = navigation[locale];
  const {customers, customer, selectCustomer, chats, href} = useWorkspaceScope();
  const pathname = usePathname();
  const section = sectionFor(pathname);
  return <div className={s.railContent}>
    <div className={s.railHead}>
      <Link className={s.brand} href="/" onClick={onClose} aria-label={`Neth · ${copy.back}`}>
        <img src="/icons/neth-192.png" alt="" width={36} height={36}/><span>Neth</span>
      </Link>
      {onClose && <button type="button" aria-label={t.closeMenu} onClick={onClose} className={s.iconButton}><Icon name="close"/></button>}
    </div>
    <label className={s.customerControl}>
      <Icon name="layers" size={18}/>
      <span><small>{t.customers}</small><select aria-label={t.customerChoice} data-scope="customer"
        value={customer?.id ?? ""} disabled={!customers.length} onChange={event => { selectCustomer(event.target.value); onClose?.(); }}>
        {!customer && <option value="">—</option>}
        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select></span>
      <Icon name="chevron-down" size={13}/>
    </label>
    <div className={s.railScroll}>
      <nav aria-label={copy.nav} className={s.nav}>
        {(["work","manage"] as const).map(group => <div className={s.group} key={group}>
          <p>{t[group]}</p>
          {sections.filter(item => item.group === group).map(item => <Link key={item.key}
            href={href(item.path)} className={s.navLink} onClick={onClose}
            aria-current={section?.key === item.key ? "page" : undefined}>
            <Icon name={item.icon} size={19}/><span>{t[item.key]}</span>
          </Link>)}
        </div>)}
      </nav>
      {chats.length > 0 && <nav className={s.chatList} aria-label={t.recent}>
        <p>{t.recent}</p>
        {chats.slice(0, 4).map(chat => <Link href={href("/workspace/chat/" + chat.id)} key={chat.id}
          onClick={onClose} title={chat.title}><span className={s.chatDot} aria-hidden="true"/>{chat.title}</Link>)}
      </nav>}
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
