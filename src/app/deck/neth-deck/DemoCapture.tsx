"use client";

import Image from "next/image";
import { useRef } from "react";
import type { DeckLocale } from "./copy";
import styles from "./DeckStyles.module.css";

const captureCopy = {
  en: { caption: "Eurostat reports the EU producer price index for the copper industry (2021 = 100). The October 2026 value is flagged as imputed. The source gives no publication date.", enlarge: "Enlarge screenshot", close: "Close screenshot" },
  es: { caption: "Eurostat publica el índice de precios de producción de la industria del cobre de la UE (2021 = 100). El valor de octubre de 2026 figura como imputado. La fuente no indica la fecha de publicación.", enlarge: "Ampliar captura", close: "Cerrar captura" },
  de: { caption: "Eurostat veröffentlicht den EU-Erzeugerpreisindex für die Kupferindustrie (2021 = 100). Der Wert für Oktober 2026 ist als imputiert gekennzeichnet. Die Quelle nennt kein Veröffentlichungsdatum.", enlarge: "Screenshot vergrößern", close: "Screenshot schließen" },
  fr: { caption: "Eurostat publie l’indice des prix à la production de l’industrie du cuivre dans l’UE (2021 = 100). La valeur d’octobre 2026 a été imputée. La source ne précise pas la date de publication.", enlarge: "Agrandir la capture", close: "Fermer la capture" },
  it: { caption: "Eurostat pubblica l’indice dei prezzi alla produzione dell’industria del rame nell’UE (2021 = 100). Il valore di ottobre 2026 è stato imputato. La fonte non indica la data di pubblicazione.", enlarge: "Ingrandisci schermata", close: "Chiudi schermata" },
};

const capture = { src: "/deck/market-evidence.png", width: 1276, height: 830 } as const;

export function DemoCapture({ locale, print = false }: { locale: DeckLocale; print?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const copy = captureCopy[locale];
  if (print) return <figure className={styles.capture}>
    <Image {...capture} alt="" sizes="45vw" />
    <figcaption>{copy.caption}</figcaption>
  </figure>;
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
