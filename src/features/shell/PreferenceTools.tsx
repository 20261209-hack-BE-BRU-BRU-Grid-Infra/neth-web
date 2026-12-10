"use client";

import { Icon } from "neth-web-ui-components";
import { Install } from "@/features/install/Install";
import { usePreferences } from "@/features/preferences/Preferences";
import { isLocale, LOCALES } from "@/features/preferences/locale";
import { COPY } from "./copy";
import s from "./ShellStyles.module.css";

const languages = { en:"English", es:"Español", de:"Deutsch", fr:"Français", it:"Italiano" };

export function PreferenceTools() {
  const { locale, theme, setLocale, setTheme } = usePreferences();
  const copy = COPY[locale];
  const themeLabel = theme === "dark" ? copy.light : copy.dark;
  return <>
    <select className={s.language} name="locale" title={copy.language} aria-label={copy.language}
      value={locale} onChange={event => isLocale(event.target.value) && setLocale(event.target.value)}>
      {LOCALES.map(code => <option key={code} value={code} lang={code}>{languages[code]}</option>)}
    </select>
    <button type="button" className={s.iconButton} title={themeLabel} aria-label={themeLabel} data-action="theme"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}><Icon name={theme === "dark" ? "sun" : "moon"} size={18}/></button>
    <Install/>
  </>;
}
