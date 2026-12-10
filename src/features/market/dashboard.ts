export type Decision = "approve" | "reject";
export const REASONS = ["citation", "freshness", "relevance", "clarity"] as const;
export type ReviewReason = (typeof REASONS)[number];
export const reviewReason = (value: unknown) => REASONS.find(reason => reason === value);
export type Review = { request_id: string; text: string; decision: Decision | "pending"; reason?: ReviewReason };
export type ObservationHealth = { quality?: string; freshness?: "current" | "stale" };
export type SourceHealth = ObservationHealth & {
  source: string;
  status: "ok" | "unavailable";
  material?: string;
  observed_at?: string;
  value_available?: boolean;
};
export type Signal = ObservationHealth & {
  title: string;
  source: string;
  url: string;
  material: string;
  observed_at: string;
  published_at?: string;
  value?: number;
  unit?: string;
};
export type Dashboard = {
  retrieved_at?: string;
  signals: Signal[];
  reviews: Review[];
  source_status: SourceHealth[];
  reviews_status: "ok" | "unavailable";
};

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const string = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

function reference(value: unknown): value is string {
  if (!string(value)) return false;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function observationHealth(value: Record<string, unknown>): ObservationHealth {
  return {
    quality: string(value.quality) ? value.quality : undefined,
    freshness: value.freshness === "current" || value.freshness === "stale" ? value.freshness : undefined,
  };
}

function signal(value: unknown): Signal {
  if (!record(value) || !string(value.title) || !reference(value.url) ||
      !string(value.material) || !string(value.source) || !string(value.observed_at))
    throw new Error("Invalid signal");
  return {
    ...observationHealth(value),
    title: value.title, url: value.url, material: value.material, source: value.source,
    observed_at: value.observed_at,
    published_at: string(value.published_at) ? value.published_at : undefined,
    value: typeof value.value === "number" && Number.isFinite(value.value) ? value.value : undefined,
    unit: string(value.unit) ? value.unit : undefined,
  };
}

function review(value: unknown): Review {
  if (!record(value) || !string(value.request_id) || !string(value.text) ||
      (value.decision !== "approve" && value.decision !== "reject" && value.decision !== "pending"))
    throw new Error("Invalid review");
  const reason = reviewReason(value.reason);
  if (value.reason != null && (!reason || value.decision !== "reject")) throw new Error("Invalid review reason");
  return { request_id: value.request_id, text: value.text, decision: value.decision, reason };
}

function sourceHealth(value: unknown): SourceHealth {
  if (!record(value) || !string(value.source) ||
      (value.status !== "ok" && value.status !== "unavailable"))
    throw new Error("Invalid source status");
  return {
    ...observationHealth(value), source: value.source, status: value.status,
    material: string(value.material) ? value.material : undefined,
    observed_at: string(value.observed_at) ? value.observed_at : undefined,
    value_available: typeof value.value_available === "boolean" ? value.value_available : undefined,
  };
}

export const signalKey = (item: Signal) =>
  JSON.stringify([item.url, item.title, item.material, item.observed_at, item.value, item.unit]);

export function parseDashboard(value: unknown): Dashboard {
  if (!record(value) || !Array.isArray(value.signals) || !Array.isArray(value.reviews) ||
      !Array.isArray(value.source_status) || (value.reviews_status !== "ok" && value.reviews_status !== "unavailable"))
    throw new Error("Invalid market dashboard");
  const signals = new Map(value.signals.map((raw) => {
    const item = signal(raw);
    return [signalKey(item), item] as const;
  }));
  return {
    retrieved_at: string(value.retrieved_at) ? value.retrieved_at : undefined,
    signals: [...signals.values()], reviews: value.reviews.map(review),
    source_status: value.source_status.map(sourceHealth), reviews_status: value.reviews_status,
  };
}
