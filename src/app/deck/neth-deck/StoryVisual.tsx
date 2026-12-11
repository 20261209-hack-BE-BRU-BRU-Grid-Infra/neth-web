import { PresentationViewer } from "@/features/briefs/PresentationViewer";
import type { BriefSlide } from "@/features/briefs/evidence";
import type { DeckLocale } from "./copy";
import { briefSource } from "./evidenceWindow";
import { storyCopy } from "./storyCopy";
import styles from "./StoryStyles.module.css";

export function BriefExhibit({ locale, print = false }: { locale: DeckLocale; print?: boolean }) {
  const copy = storyCopy[locale];
  const titles = [copy.observation, copy.forecast, copy.action];
  const kinds = ["observation", "forecast", "recommendation"] as const;
  const slides: BriefSlide[] = copy.slideNotes.map((body, i) => ({
    title: titles[i], body, kind: kinds[i],
    sources: [{ title: "Eurostat · C2444 · DE", url: briefSource, provider: "Eurostat", country: "DE", referencePeriod: "2026-10" }],
  }));
  return <div className={styles.demo} data-deck-demo="brief">
    {print ? <div className={styles.paperBrief}>
      {slides.map(slide => <article key={slide.kind}><strong>{slide.title}</strong><p>{slide.body}</p></article>)}
      <a href={briefSource}>Eurostat · C2444 · DE</a>
    </div> : <PresentationViewer title={copy.brief} slides={slides} locale={locale} />}
    <a className={styles.workspaceLink} href="/workspace/presentations">{copy.briefLink}</a>
  </div>;
}
