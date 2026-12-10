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
  kind: "summary" | "observation" | "forecast" | "recommendation" | "sources" | "evidence_gap";
};

export type BriefEvidence = {
  text: string;
  cards: BriefSlide[];
  sources: BriefSource[];
  requiresReview: boolean;
  answerId: string;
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

function readSources(value: unknown): BriefSource[] | null {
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

function readSlides(value: unknown): BriefSlide[] | null {
  if (!Array.isArray(value)) return null;
  const slides: BriefSlide[] = [];
  for (const row of value) {
    if (!record(row) || typeof row.body !== "string") return null;
    const title = nonempty(row.title);
    const sources = readSources(row.sources);
    if (!title || !sources) return null;
    slides.push({ title, body: row.body, kind: kind(row.type), sources });
  }
  return slides;
}

export function readBriefEvidence(content: unknown): BriefEvidence | null {
  if (!record(content) || typeof content.requires_review !== "boolean") return null;
  const answerId = nonempty(content.answer_id);
  const text = nonempty(content.text);
  const cards = readSlides(content.cards);
  const sources = readSources(content.sources === undefined ? [] : content.sources);
  if (!answerId || !text || !cards || !sources) return null;
  // A feed URL can identify many different reference periods. Deduplicate the
  // complete projected citation while retaining the inventory's original order.
  const inventory = new Map<string, BriefSource>();
  for (const source of [...sources, ...cards.flatMap(card => card.sources)]) {
    inventory.set(JSON.stringify(source), source);
  }
  return { answerId, text, cards, sources: [...inventory.values()], requiresReview: content.requires_review };
}

export function readPresentationSlides(content: unknown): BriefSlide[] {
  return record(content) ? readSlides(content.slides) ?? [] : [];
}
