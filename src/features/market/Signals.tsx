import { useState } from "react";
import { EvidenceMap } from "neth-web-ui-canvas";
import { Icon, Panel } from "neth-web-ui-components";
import { marketCopy } from "./copy";
import { type Signal, signalKey } from "./dashboard";
import { displayDate, type Locale, materialLabel, observedDate, referenceMonth, signalTitle } from "./format";
import styles from "./MarketStyles.module.css";
import { Quality } from "./Quality";

function SignalRow({ item, locale }: { item: Signal; locale: Locale }) {
  const c = marketCopy[locale];
  const unitValue = item.value === undefined ? undefined :
    new Intl.NumberFormat(locale, { maximumSignificantDigits: 8 }).format(item.value);
  const observation = observedDate(item, locale);
  return (
    <li className={styles.signal}>
      <div>
        <span className={styles.label}>{materialLabel(item.material, locale)}</span>
        <a href={item.url} target="_blank" rel="noopener noreferrer" title={`${c.provenance} · ${item.title}`} className={styles.headline}>
          {signalTitle(item, locale)}<Icon name="arrow-up-right" size={16} />
        </a>
        <div className={styles.metadata}>
          <span>{item.source}</span>
          {item.published_at && <span>{c.publication} <time dateTime={item.published_at}>{displayDate(item.published_at, locale, c.unknown)}</time></span>}
          <span>{observation.label} <time dateTime={item.observed_at}>{observation.date}</time></span>
        </div>
        <Quality item={item} locale={locale} />
      </div>
      {unitValue !== undefined && <span className={styles.value} title={c.value}>{unitValue} <small>{item.unit === "Index (2021 = 100)" ? c.indexUnit : item.unit}</small></span>}
    </li>
  );
}

function Evidence({ signals, locale }: { signals: Signal[]; locale: Locale }) {
  const findings = signals.map(item => ({
    id: signalKey(item), title: signalTitle(item, locale), summary: materialLabel(item.material, locale),
    sources: [{ title: item.source, url: item.url, publishedAt: item.published_at,
      ...(referenceMonth(item) ? { referenceMonth: referenceMonth(item) } : { observedAt: item.observed_at }),
    }],
  }));
  return (
    <details className={styles.fold}>
      <summary><Icon name="network" size={18} />{marketCopy[locale].evidence}</summary>
      <EvidenceMap locale={locale} findings={findings} />
    </details>
  );
}

export function Signals({ signals, locale }: { signals: Signal[]; locale: Locale }) {
  const [filter, setFilter] = useState("");
  const c = marketCopy[locale];
  const categories = [...new Set(signals.map(item => item.material))].sort(
    (a, b) => materialLabel(a, locale).localeCompare(materialLabel(b, locale), locale),
  );
  const material = categories.includes(filter) ? filter : "";
  const selected = material ? signals.filter(item => item.material === material) : signals;
  return (
    <Panel className={styles.panel}>
      <div className={styles.heading}>
        <h2><Icon name="market" />{c.signals}</h2>
        {categories.length > 0 && <label className={styles.selectLabel}>{c.materials}
          <select value={material} onChange={event => setFilter(event.target.value)} title={c.filter}>
            <option value="">{c.all}</option>
            {categories.map(key => <option key={key} value={key}>{materialLabel(key, locale)}</option>)}
          </select>
        </label>}
      </div>
      {selected.length > 0 ? <>
        <ul className={styles.list}>{selected.map(item => <SignalRow key={signalKey(item)} item={item} locale={locale} />)}</ul>
        <Evidence signals={selected} locale={locale} />
      </> : <p className={styles.note}>{c.emptySignals}</p>}
    </Panel>
  );
}
