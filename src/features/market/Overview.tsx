import { Icon, Panel, StatusBadge } from "neth-web-ui-components";
import { geographyCopy } from "../geography/copy";
import { marketName } from "../geography/markets";
import { marketCopy } from "./copy";
import type { Dashboard, SourceHealth as FeedHealth } from "./dashboard";
import { displayDate, type Locale, materialLabel } from "./format";
import styles from "./MarketStyles.module.css";
import { Quality } from "./Quality";

export function Overview({ data, locale }: { data: Dashboard; locale: Locale }) {
  const c = marketCopy[locale];
  const feeds = data.source_status.filter(item => item.status !== "out_of_scope");
  const available = feeds.filter(item => item.status === "ok").length;
  const pending = data.reviews.filter(review => review.decision === "pending").length;
  const fmt = new Intl.NumberFormat(locale);
  return <div className={styles.metrics}>
    <Panel className={styles.metric}>
      <span><Icon name="activity" />{c.tracking}</span>
      <strong>{available > 0 ? fmt.format(data.signals.length) : "—"}</strong>
    </Panel>
    <Panel className={styles.metric}>
      <span><Icon name="network" />{c.sourceHealth}</span>
      <strong>{feeds.length ? <>{fmt.format(available)} <small>/ {fmt.format(feeds.length)}</small></> : "—"}</strong>
    </Panel>
    <Panel className={styles.metric}>
      <span><Icon name="clipboard" />{c.pendingRecent}</span>
      <strong>{data.reviews_status === "ok" ? fmt.format(pending) : "—"}</strong>
    </Panel>
  </div>;
}

function FeedBadge({ source, locale }: { source: FeedHealth; locale: Locale }) {
  const g = geographyCopy[locale];
  const c = marketCopy[locale];
  if (source.status === "out_of_scope") return <StatusBadge>{g.outside}</StatusBadge>;
  if (source.status === "unavailable") return <StatusBadge tone="warning">{g.feedUnavailable}</StatusBadge>;
  if (source.value_available === false) {
    return source.source === "Eurostat" ? <StatusBadge>{g.noObservation}</StatusBadge>
      : <StatusBadge tone="warning">{c.withheld}</StatusBadge>;
  }
  return <StatusBadge tone="positive">{c.healthy}</StatusBadge>;
}

export function SourceHealth({ data, locale }: { data: Dashboard; locale: Locale }) {
  const c = marketCopy[locale];
  const hasOutage = data.source_status.some(item => item.status === "unavailable");
  const hasReachable = data.source_status.some(item => item.status === "ok");
  return <Panel className={styles.panel}>
    <h2><Icon name="activity" />{c.sourceHealth}</h2>
    {hasOutage && <p className={styles.note}>
      {hasReachable ? c.partial : c.sourcesUnavailable}
    </p>}
    <ul className={styles.list}>{data.source_status.map(source => (
      <li key={JSON.stringify([source.source, source.material])} className={styles.source}>
        <div><span>{source.source}{source.country && ` · ${marketName(source.country, locale)}`}</span>
          {source.material && <span className={styles.sub}>{materialLabel(source.material, locale)}</span>}
          {source.observed_at && <span className={styles.sub}>{c.date} <time dateTime={source.observed_at}>{displayDate(source.observed_at, locale, c.unknown)}</time></span>}
          <Quality item={source} locale={locale} />
        </div>
        <FeedBadge source={source} locale={locale} />
      </li>
    ))}</ul>
  </Panel>;
}
