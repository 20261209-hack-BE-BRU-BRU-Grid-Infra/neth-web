import { geographyCopy } from "../geography/copy";
import type { marketCopy } from "./copy";

export const materialNames: Record<keyof typeof marketCopy, Record<string, string>> = {
  en: {
    cable: "Cables",
    line: "Transmission lines",
    substation: "Substations",
    power_market: geographyCopy.en.power,
    manufacturing: geographyCopy.en.manufacturingContext,
  },
  es: {
    cable: "Cables",
    line: "Líneas de transporte eléctrico",
    substation: "Subestaciones",
    power_market: geographyCopy.es.power,
    manufacturing: geographyCopy.es.manufacturingContext,
  },
  de: {
    cable: "Kabel",
    line: "Übertragungsleitungen",
    substation: "Umspannwerke",
    power_market: geographyCopy.de.power,
    manufacturing: geographyCopy.de.manufacturingContext,
  },
  fr: {
    cable: "Câbles",
    line: "Lignes de transport d’électricité",
    substation: "Postes électriques",
    power_market: geographyCopy.fr.power,
    manufacturing: geographyCopy.fr.manufacturingContext,
  },
  it: {
    cable: "Cavi",
    line: "Linee di trasmissione",
    substation: "Sottostazioni elettriche",
    power_market: geographyCopy.it.power,
    manufacturing: geographyCopy.it.manufacturingContext,
  },
};
