import type { marketCopy } from "./copy";

export const materialNames: Record<keyof typeof marketCopy, Record<string, string>> = {
  en: {
    cable: "Cables",
    line: "Transmission lines",
    substation: "Substations",
    power_market: "European electricity market",
  },
  es: {
    cable: "Cables",
    line: "Líneas de transporte eléctrico",
    substation: "Subestaciones",
    power_market: "Mercado eléctrico europeo",
  },
  de: {
    cable: "Kabel",
    line: "Übertragungsleitungen",
    substation: "Umspannwerke",
    power_market: "Europäischer Strommarkt",
  },
  fr: {
    cable: "Câbles",
    line: "Lignes de transport d’électricité",
    substation: "Postes électriques",
    power_market: "Marché européen de l’électricité",
  },
  it: {
    cable: "Cavi",
    line: "Linee di trasmissione",
    substation: "Sottostazioni elettriche",
    power_market: "Mercato elettrico europeo",
  },
};
