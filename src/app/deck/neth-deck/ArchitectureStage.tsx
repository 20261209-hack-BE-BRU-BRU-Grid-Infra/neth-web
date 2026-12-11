import { Icon } from "neth-web-ui-components";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { architectureCopy } from "./architectureCopy";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { deckCopy, type DeckLocale } from "./copy";
import { kinds, type ArchitectureSection } from "./story";
import { apertusSource, technologyCopy, technologyReplayLabels, type TechnologyStage } from "./technologyCopy";
import { TechnologyDiagram } from "./TechnologyDiagram";
import styles from "./ArchitectureStage.module.css";

type Notes = Pick<TechnologyStage, "title" | "body" | "label" | "source" | "sourceUrl">;

function describeFlow(nodes: TechnologyStage["nodes"], connections: TechnologyStage["connections"]) {
  return nodes.flatMap((node, i) => [node.join(", "), connections[i]].filter(Boolean)).join(". ");
}

function Explanation({ stages, step, modelTitle }: { stages: readonly Notes[]; step: number; modelTitle?: string }) {
  const [panel, setPanel] = useState({ step, animate: false });
  useEffect(() => {
    if (panel.step === step) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 140;
    const timer = window.setTimeout(() => setPanel({ step, animate: true }), delay);
    return () => window.clearTimeout(timer);
  }, [step, panel.step]);

  const copy = stages[panel.step];
  return <aside className={styles.notes} aria-live="polite" aria-atomic="true" data-architecture-panel>
    <div key={panel.step} className={styles.panel}
      data-phase={step !== panel.step ? "leaving" : panel.animate ? "entering" : "still"}>
      <p>{copy.label}</p><h2>{copy.title}</h2><p className={styles.body}>{copy.body}</p>
      {panel.step === 2 && modelTitle && <a className={styles.source} href={`#${kinds.indexOf("apertus") + 1}`}>{modelTitle}</a>}
      {copy.source && <a className={styles.source} href={copy.sourceUrl ?? apertusSource} target="_blank" rel="noopener noreferrer">{copy.source}</a>}
    </div>
  </aside>;
}

type StageProps = {
  locale: DeckLocale;
  index: number;
  section: ArchitectureSection;
  controls?: ReactNode;
  onNavigate?: (index: number) => void;
};

function DiagramDetail({ locale, step, description, children }: {
  locale: DeckLocale; step: number; description: string; children: ReactNode;
}) {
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
      <div className={styles.inspect} tabIndex={0} role="region" aria-label={description}>
        {children}
      </div>
    </dialog>}
  </div>;
}

export function ArchitectureStage({ locale, index, section, onNavigate, controls }: StageProps) {
  const copy = architectureCopy[locale], step = index - section.start;
  const [replay, setReplay] = useState(0);
  const content = section.technology ? technologyCopy[locale] : copy;
  const technology = section.technology && technologyCopy[locale].stages[step];
  let description = technology ? describeFlow(technology.nodes, technology.connections) : copy.diagram;
  if (technology && technology.deployment) {
    const { cloudLabel, localLabel, localNodes, localConnections } = technology.deployment;
    description = [cloudLabel, description, localLabel, describeFlow(localNodes, localConnections)].join(". ");
  }
  const renderDiagram = (print: boolean) => technology
    ? <TechnologyDiagram key={`${locale}-${step}-${replay}`} stage={technology} step={step} interactive={!print} />
    : <ArchitectureDiagram step={step} labels={copy.badges} classifierLabels={copy.classifierLabels} print={print} />;
  const canAdvance = index < kinds.length - 1;
  let canvas: ReactNode;
  if (technology) {
    canvas = <div className={`${styles.diagram} ${styles.technologyCanvas}`} data-architecture-diagram
      role={onNavigate ? "group" : "img"} aria-label={description}>
      {onNavigate && canAdvance && <button type="button" className={styles.advanceCanvas} aria-label={copy.next}
        onClick={() => onNavigate(index + 1)} />}
      {renderDiagram(!onNavigate)}
    </div>;
  } else if (onNavigate && canAdvance) {
    canvas = <button type="button" className={styles.diagram} data-architecture-diagram
      aria-label={`${description} ${copy.next}`} onClick={() => onNavigate(index + 1)}>{renderDiagram(false)}</button>;
  } else {
    canvas = <div className={styles.diagram} data-architecture-diagram role="img" aria-label={description}>{renderDiagram(true)}</div>;
  }
  return <section className={styles.stage} data-architecture-step={step + 1}
    data-deck-slide={kinds[index]} data-layout="architecture" aria-label={copy.count(step + 1)}>
    <header className={styles.header}>
      <a className={styles.mark} href="/" aria-label={deckCopy[locale].back}>Neth</a>
      <h1>{content.title}</h1><span className={styles.count}>{copy.count(step + 1)}</span>
    </header>
    <div className={styles.content}>
      {canvas}
      <Explanation stages={content.stages} step={step} modelTitle={section.technology ? undefined : technologyCopy[locale].stages[3].title} />
    </div>
    {onNavigate && <footer className={styles.footer}>
      <div className={styles.arrows}>
        <button type="button" className={styles.back} onClick={() => onNavigate(index - 1)}>
          <Icon name="arrow-left" size="1em" />{copy.previous}
        </button>
        <button type="button" className={styles.next} disabled={!canAdvance} onClick={() => onNavigate(index + 1)}>
          {copy.next}<Icon name="arrow-right" size="1em" />
        </button>
      </div>
      <nav className={styles.progress} aria-label={content.title} data-architecture-progress>
        {content.stages.map((stage, i) => <button key={stage.title} type="button" aria-label={`${copy.count(i + 1)} · ${stage.title}`}
          aria-current={i === step ? "step" : undefined} data-complete={i < step}
          onClick={() => onNavigate(section.start + i)}><i aria-hidden="true" /></button>)}
      </nav>
      {technology
        ? <button type="button" className={styles.replay} data-tech-replay onClick={() => setReplay(value => value + 1)}>
            <Icon name="refresh" size="1em" />{technologyReplayLabels[locale]}
          </button>
        : canAdvance && <span className={styles.hint}>{copy.hint}</span>}
      <DiagramDetail locale={locale} step={step} description={description}>{renderDiagram(!technology)}</DiagramDetail>
      {controls && <details className={styles.settings}>
        <summary aria-label={deckCopy[locale].deck}>{deckCopy[locale].deck}<Icon name="chevron-down" size="1em" /></summary>
        <div>{controls}</div>
      </details>}
    </footer>}
  </section>;
}
