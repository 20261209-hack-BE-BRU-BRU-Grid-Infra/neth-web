"use client";

import { useEffect, useState } from "react";
import { fetchCountryDashboard } from "./fetchCountryDashboard";
import { type MarketCode, type MarketSnapshot, parseMarket } from "./model";

type Result = { data?: MarketSnapshot; problem?: "signIn" | "unavailable" };

export async function readCountryDashboard(country: MarketCode, signal: AbortSignal): Promise<Result> {
  const { status, body } = await fetchCountryDashboard(country, signal);
  if (status === 401) return { problem: "signIn" };
  if (status === 403) throw new Error("Market access denied");
  const data = parseMarket(body, country);
  if (!Object.keys(data.entries).length) throw new Error("No market feeds");
  return { data };
}

export function useCountryDashboard(country: MarketCode) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>({});
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const request = new AbortController();
    setLoading(true);
    readCountryDashboard(country, request.signal).then(next => {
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
