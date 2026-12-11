"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, Icon, IconButton } from "neth-web-ui-components";
import type { Locale } from "@/features/preferences/locale";
import { briefCopy } from "./copy";
import type { BriefSlide, BriefSource } from "./evidence";
import { SourceLinks } from "./SourceLinks";
import { StoredTrend } from "./StoredTrend";
import styles from "./PresentationViewer.module.css";

const en = {
  slide: "Slide", previous: "Previous slide", next: "Next slide", present: "Present", exit: "Exit fullscreen",
  print: "Print", empty: "This presentation has no slides.", fullscreenError: "Fullscreen is unavailable in this browser.",
  download: "Download PowerPoint", preparing: "Preparing PowerPoint…", started: "PowerPoint download started.",
  downloadError: "The PowerPoint file could not be prepared. Try downloading it again.",
  additionalSources: "Additional presentation sources", sourceOrigin: "References saved with the source brief.",
  kinds: {
    summary: "Summary", observation: "Observation", forecast: "Forecast", recommendation: "Recommendation",
    sources: "Sources", evidence_gap: "Evidence gap",
  },
};

const controls: Record<Locale, typeof en> = {
  en,
  es: {
    slide: "Diapositiva", previous: "Diapositiva anterior", next: "Diapositiva siguiente", present: "Presentar",
    exit: "Salir de pantalla completa", print: "Imprimir", empty: "Esta presentación no tiene diapositivas.",
    fullscreenError: "La pantalla completa no está disponible en este navegador.",
    download: "Descargar PowerPoint", preparing: "Preparando el archivo…", started: "Se ha iniciado la descarga de PowerPoint.",
    downloadError: "No se ha podido preparar el archivo de PowerPoint. Vuelve a intentar la descarga.",
    additionalSources: "Fuentes adicionales de la presentación", sourceOrigin: "Referencias guardadas con el informe de origen.",
    kinds: { summary: "Resumen", observation: "Observación", forecast: "Previsión", recommendation: "Recomendación",
      sources: "Fuentes", evidence_gap: "Información sin verificar" },
  },
  de: {
    slide: "Folie", previous: "Vorherige Folie", next: "Nächste Folie", present: "Präsentieren",
    exit: "Vollbild beenden", print: "Drucken", empty: "Diese Präsentation enthält keine Folien.",
    fullscreenError: "Der Vollbildmodus ist in diesem Browser nicht verfügbar.",
    download: "PowerPoint herunterladen", preparing: "Datei wird vorbereitet…", started: "Der PowerPoint-Download wurde gestartet.",
    downloadError: "Die PowerPoint-Datei konnte nicht erstellt werden. Versuchen Sie den Download erneut.",
    additionalSources: "Weitere Quellen zur Präsentation", sourceOrigin: "Diese Quellen wurden mit dem zugrunde liegenden Kurzbericht gespeichert.",
    kinds: { summary: "Zusammenfassung", observation: "Beobachtung", forecast: "Prognose", recommendation: "Empfehlung",
      sources: "Quellen", evidence_gap: "Fehlender Beleg" },
  },
  fr: {
    slide: "Diapositive", previous: "Diapositive précédente", next: "Diapositive suivante", present: "Présenter",
    exit: "Quitter le plein écran", print: "Imprimer", empty: "Cette présentation ne contient aucune diapositive.",
    fullscreenError: "Le plein écran est indisponible dans ce navigateur.",
    download: "Télécharger le PowerPoint", preparing: "Préparation du fichier…", started: "Le téléchargement du PowerPoint a démarré.",
    downloadError: "Impossible de préparer le fichier PowerPoint. Réessayez le téléchargement.",
    additionalSources: "Sources complémentaires de la présentation", sourceOrigin: "Références enregistrées avec la note de synthèse d’origine.",
    kinds: { summary: "Synthèse", observation: "Observation", forecast: "Prévision", recommendation: "Recommandation",
      sources: "Sources", evidence_gap: "Information à vérifier" },
  },
  it: {
    slide: "Diapositiva", previous: "Diapositiva precedente", next: "Diapositiva successiva", present: "Presenta",
    exit: "Esci da schermo intero", print: "Stampa", empty: "Questa presentazione non contiene diapositive.",
    fullscreenError: "La modalità a schermo intero non è disponibile in questo browser.",
    download: "Scarica PowerPoint", preparing: "Preparazione del file…", started: "Download di PowerPoint avviato.",
    downloadError: "Impossibile preparare il file PowerPoint. Riprova a scaricarlo.",
    additionalSources: "Fonti aggiuntive della presentazione", sourceOrigin: "Riferimenti salvati con il rapporto di origine.",
    kinds: { summary: "Sintesi", observation: "Osservazione", forecast: "Previsione", recommendation: "Raccomandazione",
      sources: "Fonti", evidence_gap: "Informazione da verificare" },
  },
};

