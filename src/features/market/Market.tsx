"use client";

import Link from "next/link";
import { SharedMarketLayout } from "neth-web-ui-canvas";
import { CostSensitivity } from "neth-web-ui-3d";
import { Button, Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { marketCopy } from "./copy";
import { displayDate } from "./format";
import styles from "./MarketStyles.module.css";
import { Overview, SourceHealth } from "./Overview";
import { Reviews } from "./Reviews";
import { Signals } from "./Signals";
import { useMarket } from "./useMarket";

export function Market() {
  const { locale } = usePreferences();
  const c = marketCopy[locale];
  const { snapshot, loading, refresh, busy, reviewProblem, decide } = useMarket();
  const { data, at, problem } = snapshot;
  return <section className={styles.dashboard} aria-label={c.signals}>
    <div className={styles.toolbar}>
      {data?.retrieved_at ? <span className={styles.stamp}>{c.snapshotDate} <time dateTime={data.retrieved_at}>{displayDate(data.retrieved_at, locale, c.unknown)}</time></span> :
        at && <span className={styles.stamp}>{c.updated} <time dateTime={at.toISOString()}>{displayDate(at.toISOString(), locale, c.unknown)}</time></span>}
      <Button variant="secondary" disabled={loading} onClick={() => void refresh()} title={c.refresh}>
        <Icon name="refresh" />{c.refresh}
      </Button>
    </div>
    {!data && !problem && <p role="status">{c.loading}</p>}
    {problem && <p className={styles.notice} role="alert">{c[problem]}{" "}
      {problem === "signIn" && <Link href="/login">{c.signedInLink}</Link>}
    </p>}
    {data && <>
      <Overview data={data} locale={locale} />
      <div className={styles.columns}>
        <Signals signals={data.signals} locale={locale} />
        <div className={styles.aside}>
          <SourceHealth data={data} locale={locale} />
          <Reviews reviews={data.reviews} locale={locale} unavailable={data.reviews_status !== "ok"}
            busy={busy} problem={reviewProblem} decide={decide} />
        </div>
      </div>
      <CostSensitivity locale={locale} />
    </>}
    <SharedMarketLayout locale={locale} />
  </section>;
}
