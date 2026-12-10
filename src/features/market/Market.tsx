"use client";

import Link from "next/link";
import { SharedMarketLayout } from "neth-web-ui-canvas";
import { CostSensitivity } from "neth-web-ui-3d";
import { Button, Icon } from "neth-web-ui-components";
import { geographyCopy } from "@/features/geography/copy";
import { marketName } from "@/features/geography/markets";
import { isMarket, type MarketCode } from "@/features/geography/model";
import { usePreferences } from "@/features/preferences/Preferences";
import type { Locale } from "@/features/preferences/locale";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { COPY } from "@/features/shell/copy";
import { marketCopy } from "./copy";
import { displayDate } from "./format";
import styles from "./MarketStyles.module.css";
import { Overview, SourceHealth } from "./Overview";
import { Reviews } from "./Reviews";
import { Signals } from "./Signals";
import { useMarket } from "./useMarket";

function ScopedMarket({ country, locale, marketsHref }: { country: MarketCode; locale: Locale; marketsHref: string }) {
  const c = marketCopy[locale];
  const { snapshot, loading, refresh, busy, reviewProblem, decide } = useMarket(country);
  const { data, at, problem } = snapshot;
  return <div className={styles.dashboard} data-market={country}>
    <div className={styles.toolbar}>
      <Link className={styles.marketScope} href={marketsHref}><Icon name="globe" size="1em" />
        {geographyCopy[locale].marketSelector} · {marketName(country, locale)}<Icon name="arrow-up-right" size="1em" /></Link>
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
    </>}
  </div>;
}

export function Market() {
  const { locale } = usePreferences();
  const scope = useWorkspaceScope();
  const override = scope.project?.body.country;
  const country = typeof override === "string" && override ? override : scope.customer?.country;
  let market;
  if (isMarket(country)) {
    market = <ScopedMarket key={country} country={country} locale={locale} marketsHref={scope.href("/workspace/markets")} />;
  } else if (scope.error) {
    market = <div role="alert">{COPY[locale].unavailable} <Button variant="secondary" onClick={() => void scope.refresh()}>{COPY[locale].retry}</Button></div>;
  } else if (country) {
    market = <p role="status">{geographyCopy[locale].unsupported} <Link href={scope.href("/workspace/markets")}>{geographyCopy[locale].title}</Link></p>;
  } else {
    market = <p role="status">{COPY[locale].loading}</p>;
  }
  return <section className={styles.dashboard} aria-label={marketCopy[locale].signals}>
    {market}
    <CostSensitivity locale={locale} />
    <SharedMarketLayout locale={locale} />
  </section>;
}
