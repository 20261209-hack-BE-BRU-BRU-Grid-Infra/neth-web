import { geographyCopy } from "../geography/copy";
import { marketName } from "../geography/markets";
import { marketCopy } from "./copy";
import type { Signal } from "./dashboard";
import { materialNames } from "./materialNames";

export type Locale = keyof typeof marketCopy;

export function materialLabel(value: string, locale: Locale) {
  return Object.hasOwn(materialNames[locale], value) ? materialNames[locale][value] : value;
}

export function displayDate(value: string, locale: Locale, fallback: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return fallback;
  const isCalendarDate = /^\d{4}-\d{2}-\d{2}$/.test(value);
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium", ...(isCalendarDate ? { timeZone: "UTC" } : { timeStyle: "short" }),
  }).format(date);
}

const knownTitles: Readonly<Record<string, "copperSeries" | "aluminiumSeries" | "transformerSeries" | "powerSeries">> = {
  "EU-27 producer prices · Copper production": "copperSeries",
  "EU-27 producer prices · Aluminium production": "aluminiumSeries",
  "EU-27 producer prices · Manufacture of electric motors, generators and transformers": "transformerSeries",
  "Belgian quarter-hour imbalance settlement price": "powerSeries",
};

const eurostatSectors: Readonly<Record<string, "copper" | "aluminium" | "equipment" | "manufacturing">> = {
  cable: "copper", line: "aluminium", substation: "equipment", manufacturing: "manufacturing",
};

export function signalTitle(item: Signal, locale: Locale): string {
  if (item.source === "Eurostat" && item.country && Object.hasOwn(eurostatSectors, item.material)) {
    const g = geographyCopy[locale];
    return `${marketName(item.country, locale)} · ${g.indices} · ${g[eurostatSectors[item.material]]}`;
  }
  const raw = item.title.replace(/ \(latest value (?:imputed by Eurostat|provisional|estimated|carries a Eurostat quality flag)\)$/, "");
  return Object.hasOwn(knownTitles, raw) ? marketCopy[locale][knownTitles[raw]] : item.title;
}

export function referenceMonth(item: Signal): string | undefined {
  return item.source === "Eurostat" && /^\d{4}-\d{2}-01$/.test(item.observed_at)
    ? item.observed_at.slice(0, 7) : undefined;
}

export function observedDate(item: Signal, locale: Locale) {
  const c = marketCopy[locale];
  const monthly = referenceMonth(item);
  const date = new Date(item.observed_at);
  if (!monthly || !Number.isFinite(date.getTime())) return { label: c.date, date: displayDate(item.observed_at, locale, c.unknown) };
  return { label: c.referenceMonth, date: new Intl.DateTimeFormat(locale, {
    year: "numeric", month: "long", timeZone: "UTC",
  }).format(date) };
}
