import Link from "next/link";
import { Icon } from "neth-web-ui-components";
import { geographyCopy } from "../geography/copy";
import { marketName } from "../geography/markets";
import { isMarket, type MarketSnapshot } from "../geography/model";
import { marketCopy } from "../market/copy";
import { Quality } from "../market/Quality";
import type { Locale } from "../preferences/locale";
import type { WorkspaceCustomer } from "../scope/types";
import { mapCopy } from "./copy";
import { changeFromLastMonth, countrySignals } from "./mapModel";
import styles from "./Map.module.css";

const sectors = { cable: "copper", line: "aluminium", substation: "equipment", manufacturing: "manufacturing", power_market: "balancing" } as const;

export function MarketDetails({ country, customers, data, problem, locale, href, refresh }: {
  country: string; customers: WorkspaceCustomer[]; data?: MarketSnapshot; problem?: "unavailable" | "signIn";
  locale: Locale; href: string; refresh: () => void;
}) {
  const c = mapCopy[locale], market = marketCopy[locale], geo = geographyCopy[locale];
  const signals = countrySignals(data);
  const sourceOutage = data && Object.values(data.entries).some(entry =>
    entry.status?.country === country && entry.status.status === "unavailable");
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(locale, { style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 1 });
  return <section className={styles.inspector} data-map-detail={country} aria-label={marketName(country, locale)}>
    <header className={styles.detailsHead}>
      <h3>{marketName(country, locale)}</h3><span>{country}</span>
    </header>
    {customers.length > 0 && <div className={styles.clientList}><strong>{c.clients}</strong>
      <ul>{customers.map(client => <li key={client.id}>{client.name}</li>)}</ul></div>}
    {!isMarket(country) ? <p className={styles.note}>{geo.unsupported}</p> : <>
      {problem ? <div role="alert" className={styles.note}>{market[problem]}{" "}
        <button type="button" className={styles.textButton} onClick={refresh}>{geo.update}</button></div>
        : !data ? <p className={styles.note} role="status">{market.loading}</p>
        : signals.length === 0 ? <p className={styles.note}>{sourceOutage ? geo.feedUnavailable : c.noData}</p>
        : <ul className={styles.readings}>{signals.map(({ signal, material }) => {
          const power = material === "power_market";
          const date = new Intl.DateTimeFormat(locale, power
            ? { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }
            : { year: "numeric", month: "short", timeZone: "UTC" }).format(new Date(signal.observed_at));
          const change = changeFromLastMonth(signal);
          return <li key={material}>
            <div className={styles.readingTop}><span>{geo[sectors[material]]}</span>
              <a href={signal.url} data-map-evidence={material} target="_blank" rel="noopener noreferrer"
                aria-label={`${c.source} · ${signal.source} · ${geo[sectors[material]]}`}>
                {signal.source}<Icon name="arrow-up-right" size={13} /></a></div>
            <div className={styles.observed}><strong>{format.format(signal.value)}</strong>
              <span>{power ? signal.unit : market.indexUnit}</span></div>
            <div className={styles.period}><time dateTime={signal.observed_at}>{date}{power ? " UTC" : ""}</time>
              {change !== undefined && <span>{percent.format(change)} {c.previous}</span>}</div>
            <Quality locale={locale} item={signal} />
          </li>;
        })}</ul>}
      {sourceOutage && signals.length > 0 && <p className={styles.note}>{market.partial}</p>}
      <Link className={styles.history} href={href}>{c.details}<Icon name="arrow-right" size={15}/></Link>
    </>}
  </section>;
}
