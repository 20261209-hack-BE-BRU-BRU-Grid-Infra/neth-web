import { useEffect, useRef, useState } from "react";
import type { MarketCode, MarketSnapshot } from "../geography/model";
import { readCountryDashboard } from "../geography/useCountryDashboard";

type Feed = { data?: MarketSnapshot; problem?: "signIn" | "unavailable" };

export function useMapFeeds(countries: MarketCode[]) {
  const order = countries.join(",");
  const saved = useRef<Record<string, Feed>>({});
  const [feeds, setFeeds] = useState<Record<string, Feed>>({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const request = new AbortController();
    const queue = order ? order.split(",") as MarketCode[] : [];
    async function next() {
      while (queue.length && !request.signal.aborted) {
        const country = queue.shift()!;
        if (saved.current[country]) continue;
        let feed: Feed;
        try {
          feed = await readCountryDashboard(country, request.signal);
        } catch {
          feed = { problem: "unavailable" };
        }
        if (request.signal.aborted) return;
        saved.current = { ...saved.current, [country]: feed };
        setFeeds(saved.current);
      }
    }
    void next();
    void next();
    return () => request.abort();
  }, [order, attempt]);
  function refresh() {
    saved.current = {};
    setFeeds({});
    setAttempt(value => value + 1);
  }
  return { feeds, refresh };
}
