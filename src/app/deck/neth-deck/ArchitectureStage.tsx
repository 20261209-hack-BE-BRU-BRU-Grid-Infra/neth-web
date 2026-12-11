import { Icon } from "neth-web-ui-components";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { architectureCopy } from "./architectureCopy";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { deckCopy, type DeckLocale } from "./copy";
import { kinds, storyStart } from "./story";
import styles from "./ArchitectureStage.module.css";

function Explanation({ locale, step }: { locale: DeckLocale; step: number }) {
  const [panel, setPanel] = useState({ step, animate: false });
  useEffect(() => {
    if (panel.step === step) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 140;
    const timer = window.setTimeout(() => setPanel({ step, animate: true }), delay);
    return () => window.clearTimeout(timer);
  }, [step, panel.step]);

  const copy = architectureCopy[locale].stages[panel.step];
  return <aside className={styles.notes} aria-live="polite" aria-atomic="true" data-architecture-panel>
    <div key={panel.step} className={styles.panel}
      data-phase={step !== panel.step ? "leaving" : panel.animate ? "entering" : "still"}>
      <p>{copy.label}</p><h2>{copy.title}</h2><p>{copy.body}</p>
    </div>
  </aside>;
}

type StageProps = {
  locale: DeckLocale;
  step: number;
  controls?: ReactNode;
  onNavigate?: (index: number) => void;
};

function DiagramDetail({ locale, step }: { locale: DeckLocale; step: number }) {
  const copy = architectureCopy[locale], dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    if (!element.open) element.showModal();
    const block = element.querySelector(`[data-node="${step < 3 ? step + 1 : 1}"]`);
    block?.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
  }, [open, step]);
  return <div className={styles.detail}>
    <button type="button" className={styles.enlarge} aria-haspopup="dialog" onClick={() => setOpen(true)}>{copy.enlarge}</button>
    {open && <dialog className={styles.dialog} ref={dialog} aria-label={copy.enlarge} onClose={() => setOpen(false)}>
      <header><b>{copy.count(step + 1)}</b><button type="button" onClick={() => dialog.current?.close()}>{copy.close}</button></header>
      <div className={styles.inspect} tabIndex={0} role="region" aria-label={copy.diagram}>
        <ArchitectureDiagram step={step} labels={copy.badges} classifierLabels={copy.classifierLabels} print />
      </div>
    </dialog>}
  </div>;
}

export function ArchitectureStage({ locale, step, onNavigate, controls }: StageProps) {
  const copy = architectureCopy[locale], index = storyStart + step;
  const diagram = <ArchitectureDiagram step={step} labels={copy.badges} classifierLabels={copy.classifierLabels} print={!onNavigate} />;
  return <section className={styles.stage} data-architecture-step={step + 1}
    data-deck-slide={kinds[index]} data-layout="architecture" aria-label={copy.count(step + 1)}>
    <header className={styles.header}>
      <a className={styles.mark} href="/" aria-label={deckCopy[locale].back}>Neth</a>
      <h1>{copy.title}</h1><span className={styles.count}>{copy.count(step + 1)}</span>
    </header>
    <div className={styles.content}>
      {onNavigate ? <button type="button" className={styles.diagram} data-architecture-diagram
        aria-label={`${copy.diagram} ${copy.next}`} onClick={() => onNavigate(index + 1)}>{diagram}</button>
        : <div className={styles.diagram} data-architecture-diagram role="img" aria-label={copy.diagram}>{diagram}</div>}
      <Explanation locale={locale} step={step} />
    </div>
    {onNavigate && <footer className={styles.footer}>
      <div className={styles.arrows}>
        <button type="button" className={styles.back} onClick={() => onNavigate(index - 1)}>
          <Icon name="arrow-left" size="1em" />{copy.previous}
        </button>
        <button type="button" className={styles.next} onClick={() => onNavigate(index + 1)}>
          {copy.next}<Icon name="arrow-right" size="1em" />
        </button>
      </div>
      <nav className={styles.progress} aria-label={copy.title} data-architecture-progress>
        {copy.stages.map((stage, i) => <button key={i} type="button" aria-label={`${copy.count(i + 1)} · ${stage.title}`}
          aria-current={i === step ? "step" : undefined} data-complete={i < step}
          onClick={() => onNavigate(storyStart + i)}><i aria-hidden="true" /></button>)}
      </nav>
      <span className={styles.hint}>{copy.hint}</span>
      <DiagramDetail locale={locale} step={step} />
      {controls && <details className={styles.settings}>
        <summary aria-label={deckCopy[locale].deck}>{deckCopy[locale].deck}<Icon name="chevron-down" size="1em" /></summary>
        <div>{controls}</div>
      </details>}
    </footer>}
  </section>;
}
