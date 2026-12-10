import type { Locale } from "@/features/preferences/locale";
import { marketCopy } from "@/features/market/copy";
import { geographyCopy } from "@/features/geography/copy";
import { marketName } from "@/features/geography/markets";
import { isMarket, marketGeo } from "@/features/geography/model";
import { briefCopy } from "./copy";
import { readBriefEvidence, type BriefSlide, type BriefSource } from "./evidence";
import { SourceLinks } from "./SourceLinks";
import styles from "./Briefs.module.css";

type EvidenceCopy = {
  answer: string;
  inventory: string;
  uncited: string;
  unreadable: string;
  history: string;
  saved: string;
  kinds: Record<BriefSlide["kind"], string>;
};

const labels: Record<Locale, EvidenceCopy> = {
  en: {
    answer: "Original answer", inventory: "All sources", uncited: "No source cited for this finding.",
    unreadable: "The saved evidence could not be read.", history: "Saved monthly observations", saved: "Recorded with this brief",
    kinds: { summary: "Summary", observation: "Observation", forecast: "Forecast",
      recommendation: "Recommendation", sources: "Sources", evidence_gap: "Evidence gap" },
  },
  es: {
    answer: "Respuesta original", inventory: "Todas las fuentes", uncited: "No se citó ninguna fuente para este hallazgo.",
    unreadable: "No se han podido leer los datos de respaldo guardados.", history: "Observaciones mensuales guardadas", saved: "Registrado con este informe",
    kinds: { summary: "Resumen", observation: "Observación", forecast: "Previsión",
      recommendation: "Recomendación", sources: "Fuentes", evidence_gap: "Información sin verificar" },
  },
  de: {
    answer: "Ursprüngliche Antwort", inventory: "Alle Quellen", uncited: "Für diesen Befund wurde keine Quelle angegeben.",
    unreadable: "Die gespeicherten Belege konnten nicht gelesen werden.", history: "Gespeicherte Monatswerte", saved: "Mit diesem Kurzbericht gespeichert",
    kinds: { summary: "Zusammenfassung", observation: "Beobachtung", forecast: "Prognose",
      recommendation: "Empfehlung", sources: "Quellen", evidence_gap: "Fehlender Beleg" },
  },
  fr: {
    answer: "Réponse d’origine", inventory: "Toutes les sources", uncited: "Aucune source citée pour ce constat.",
    unreadable: "Impossible de lire les éléments à l’appui enregistrés.", history: "Observations mensuelles enregistrées", saved: "Enregistré avec cette note",
    kinds: { summary: "Synthèse", observation: "Observation", forecast: "Prévision",
      recommendation: "Recommandation", sources: "Sources", evidence_gap: "Information à vérifier" },
  },
  it: {
    answer: "Risposta originale", inventory: "Tutte le fonti", uncited: "Nessuna fonte citata per questo risultato.",
    unreadable: "Impossibile leggere i dati di supporto salvati.", history: "Osservazioni mensili salvate", saved: "Registrato con questo rapporto",
    kinds: { summary: "Sintesi", observation: "Osservazione", forecast: "Previsione",
      recommendation: "Raccomandazione", sources: "Fonti", evidence_gap: "Informazione da verificare" },
  },
};

const qualityLabels = {
  i: "imputed", imputed: "imputed", e: "estimated", estimated: "estimated",
  p: "provisional", provisional: "provisional", validated: "validated",
  notvalidated: "provisional", dataissue: "dataIssue", unknown: "unknownQuality",
} as const;
const sectors = {
  cable: { code: "C2444", label: "copper" }, line: { code: "C2442", label: "aluminium" },
  substation: { code: "C2711", label: "equipment" }, manufacturing: { code: "C", label: "manufacturing" },
} as const;

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function storedHistory(data: Record<string, unknown>, cards: BriefSlide[]) {
  if (data.unit !== "Index (2021 = 100)" || typeof data.material !== "string" || !Object.hasOwn(sectors, data.material)
    || !["available", "stale_source", "insufficient_history"].some(status => status === data.status)
    || !Array.isArray(data.history) || data.history.length === 0 || data.history.length > 60) return;
  const rows: { month: string; value: number }[] = [];
  for (const row of data.history) {
    if (!object(row) || typeof row.date !== "string" || !/^\d{4}-(?:0[1-9]|1[0-2])(?:-01)?$/.test(row.date)
      || typeof row.value !== "number" || !Number.isFinite(row.value) || row.value <= 0) return;
    rows.push({ month: row.date.slice(0, 7), value: row.value });
  }
  rows.sort((a, b) => a.month.localeCompare(b.month));
  if (rows.some((row, index) => index > 0 && row.month === rows[index - 1].month)) return;
  const latest = rows[rows.length - 1];
  const latestAnalysis = object(data.analysis) ? data.analysis.latest : undefined;
  if (latestAnalysis !== undefined && (!object(latestAnalysis)
    || (latestAnalysis.date !== latest.month && latestAnalysis.date !== latest.month + "-01")
    || latestAnalysis.value !== latest.value)) return;

  const metadata = object(data.source_metadata) ? data.source_metadata : null;
  // The original unscoped contract served one EU-27 series. The citation
  // still has to prove that geography before any of its rows can be displayed.
  const country = data.country === undefined ? "EU" : data.country;
  if (!isMarket(country) || (country === "EU" && data.material === "manufacturing")) return;
  const geo = marketGeo(country);
  if (metadata?.geo !== undefined && metadata.geo !== geo) return;
  if (metadata?.country !== undefined && metadata.country !== country) return;
  const sector = sectors[data.material as keyof typeof sectors];
  const dimensions = { freq: "M", indic_bt: "PRC_PRR", s_adj: "NSA", unit: "I21", geo, nace_r2: sector.code };
  function matches(source: BriefSource) {
    if (source.provider !== "Eurostat" || !source.url || source.referencePeriod !== latest.month) return false;
    if (metadata?.url !== undefined && metadata.url !== source.url) return false;
    const url = new URL(source.url);
    return url.origin === "https://ec.europa.eu" && url.pathname === "/eurostat/api/dissemination/statistics/1.0/data/sts_inpp_m"
      && !url.hash && Object.entries(dimensions).every(([key, value]) => {
        const params = url.searchParams.getAll(key);
        return params.length === 1 && params[0] === value;
      });
  }
  const source = cards.filter(card => card.kind === "observation").flatMap(card => card.sources).find(matches);
  if (source) return { rows, country, sector: sector.label, latest: latest.month };
}

