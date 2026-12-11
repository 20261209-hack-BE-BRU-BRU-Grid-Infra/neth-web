import { readSources, type BriefSource } from "@/features/briefs/evidence";
import { isLocale, type Locale } from "@/features/preferences/locale";

export const agentIds = ["market", "brief", "region"] as const;
export type AgentId = typeof agentIds[number];
export type ToolTarget = { tool: "map" | "brief" | "presentation"; artifact?: string; country?: string };
export type Status = "pending" | "completed" | "failed" | "cancelled";
export type Step = { id: string; label: string; status: "pending" | "running" | "completed" | "failed" | "cancelled"; detail?: string };
export type Translation = { locale: Locale; text: string; audio?: string; unavailable: boolean };
export type EvidenceCard = { title: string; body: string; locale?: Locale; sources: BriefSource[] };
export type Task = {
  id: string; text: string; locale: Locale; country?: string; agent: string; addressed: boolean; status: Status;
  author?: { id: string; label: string }; steps: Step[]; error?: string;
  answer?: { text: string; cards: EvidenceCard[];
    targets: ToolTarget[]; summary?: Translation & { translations: Translation[] } };
};
export type BoardPage = { turns: Task[]; next: number | null; cursor: number; agents: AgentId[] };

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function isAgentId(value: unknown): value is AgentId {
  return agentIds.some(id => id === value);
}

function countryCode(value: unknown): string | undefined {
  return typeof value === "string" && /^[A-Z]{2}$/.test(value) ? value : undefined;
}

function target(value: unknown): ToolTarget | undefined {
  if (!record(value)) return;
  if (value.tool === "map") {
    const country = countryCode(value.country);
    return country ? { tool: "map", country } : { tool: "map" };
  }
  if ((value.tool === "brief" || value.tool === "presentation") && typeof value.artifact === "string"
      && uuid.test(value.artifact) && value.artifact !== "00000000-0000-0000-0000-000000000000") {
    return { tool: value.tool, artifact: value.artifact.toLowerCase() };
  }
}

function card(value: unknown): EvidenceCard {
  if (!record(value) || typeof value.title !== "string" || typeof value.body !== "string" || !Array.isArray(value.sources)) {
    throw Error("Invalid answer card");
  }
  const sources = value.sources.flatMap(source => readSources([source]) ?? []).filter(source => source.url);
  return { title: value.title, body: value.body, locale: isLocale(value.locale) ? value.locale : undefined, sources };
}

function translation(value: Record<string, unknown>, text: string, id: string, chatId: string): Translation | null {
  if (!isLocale(value.locale)) return null;
  const path = "/api/voice/summaries/" + id + "?" + new URLSearchParams({ chat_id: chatId });
  const withLocale = path + "&locale=" + value.locale;
  const audio = value.audio_status === "ready" && value.audio_url === withLocale
    ? value.audio_url : undefined;
  return { locale: value.locale, text, audio, unavailable: value.audio_status === "unavailable" };
}

function task(value: unknown, chatId: string): Task {
  if (!record(value) || typeof value.request_id !== "string" || !uuid.test(value.request_id)
      || typeof value.text !== "string" || !isLocale(value.locale) || typeof value.agent_id !== "string"
      || !Array.isArray(value.steps)) throw Error("Invalid task");
  const { request_id: id, state: status } = value;
  if (status !== "pending" && status !== "completed" && status !== "cancelled" && status !== "failed") throw Error("Invalid status");
  const steps = value.steps.map((step): Step => {
    if (!record(step) || typeof step.id !== "string" || typeof step.label !== "string"
        || (step.status !== "pending" && step.status !== "running" && step.status !== "completed" && step.status !== "failed" && step.status !== "cancelled")) {
      throw Error("Invalid step");
    }
    return { id: step.id, label: step.label, status: step.status, detail: typeof step.detail === "string" ? step.detail : undefined };
  });
  const result: Task = { id, text: value.text, locale: value.locale, country: countryCode(value.country), agent: value.agent_id, addressed: value.addressed === true, status, steps };
  if (record(value.author) && typeof value.author.id === "string" && typeof value.author.label === "string") {
    result.author = { id: value.author.id, label: value.author.label };
  }
  if (typeof value.error === "string") result.error = value.error;
  const answer = value.answer;
  if (record(answer)) {
    if (typeof answer.text !== "string" || !Array.isArray(answer.cards)) throw Error("Invalid answer");
    const targets: ToolTarget[] = [];
    for (const candidate of [answer.open, ...(Array.isArray(answer.artifacts) ? answer.artifacts : [])]) {
      const parsed = target(candidate);
      if (parsed && !targets.some(item => item.tool === parsed.tool && item.artifact === parsed.artifact && item.country === parsed.country)) {
        targets.push(parsed);
      }
    }
    result.answer = { text: answer.text, cards: answer.cards.map(card), targets };
    const summary = answer.summary;
    if (record(summary) && isLocale(summary.locale) && summary.chat_id === chatId) {
      const primary = translation(summary, answer.text, id, chatId);
      if (primary) {
        const seen = new Set<Locale>([primary.locale]);
        const alternatives = Array.isArray(summary.translations) ? summary.translations.flatMap(item => {
          if (!record(item) || typeof item.text !== "string") return [];
          const parsed = translation(item, item.text, id, chatId);
          if (!parsed || seen.has(parsed.locale)) return [];
          seen.add(parsed.locale);
          return [parsed];
        }) : [];
        result.answer.summary = { ...primary, translations: alternatives };
      }
    }
  }
  return result;
}

export function parsePage(value: unknown, chatId: string): BoardPage {
  if (!uuid.test(chatId) || !record(value) || !Array.isArray(value.turns) || !Array.isArray(value.agents)
      || typeof value.cursor !== "number" || !Number.isSafeInteger(value.cursor) || value.cursor < 0
      || typeof value.older !== "boolean" || (value.chat_id !== undefined && value.chat_id !== chatId)) throw Error("Invalid task board");
  const turns = value.turns.map(value => task(value, chatId));
  const agents = value.agents.flatMap(agent => record(agent) && isAgentId(agent.id) ? [agent.id] : []);
  let next = null;
  if (value.older) {
    if (typeof value.next_before !== "number" || !Number.isSafeInteger(value.next_before) || value.next_before <= 0) throw Error("Invalid page cursor");
    next = value.next_before;
  }
  return { turns, agents: [...new Set(agents)], next, cursor: value.cursor };
}

// Pages overlap when people submit new prompts while someone reads the history.
export function joinTurns(first: Task[], next: Task[]) {
  const seen = new Set(first.map(turn => turn.id));
  return [...first, ...next.filter(turn => !seen.has(turn.id))];
}
