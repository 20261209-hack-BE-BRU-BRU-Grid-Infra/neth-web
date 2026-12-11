import { monthNumber } from "../geography/history";
import { isMarket, MARKETS, MATERIALS, type MarketCode, type MarketSignal, type MarketSnapshot, type Material } from "../geography/model";
import type { WorkspaceCustomer } from "../scope/types";

export function countryClients(customers: readonly WorkspaceCustomer[]) {
  const result = new Map<string, WorkspaceCustomer[]>();
  for (const customer of customers) {
    const code = customer.country.toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) continue;
    const previous = result.get(code) ?? [];
    if (!previous.some(row => row.id === customer.id)) result.set(code, [...previous, customer]);
  }
  return result;
}

export function countriesToFetch(selected: string, clients: Iterable<string>, showAll: boolean): MarketCode[] {
  return [...new Set([selected, ...clients, ...(showAll ? MARKETS.filter(code => code !== "EU") : [])])].filter(isMarket);
}

// A Belgian observation may accompany the EU aggregate; pin it only on Belgium.
export function countrySignals(market?: MarketSnapshot) {
  if (!market) return [];
  const ranked: readonly Material[] = [...MATERIALS, "manufacturing", "power_market"];
  return ranked.flatMap(material => {
    const entry = market.entries[material];
    return entry?.signal?.country === market.country && entry.status?.status === "ok"
      ? [{ material, signal: entry.signal }] : [];
  });
}

export function changeFromLastMonth(signal: MarketSignal) {
  const history = signal.history;
  if (!history || history.length < 2) return;
  const previous = history[history.length - 2];
  if (monthNumber(signal.observed_at) - monthNumber(previous.date) !== 1 || previous.value <= 0) return;
  return signal.value / previous.value - 1;
}

export function latestMarketReadings(markets: readonly MarketSnapshot[]) {
  const time = (entry: { signal: MarketSignal }) => Date.parse(entry.signal.observed_at);
  return markets.flatMap(market => {
    const [latest] = countrySignals(market).sort((a, b) => time(b) - time(a));
    return latest ? [latest] : [];
  }).sort((a, b) => time(b) - time(a) || a.signal.country.localeCompare(b.signal.country));
}
