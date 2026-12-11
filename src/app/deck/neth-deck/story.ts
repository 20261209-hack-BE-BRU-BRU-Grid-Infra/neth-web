import { deckCopy, type DeckLocale } from "./copy";
import { architectureCopy } from "./architectureCopy";
import { pilotCopy } from "./pilotCopy";
import { storyCopy } from "./storyCopy";
import { technologyCopy } from "./technologyCopy";

export const kinds = ["cover", "questions", "signal", "market", "question", "evidence", "comparison", "decision", "brief", "evaluation", "pilot", "video", "tools", "retrieval", "deployment", "apertus"] as const;
export type Kind = typeof kinds[number];
const sections = [
  { start: kinds.indexOf("question"), end: kinds.indexOf("decision"), technology: false },
  { start: kinds.indexOf("tools"), end: kinds.indexOf("apertus"), technology: true },
] as const;
export type ArchitectureSection = typeof sections[number];

export function architectureSection(index: number) {
  return sections.find(({ start, end }) => index >= start && index <= end);
}

export function slideFromHash(hash: string) {
  if (!/^#[1-9]\d*$/.test(hash)) return 0;
  return Math.min(kinds.length, Number(hash.slice(1))) - 1;
}

export function slideContents(locale: DeckLocale) {
  const base = deckCopy[locale], demo = storyCopy[locale], pilot = pilotCopy[locale];
  return [base.slides[0], base.slides[1], pilot.signal,
    { label: demo.exhibit, title: demo.market, body: demo.marketIntro },
    ...architectureCopy[locale].stages,
    { label: base.slides[4].label, title: demo.brief, body: demo.briefIntro },
    base.slides[3], pilot.pilot, base.slides[4], ...technologyCopy[locale].stages];
}
