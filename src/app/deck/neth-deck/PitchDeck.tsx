"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePreferences } from "@/features/preferences/Preferences";
import { isLocale } from "@/features/preferences/locale";
import { deckCopy, type DeckLocale } from "./copy";
import { DemoCapture } from "./DemoCapture";
import { pilotCopy } from "./pilotCopy";
import styles from "./DeckStyles.module.css";

const languages = { en: "English", es: "Español", de: "Deutsch", fr: "Français", it: "Italiano" } as const;
const themes = {
  en: { light: "Light", dark: "Dark" }, es: { light: "Claro", dark: "Oscuro" },
  de: { light: "Hell", dark: "Dunkel" }, fr: { light: "Clair", dark: "Sombre" },
  it: { light: "Chiaro", dark: "Scuro" },
} as const;
const source = "https://energy.ec.europa.eu/news/commission-collects-views-preparation-european-grids-package-2025-05-13_en";
const date = new Date("2025-05-13T12:00:00Z");
const videoUrl = "https://vimeo.com/1254279669";
const kinds = ["cover", "questions", "signal", "workflow", "evaluation", "pilot", "video"] as const;
const movements: Readonly<Record<string, number>> = { ArrowLeft: -1, PageUp: -1, ArrowRight: 1, PageDown: 1 };

function bindNavigation(change: (update: (current: number) => number) => void) {
  function navigate(event: KeyboardEvent) {
    if (event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || target.closest("select, input, textarea, iframe, dialog[open]"))) return;
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      change(() => event.key === "Home" ? 0 : kinds.length - 1);
      return;
    }
    const movement = movements[event.key];
    if (typeof movement !== "number") return;
    event.preventDefault();
    change((current) => Math.min(kinds.length - 1, Math.max(0, current + movement)));
  }
  document.addEventListener("keydown", navigate);
  return () => document.removeEventListener("keydown", navigate);
}

function usePresentation() {
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const [error, setError] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === root.current);
    const removeNavigation = bindNavigation(setIndex);
    document.addEventListener("fullscreenchange", change);
    return () => {
      document.removeEventListener("fullscreenchange", change);
      removeNavigation();
    };
  }, []);
  async function toggleFull() {
    setError(false);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (root.current?.requestFullscreen) await root.current.requestFullscreen();
      else setError(true);
    } catch { setError(true); }
  }
  return { index, setIndex, full, toggleFull, root, error };
}

function GridPhoto({ locale, cable }: { locale: DeckLocale; cable?: boolean }) {
  const copy = deckCopy[locale];
  return (
    <figure className={styles.photo}>
      <Image src={cable ? "/deck/cable.jpg" : "/deck/transmission.jpg"} alt={cable ? copy.cableAlt : copy.coverAlt}
        width={960} height={cable ? 540 : 640} sizes="(min-width: 55rem) 45vw, 92vw" priority={!cable} />
      <figcaption>
        {cable ? (
          <>
            <a href="https://commons.wikimedia.org/wiki/File:150_kV_3-Phase_Submarine_Cable.jpg" target="_blank" rel="noopener noreferrer">Eduardo Sanchez</a>
            {" · "}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
          </>
        ) : <a href="https://commons.wikimedia.org/wiki/File:Electric_transmission_power_tower.jpg" target="_blank" rel="noopener noreferrer">Foto3821 · CC0</a>}
      </figcaption>
    </figure>
  );
}

function EmbeddedVideo({ locale }: { locale: DeckLocale }) {
  const [play, setPlay] = useState(false);
  const copy = deckCopy[locale];
  return (
    <div className={styles.video}>
      {play ? <iframe title={copy.slides[4].label} src="https://player.vimeo.com/video/1254279669?dnt=1"
        referrerPolicy="strict-origin-when-cross-origin" allow="fullscreen; picture-in-picture" allowFullScreen />
        : <button type="button" className={styles.playButton} onClick={() => setPlay(true)}>{copy.playVideo}</button>}
      <div className={styles.videoInfo}>
        <span>{pilotCopy[locale].access}</span>
        <a href={videoUrl} target="_blank" rel="noopener noreferrer">{copy.openVideo}</a>
      </div>
    </div>
  );
}

