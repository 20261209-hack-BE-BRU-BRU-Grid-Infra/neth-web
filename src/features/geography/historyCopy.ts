import type { Locale } from "../preferences/locale";

const en = {
  title: "Price history", series: "Series", period: "Period",
  six: "6 months", twelve: "12 months", all: "All available months", table: "Monthly values",
  latestOnly: "Only the latest value was returned for this series.",
  single: "One month is available in this period.",
};

export const historyCopy = {
  en,
  es: {
    title: "Historial de precios", series: "Serie", period: "Periodo",
    six: "6 meses", twelve: "12 meses", all: "Todos los meses disponibles", table: "Valores mensuales",
    latestOnly: "La consulta solo devolvió el último valor de esta serie.",
    single: "Hay un mes disponible en este periodo.",
  },
  fr: {
    title: "Historique des prix", series: "Série", period: "Période",
    six: "6 mois", twelve: "12 mois", all: "Tous les mois disponibles", table: "Valeurs mensuelles",
    latestOnly: "Seule la dernière valeur de cette série a été renvoyée.",
    single: "Un seul mois est disponible sur cette période.",
  },
  de: {
    title: "Preisentwicklung", series: "Datenreihe", period: "Zeitraum",
    six: "6 Monate", twelve: "12 Monate", all: "Alle verfügbaren Monate", table: "Monatswerte",
    latestOnly: "Für diese Reihe wurde nur der letzte Wert zurückgegeben.",
    single: "Für diesen Zeitraum liegt ein Monatswert vor.",
  },
  it: {
    title: "Andamento dei prezzi", series: "Serie", period: "Periodo",
    six: "6 mesi", twelve: "12 mesi", all: "Tutti i mesi disponibili", table: "Valori mensili",
    latestOnly: "La fonte ha restituito solo il valore più recente di questa serie.",
    single: "In questo periodo è disponibile un solo mese.",
  },
} satisfies Record<Locale, typeof en>;
