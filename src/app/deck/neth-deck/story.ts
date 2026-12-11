import { deckCopy, type DeckLocale } from "./copy";
import { architectureCopy } from "./architectureCopy";
import { pilotCopy } from "./pilotCopy";
import { storyCopy } from "./storyCopy";

export const kinds = ["cover", "questions", "signal", "market", "question", "evidence", "comparison", "decision", "brief", "evaluation", "pilot", "video"] as const;
export type Kind = typeof kinds[number];
export const storyStart = kinds.indexOf("question");

export function isArchitectureSlide(index: number) {
  return index >= storyStart && index <= kinds.indexOf("decision");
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
    base.slides[3], pilot.pilot, base.slides[4]];
}
