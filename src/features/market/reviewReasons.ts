import type { Locale } from "./format";

type ReasonKey = "prompt" | "none" | "citation" | "freshness" | "relevance" | "clarity";

export const reasonLabels = {
  en: {
    prompt: "Reason for rejection (optional)",
    none: "Choose a reason",
    citation: "Citation",
    freshness: "Data freshness",
    relevance: "Relevance",
    clarity: "Clarity",
  },
  es: {
    prompt: "Motivo del rechazo (opcional)",
    none: "Elige un motivo",
    citation: "Referencia a la fuente",
    freshness: "Actualidad de los datos",
    relevance: "Pertinencia",
    clarity: "Claridad",
  },
  de: {
    prompt: "Grund für die Ablehnung (optional)",
    none: "Grund auswählen",
    citation: "Quellenangabe",
    freshness: "Aktualität der Daten",
    relevance: "Relevanz",
    clarity: "Verständlichkeit",
  },
  fr: {
    prompt: "Motif du rejet (facultatif)",
    none: "Choisissez un motif",
    citation: "Référence à la source",
    freshness: "Actualité des données",
    relevance: "Pertinence",
    clarity: "Clarté",
  },
  it: {
    prompt: "Motivo del rifiuto (facoltativo)",
    none: "Scegli un motivo",
    citation: "Riferimento alla fonte",
    freshness: "Attualità dei dati",
    relevance: "Pertinenza",
    clarity: "Chiarezza",
  },
} satisfies Record<Locale, Record<ReasonKey, string>>;
