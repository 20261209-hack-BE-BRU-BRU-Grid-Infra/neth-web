"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button, Icon } from "neth-web-ui-components";
import { authDestination } from "../auth/session";
import { marketCopy } from "../market/copy";
import { displayDate } from "../market/format";
import { usePreferences } from "../preferences/Preferences";
import type { Locale } from "../preferences/locale";
import { useWorkspaceScope } from "../scope/WorkspaceScope";
import { COPY } from "../shell/copy";
import { geographyCopy } from "./copy";
import { marketName } from "./markets";
import { MarketHistory } from "./MarketHistory";
import { isMarket, MARKETS, MATERIALS, type MarketCode } from "./model";
import { ObservationCard } from "./ObservationCard";
import { useCountryDashboard } from "./useCountryDashboard";
import styles from "./Markets.module.css";

function selectMarket(country?: MarketCode) {
  const url = new URL(window.location.href);
  if (country) url.searchParams.set("country", country);
  else url.searchParams.delete("country");
  window.history.replaceState(null, "", url);
}

function MarketResults({ country, locale }: { country: MarketCode; locale: Locale }) {
  const c = geographyCopy[locale];
  const { data, problem, loading, retry } = useCountryDashboard(country);
  const scope = useSearchParams();
  return <div className={styles.results} data-market={country} aria-busy={loading}>
    <header className={styles.resultsHead}>
      <div><h2>{c.indices}</h2><p>{c.nationalContext}</p></div>
      <Button variant="secondary" type="button" onClick={retry} disabled={loading}><Icon name="refresh" />{c.update}</Button>
    </header>
    {loading && !data && <p className={styles.notice} role="status">{marketCopy[locale].loading}</p>}
    {problem && <div className={styles.notice} role="alert"><Icon name="alert" />
      {problem === "signIn" ? <><span>{marketCopy[locale].signIn}</span>
        <Link href={authDestination("/login", "", `/workspace/markets?${scope}`)}>{marketCopy[locale].signedInLink}</Link></> : c.error}</div>}
    {data && <>
      <div className={styles.materials}>{MATERIALS.map(material =>
        <ObservationCard key={material} material={material} entry={data.entries[material]} country={country} locale={locale} />)}</div>
      <p className={styles.note}><Icon name="info" size="1em" />{c.help}</p>
      <MarketHistory data={data} locale={locale} />
      <div className={styles.context}>
        {country !== "EU" && <section><h2>{c.manufacturingContext}</h2>
          <ObservationCard material="manufacturing" entry={data.entries.manufacturing} country={country} locale={locale} /></section>}
        <section><h2>{c.power}</h2>
          <ObservationCard material="power_market" entry={data.entries.power_market} country={country} locale={locale} /></section>
      </div>
      {data.retrievedAt && <p className={styles.stamp}><Icon name="clock" size="1em" />{c.lastRetrieved}
        <time dateTime={data.retrievedAt}>{displayDate(data.retrievedAt, locale, marketCopy[locale].unknown)}</time></p>}
    </>}
  </div>;
}

export function MarketMonitor() {
  const { locale } = usePreferences();
  const { customer, project, loading, error, refresh } = useWorkspaceScope();
  const params = useSearchParams();
  const c = geographyCopy[locale];
  const inherited = typeof project?.body.country === "string" && project.body.country ? project.body.country : customer?.country ?? "EU";
  const explicit = params.get("country");
  const selected = explicit ?? inherited;
  const options = MARKETS.filter(code => code !== "EU").map(code => ({ code, label: marketName(code, locale) }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));
  const projectQuery = new URLSearchParams();
  if (customer) projectQuery.set("customer", customer.id);
  if (project) projectQuery.set("project", project.id);
  if (!customer && (loading || error)) return <section className={styles.page}>
    <h1>{c.title}</h1><p role={error ? "alert" : "status"}>{error ? COPY[locale].unavailable : COPY[locale].loading}</p>
    {error && <Button variant="secondary" onClick={() => void refresh()}>{COPY[locale].retry}</Button>}
  </section>;
  return <section className={styles.page} aria-labelledby="market-title">
    <header className={styles.header}><div>
      <h1 id="market-title">{c.title}</h1>
      <p className={styles.inherited}><Icon name="globe" size="1em" />{project ? c.projectMarket : c.customerMarket}
        <strong>{marketName(inherited, locale)}</strong>
        {project && <Link href={`/workspace/projects?${projectQuery}`} aria-label={c.projectSetting} title={c.projectSetting}><Icon name="settings" size="1.1em" /></Link>}
      </p>
    </div>
      <label className={styles.selector}><span>{c.marketSelector}</span>
        <select name="country" value={selected} onChange={event => { if (isMarket(event.target.value)) selectMarket(event.target.value); }}>
          {!isMarket(selected) && <option value={selected} disabled>{marketName(selected, locale) || "—"}</option>}
          <option value="EU">{c.eu}</option>
          {options.map(({ code, label }) => <option key={code} value={code}>{label}</option>)}
        </select>
      </label>
    </header>
    <div className={styles.actions}>
      {selected !== "EU" && <button type="button" onClick={() => selectMarket("EU")}>{c.viewEu}<Icon name="arrow-right" size="1em" /></button>}
      {explicit !== null && selected !== inherited && <button type="button" onClick={() => selectMarket()}>{c.projectDefault}</button>}
    </div>
    {isMarket(selected) ? <MarketResults key={selected} country={selected} locale={locale} />
      : <div className={styles.notice} role="status"><Icon name="info" />{c.unsupported}</div>}
  </section>;
}
