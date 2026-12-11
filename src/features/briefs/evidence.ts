import { attachStoredHistory, type StoredHistory } from "./storedHistory";

export type BriefSource = {
  title: string;
  url: string;
  provider?: string;
  country?: string;
  geo?: string;
  observedAt?: string;
  publishedAt?: string;
  referencePeriod?: string;
  sourceDate?: string;
};

export type BriefSlide = {
  title: string;
  body: string;
  sources: BriefSource[];
  history?: StoredHistory;
  kind: "summary" | "observation" | "forecast" | "recommendation" | "sources" | "evidence_gap";
};

export type BriefEvidence = {
  text: string;
  cards: BriefSlide[];
  sources: BriefSource[];
  requiresReview: boolean;
  answerId: string;
  generated?: { title: string; text: string; sections: BriefSlide[] };
};

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonempty(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

const httpsFeedHosts = new Set(["ec.europa.eu", "opendata.elia.be", "corporate.press.engie.be"]);

export function safeCitationUrl(value: unknown): string | null {
  if (typeof value !== "string" || !/^https?:\/\/[^/?#@]+(?:[/?#]|$)/i.test(value)
    || /[\s\\\u0000-\u001f\u007f-\u009f]/u.test(value)) return null;
  try {
    const url = new URL(value);
    if (!url.hostname || url.username || url.password || url.port) return null;
    if (url.protocol === "https:") return value;
    // Historical feed citations may have been stored before the move to HTTPS.
    if (!httpsFeedHosts.has(url.hostname)) return null;
    url.protocol = "https:";
    return url.href;
  } catch {
    return null;
  }
}

function isMonthly(period: unknown, url: string): boolean {
  if (period !== undefined) return period === "month";
  if (!url) return false;
  const source = new URL(url);
  return source.origin === "https://ec.europa.eu"
    && source.pathname === "/eurostat/api/dissemination/statistics/1.0/data/sts_inpp_m"
    && source.searchParams.get("freq") === "M";
}

function sourceDates(row: Record<string, unknown>, url: string) {
  const observed = nonempty(row.observed_at);
  const publishedAt = nonempty(row.published_at);
  const archived = nonempty(row.date);
  const date = observed ?? archived;
  const monthly = isMonthly(row.period, url);
  const referencePeriod = monthly && date
    ? /^(\d{4}-(?:0[1-9]|1[0-2]))(?:$|-\d{2}(?:[Tt].*)?$)/u.exec(date)?.[1] : undefined;
  const observedAt = referencePeriod ? undefined : observed ?? (row.period === "PT15M" ? archived : undefined);
  const sourceDate = archived !== publishedAt && archived !== observedAt
    && !(referencePeriod && archived === date) ? archived : undefined;
  return { observedAt, publishedAt, referencePeriod, sourceDate };
}

export function readSources(value: unknown): BriefSource[] | null {
  if (!Array.isArray(value)) return null;
  const sources: BriefSource[] = [];
  for (const row of value) {
    if (!record(row) || typeof row.url !== "string") return null;
    const title = nonempty(row.label);
    if (!title) return null;
    const url = safeCitationUrl(row.url) ?? "";
    sources.push({
      title, url, provider: nonempty(row.publisher), country: nonempty(row.country),
      geo: nonempty(row.geo), ...sourceDates(row, url),
    });
  }
  return sources;
}

function kind(type: unknown): BriefSlide["kind"] {
  switch (type) {
    case "observation": case "forecast": case "recommendation": case "sources": case "evidence_gap":
      return type;
    default:
      return "summary";
  }
}

function receiptKey(value: Record<string, unknown>) {
  // Archived publisher receipts contain scalar fields. JSON field order can differ after storage.
  return JSON.stringify(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
}

function readSlides(value: unknown, data: unknown, allowedReceipts?: Set<string>): BriefSlide[] | null {
  if (!Array.isArray(value)) return null;
  if (allowedReceipts && (value.length === 0 || value.length > 12)) return null;
  const slides: BriefSlide[] = [];
  for (const row of value) {
    if (!record(row) || typeof row.body !== "string") return null;
    const title = nonempty(row.title);
    const sources = readSources(row.sources);
    if (!title || !sources) return null;
    if (allowedReceipts && (!nonempty(row.body)
      || (row.type !== "observation" && row.type !== "recommendation" && row.type !== "evidence_gap")
      || (sources.length === 0 && row.type !== "evidence_gap")
      || !Array.isArray(row.sources) || !row.sources.every(source => record(source) && allowedReceipts.has(receiptKey(source))))) return null;
    slides.push({ title, body: row.body, kind: kind(row.type), sources });
  }
  return attachStoredHistory(data, value, slides);
}

function sourceKey(source: BriefSource): string {
  // A publisher may reuse one feed URL for multiple periods or markets.
  return JSON.stringify([source.title, source.url, source.provider, source.country, source.geo,
    source.observedAt, source.publishedAt, source.referencePeriod, source.sourceDate]);
}

export function distinctSources(sources: BriefSource[], alreadyCited: BriefSource[] = []): BriefSource[] {
  const seen = new Set(alreadyCited.map(sourceKey));
  return sources.filter(source => {
    const key = sourceKey(source);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function readBriefEvidence(content: unknown): BriefEvidence | null {
  if (!record(content) || typeof content.requires_review !== "boolean") return null;
  const answerId = nonempty(content.answer_id);
  const text = nonempty(content.text);
  const cards = readSlides(content.cards, content.data);
  const sources = readSources(content.sources === undefined ? [] : content.sources);
  if (!answerId || !text || !cards || !sources) return null;
  const inventory = distinctSources([...sources, ...cards.flatMap(card => card.sources)]);
  const result: BriefEvidence = { answerId, text, cards, sources: inventory, requiresReview: content.requires_review };
  if (record(content.generated)) {
    const title = nonempty(content.generated.title);
    const narrative = nonempty(content.generated.text);
    const originalSources = Array.isArray(content.sources) ? content.sources : [];
    const cardSources = Array.isArray(content.cards) ? content.cards.flatMap(card => card.sources) : [];
    const receipts = new Set([...originalSources, ...cardSources].map(receiptKey));
    const sections = readSlides(content.generated.sections, content.data, receipts);
    if (title && narrative && sections) result.generated = { title, text: narrative, sections };
  }
  return result;
}

export function readPresentationSlides(content: unknown): BriefSlide[] {
  if (!record(content)) return [];
  const slides = readSlides(content.slides, content.data) ?? [];
  const overrides = content.slide_overrides;
  if (!record(overrides)) return slides;
  return slides.map((slide, index) => {
    const edit = overrides[String(index)];
    if (!record(edit) || typeof edit.body !== "string") return slide;
    const title = nonempty(edit.title);
    return title ? { ...slide, title, body: edit.body } : slide;
  });
}

export function readAdditionalPresentationSources(body: unknown, slides: BriefSlide[]): BriefSource[] {
  if (!record(body) || slides.length === 0 || !Array.isArray(body.slides) || body.slides.length !== slides.length) return [];
  const inventory = readSources(body.sources);
  return inventory ? distinctSources(inventory, slides.flatMap(slide => slide.sources)) : [];
}
