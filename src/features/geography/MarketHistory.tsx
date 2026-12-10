import { useState } from "react";
import { Icon } from "neth-web-ui-components";
import { marketCopy } from "../market/copy";
import type { Locale } from "../preferences/locale";
import { geographyCopy } from "./copy";
import { historyWindow, monthNumber, type HistoryPeriod, type MonthlyPoint } from "./history";
import { historyCopy } from "./historyCopy";
import { marketName } from "./markets";
import { MATERIALS, type MarketSnapshot } from "./model";
import styles from "./History.module.css";

const labels = { cable: "copper", line: "aluminium", substation: "equipment", manufacturing: "manufacturing" } as const;
type IndustrialSeries = keyof typeof labels;

function Values({ rows, locale, title }: { rows: readonly MonthlyPoint[]; locale: Locale; title: string }) {
  const c = historyCopy[locale], m = marketCopy[locale];
  const number = new Intl.NumberFormat(locale, { maximumSignificantDigits: 17 });
  const month = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", timeZone: "UTC" });
  const first = rows[0], last = rows[rows.length - 1];
  const start = monthNumber(first.date), span = monthNumber(last.date) - start + 1;
  const highest = Math.max(...rows.map(point => point.value));
  const width = 100 / span;
  return <figure className={styles.figure}>
    <figcaption>{title} <span>· {m.indexUnit}</span></figcaption>
    {rows.length === 1 && <p data-history-single="true">{c.single}</p>}
    <div className={styles.plot} aria-hidden="true">
      <div className={styles.axis}><span>{number.format(highest)}</span><span>0</span></div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
        {rows.map(row => {
          const height = 100 * row.value / highest;
          return <rect key={row.date} x={(monthNumber(row.date) - start + .15) * width} y={100 - height} width={width * .7} height={height} />;
        })}
      </svg>
      <div className={styles.dates}><span>{month.format(new Date(first.date))}</span>
        {last.date !== first.date && <span>{month.format(new Date(last.date))}</span>}</div>
    </div>
    <details className={styles.table}><summary>{c.table} ({number.format(rows.length)})</summary>
      <table aria-label={title}><thead><tr><th scope="col">{m.referenceMonth}</th><th scope="col">{m.indexUnit}</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.date}><th scope="row"><time dateTime={row.date.slice(0, 7)}>{month.format(new Date(row.date))}</time></th>
          <td data-value={row.value}>{number.format(row.value)}</td></tr>)}</tbody>
      </table>
    </details>
  </figure>;
}

export function MarketHistory({ data, locale }: { data: MarketSnapshot; locale: Locale }) {
  const g = geographyCopy[locale], c = historyCopy[locale];
  const [material, setMaterial] = useState<IndustrialSeries>("cable");
  const [period, setPeriod] = useState<HistoryPeriod>("12");
  const materials: readonly IndustrialSeries[] = data.country === "EU" ? MATERIALS : [...MATERIALS, "manufacturing"];
  const { signal, status } = data.entries[material] ?? {};
  const points = historyWindow(signal?.history ?? [], period);
  const url = signal?.url ?? status?.url;
  const title = `${marketName(data.country, locale)} · ${g[labels[material]]}`;
  return <section className={styles.history} data-market-history={material} aria-label={c.title}>
    <header className={styles.header}><h2>{c.title}</h2>
      <div className={styles.filters}><label>{c.series}
        <select name="history-material" value={material} onChange={event => {
          const choice = materials.find(item => item === event.target.value);
          if (choice) setMaterial(choice);
        }}>{materials.map(item => <option value={item} key={item}>{g[labels[item]]}</option>)}</select>
      </label><label>{c.period}
        <select name="history-period" value={period} disabled={!signal?.history || signal.history.length < 2}
          onChange={event => { const value = event.target.value; if (value === "6" || value === "12" || value === "all") setPeriod(value); }}>
          <option value="6">{c.six}</option><option value="12">{c.twelve}</option><option value="all">{c.all}</option>
        </select>
      </label></div>
    </header>
    {points.length ? <Values rows={points} locale={locale} title={title} />
      : <p className={styles.empty} data-history-empty="true" role="status">{title} · {signal ? c.latestOnly
        : status?.status === "ok" ? g.noObservation : g.feedUnavailable}</p>}
    {url && <a className={styles.source} href={url} target="_blank" rel="noopener noreferrer"
      aria-label={`${g.evidence} · Eurostat · ${title}`}>Eurostat · {g.evidence}<Icon name="arrow-up-right" size="1em" /></a>}
  </section>;
}
