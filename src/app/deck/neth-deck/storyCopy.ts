import type { DeckLocale } from "./copy";

type Story = {
  market: string; marketIntro: string; brief: string; briefIntro: string;
  exhibit: string; live: string; refresh: string; loading: string; signIn: string; unavailable: string;
  marketLink: string; briefLink: string; print: string; change: string; unit: string;
  observation: string; forecast: string; action: string; slideNotes: readonly [string, string, string];
};

export const storyCopy: Record<DeckLocale, Story> = {
  en: {
    market: "What changed in German copper prices?", marketIntro: "Compare monthly producer prices across four industries. The example covers October 2025 through October 2026.",
    brief: "What should the buyer ask a supplier?", briefIntro: "Open the three slides from a German cable procurement brief. Each finding retains its source when you export the presentation.",
    exhibit: "Eurostat snapshot, 10 December 2026", live: "Latest workspace data", refresh: "Load latest German data", loading: "Loading market data…",
    signIn: "Sign in to open the current market", unavailable: "The latest data is unavailable. You can retry or explore the saved example.",
    marketLink: "Open market workspace", briefLink: "Open my presentations", print: "Print edition", change: "Copper, year on year", unit: "Producer price index (2021 = 100)",
    observation: "German copper producer prices", forecast: "March 2027 scenario", action: "Questions for suppliers",
    slideNotes: ["In October 2026 the producer price index for Germany’s copper industry reached 158.5 (2021 = 100).",
      "With October held constant, the baseline is 158.5. Across 54 comparable historical periods, the lower and upper scenarios are 151.22 and 178.16 index points.",
      "Ask suppliers for a dated quote on the specified cable and quantity, including the delivered price and a committed delivery date."],
  },
  es: {
    market: "¿Cómo varió el precio del cobre en Alemania?", marketIntro: "Compara los precios mensuales de producción de cuatro industrias entre octubre de 2025 y octubre de 2026.",
    brief: "¿Qué debe pedir compras al proveedor?", briefIntro: "Explora las tres diapositivas de un informe alemán de compra de cables. Al exportar la presentación, cada conclusión conserva su fuente.",
    exhibit: "Datos de Eurostat del 10 de diciembre de 2026", live: "Últimos datos del espacio de trabajo", refresh: "Cargar datos actuales de Alemania", loading: "Cargando datos…",
    signIn: "Iniciar sesión para consultar el mercado", unavailable: "Los datos actuales no están disponibles. Puedes reintentar o consultar el ejemplo guardado.",
    marketLink: "Abrir Mercados", briefLink: "Abrir mis presentaciones", print: "Edición para imprimir", change: "Cobre, variación interanual", unit: "Índice de precios de producción (2021 = 100)",
    observation: "Precios de producción del cobre alemán", forecast: "Escenario para marzo de 2027", action: "Preguntas para proveedores",
    slideNotes: ["En octubre de 2026, el índice de precios de producción del sector alemán del cobre alcanzó 158,5 (2021 = 100).",
      "Si el índice de octubre se mantiene, la base es 158,5. En 54 periodos históricos comparables, los escenarios inferior y superior son 151,22 y 178,16 puntos.",
      "Solicita una oferta fechada para la especificación y cantidad de cable, con el precio puesto en destino y una fecha de entrega en firme."],
  },
  de: {
    market: "Wie haben sich deutsche Kupferpreise entwickelt?", marketIntro: "Vergleichen Sie die monatlichen Erzeugerpreise in vier Branchen von Oktober 2025 bis Oktober 2026.",
    brief: "Was soll der Einkauf beim Lieferanten anfragen?", briefIntro: "Öffnen Sie die drei Folien aus einem deutschen Kabelbeschaffungsbericht. Beim Export bleibt jede Quelle erhalten.",
    exhibit: "Eurostat-Datenstand vom 10. Dezember 2026", live: "Aktuelle Daten des Arbeitsbereichs", refresh: "Aktuelle deutsche Daten laden", loading: "Marktdaten werden geladen…",
    signIn: "Für aktuelle Marktdaten anmelden", unavailable: "Aktuelle Daten sind nicht verfügbar. Versuchen Sie es erneut oder öffnen Sie das gespeicherte Beispiel.",
    marketLink: "Marktübersicht öffnen", briefLink: "Meine Präsentationen öffnen", print: "Druckfassung", change: "Kupfer im Jahresvergleich", unit: "Erzeugerpreisindex (2021 = 100)",
    observation: "Deutsche Kupfererzeugerpreise", forecast: "Szenario für März 2027", action: "Fragen an Lieferanten",
    slideNotes: ["Im Oktober 2026 lag der deutsche Erzeugerpreisindex für Kupfer bei 158,5 (2021 = 100).", "Bei unverändertem Oktoberwert beträgt die Basis 158,5. Aus 54 Vergleichszeiträumen ergeben sich Szenarien von 151,22 bis 178,16 Indexpunkten.", "Fordern Sie für die angegebene Kabelspezifikation und Menge ein datiertes Angebot mit Lieferpreis und verbindlichem Liefertermin an."],
  },
  fr: {
    market: "Comment le prix du cuivre a-t-il évolué en Allemagne ?", marketIntro: "Comparez les prix mensuels à la production de quatre industries entre octobre 2025 et octobre 2026.",
    brief: "Que demander au fournisseur de câbles ?", briefIntro: "Parcourez les trois diapositives d’une note d’achat allemande. Chaque conclusion conserve sa source à l’exportation.",
    exhibit: "Données Eurostat du 10 décembre 2026", live: "Données actuelles de l’espace de travail", refresh: "Charger les données allemandes actuelles", loading: "Chargement des données…",
    signIn: "Se connecter pour consulter le marché", unavailable: "Les données actuelles sont indisponibles. Réessayez ou consultez l’exemple enregistré.",
    marketLink: "Ouvrir les marchés", briefLink: "Ouvrir mes présentations", print: "Version imprimable", change: "Cuivre sur un an", unit: "Indice des prix à la production (2021 = 100)",
    observation: "Prix du cuivre à la production en Allemagne", forecast: "Scénario de mars 2027", action: "Questions aux fournisseurs",
    slideNotes: ["En octobre 2026, l’indice allemand des prix à la production du cuivre atteint 158,5 (2021 = 100).", "À indice constant, la référence est de 158,5. Sur 54 périodes historiques comparables, les scénarios bas et haut donnent 151,22 et 178,16 points.", "Demandez un devis daté pour les spécifications et la quantité voulues, avec prix livré et date de livraison ferme."],
  },
  it: {
    market: "Come sono cambiati i prezzi del rame in Germania?", marketIntro: "Confronta i prezzi mensili alla produzione di quattro settori tra ottobre 2025 e ottobre 2026.",
    brief: "Cosa deve chiedere l’ufficio acquisti?", briefIntro: "Esplora le tre diapositive di una nota tedesca sull’acquisto di cavi. Ogni conclusione conserva la fonte durante l’esportazione.",
    exhibit: "Dati Eurostat del 10 dicembre 2026", live: "Dati attuali dello spazio di lavoro", refresh: "Carica i dati tedeschi aggiornati", loading: "Caricamento dati…",
    signIn: "Accedi per consultare il mercato attuale", unavailable: "I dati attuali non sono disponibili. Riprova o consulta l’esempio salvato.",
    marketLink: "Apri Mercati", briefLink: "Apri le mie presentazioni", print: "Versione stampabile", change: "Rame su base annua", unit: "Indice dei prezzi alla produzione (2021 = 100)",
    observation: "Prezzi alla produzione del rame tedesco", forecast: "Scenario per marzo 2027", action: "Domande ai fornitori",
    slideNotes: ["A ottobre 2026 l’indice tedesco dei prezzi alla produzione del rame è pari a 158,5 (2021 = 100).", "A indice invariato, il valore di riferimento è 158,5. Su 54 periodi storici comparabili, gli scenari inferiore e superiore sono 151,22 e 178,16 punti.", "Chiedi un’offerta datata per le specifiche e la quantità di cavo, con prezzo a destinazione e data di consegna confermata."],
  },
};
