import type { ReactNode } from "react";
import type { Locale } from "@/features/preferences/locale";
import { marketCopy } from "@/features/market/copy";
import { briefCopy } from "./copy";
import { readBriefEvidence, type BriefSlide } from "./evidence";
import { editorCopy } from "./review/editorCopy";
import { SourceLinks } from "./SourceLinks";
import { StoredTrend } from "./StoredTrend";
import styles from "./Briefs.module.css";

type EvidenceCopy = {
  answer: string;
  inventory: string;
  uncited: string;
  unreadable: string;
  saved: string;
  kinds: Record<BriefSlide["kind"], string>;
};

const labels: Record<Locale, EvidenceCopy> = {
  en: {
    answer: "Original answer", inventory: "All sources", uncited: "No source cited for this finding.",
    unreadable: "The saved evidence could not be read.", saved: "Recorded with this brief",
    kinds: { summary: "Summary", observation: "Observation", forecast: "Forecast",
      recommendation: "Recommendation", sources: "Sources", evidence_gap: "Evidence gap" },
  },
  es: {
    answer: "Respuesta original", inventory: "Todas las fuentes", uncited: "No se citó ninguna fuente para este hallazgo.",
    unreadable: "No se han podido leer los datos de respaldo guardados.", saved: "Registrado con este informe",
    kinds: { summary: "Resumen", observation: "Observación", forecast: "Previsión",
      recommendation: "Recomendación", sources: "Fuentes", evidence_gap: "Información sin verificar" },
  },
  de: {
    answer: "Ursprüngliche Antwort", inventory: "Alle Quellen", uncited: "Für diesen Befund wurde keine Quelle angegeben.",
    unreadable: "Die gespeicherten Belege konnten nicht gelesen werden.", saved: "Mit diesem Kurzbericht gespeichert",
    kinds: { summary: "Zusammenfassung", observation: "Beobachtung", forecast: "Prognose",
      recommendation: "Empfehlung", sources: "Quellen", evidence_gap: "Fehlender Beleg" },
  },
  fr: {
    answer: "Réponse d’origine", inventory: "Toutes les sources", uncited: "Aucune source citée pour ce constat.",
    unreadable: "Impossible de lire les éléments à l’appui enregistrés.", saved: "Enregistré avec cette note",
    kinds: { summary: "Synthèse", observation: "Observation", forecast: "Prévision",
      recommendation: "Recommandation", sources: "Sources", evidence_gap: "Information à vérifier" },
  },
  it: {
    answer: "Risposta originale", inventory: "Tutte le fonti", uncited: "Nessuna fonte citata per questo risultato.",
    unreadable: "Impossibile leggere i dati di supporto salvati.", saved: "Registrato con questo rapporto",
    kinds: { summary: "Sintesi", observation: "Osservazione", forecast: "Previsione",
      recommendation: "Raccomandazione", sources: "Fonti", evidence_gap: "Informazione da verificare" },
  },
};

const qualityLabels = {
  i: "imputed", imputed: "imputed", e: "estimated", estimated: "estimated",
  p: "provisional", provisional: "provisional", validated: "validated",
  notvalidated: "provisional", dataissue: "dataIssue", unknown: "unknownQuality",
} as const;
function PublisherQuality({ value, latest, locale }: { value: unknown; latest?: string; locale: Locale }) {
  if (!value || typeof value !== "object" || !("quality" in value) || typeof value.quality !== "string") return null;
  const flag = value.quality.trim();
  if (!flag) return null;
  const key = flag.toLowerCase();
  const market = marketCopy[locale];
  const quality = Object.hasOwn(qualityLabels, key) ? market[qualityLabels[key as keyof typeof qualityLabels]] : flag;
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  return <p className={styles.evidenceQuality} data-publisher-quality={flag}>
    <strong>{market.quality}</strong><span title={flag}>{quality}</span>
    {latest && <time dateTime={latest}>{month.format(new Date(latest + "-01T00:00:00Z"))}</time>}
    <small>{labels[locale].saved}</small>
  </p>;
}

function Finding({ card, locale, showHistory = true }: { card: BriefSlide; locale: Locale; showHistory?: boolean }) {
  const copy = labels[locale];
  const history = showHistory ? card.history : undefined;
  return <article className={styles.evidenceCard} data-evidence-kind={card.kind} data-chart={history ? "monthly" : undefined}>
    <span className={styles.evidenceKind}>{copy.kinds[card.kind]}</span>
    <h3 dir="auto">{card.title}</h3>
    {card.body && <p className={styles.evidenceText} dir="auto">{card.body}</p>}
    {history && <StoredTrend history={history} locale={locale} />}
    {card.sources.length > 0 ? <SourceLinks sources={card.sources} locale={locale} /> : <small>{copy.uncited}</small>}
  </article>;
}

export function BriefEvidence({ body, locale, summaryEditor }: { body: Record<string, unknown>; locale: Locale; summaryEditor?: ReactNode }) {
  const evidence = readBriefEvidence(body);
  const copy = labels[locale];
  const header = briefCopy[locale].sourceEvidence;
  if (!evidence) return <section className={styles.evidence} aria-label={header}>
    {summaryEditor}
    <h2>{header}</h2>
    <p role="status">{copy.unreadable}</p>
  </section>;

  const findings = evidence.generated?.sections ?? evidence.cards;
  const chartInFindings = findings.some(card => card.history);
  const narrative = typeof body.editorial_text === "string" ? body.editorial_text : evidence.generated?.text ?? evidence.text;
  const latest = evidence.cards.find(card => card.history)?.history?.latest;
  return <section className={styles.evidence} aria-label={header} data-review-required={evidence.requiresReview}>
    {summaryEditor ?? <section className={styles.narrative} aria-label={editorCopy[locale].summary}>
      <h2>{editorCopy[locale].summary}</h2>
      <p dir="auto">{narrative}</p>
    </section>}
    <h2>{header}</h2>
    <PublisherQuality value={body.data} latest={latest} locale={locale} />
    {findings.map((card, index) => <Finding key={index} card={card} locale={locale} />)}
    <details className={styles.evidenceDetails}>
      <summary>{copy.answer}</summary>
      <p className={styles.evidenceText} dir="auto">{evidence.text}</p>
      {evidence.generated && evidence.cards.map((card, index) =>
        <Finding key={index} card={card} locale={locale} showHistory={!chartInFindings} />)}
    </details>
    {evidence.sources.length > 0
      ? <details className={styles.evidenceDetails} open={findings.every(card => card.sources.length === 0)}>
          <summary>{copy.inventory} ({evidence.sources.length})</summary>
          <SourceLinks sources={evidence.sources} locale={locale} />
        </details>
      : <p>{briefCopy[locale].emptyEvidence}</p>}
  </section>;
}
