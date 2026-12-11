"use client";

import { Icon, Select } from "neth-web-ui-components";
import { Install } from "@/features/install/Install";
import { usePreferences } from "@/features/preferences/Preferences";
import { isLocale, LOCALES } from "@/features/preferences/locale";
import { COPY } from "./copy";
import s from "./ShellStyles.module.css";

const languages = { en:"English", es:"Español", de:"Deutsch", fr:"Français", it:"Italiano" };
const options = LOCALES.map(code => ({ value: code, label: languages[code], lang: code }));

export function PreferenceTools() {
  const { locale, theme, setLocale, setTheme } = usePreferences();
  const copy = COPY[locale];
  const themeLabel = theme === "dark" ? copy.light : copy.dark;
  return <>
    <Select className={s.language} label={copy.language} data-scope="locale" icon="globe"
      value={locale} options={options} onChange={code => { if (isLocale(code)) setLocale(code); }}/>
    <button type="button" className={s.iconButton} title={themeLabel} aria-label={themeLabel} data-action="theme"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}><Icon name={theme === "dark" ? "sun" : "moon"} size={18}/></button>
    <Install/>
  </>;
}