interface SlideContentProps {
  slide: BriefSlide;
  locale: Locale;
  index: number;
  count: number;
}

function SlideContent({ slide, locale, index, count }: SlideContentProps) {
  const copy = controls[locale];
  return <>
    <header className={styles.slideHeader}>
      <span className={styles.kind}>{copy.kinds[slide.kind]}</span>
      <span className={styles.position}>{index + 1} / {count}</span>
    </header>
    <div className={styles.finding} data-chart={slide.history ? "monthly" : undefined}>
      <div className={styles.slideText}>
        <h2 dir="auto">{slide.title}</h2>
        {slide.body && <p dir="auto" className={styles.body}>{slide.body}</p>}
      </div>
      {slide.history && <StoredTrend history={slide.history} locale={locale}/>}
    </div>
    {slide.sources.length > 0 && <div className={styles.sources}>
      <h3>{briefCopy[locale].sources}</h3>
      <SourceLinks sources={slide.sources} locale={locale} />
    </div>}
  </>;
}

interface PresentationViewerProps {
  title: string;
  slides: BriefSlide[];
  locale: Locale;
  additionalSources?: BriefSource[];
  selectedSlide?: number;
  onSelectSlide?: (index: number) => void;
  wrapSlide?: (node: ReactNode) => ReactNode;
}