function StoredMarketData({ value, cards, locale }: { value: unknown; cards: BriefSlide[]; locale: Locale }) {
  if (!object(value)) return null;
  const history = storedHistory(value, cards);
  const flag = typeof value.quality === "string" ? value.quality.trim() : "";
  if (!history && !flag) return null;
  const market = marketCopy[locale];
  const flagKey = flag.toLowerCase();
  const quality = Object.hasOwn(qualityLabels, flagKey) ? market[qualityLabels[flagKey as keyof typeof qualityLabels]] : flag;
  const copy = labels[locale];
  const months = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const numbers = new Intl.NumberFormat(locale, { maximumFractionDigits: 20 });
  const formatMonth = (month: string) => months.format(new Date(month + "-01T00:00:00Z"));
  return <>
    {flag && <p className={styles.evidenceQuality} data-publisher-quality={flag}>
      <strong>{market.quality}</strong>
      <span title={flag}>{quality}</span>
      {history && <time dateTime={history.latest}>{formatMonth(history.latest)}</time>}
      <small>{copy.saved}</small>
    </p>}
    {history && <details className={styles.evidenceDetails} data-source-history="eurostat-monthly">
      <summary>{copy.history} ({history.rows.length})</summary>
      <table className={styles.evidenceTable}>
        <caption>
          {marketName(history.country, locale)} · {geographyCopy[locale][history.sector]} · {market.indexUnit}
        </caption>
        <thead><tr><th scope="col">{market.referenceMonth}</th><th scope="col">{market.value}</th></tr></thead>
        <tbody>{history.rows.map(row => <tr key={row.month}>
          <th scope="row"><time dateTime={row.month}>{formatMonth(row.month)}</time></th>
          <td>{numbers.format(row.value)}</td>
        </tr>)}</tbody>
      </table>
    </details>}
  </>;
}

export function BriefEvidence({ body, locale }: { body: Record<string, unknown>; locale: Locale }) {
  const evidence = readBriefEvidence(body);
  const copy = labels[locale];
  const header = briefCopy[locale].sourceEvidence;
  if (!evidence) return <section className={styles.evidence} aria-label={header}>
    <h2>{header}</h2>
    <p role="status">{copy.unreadable}</p>
  </section>;

  return <section className={styles.evidence} aria-label={header} data-review-required={evidence.requiresReview}>
    <h2>{header}</h2>
    <StoredMarketData value={body.data} cards={evidence.cards} locale={locale} />
    {evidence.cards.map((card, index) =>
      <article className={styles.evidenceCard} key={index} data-evidence-kind={card.kind}>
        <span className={styles.evidenceKind}>{copy.kinds[card.kind]}</span>
        <h3>{card.title}</h3>
        {card.body && <p className={styles.evidenceText}>{card.body}</p>}
        {card.sources.length > 0
          ? <SourceLinks sources={card.sources} locale={locale} />
          : <small>{copy.uncited}</small>}
      </article>
    )}
    <details className={styles.evidenceDetails} open={evidence.cards.length === 0}>
      <summary>{copy.answer}</summary>
      <p className={styles.evidenceText}>{evidence.text}</p>
    </details>
    {evidence.sources.length > 0
      ? <details className={styles.evidenceDetails} open={evidence.cards.every(card => card.sources.length === 0)}>
          <summary>{copy.inventory} ({evidence.sources.length})</summary>
          <SourceLinks sources={evidence.sources} locale={locale} />
        </details>
      : <p>{briefCopy[locale].emptyEvidence}</p>}
  </section>;
}
