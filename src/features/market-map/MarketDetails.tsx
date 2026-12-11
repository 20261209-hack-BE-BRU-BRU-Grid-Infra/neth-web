import Link from "next/link";
import { Icon } from "neth-web-ui-components";
import { geographyCopy } from "../geography/copy";
import { historyWindow, monthNumber, type MonthlyPoint } from "../geography/history";
import { historyCopy } from "../geography/historyCopy";
import { marketName } from "../geography/markets";
import { isMarket, type MarketSignal, type MarketSnapshot, type Material } from "../geography/model";
import { marketCopy } from "../market/copy";
import { materialLabel } from "../market/format";
import { Quality } from "../market/Quality";
import type { Locale } from "../preferences/locale";
import type { WorkspaceCustomer } from "../scope/types";
import { mapCopy } from "./copy";
import { GlobalCopperBenchmark } from "./GlobalCopperBenchmark";
import { changeFromLastMonth, countrySignals, latestMarketReadings } from "./mapModel";
import styles from "./Map.module.css";

const sectors = { cable: "copper", line: "aluminium", substation: "equipment", manufacturing: "manufacturing", power_market: "balancing" } as const;

function ReadingHistory({ points, locale }: { points: MonthlyPoint[]; locale: Locale }) {
  const rows = historyWindow(points, "12");
  if (rows.length < 2) return null;
  const month = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", timeZone: "UTC" });
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const first = monthNumber(rows[0].date);
  const last = rows[rows.length - 1];
  const width = 100 / (monthNumber(last.date) - first + 1);
  const max = Math.max(...rows.map(row => row.value));
  return <figure className={styles.miniHistory}>
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" role="img" aria-label={
      rows.map(row => `${month.format(new Date(row.date))} · ${number.format(row.value)}`).join(", ")
    }>{rows.map(row => <rect key={row.date} x={(monthNumber(row.date) - first + .12) * width}
      y={24 - 24 * row.value / max} width={width * .76} height={24 * row.value / max}/>)}</svg>
    <figcaption><span>{historyCopy[locale].title}</span>
      <span>{month.format(new Date(rows[0].date))} – {month.format(new Date(last.date))}</span></figcaption>
  </figure>;
}

function Reading({ signal, material, locale, select }: {
  signal: MarketSignal; material: Material; locale: Locale; select?: (country: string) => void;
}) {
  const c = mapCopy[locale], geo = geographyCopy[locale];
  const power = material === "power_market";
  const date = new Intl.DateTimeFormat(locale, power
    ? { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }
    : { year: "numeric", month: "long", timeZone: "UTC" }).format(new Date(signal.observed_at));
  const change = changeFromLastMonth(signal);
  const percent = new Intl.NumberFormat(locale, { style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 1 });
  return <li data-map-note="">
    <div className={styles.readingTop}>
      {select ? <button type="button" className={styles.countryLink} onClick={() => select(signal.country)}>
        {marketName(signal.country, locale)}<Icon name="arrow-right" size={14}/></button>
        : <span>{geo[sectors[material]]}</span>}
      <a href={signal.url} data-map-evidence={material} target="_blank" rel="noopener noreferrer"
        aria-label={`${c.source} · ${signal.source} · ${geo[sectors[material]]}`}>
        {signal.source}<Icon name="arrow-up-right" size={13}/></a>
    </div>
    {select && <p className={styles.note}>{geo[sectors[material]]}</p>}
    <div className={styles.observed}><strong>{new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(signal.value)}</strong>
      <span>{power ? signal.unit : marketCopy[locale].indexUnit}</span></div>
    <div className={styles.period}><time dateTime={signal.observed_at}>{date}{power ? " UTC" : ""}</time>
      {change !== undefined && <span>{percent.format(change)} {c.previous}</span>}</div>
    {!select && signal.history && <ReadingHistory points={signal.history} locale={locale}/>}
    <div className={styles.tags} data-map-tags="" role="group" aria-label={c.tags}>
      <span>{materialLabel(material, locale)}</span><span>{signal.country}</span>
    </div>
    <Quality locale={locale} item={signal}/>
  </li>;
}

export function WorldActivity({ markets, pending, unavailable, locale, select }: {
  markets: MarketSnapshot[]; pending: boolean; unavailable: boolean; locale: Locale; select: (country: string) => void;
}) {
  const c = mapCopy[locale];
  const readings = latestMarketReadings(markets);
  return <>
    <GlobalCopperBenchmark locale={locale}/>
    <h4 className={styles.subheading}>{c.latest}</h4>
    {pending && <p role="status" className={styles.note}>{c.checking}</p>}
    {unavailable && <p className={styles.note}>{marketCopy[locale].partial}</p>}
    {readings.length > 0 ? <ul className={styles.readings}>{readings.map(row =>
      <Reading key={row.signal.country} {...row} locale={locale} select={select}/>)}</ul>
      : !pending && <p data-map-note="" className={styles.note}>{c.noReadings}</p>}
  </>;
}

export function MarketDetails({ country, customers, data, problem, locale, href, refresh }: {
  country: string; customers: WorkspaceCustomer[]; data?: MarketSnapshot; problem?: "unavailable" | "signIn";
  locale: Locale; href: string; refresh: () => void;
}) {
  const c = mapCopy[locale], market = marketCopy[locale], geo = geographyCopy[locale];
  const signals = countrySignals(data);
  const sourceOutage = data && Object.values(data.entries).some(entry =>
    entry.status?.country === country && entry.status.status === "unavailable");
  return <>
    {customers.length > 0 && <div className={styles.clientList}><strong>{c.clients}</strong>
      <ul>{customers.map(client => <li key={client.id}>{client.name}</li>)}</ul></div>}
    <h4 className={styles.subheading}>{c.notes}</h4>
    {!isMarket(country) ? <p className={styles.note} data-map-note="">{geo.unsupported}</p> : <>
      {problem ? <div role="alert" data-map-note="" className={styles.note}>{market[problem]}{" "}
        <button type="button" className={styles.textButton} onClick={refresh}>{geo.update}</button></div>
        : !data ? <p className={styles.note} role="status">{market.loading}</p>
        : signals.length === 0 ? <p className={styles.note} data-map-note="">{sourceOutage ? geo.feedUnavailable : c.noData}</p>
        : <ul className={styles.readings}>{signals.map(row => <Reading key={row.material} {...row} locale={locale}/>)}</ul>}
      {sourceOutage && signals.length > 0 && <p className={styles.note}>{market.partial}</p>}
      <Link className={styles.history} href={href}>{c.details}<Icon name="arrow-right" size={15}/></Link>
    </>}
  </>;
}
