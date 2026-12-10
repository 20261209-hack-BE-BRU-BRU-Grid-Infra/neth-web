"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { COPY } from "./copy";
import { PreferenceTools } from "./PreferenceTools";
import s from "./ShellStyles.module.css";

export function Header() {
  const {locale} = usePreferences();
  const path = usePathname();
  if (path === "/deck/neth-deck" || path === "/workspace" || path.startsWith("/workspace/")) return null;
  const copy = COPY[locale];
  return <header className={s.header}>
    <a className={s.skip} href="#main-content">{copy.skip}</a>
    <Link className={s.brand} href="/" aria-label={`Neth · ${copy.back}`}><span className={s.logo} aria-hidden="true">N</span>Neth</Link>
    <div className={s.headerActions}>
      <a href="/deck/neth-deck" className={s.deckLink}>{copy.deck} <Icon name="arrow-up-right" size={16}/></a>
      <PreferenceTools/>
    </div>
  </header>;
}
