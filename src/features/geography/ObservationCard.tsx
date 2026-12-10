import { Icon, type IconName, Panel } from "neth-web-ui-components";
import { marketCopy } from "../market/copy";
import { Quality } from "../market/Quality";
import type { Locale } from "../preferences/locale";
import { geographyCopy } from "./copy";
import { marketName } from "./markets";
import type { MarketCode, MarketEntry, Material } from "./model";
import styles from "./Markets.module.css";

const series: Record<Material, { title: "copper" | "aluminium" | "equipment" | "balancing" | "manufacturing"; icon: IconName; code: string }> = {
  cable: { title: "copper", icon: "copper", code: "C2444" },
  line: { title: "aluminium", icon: "cable", code: "C2442" },
  substation: { title: "equipment", icon: "transformer", code: "C2711" },
  manufacturing: { title: "manufacturing", icon: "layers", code: "C" },
  power_market: { title: "balancing", icon: "activity", code: "ods162" },
};

export function ObservationCard({ material, entry, country, locale }: {
  material: Material; entry?: MarketEntry; country: MarketCode; locale: Locale;
}) {
  const c = geographyCopy[locale];
  const meta = series[material];
  const power = material === "power_market";
  const { signal, status } = entry ?? {};
  const outside = status?.status === "out_of_scope";
  const officialCountry = signal?.country ?? status?.country ?? (power ? "BE" : country);
  const observed = signal?.observed_at ?? status?.observed_at;
  const sourceLink = signal?.url ?? status?.url;
  const health = signal ?? status;
  const missing = outside ? c.outside : !status || status.status === "unavailable" ? c.feedUnavailable
    : power && status.value_available === false ? marketCopy[locale].withheld : c.noObservation;
  const period = observed && new Intl.DateTimeFormat(locale, power
    ? { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" } : { year: "numeric", month: "long", timeZone: "UTC" }).format(new Date(observed));
  return <Panel className={styles.observation} data-material={material} data-source-country={officialCountry}>
    <div className={styles.seriesTop}><span className={styles.icon}><Icon name={meta.icon} /></span>
      <span className={styles.publisher}>{power ? "Elia" : "Eurostat"}<span>{meta.code}</span></span></div>
    <h3>{c[meta.title]}</h3>
    {signal ? <div className={styles.value}><strong>{new Intl.NumberFormat(locale, { maximumFractionDigits: power ? 4 : 2 }).format(signal.value)}</strong>
      <small>{power ? signal.unit : marketCopy[locale].indexUnit}</small></div>
      : <div className={styles.noValue}><strong aria-hidden="true">—</strong><small>{missing}</small></div>}
    <div className={styles.details}>
      <span><Icon name="globe" size="1em" />{marketName(officialCountry, locale)}</span>
      {observed && <time dateTime={observed}><Icon name="clock" size="1em"/>{period}{power ? " UTC" : ""}</time>}
    </div>
    {health && <Quality locale={locale} item={health} />}
    {sourceLink && <a className={styles.evidence} href={sourceLink} target="_blank" rel="noopener noreferrer"
      aria-label={`${c.evidence} · ${c[meta.title]} · ${marketName(officialCountry, locale)}`}>
      {c.evidence}<Icon name="arrow-up-right" size="1em" /></a>}
  </Panel>;
}
