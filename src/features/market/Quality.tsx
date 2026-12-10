import { StatusBadge } from "neth-web-ui-components";
import { marketCopy } from "./copy";
import type { ObservationHealth } from "./dashboard";
import type { Locale } from "./format";
import styles from "./MarketStyles.module.css";

const flags = {
  i: "imputed", p: "provisional", e: "estimated", Validated: "validated",
  NotValidated: "provisional", DataIssue: "dataIssue", Unknown: "unknownQuality",
} as const;

export function Quality({ item, locale }: { item: ObservationHealth; locale: Locale }) {
  const c = marketCopy[locale];
  const flag = item.quality;
  if (!flag && item.freshness !== "stale") return null;
  const known = flag && Object.hasOwn(flags, flag) ? flags[flag as keyof typeof flags] : undefined;
  return <div className={styles.flags}>
    {item.freshness === "stale" && <StatusBadge tone="warning">{c.stale}</StatusBadge>}
    {flag && <StatusBadge tone={flag === "Validated" ? "positive" : "warning"} title={`${c.quality} · ${flag}`}>
      {known ? c[known] : `${c.quality} · ${flag}`}
    </StatusBadge>}
  </div>;
}
