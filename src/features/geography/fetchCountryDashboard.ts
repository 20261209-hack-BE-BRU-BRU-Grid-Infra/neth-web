import { isUnavailableAggregate, type MarketCode } from "./model";

export async function fetchCountryDashboard(country: MarketCode, signal: AbortSignal, onPartial?: (body: unknown) => void) {
  async function read() {
    signal.throwIfAborted();
    const response = await fetch(`/api/dashboard?country=${country}`, {
      credentials: "same-origin", cache: "no-store", signal,
    });
    if (response.status === 401 || response.status === 403) return { status: response.status, body: undefined };
    if (!response.ok) throw new Error("Market unavailable");
    const body: unknown = await response.json();
    return { status: response.status, body };
  }
  const first = await read();
  if (first.status !== 200 || !isUnavailableAggregate(first.body, country)) return first;
  signal.throwIfAborted();
  onPartial?.(first.body);
  return read();
}
