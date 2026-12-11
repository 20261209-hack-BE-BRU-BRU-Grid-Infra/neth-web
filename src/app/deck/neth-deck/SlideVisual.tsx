"use client";

import Image from "next/image";
import { useState } from "react";
import { deckCopy, type DeckLocale } from "./copy";
import { pilotCopy } from "./pilotCopy";
import { DemoCapture } from "./DemoCapture";
import { MarketExhibit } from "./MarketExhibit";
import { BriefExhibit, Workflow } from "./StoryVisual";
import { kinds, storyStart, type Kind } from "./story";
import styles from "./DeckStyles.module.css";

const source = "https://energy.ec.europa.eu/news/commission-collects-views-preparation-european-grids-package-2025-05-13_en";
const date = new Date("2025-05-13T12:00:00Z");
const videoUrl = "https://vimeo.com/1254279669";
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

export function SlideVisual({ locale, kind, print = false }: { locale: DeckLocale; kind: Kind; print?: boolean }) {
  const base = deckCopy[locale];
  const pilot = pilotCopy[locale];
  const step = kinds.indexOf(kind) - storyStart;
  if (kind === "market") return <MarketExhibit locale={locale} print={print} />;
  if (kind === "brief") return <BriefExhibit locale={locale} print={print} />;
  if (step >= 0 && step < 4) return <Workflow locale={locale} step={step} />;
  if (kind === "cover") return <GridPhoto locale={locale} />;
  if (kind === "video") return <div className={styles.demoMedia}><DemoCapture locale={locale} print={print} />{print ? <a href={videoUrl}>{base.openVideo}</a> : <EmbeddedVideo locale={locale} />}</div>;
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
