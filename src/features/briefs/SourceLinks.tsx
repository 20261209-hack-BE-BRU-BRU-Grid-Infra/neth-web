import { Icon } from "neth-web-ui-components";
import { marketName } from "../geography/markets";
import { marketCopy } from "../market/copy";
import type { Locale } from "../preferences/locale";
import { safeCitationUrl, type BriefSource } from "./evidence";
import styles from "./SourceLinksStyles.module.css";

const sourceDateLabels: Record<Locale, string> = {
  en: "Source date", es: "Fecha de la fuente", de: "Quellendatum",
  fr: "Date de la source", it: "Data della fonte",
};

function citationDate(value: string, locale: Locale): string | undefined {
  if (/^\d{4}-(?:0[1-9]|1[0-2])$/.test(value)) {
    const month = new Date(value + "-01T00:00:00Z");
    return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(month);
  }
  const calendar = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const instant = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(value);
  if (!calendar && !instant) return undefined;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()) || (calendar && !date.toISOString().startsWith(value))) return undefined;
  if (calendar) return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(date);
  return new Intl.DateTimeFormat(locale, {
    year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    ...(value.slice(16, 17) === ":" ? { second: "2-digit" as const } : {}),
    timeZone: "UTC", timeZoneName: "short",
  }).format(date);
}

function Dated({ value, label, locale }: { value?: string; label: string; locale: Locale }) {
  if (!value) return null;
  const display = citationDate(value, locale);
  return <span>{label} {display ? <time dateTime={value} title={value}>{display}</time> : value}</span>;
}

export function SourceLinks({ sources, locale }: { sources: BriefSource[]; locale: Locale }) {
  if (sources.length === 0) return null;
  const copy = marketCopy[locale];
  return (
    <ul className={styles.sources} aria-label={copy.evidence}>
      {sources.map((source, index) => {
        const url = safeCitationUrl(source.url);
        return <li key={index} data-source-country={source.country} data-source-geo={source.geo}>
          {url ? <a href={url} target="_blank" rel="noopener noreferrer nofollow ugc" className={styles.title}>
            {source.title} <Icon name="arrow-up-right" size={15} />
          </a> : <span className={styles.title}>{source.title}</span>}
          <div className={styles.metadata}>
            {source.provider && <span>{source.provider}</span>}
            {(source.country || source.geo) && <span>
              {source.country && marketName(source.country, locale)}
              {source.geo && source.geo !== source.country && (source.country ? ` (${source.geo})` : source.geo)}
            </span>}
            <Dated value={source.publishedAt} label={copy.publication} locale={locale} />
            <Dated value={source.referencePeriod} label={copy.referenceMonth} locale={locale} />
            <Dated value={source.observedAt} label={copy.date} locale={locale} />
            <Dated value={source.sourceDate} label={sourceDateLabels[locale]} locale={locale} />
          </div>
        </li>;
      })}
    </ul>
  );
}
