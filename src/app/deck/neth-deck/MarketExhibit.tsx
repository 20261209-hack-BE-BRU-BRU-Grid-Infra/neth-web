"use client";

import { useEffect, useRef, useState } from "react";
import { MarketHistory } from "@/features/geography/MarketHistory";
import { fetchCountryDashboard } from "@/features/geography/fetchCountryDashboard";
import { isUnavailableAggregate, parseMarket, type MarketSnapshot } from "@/features/geography/model";
import type { DeckLocale } from "./copy";
import frozenData from "./october-market.json";
import { copperGrowth, firstCopper, lastCopper } from "./evidenceWindow";
import { storyCopy } from "./storyCopy";
import styles from "./StoryStyles.module.css";

const snapshot = parseMarket(frozenData, "DE");

export function MarketExhibit({ locale, print = false }: { locale: DeckLocale; print?: boolean }) {
  const copy = storyCopy[locale];
  const [latest, setLatest] = useState<MarketSnapshot>();
  const [status, setStatus] = useState<"idle" | "loading" | "auth" | "error">("idle");
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  const month = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });
  const index = new Intl.NumberFormat(locale);

  async function load() {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setStatus("loading");
    try {
      const request = await fetchCountryDashboard("DE", AbortSignal.any([controller.signal, AbortSignal.timeout(30_000)]));
      if (controller.signal.aborted) return;
      if (request.status === 401 || request.status === 403) { setStatus("auth"); return; }
      if (isUnavailableAggregate(request.body, "DE")) throw new Error("Unavailable market");
      const data = parseMarket(request.body, "DE");
      if (!Object.keys(data.entries).length) throw new Error("Empty response");
      setLatest(data);
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) { setLatest(undefined); setStatus("error"); }
    }
  }

  return <section className={styles.demo} data-deck-demo="market" aria-label={copy.market}>
    <div className={styles.tools}><span>{latest ? copy.live : copy.exhibit}</span>
      {!print && <button type="button" onClick={load} disabled={status === "loading"}>{status === "loading" ? copy.loading : copy.refresh}</button>}
    </div>
    <MarketHistory data={latest ?? snapshot} locale={locale} />
    {!latest && <p className={styles.metric}>
      <strong>{new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2, signDisplay: "always" }).format(copperGrowth)}</strong>
      <span>{copy.change}<small>
        <time dateTime={firstCopper.date}>{month.format(new Date(firstCopper.date))}</time> · {index.format(firstCopper.value)}
        {" → "}<time dateTime={lastCopper.date}>{month.format(new Date(lastCopper.date))}</time> · {index.format(lastCopper.value)}
      </small></span>
    </p>}
    <div role="status">{status === "auth" ? <a href="/login?returnTo=%2Fworkspace%2Fmarkets%3Fcountry%3DDE">{copy.signIn}</a> : status === "error" ? copy.unavailable : null}</div>
    <a className={styles.workspaceLink} href="/workspace/markets?country=DE">{copy.marketLink}</a>
  </section>;
}
