import type { Locale } from "../preferences/locale";
import { geographyCopy } from "./copy";

export function marketName(country: string, locale: Locale) {
  if (country === "EU") return geographyCopy[locale].eu;
  return /^[A-Z]{2}$/.test(country) ? new Intl.DisplayNames(locale, { type: "region" }).of(country) ?? country : country;
}
