export const LOCALES = ["en", "es", "de", "fr", "it"] as const;

export type Locale = (typeof LOCALES)[number];
export type Theme = "light" | "dark";

export function isLocale(value: unknown): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

export function preferredLocale(saved: unknown, acceptLanguage: string | null): Locale {
  if (isLocale(saved)) return saved;
  const languages = (acceptLanguage ?? "").split(",").map((entry) => {
    const [tag, weight] = entry.trim().toLowerCase().split(";");
    return { language: tag.split("-")[0], weight: weight ? Number(weight.trim().replace(/^q=/, "")) : 1 };
  }).filter(({ weight }) => weight > 0 && weight <= 1).sort((a, b) => b.weight - a.weight);
  return languages.map(({language}) => language).find(isLocale) ?? "en";
}
