import { isMarket, marketGeo, type MarketCode } from "../geography/model";
import type { BriefSlide, BriefSource } from "./evidence";

const sectors = {
  cable: { code: "C2444", label: "copper" }, line: { code: "C2442", label: "aluminium" },
  substation: { code: "C2711", label: "equipment" }, manufacturing: { code: "C", label: "manufacturing" },
} as const;

export type StoredHistory = {
  rows: { month: string; value: number }[];
  country: MarketCode;
  sector: typeof sectors[keyof typeof sectors]["label"];
  latest: string;
};

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function attachStoredHistory(data: unknown, rawCards: unknown[], cards: BriefSlide[]): BriefSlide[] {
  if (!object(data) || data.unit !== "Index (2021 = 100)" || typeof data.material !== "string" || !Object.hasOwn(sectors, data.material)
    || !["available", "stale_source", "insufficient_history"].some(status => status === data.status)
    || !Array.isArray(data.history) || data.history.length === 0 || data.history.length > 60) return cards;
  const rows: StoredHistory["rows"] = [];
  for (const row of data.history) {
    if (!object(row) || typeof row.date !== "string" || !/^\d{4}-(?:0[1-9]|1[0-2])(?:-01)?$/.test(row.date)
      || typeof row.value !== "number" || !Number.isFinite(row.value) || row.value <= 0) return cards;
    rows.push({ month: row.date.slice(0, 7), value: row.value });
  }
  rows.sort((a, b) => a.month.localeCompare(b.month));
  if (rows.some((row, index) => index > 0 && row.month === rows[index - 1].month)) return cards;
  const latest = rows[rows.length - 1];
  const latestAnalysis = object(data.analysis) ? data.analysis.latest : undefined;
  if (latestAnalysis !== undefined && (!object(latestAnalysis)
    || (latestAnalysis.date !== latest.month && latestAnalysis.date !== latest.month + "-01")
    || latestAnalysis.value !== latest.value)) return cards;

  const metadata = object(data.source_metadata) ? data.source_metadata : null;
  // Legacy snapshots predate country fields and can only identify the EU-27 aggregate.
  const country = data.country === undefined ? "EU" : data.country;
  if (!isMarket(country) || (country === "EU" && data.material === "manufacturing")) return cards;
  const geo = marketGeo(country);
  const legacy = data.country === undefined;
  if (legacy && metadata && ("geo" in metadata || "country" in metadata || "url" in metadata)) return cards;
  if (!legacy && (metadata?.geo !== geo || metadata.country !== country)) return cards;
  const sector = sectors[data.material as keyof typeof sectors];
  const dimensions = { freq: "M", indic_bt: "PRC_PRR", s_adj: "NSA", unit: "I21", geo, nace_r2: sector.code };
  function matches(source: BriefSource, receipt: unknown) {
    if (!object(receipt) || source.provider !== "Eurostat" || !source.url || source.referencePeriod !== latest.month) return false;
    if (receipt.period !== "month" && !(legacy && receipt.period === undefined)) return false;
    const dates = [receipt.observed_at, receipt.date].filter(value => value !== undefined);
    if (!dates.length || !dates.every(date => date === latest.month || date === latest.month + "-01")) return false;
    if (legacy ? source.geo !== undefined || source.country !== undefined :
      source.geo !== geo || source.country !== country || metadata?.url !== source.url) return false;
    const url = new URL(source.url);
    return url.origin === "https://ec.europa.eu" && url.pathname === "/eurostat/api/dissemination/statistics/1.0/data/sts_inpp_m"
      && !url.hash && Object.entries(dimensions).every(([key, value]) => {
        const params = url.searchParams.getAll(key);
        return params.length === 1 && params[0] === value;
      });
  }
  const index = cards.findIndex((card, position) => {
    const raw = rawCards[position];
    const receipts = object(raw) && Array.isArray(raw.sources) ? raw.sources : [];
    return card.kind === "observation" && card.sources.some((source, i) => matches(source, receipts[i]));
  });
  if (index < 0) return cards;
  const history = { rows, country, sector: sector.label, latest: latest.month };
  return cards.map((card, position) => position === index ? { ...card, history } : card);
}
