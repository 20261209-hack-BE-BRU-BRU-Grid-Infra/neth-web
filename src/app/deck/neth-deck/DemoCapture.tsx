"use client";

import Image from "next/image";
import { useRef } from "react";
import type { DeckLocale } from "./copy";
import styles from "./DeckStyles.module.css";

const captureCopy = {
  en: { caption: "In the demo, the EU copper production indicator links to Eurostat. October 2026 is the reference month. The publication date is unavailable.", enlarge: "Enlarge screenshot", close: "Close screenshot" },
  es: { caption: "En la demo, el indicador de producción de cobre de la UE enlaza con Eurostat. Octubre de 2026 es el mes de referencia. La fecha de publicación no está disponible.", enlarge: "Ampliar captura", close: "Cerrar captura" },
  de: { caption: "In der Demo verweist der Indikator zur Kupferproduktion in der EU auf Eurostat. Der Bezugsmonat ist Oktober 2026. Ein Veröffentlichungsdatum liegt nicht vor.", enlarge: "Screenshot vergrößern", close: "Screenshot schließen" },
  fr: { caption: "Dans la démo, l’indicateur de production de cuivre de l’UE renvoie à Eurostat. Octobre 2026 est le mois de référence. La date de publication est indisponible.", enlarge: "Agrandir la capture", close: "Fermer la capture" },
  it: { caption: "Nella demo, l’indicatore della produzione di rame nell’UE rimanda a Eurostat. Il mese di riferimento è ottobre 2026. La data di pubblicazione non è disponibile.", enlarge: "Ingrandisci schermata", close: "Chiudi schermata" },
};

const capture = { src: "/deck/market-evidence.png", width: 1276, height: 830 } as const;

export function DemoCapture({ locale }: { locale: DeckLocale }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const copy = captureCopy[locale];
  return (
    <figure className={styles.capture}>
      <button type="button" className={styles.captureButton} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Image {...capture} alt="" sizes="(min-width: 55rem) 45vw, 92vw" />
        <span>{copy.enlarge}</span>
      </button>
      <figcaption>{copy.caption}</figcaption>
      <dialog ref={dialog} className={styles.captureDialog} aria-label={copy.caption}>
        <div className={styles.dialogBar}><p>{copy.caption}</p><button type="button" onClick={() => dialog.current?.close()}>{copy.close}</button></div>
        <div className={styles.fullCapture} role="region" aria-label={copy.enlarge} tabIndex={0}>
          <Image {...capture} alt={copy.caption} sizes="(min-width: 70rem) 80rem, 55rem" />
        </div>
      </dialog>
    </figure>
  );
}
