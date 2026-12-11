import { PresentationViewer } from "@/features/briefs/PresentationViewer";
import type { BriefSlide } from "@/features/briefs/evidence";
import type { DeckLocale } from "./copy";
import { briefSource, copperSeries } from "./evidenceWindow";
import { storyCopy } from "./storyCopy";
import styles from "./StoryStyles.module.css";

export function Workflow({ locale, step }: { locale: DeckLocale; step: number }) {
  const copy = storyCopy[locale];
  return <div className={styles.workflow} data-workflow-step={step + 1}>
    <ol aria-label={copy.step}>{copy.steps.map(([name, owner], index) => <li key={name}
      data-state={index === step ? "active" : index < step ? "complete" : "later"} aria-current={step === index ? "step" : undefined}>
      <span className={styles.node} aria-hidden="true">{index + 1}</span>
      <div><strong>{name}</strong><small>{owner}</small></div>
    </li>)}</ol>
    {step > 0 && <a href={copperSeries.url} target="_blank" rel="noopener noreferrer">Eurostat · C2444 · DE</a>}
  </div>;
}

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
