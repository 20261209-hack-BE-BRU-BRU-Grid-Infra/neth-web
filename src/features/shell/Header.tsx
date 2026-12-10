"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "neth-web-ui-components";
import { Install } from "@/features/install/Install";
import { isLocale, LOCALES } from "@/features/preferences/locale";
import { usePreferences } from "@/features/preferences/Preferences";
import { COPY } from "./copy";
import s from "./ShellStyles.module.css";

const LANGUAGE = { en: "English", es: "Español", de: "Deutsch", fr: "Français", it: "Italiano" };

export function Header() {
  const { locale, theme, setLocale, setTheme } = usePreferences();
  const path = usePathname();
  if (path === "/deck/neth-deck") return null;
  const copy = COPY[locale];
  const themeLabel = theme === "dark" ? copy.light : copy.dark;
  return <header className={s.header}>
    <a className={s.skip} href="#main-content">{copy.skip}</a>
    <Link className={s.brand} href="/" aria-label={`Neth · ${copy.back}`}><span className={s.logo} aria-hidden="true">N</span>Neth</Link>
    <div className={s.headerActions}>
      <a href="/deck/neth-deck" className={s.deckLink}>{copy.deck} <Icon name="arrow-up-right" size={16}/></a>
      <select className={s.language} name="locale" title={copy.language} aria-label={copy.language} value={locale} onChange={(event) => isLocale(event.target.value) && setLocale(event.target.value)}>
        {LOCALES.map((code) => <option key={code} value={code} lang={code}>{LANGUAGE[code]}</option>)}
      </select>
      <button type="button" className={s.iconButton} title={themeLabel} aria-label={themeLabel} data-action="theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}><Icon name={theme === "dark" ? "sun" : "moon"} size={18}/></button>
      <Install />
    </div>
  </header>;
}
