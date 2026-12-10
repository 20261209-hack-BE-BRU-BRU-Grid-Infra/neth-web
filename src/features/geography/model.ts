import type { ObservationHealth } from "../market/dashboard";
import { readHistory, type MonthlyPoint } from "./history";

export const MARKETS = [
  "EU", "AT", "BE", "BG", "HR", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR",
  "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK",
] as const;
export type MarketCode = (typeof MARKETS)[number];
export const MATERIALS = ["cable", "line", "substation"] as const;
const sectors = { cable: "C2444", line: "C2442", substation: "C2711", manufacturing: "C" } as const;
export type Material = keyof typeof sectors | "power_market";
type Publisher = "Eurostat" | "Elia";
type Series = ObservationHealth & { source: Publisher; country: MarketCode; geo?: string };
export type MarketSignal = Series & { url: string; observed_at: string; value: number; unit: string; history?: MonthlyPoint[] };
export type MarketStatus = Series & {
  status: "ok" | "unavailable" | "out_of_scope";
  value_available?: boolean; observed_at?: string; url?: string;
};
export type MarketEntry = { status?: MarketStatus; signal?: MarketSignal };
export type MarketSnapshot = { country: MarketCode; retrievedAt?: string; entries: Partial<Record<Material, MarketEntry>> };

export function isMarket(value: unknown): value is MarketCode {
  return MARKETS.some(code => code === value);
}

export function marketGeo(market: MarketCode) {
  return market === "EU" ? "EU27_2020" : market === "GR" ? "EL" : market;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isMaterial = (value: unknown): value is Material =>
  typeof value === "string" && (value === "power_market" || Object.hasOwn(sectors, value));

export function isUnavailableAggregate(value: unknown, country: MarketCode) {
  if (!isRecord(value) || value.country !== country || !Array.isArray(value.signals) || value.signals.length ||
      !Array.isArray(value.source_status) || value.source_status.length !== 1) return false;
  const status = value.source_status[0];
  return isRecord(status) && Object.keys(status).length === 2 &&
    status.source === "Market signals" && status.status === "unavailable";
}

function publisherUrl(value: unknown, material: Material, country: MarketCode): string {
  if (typeof value !== "string") throw new Error("Missing publisher link");
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.port || url.hash)
    throw new Error("Invalid publisher link");
  if (material === "power_market") {
    if (url.hostname !== "opendata.elia.be" || url.pathname !== "/api/explore/v2.1/catalog/datasets/ods162/records")
      throw new Error("Invalid Elia series");
  } else {
    const expected = { geo: marketGeo(country), nace_r2: sectors[material], freq: "M", indic_bt: "PRC_PRR", s_adj: "NSA", unit: "I21" };
    if (url.hostname !== "ec.europa.eu" || url.pathname !== "/eurostat/api/dissemination/statistics/1.0/data/sts_inpp_m" ||
        Object.entries(expected).some(([key, val]) => url.searchParams.getAll(key).length !== 1 || url.searchParams.get(key) !== val))
      throw new Error("Invalid Eurostat series");
  }
  return url.href;
}

function series(row: Record<string, unknown>, material: Material, selected: MarketCode): Series {
  const elia = material === "power_market";
  const source = elia ? "Elia" : "Eurostat";
  const country = elia ? "BE" : selected;
  if (row.country !== country || row.source !== source || (!elia && row.geo !== marketGeo(selected)) ||
      (elia && row.geo != null && row.geo !== "BE")) throw new Error("Unexpected publisher geography");
  return {
    source, country, geo: typeof row.geo === "string" ? row.geo : undefined,
    quality: typeof row.quality === "string" && row.quality ? row.quality : undefined,
    freshness: row.freshness === "current" || row.freshness === "stale" ? row.freshness : undefined,
  };
}

function observationDate(value: unknown, material: Material) {
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) throw new Error("Invalid observation time");
  if (material !== "power_market" && !/^\d{4}-(?:0[1-9]|1[0-2])-01$/.test(value)) throw new Error("Invalid reference month");
  return value;
}

function parseStatus(row: Record<string, unknown>, material: Material, country: MarketCode): MarketStatus {
  const status = row.status;
  if (status !== "ok" && status !== "unavailable" && status !== "out_of_scope") throw new Error("Invalid feed status");
  const outside = material === "power_market" && country !== "BE" && country !== "EU";
  if ((status === "out_of_scope") !== outside) throw new Error("Unexpected feed coverage");
  return {
    ...series(row, material, country), status,
    value_available: typeof row.value_available === "boolean" ? row.value_available : undefined,
    observed_at: row.observed_at == null ? undefined : observationDate(row.observed_at, material),
    url: row.url == null ? undefined : publisherUrl(row.url, material, country),
  };
}

function parseSignal(row: Record<string, unknown>, material: Material, country: MarketCode): MarketSignal {
  const base = series(row, material, country);
  const power = material === "power_market";
  if (power && (country !== "BE" && country !== "EU" || base.quality === "DataIssue" || base.quality === "Unknown"))
    throw new Error("Unavailable power observation");
  const unit = power ? "EUR/MWh" : "Index (2021 = 100)";
  if (row.unit !== unit || typeof row.value !== "number" || !Number.isFinite(row.value)) throw new Error("Invalid observation");
  const observed_at = observationDate(row.observed_at, material);
  if (power && row.history != null) throw new Error("Unexpected monthly Elia history");
  const history = !power ? readHistory(row.history, { date: observed_at, value: row.value }) : undefined;
  return { ...base, unit, value: row.value, observed_at, url: publisherUrl(row.url, material, country), history };
}

export function parseMarket(value: unknown, selected: MarketCode): MarketSnapshot {
  if (!isRecord(value) || value.country !== selected || !Array.isArray(value.signals) || !Array.isArray(value.source_status))
    throw new Error("Invalid market response");
  const entries: MarketSnapshot["entries"] = {};
  for (const row of value.source_status) {
    if (!isRecord(row) || !isMaterial(row.material)) continue;
    if (entries[row.material]) throw new Error("Duplicate market series");
    entries[row.material] = { status: parseStatus(row, row.material, selected) };
  }
  for (const row of value.signals) {
    if (!isRecord(row) || !isMaterial(row.material)) continue;
    const entry = entries[row.material] ?? {};
    if (entry.signal || entry.status && (entry.status.status !== "ok" || entry.status.value_available === false))
      throw new Error("Conflicting market series");
    entries[row.material] = { ...entry, signal: parseSignal(row, row.material, selected) };
  }
  const retrievedAt = typeof value.retrieved_at === "string" && Number.isFinite(Date.parse(value.retrieved_at)) ? value.retrieved_at : undefined;
  return { country: selected, retrievedAt, entries };
}
