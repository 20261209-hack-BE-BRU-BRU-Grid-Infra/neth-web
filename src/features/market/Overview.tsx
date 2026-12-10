import { Icon, Panel, StatusBadge } from "neth-web-ui-components";
import { marketCopy } from "./copy";
import type { Dashboard } from "./dashboard";
import { displayDate, type Locale, materialLabel } from "./format";
import styles from "./MarketStyles.module.css";
import { Quality } from "./Quality";

export function Overview({ data, locale }: { data: Dashboard; locale: Locale }) {
  const c = marketCopy[locale];
  const available = data.source_status.filter(item => item.status === "ok").length;
  const pending = data.reviews.filter(review => review.decision === "pending").length;
  const fmt = new Intl.NumberFormat(locale);
  return <div className={styles.metrics}>
    <Panel className={styles.metric}>
      <span><Icon name="activity" />{c.tracking}</span>
      <strong>{available > 0 ? fmt.format(data.signals.length) : "—"}</strong>
    </Panel>
    <Panel className={styles.metric}>
      <span><Icon name="network" />{c.sourceHealth}</span>
      <strong>{fmt.format(available)} <small>/ {fmt.format(data.source_status.length)}</small></strong>
    </Panel>
    <Panel className={styles.metric}>
      <span><Icon name="clipboard" />{c.pendingRecent}</span>
      <strong>{data.reviews_status === "ok" ? fmt.format(pending) : "—"}</strong>
    </Panel>
  </div>;
}

export function SourceHealth({ data, locale }: { data: Dashboard; locale: Locale }) {
  const c = marketCopy[locale];
  const unavailable = data.source_status.filter(item => item.status !== "ok");
  return <Panel className={styles.panel}>
    <h2><Icon name="activity" />{c.sourceHealth}</h2>
    {unavailable.length > 0 && <p className={styles.note}>
      {unavailable.length === data.source_status.length ? c.sourcesUnavailable : c.partial}
    </p>}
    <ul className={styles.list}>{data.source_status.map(source => (
      <li key={JSON.stringify([source.source, source.material])} className={styles.source}>
        <div><span>{source.source}</span>
          {source.material && <span className={styles.sub}>{materialLabel(source.material, locale)}</span>}
          {source.observed_at && <span className={styles.sub}>{c.date} <time dateTime={source.observed_at}>{displayDate(source.observed_at, locale, c.unknown)}</time></span>}
          <Quality item={source} locale={locale} />
        </div>
        <StatusBadge tone={source.status === "ok" && source.value_available !== false ? "positive" : "warning"}>
          {source.value_available === false ? c.withheld : source.status === "ok" ? c.healthy : c.unknown}
        </StatusBadge>
      </li>
    ))}</ul>
  </Panel>;
}