export function PresentationViewer({ title, slides, locale, additionalSources = [], selectedSlide, onSelectSlide, wrapSlide }: PresentationViewerProps) {
  const viewer = useRef<HTMLElement>(null);
  const stageId = useId();
  const [localSlide, setLocalSlide] = useState(0);
  const selected = selectedSlide ?? localSlide;
  function setSelected(position: number) {
    setLocalSlide(position);
    onSelectSlide?.(position);
  }
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const [downloadState, setDownloadState] = useState<"idle" | "preparing" | "started" | "error">("idle");
  const [printRoot, setPrintRoot] = useState<HTMLElement | null>(null);
  const index = Math.min(selected, Math.max(0, slides.length - 1));
  const current = slides[index];
  const hasSlides = slides.length > 0;
  const copy = controls[locale];

  useEffect(() => {
    setPrintRoot(document.body);
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === viewer.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    if (!printRoot || !hasSlides) return;
    printRoot.classList.add(styles.printHost);
    return () => printRoot.classList.remove(styles.printHost);
  }, [printRoot, hasSlides]);

  function navigate(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest("input, textarea, select, details, [contenteditable='true']")) return;
    const destinations: Record<string, number> = {
      ArrowLeft: index - 1, PageUp: index - 1, ArrowRight: index + 1, PageDown: index + 1, Home: 0, End: slides.length - 1,
    };
    const destination = destinations[event.key];
    if (typeof destination !== "number") return;
    event.preventDefault();
    const next = Math.max(0, Math.min(slides.length - 1, destination));
    setSelected(next);
    if (event.target instanceof HTMLElement && event.target.closest("[data-slide-index]")) {
      viewer.current?.querySelector<HTMLButtonElement>(`[data-slide-index="${next}"]`)?.focus();
    }
  }

  async function toggleFullscreen() {
    const element = viewer.current;
    if (!element) return;
    setFullscreenError(false);
    try {
      if (document.fullscreenElement === element) await document.exitFullscreen();
      else {
        await element.requestFullscreen();
        element.focus();
      }
    } catch {
      setFullscreenError(true);
    }
  }

  async function downloadDeck() {
    if (downloadState === "preparing") return;
    setDownloadState("preparing");
    try {
      const { downloadPresentation } = await import("./export/powerpoint");
      await downloadPresentation(title, slides, locale, additionalSources);
      setDownloadState("started");
    } catch {
      setDownloadState("error");
    }
  }

  if (!current) return <p>{copy.empty}</p>;

  const stage = <article id={stageId} className={styles.stage} data-slide-kind={current.kind}>
    <SlideContent slide={current} locale={locale} index={index} count={slides.length} />
  </article>;
  const sourceInventory = additionalSources.length > 0 && <>
    <p className={styles.sourceOrigin}>{copy.sourceOrigin}</p>
    <SourceLinks sources={additionalSources} locale={locale} />
  </>;
  return <>
    <section ref={viewer} className={styles.viewer} aria-label={title} tabIndex={0} onKeyDown={navigate}>
      <div className={styles.toolbar}>
        <div className={styles.deckLabel}>
          <Icon name="layers" size={18} />
          <span>{fullscreen ? title : briefCopy[locale].slides}</span>
        </div>
        <div className={styles.actions}>
          <Button variant="ghost" onClick={() => window.print()}>{copy.print}</Button>
          <Button variant="secondary" data-action="export-pptx" onClick={downloadDeck}
            disabled={downloadState === "preparing"} aria-busy={downloadState === "preparing"}>
            {downloadState === "preparing" ? copy.preparing : copy.download}
          </Button>
          <Button data-action="present" onClick={toggleFullscreen}>
            <Icon name={fullscreen ? "close" : "play"} size={16} /> {fullscreen ? copy.exit : copy.present}
          </Button>
        </div>
      </div>
      <span className={styles.visuallyHidden} role="status">
        {downloadState === "started" ? copy.started : downloadState === "preparing" ? copy.preparing : ""}
      </span>
      {downloadState === "error" && <p className={styles.error} role="alert">{copy.downloadError}</p>}
      {fullscreenError && <p className={styles.error} role="alert">{copy.fullscreenError}</p>}
      <div className={styles.workspace}>
        <nav className={styles.filmstrip} aria-label={briefCopy[locale].slides}>
          {slides.map((slide, position) =>
            <button key={position} type="button" className={styles.thumbnail} data-slide-index={position}
              aria-controls={stageId} aria-current={position === index ? "step" : undefined}
              aria-label={`${copy.slide} ${position + 1}, ${slide.title}`} onClick={() => setSelected(position)}>
              <span className={styles.caption}><span>{position + 1}</span> {copy.kinds[slide.kind]}</span>
              <span className={styles.thumbTitle}>{slide.title}</span>
            </button>
          )}
        </nav>
        <div className={styles.main}>
          {wrapSlide ? wrapSlide(stage) : stage}
          <div className={styles.navigation}>
            <IconButton icon="arrow-left" label={copy.previous} placement="top" data-action="previous-slide"
              disabled={index === 0} onClick={() => setSelected(index - 1)} />
            <span className={styles.counter} aria-live="polite" aria-atomic="true">
              {copy.slide} {index + 1} / {slides.length}
              <span className={styles.visuallyHidden}> — {current.title}</span>
            </span>
            <IconButton icon="arrow-right" label={copy.next} placement="top" data-action="next-slide"
              disabled={index === slides.length - 1} onClick={() => setSelected(index + 1)} />
          </div>
        </div>
      </div>
      {sourceInventory && <details className={styles.additionalSources} data-presentation-sources="additional">
        <summary>{copy.additionalSources} ({additionalSources.length})</summary>
        {sourceInventory}
      </details>}
    </section>
    {printRoot && createPortal(<div className={styles.printDeck} lang={locale}>
      {slides.map((slide, position) => <article key={position}>
        <p className={styles.printTitle}>{title}</p>
        <SlideContent slide={slide} locale={locale} index={position} count={slides.length} />
      </article>)}
      {sourceInventory && <section className={styles.printAppendix} aria-label={copy.additionalSources}>
        <h2>{copy.additionalSources}</h2>
        {sourceInventory}
      </section>}
    </div>, printRoot)}
  </>;
}
