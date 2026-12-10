"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Locale, Theme } from "./locale";

type Preferences = {
  locale: Locale;
  theme: Theme;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
};

const PreferencesContext = createContext<Preferences | null>(null);

function storePreference(key: string, value: string) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${key}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function PreferencesProvider({ initialLocale, initialTheme, children }: {
  initialLocale: Locale; initialTheme: Theme | null; children: ReactNode;
}) {
  const [locale, updateLocale] = useState(initialLocale);
  const [selection, updateSelection] = useState<Theme | null>(initialTheme);
  const [osDark, setOsDark] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setOsDark(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const theme = selection ?? (osDark ? "dark" : "light");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = locale;
  }, [theme, locale]);
  return <PreferencesContext.Provider value={{
    locale, theme,
    setLocale(next) { updateLocale(next); storePreference("neth-locale", next); },
    setTheme(next) { updateSelection(next); storePreference("neth-theme", next); },
  }}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): Preferences {
  const preferences = useContext(PreferencesContext);
  if (!preferences) throw new Error("PreferencesProvider is required");
  return preferences;
}
