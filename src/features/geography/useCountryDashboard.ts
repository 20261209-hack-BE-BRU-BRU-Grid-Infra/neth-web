"use client";

import { useEffect, useState } from "react";
import { type MarketCode, type MarketSnapshot, parseMarket } from "./model";

type Result = { data?: MarketSnapshot; problem?: "signIn" | "unavailable" };

export function useCountryDashboard(country: MarketCode) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>({});
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const request = new AbortController();
    setLoading(true);
    async function read() {
      const response = await fetch(`/api/dashboard?country=${country}`, {
        credentials: "same-origin", cache: "no-store", signal: request.signal,
      });
      if (response.status === 401) return { problem: "signIn" } as const;
      if (!response.ok) throw new Error("Market unavailable");
      const data = parseMarket(await response.json(), country);
      if (!Object.keys(data.entries).length) throw new Error("No market feeds");
      return { data };
    }
    read().then(next => {
      if (!request.signal.aborted) setResult(next);
    }).catch(() => {
      if (!request.signal.aborted) setResult({ problem: "unavailable" });
    }).finally(() => {
      if (!request.signal.aborted) setLoading(false);
    });
    return () => request.abort();
  }, [country, attempt]);
  return { ...result, loading, retry: () => setAttempt(previous => previous + 1) };
}
