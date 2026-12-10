"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchCountryDashboard } from "../geography/fetchCountryDashboard";
import { isUnavailableAggregate, type MarketCode } from "../geography/model";
import { type Dashboard, type Decision, type ReviewReason, parseDashboard } from "./dashboard";
import { MARKET_CHANGE, watchMarket } from "./watchMarket";

type Snapshot = { data?: Dashboard; at?: Date; problem?: "unavailable" | "signIn" };
type ReviewProblem = "conflict" | "actionError" | "signIn";

export function useMarket(country: MarketCode) {
  const [snapshot, setSnapshot] = useState<Snapshot>({});
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<string>();
  const [reviewProblem, setReviewProblem] = useState<ReviewProblem>();
  const current = useRef<AbortController | undefined>(undefined);
  const submitting = useRef<AbortController | undefined>(undefined);

  const refresh = useCallback(async () => {
    current.current?.abort();
    const request = new AbortController();
    current.current = request;
    setLoading(true);
    try {
      const result = await fetchCountryDashboard(country, request.signal, partial => {
        const data = parseDashboard(partial, country);
        setSnapshot({ data, at: new Date() });
      });
      if (request.signal.aborted) return;
      if (result.status === 401) { setSnapshot({ problem: "signIn" }); return; }
      if (result.status === 403) { setSnapshot({ problem: "unavailable" }); return; }
      const data = parseDashboard(result.body, country);
      const problem = isUnavailableAggregate(result.body, country) ? "unavailable" : undefined;
      setSnapshot({ data, at: new Date(), problem });
    } catch {
      if (!request.signal.aborted) setSnapshot(previous => ({ ...previous, problem: "unavailable" }));
    } finally {
      if (!request.signal.aborted) setLoading(false);
    }
  }, [country]);

  useEffect(() => {
    void refresh();
    const stop = watchMarket(() => void refresh());
    return () => {
      stop();
      current.current?.abort();
      submitting.current?.abort();
    };
  }, [refresh]);

  const decide = async (id: string, decision: Decision, reason?: ReviewReason) => {
    if (submitting.current && !submitting.current.signal.aborted) return;
    const request = new AbortController();
    submitting.current = request;
    setBusy(id);
    setReviewProblem(undefined);
    try {
      const result = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, reason: decision === "reject" ? reason : undefined }), signal: request.signal,
      });
      if (request.signal.aborted) return;
      if (result.status === 401) { setSnapshot({ problem: "signIn" }); return; }
      if (result.status === 409) setReviewProblem("conflict");
      else if (!result.ok) throw new Error("Review was not saved");
      else setSnapshot(previous => previous.data ? {
        ...previous, data: { ...previous.data, reviews: previous.data.reviews.map(
          item => item.request_id === id ? { ...item, decision, reason: decision === "reject" ? reason : undefined } : item,
        ) },
      } : previous);
      window.dispatchEvent(new Event(MARKET_CHANGE));
    } catch {
      if (!request.signal.aborted) setReviewProblem("actionError");
    } finally {
      if (!request.signal.aborted) setBusy(undefined);
      if (submitting.current === request) submitting.current = undefined;
    }
  };
  return { snapshot, loading, refresh, busy, reviewProblem, decide };
}