function SlideVisual({ locale, kind }: { locale: DeckLocale; kind: (typeof kinds)[number] }) {
  const base = deckCopy[locale];
  const pilot = pilotCopy[locale];
  if (kind === "cover") return <GridPhoto locale={locale} />;
  if (kind === "video") return <div className={styles.demoMedia}><DemoCapture locale={locale} /><EmbeddedVideo locale={locale} /></div>;
  if (kind === "workflow") return <ol className={styles.diagram}>{base.stages.map((stage) => <li key={stage}>{stage}</li>)}</ol>;
  if (kind === "signal") return (
    <div className={styles.evidence}>
      <strong>{new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", notation: "compact", maximumFractionDigits: 0 }).format(584_000_000_000)}</strong>
      <p>{pilot.signal.fact}</p>
      <a href={source} target="_blank" rel="noopener noreferrer">{pilot.signal.source} · <time dateTime="2025-05-13">{new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date)}</time></a>
    </div>
  );
  const items = kind === "questions" ? base.prompts : kind === "evaluation" ? base.checks : pilot.pilot.items;
  return <div className={styles.listPanel}>
    {kind === "questions" && <GridPhoto locale={locale} cable />}
    <ul className={styles.points}>{items.map((item) => <li key={item}>{item}</li>)}</ul>
  </div>;
}

export function PitchDeck() {
  const { locale, setLocale, theme, setTheme } = usePreferences();
  const show = usePresentation();
  const base = deckCopy[locale];
  const pilot = pilotCopy[locale];
  const slides = [base.slides[0], base.slides[1], pilot.signal, base.slides[2], base.slides[3], pilot.pilot, base.slides[4]];
  const current = slides[show.index];
  const position = `${show.index + 1} / ${slides.length}`;
  return (
    <main id="main-content" className={styles.deck} ref={show.root}>
      <header className={styles.bar}>
        <a className={styles.brand} href="/" title={base.back} aria-label={base.back}>Neth</a>
        <span className={styles.deckLabel}>{base.deck}</span>
        <select aria-label={base.language} title={base.language} value={locale} onChange={(event) => {
          const candidate = event.target.value;
          if (isLocale(candidate)) setLocale(candidate);
        }}>{Object.entries(languages).map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
        <select aria-label={base.theme} title={base.theme} value={theme} onChange={(event) => {
          const candidate = event.target.value;
          if (candidate === "light" || candidate === "dark") setTheme(candidate);
        }}>{Object.entries(themes[locale]).map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
        <button type="button" onClick={show.toggleFull} title={show.full ? base.exitFullscreen : base.fullscreen}>{show.full ? base.exitFullscreen : base.fullscreen}</button>
      </header>
      {show.error && <p role="alert" className={styles.error}>{base.fullscreenError}</p>}
      <section className={styles.slide} aria-label={`${base.slide} ${position}`}>
        <div className={styles.text} aria-live="polite" aria-atomic="true">
          <p className={styles.label}>{current.label}</p>
          <h1>{current.title}</h1>
          <p className={styles.description}>{current.body}</p>
          {kinds[show.index] === "video" && <a className={styles.cta} href="/">{base.back}</a>}
        </div>
        <div className={styles.visual}><SlideVisual kind={kinds[show.index]} locale={locale} /></div>
      </section>
      <nav className={styles.navigation} aria-label={base.deck}>
        <div className={styles.pips}>{slides.map((slide, index) => (
          <button key={kinds[index]} type="button" aria-current={show.index === index ? "step" : undefined}
            aria-label={`${base.slide} ${index + 1} · ${slide.title}`} title={slide.title} onClick={() => show.setIndex(index)} />
        ))}</div>
        <span className={styles.position}>{position}</span>
        <button type="button" disabled={show.index === 0} title={base.previous} aria-label={base.previous} onClick={() => show.setIndex(show.index - 1)}>←</button>
        <button type="button" disabled={show.index === slides.length - 1} title={base.next} aria-label={base.next} onClick={() => show.setIndex(show.index + 1)}>→</button>
      </nav>
    </main>
  );
}
