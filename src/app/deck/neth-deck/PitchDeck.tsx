"use client";

import { usePreferences } from "@/features/preferences/Preferences";
import { isLocale } from "@/features/preferences/locale";
import { COPY } from "@/features/shell/copy";
import { Select } from "neth-web-ui-components";
import { ArchitectureStage } from "./ArchitectureStage";
import { deckCopy, type DeckLocale } from "./copy";
import { SlideVisual } from "./SlideVisual";
import { architectureSection, kinds, slideContents } from "./story";
import { storyCopy } from "./storyCopy";
import { usePresentation } from "./usePresentation";
import styles from "./DeckStyles.module.css";
import storyStyles from "./StoryStyles.module.css";

const languages = { en: "English", es: "Español", de: "Deutsch", fr: "Français", it: "Italiano" } as const;
const themes = {
  en: { light: "Light", dark: "Dark" }, es: { light: "Claro", dark: "Oscuro" },
  de: { light: "Hell", dark: "Dunkel" }, fr: { light: "Clair", dark: "Sombre" }, it: { light: "Chiaro", dark: "Scuro" },
} as const;

function Slide({ index, locale, print = false }: { index: number; locale: DeckLocale; print?: boolean }) {
  const base = deckCopy[locale], copy = slideContents(locale)[index], kind = kinds[index];
  return <section className={styles.slide} data-deck-slide={kind} data-layout={kind} aria-label={`${base.slide} ${index + 1} / ${kinds.length}`}>
    <div className={styles.text} aria-live={print ? undefined : "polite"} aria-atomic="true" key={index}>
      <p className={styles.label}>{copy.label}</p>
      <h1>{copy.title}</h1>
      <p className={styles.description}>{copy.body}</p>
      {kind === "video" && <a className={styles.cta} href="/workspace/chat">{COPY[locale].chat}</a>}
    </div>
    <div className={styles.visual}><SlideVisual kind={kind} locale={locale} print={print} /></div>
  </section>;
}

function PrintDeck({ locale }: { locale: DeckLocale }) {
  return <main id="main-content" className={storyStyles.paperDeck}>
    {kinds.map((kind, index) => {
      const section = architectureSection(index);
      if (section) return <article key={kind} id={String(index + 1)} data-print-slide={index + 1} data-print-architecture>
        <ArchitectureStage locale={locale} index={index} section={section} />
      </article>;
      return <article key={kind} data-print-slide={index + 1} className={styles.deck}>
        <header className={styles.bar}><b className={styles.brand}>Neth</b><span>{deckCopy[locale].deck}</span></header>
        <Slide index={index} locale={locale} print />
        <footer>{index + 1} / {kinds.length}</footer>
      </article>;
    })}
    <button type="button" onClick={() => window.print()}>{storyCopy[locale].print}</button>
  </main>;
}

function DeckControls({ locale, section, compact = false }: { locale: DeckLocale; section: ReturnType<typeof usePresentation>; compact?: boolean }) {
  const base = deckCopy[locale], { setLocale, theme, setTheme } = usePreferences();
  return <div className={styles.bar} data-deck-controls>
    {!compact && <><a className={styles.brand} href="/" aria-label={base.back}>Neth</a><span className={styles.deckLabel}>{base.deck}</span></>}
    <Select label={base.language} value={locale} icon="globe"
      options={Object.entries(languages).map(([value, label]) => ({ value, label, lang: value }))}
      onChange={value => { if (isLocale(value)) setLocale(value); }} />
    <Select label={base.theme} value={theme} icon={theme === "dark" ? "moon" : "sun"}
      options={Object.entries(themes[locale]).map(([value, label]) => ({ value, label }))}
      onChange={value => { if (value === "light" || value === "dark") setTheme(value); }} />
    <a className={storyStyles.printLink} href="?print=1">{storyCopy[locale].print}</a>
    <button type="button" onClick={section.toggleFull}>{section.full ? base.exitFullscreen : base.fullscreen}</button>
  </div>;
}

function InteractiveDeck({ locale }: { locale: DeckLocale }) {
  const show = usePresentation(), base = deckCopy[locale], slides = slideContents(locale);
  const section = architectureSection(show.index);
  if (section) return <main id="main-content" className={styles.architecture} ref={show.root}>
    {show.error && <p role="alert" className={styles.error}>{base.fullscreenError}</p>}
    <ArchitectureStage key={section.start} locale={locale} index={show.index} section={section} onNavigate={show.setIndex}
      controls={<DeckControls locale={locale} section={show} compact />} />
  </main>;
  return <main id="main-content" className={styles.deck} ref={show.root}>
    <DeckControls locale={locale} section={show} />
    {show.error && <p role="alert" className={styles.error}>{base.fullscreenError}</p>}
    <Slide index={show.index} locale={locale} />
    <nav className={styles.navigation} aria-label={base.deck}>
      <div className={styles.pips}>{slides.map((slide, index) => <button key={kinds[index]} type="button"
        aria-current={index === show.index ? "step" : undefined} aria-label={`${base.slide} ${index + 1} · ${slide.title}`}
        title={slide.title} onClick={() => show.setIndex(index)} />)}</div>
      <span className={styles.position}>{show.index + 1} / {kinds.length}</span>
      <button type="button" disabled={show.index === 0} aria-label={base.previous} onClick={() => show.setIndex(show.index - 1)}>←</button>
      <button type="button" disabled={show.index === kinds.length - 1} aria-label={base.next} onClick={() => show.setIndex(show.index + 1)}>→</button>
    </nav>
  </main>;
}

export function PitchDeck({ print = false }: { print?: boolean }) {
  const { locale } = usePreferences();
  return print ? <PrintDeck locale={locale} /> : <InteractiveDeck locale={locale} />;
}
