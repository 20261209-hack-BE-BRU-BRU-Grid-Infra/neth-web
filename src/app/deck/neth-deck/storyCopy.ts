import type { DeckLocale } from "./copy";

type Step = readonly [name: string, owner: string, title: string, detail: string];
type Story = {
  market: string; marketIntro: string; brief: string; briefIntro: string; steps: readonly [Step, Step, Step, Step];
  exhibit: string; live: string; refresh: string; loading: string; signIn: string; unavailable: string;
  marketLink: string; briefLink: string; print: string; change: string; unit: string; step: string;
  observation: string; forecast: string; action: string; slideNotes: readonly [string, string, string];
};

export const storyCopy: Record<DeckLocale, Story> = {
  en: {
    market: "What changed in German copper prices?", marketIntro: "Compare monthly producer prices across four industries. The example covers October 2025 through October 2026.",
    brief: "What should the buyer ask a supplier?", briefIntro: "Open the three slides from a German cable procurement brief. Each finding retains its source when you export the presentation.",
    steps: [
      ["Question", "Project chat", "Ask about a cable purchase", "The buyer selects Germany and asks how copper prices changed over the past year."],
      ["Evidence", "Market service", "Read the publisher’s observations", "Neth retrieves the monthly producer price index for Germany’s copper industry from Eurostat. Each observation carries its reference month and the index base of 2021 = 100."],
      ["Comparison", "Analysis service", "Compare the same month a year apart", "The German index rose from 123.3 in October 2025 to 158.5 in October 2026. That is a 28.55% increase in producer prices for this sector."],
      ["Decision", "Buyer review", "Request a delivered cable quote", "The buyer sends the specification and quantity to suppliers, requests a committed delivery date and attaches the source to the brief."],
    ],
    exhibit: "Eurostat snapshot, 10 December 2026", live: "Latest workspace data", refresh: "Load latest German data", loading: "Loading market data…",
    signIn: "Sign in to open the current market", unavailable: "The latest data is unavailable. You can retry or explore the saved example.",
    marketLink: "Open market workspace", briefLink: "Open my presentations", print: "Print edition", change: "Copper, year on year", unit: "Producer price index (2021 = 100)", step: "Step",
    observation: "German copper producer prices", forecast: "March 2027 scenario", action: "Questions for suppliers",
    slideNotes: ["In October 2026 the producer price index for Germany’s copper industry reached 158.5 (2021 = 100).",
      "With October held constant, the baseline is 158.5. Across 54 comparable historical periods, the lower and upper scenarios are 151.22 and 178.16 index points.",
      "Ask suppliers for a dated quote on the specified cable and quantity, including the delivered price and a committed delivery date."],
  },
  es: {
    market: "¿Cómo varió el precio del cobre en Alemania?", marketIntro: "Compara los precios mensuales de producción de cuatro industrias entre octubre de 2025 y octubre de 2026.",
    brief: "¿Qué debe pedir compras al proveedor?", briefIntro: "Explora las tres diapositivas de un informe alemán de compra de cables. Al exportar la presentación, cada conclusión conserva su fuente.",
    steps: [
      ["Pregunta", "Chat del proyecto", "Plantear una compra de cable", "El equipo elige Alemania y pregunta cómo han variado los precios del cobre en el último año."],
      ["Datos", "Servicio de mercado", "Consultar los datos publicados", "Neth recupera de Eurostat el índice mensual de precios de producción del sector alemán del cobre. Cada dato conserva su mes de referencia y la base 2021 = 100."],
      ["Comparación", "Servicio de análisis", "Comparar dos octubres", "El índice alemán pasó de 123,3 en octubre de 2025 a 158,5 en octubre de 2026. Los precios de producción del sector subieron un 28,55 %."],
      ["Decisión", "Equipo de compras", "Pedir una oferta con entrega", "Compras envía a los proveedores la especificación y la cantidad, pide una fecha de entrega en firme y adjunta la fuente al informe."],
    ],
    exhibit: "Datos de Eurostat del 10 de diciembre de 2026", live: "Últimos datos del espacio de trabajo", refresh: "Cargar datos actuales de Alemania", loading: "Cargando datos…",
    signIn: "Iniciar sesión para consultar el mercado", unavailable: "Los datos actuales no están disponibles. Puedes reintentar o consultar el ejemplo guardado.",
    marketLink: "Abrir Mercados", briefLink: "Abrir mis presentaciones", print: "Edición para imprimir", change: "Cobre, variación interanual", unit: "Índice de precios de producción (2021 = 100)", step: "Paso",
    observation: "Precios de producción del cobre alemán", forecast: "Escenario para marzo de 2027", action: "Preguntas para proveedores",
    slideNotes: ["En octubre de 2026, el índice de precios de producción del sector alemán del cobre alcanzó 158,5 (2021 = 100).",
      "Si el índice de octubre se mantiene, la base es 158,5. En 54 periodos históricos comparables, los escenarios inferior y superior son 151,22 y 178,16 puntos.",
      "Solicita una oferta fechada para la especificación y cantidad de cable, con el precio puesto en destino y una fecha de entrega en firme."],
  },
  de: {
    market: "Wie haben sich deutsche Kupferpreise entwickelt?", marketIntro: "Vergleichen Sie die monatlichen Erzeugerpreise in vier Branchen von Oktober 2025 bis Oktober 2026.",
    brief: "Was soll der Einkauf beim Lieferanten anfragen?", briefIntro: "Öffnen Sie die drei Folien aus einem deutschen Kabelbeschaffungsbericht. Beim Export bleibt jede Quelle erhalten.",
    steps: [
      ["Frage", "Projektchat", "Nach dem Kabelpreis fragen", "Der Einkauf wählt Deutschland und fragt nach der Entwicklung der Kupferpreise im letzten Jahr."],
      ["Daten", "Marktdienst", "Monatswerte von Eurostat abrufen", "Neth ruft den deutschen Erzeugerpreisindex für Kupfer mit Referenzmonat und Basis 2021 = 100 ab."],
      ["Vergleich", "Analysedienst", "Zwei Oktoberwerte vergleichen", "Der Index stieg von 123,3 im Oktober 2025 auf 158,5 im Oktober 2026. Die Erzeugerpreise der Branche erhöhten sich um 28,55 %."],
      ["Entscheidung", "Einkauf", "Lieferangebot einholen", "Der Einkauf nennt Spezifikation und Menge, fragt einen verbindlichen Liefertermin an und fügt dem Bericht die Quelle bei."],
    ],
    exhibit: "Eurostat-Datenstand vom 10. Dezember 2026", live: "Aktuelle Daten des Arbeitsbereichs", refresh: "Aktuelle deutsche Daten laden", loading: "Marktdaten werden geladen…",
    signIn: "Für aktuelle Marktdaten anmelden", unavailable: "Aktuelle Daten sind nicht verfügbar. Versuchen Sie es erneut oder öffnen Sie das gespeicherte Beispiel.",
    marketLink: "Marktübersicht öffnen", briefLink: "Meine Präsentationen öffnen", print: "Druckfassung", change: "Kupfer im Jahresvergleich", unit: "Erzeugerpreisindex (2021 = 100)", step: "Schritt",
    observation: "Deutsche Kupfererzeugerpreise", forecast: "Szenario für März 2027", action: "Fragen an Lieferanten",
    slideNotes: ["Im Oktober 2026 lag der deutsche Erzeugerpreisindex für Kupfer bei 158,5 (2021 = 100).", "Bei unverändertem Oktoberwert beträgt die Basis 158,5. Aus 54 Vergleichszeiträumen ergeben sich Szenarien von 151,22 bis 178,16 Indexpunkten.", "Fordern Sie für die angegebene Kabelspezifikation und Menge ein datiertes Angebot mit Lieferpreis und verbindlichem Liefertermin an."],
  },
  fr: {
    market: "Comment le prix du cuivre a-t-il évolué en Allemagne ?", marketIntro: "Comparez les prix mensuels à la production de quatre industries entre octobre 2025 et octobre 2026.",
    brief: "Que demander au fournisseur de câbles ?", briefIntro: "Parcourez les trois diapositives d’une note d’achat allemande. Chaque conclusion conserve sa source à l’exportation.",
    steps: [
      ["Question", "Discussion du projet", "Préparer un achat de câbles", "L’équipe choisit l’Allemagne et demande comment les prix du cuivre ont évolué sur un an."],
      ["Données", "Service de marché", "Consulter les relevés d’Eurostat", "Neth récupère l’indice allemand des prix à la production du cuivre avec son mois de référence et sa base 2021 = 100."],
      ["Comparaison", "Service d’analyse", "Comparer les deux mois d’octobre", "L’indice passe de 123,3 en octobre 2025 à 158,5 en octobre 2026. Les prix à la production du secteur augmentent de 28,55 %."],
      ["Décision", "Équipe achats", "Demander un prix livré", "L’équipe transmet les spécifications et la quantité, demande une date de livraison ferme et joint la source à sa note."],
    ],
    exhibit: "Données Eurostat du 10 décembre 2026", live: "Données actuelles de l’espace de travail", refresh: "Charger les données allemandes actuelles", loading: "Chargement des données…",
    signIn: "Se connecter pour consulter le marché", unavailable: "Les données actuelles sont indisponibles. Réessayez ou consultez l’exemple enregistré.",
    marketLink: "Ouvrir les marchés", briefLink: "Ouvrir mes présentations", print: "Version imprimable", change: "Cuivre sur un an", unit: "Indice des prix à la production (2021 = 100)", step: "Étape",
    observation: "Prix du cuivre à la production en Allemagne", forecast: "Scénario de mars 2027", action: "Questions aux fournisseurs",
    slideNotes: ["En octobre 2026, l’indice allemand des prix à la production du cuivre atteint 158,5 (2021 = 100).", "À indice constant, la référence est de 158,5. Sur 54 périodes historiques comparables, les scénarios bas et haut donnent 151,22 et 178,16 points.", "Demandez un devis daté pour les spécifications et la quantité voulues, avec prix livré et date de livraison ferme."],
  },
  it: {
    market: "Come sono cambiati i prezzi del rame in Germania?", marketIntro: "Confronta i prezzi mensili alla produzione di quattro settori tra ottobre 2025 e ottobre 2026.",
    brief: "Cosa deve chiedere l’ufficio acquisti?", briefIntro: "Esplora le tre diapositive di una nota tedesca sull’acquisto di cavi. Ogni conclusione conserva la fonte durante l’esportazione.",
    steps: [
      ["Domanda", "Chat del progetto", "Preparare un acquisto di cavi", "L’ufficio acquisti seleziona la Germania e chiede come siano variati i prezzi del rame in un anno."],
      ["Dati", "Servizio di mercato", "Consultare i dati di Eurostat", "Neth recupera l’indice mensile tedesco dei prezzi alla produzione del rame con mese di riferimento e base 2021 = 100."],
      ["Confronto", "Servizio di analisi", "Confrontare i due mesi di ottobre", "L’indice passa da 123,3 a ottobre 2025 a 158,5 a ottobre 2026. I prezzi alla produzione del settore aumentano del 28,55%."],
      ["Decisione", "Ufficio acquisti", "Chiedere un’offerta con consegna", "Il team invia specifiche e quantità ai fornitori, chiede una data di consegna certa e allega la fonte alla nota."],
    ],
    exhibit: "Dati Eurostat del 10 dicembre 2026", live: "Dati attuali dello spazio di lavoro", refresh: "Carica i dati tedeschi aggiornati", loading: "Caricamento dati…",
    signIn: "Accedi per consultare il mercato attuale", unavailable: "I dati attuali non sono disponibili. Riprova o consulta l’esempio salvato.",
    marketLink: "Apri Mercati", briefLink: "Apri le mie presentazioni", print: "Versione stampabile", change: "Rame su base annua", unit: "Indice dei prezzi alla produzione (2021 = 100)", step: "Passaggio",
    observation: "Prezzi alla produzione del rame tedesco", forecast: "Scenario per marzo 2027", action: "Domande ai fornitori",
    slideNotes: ["A ottobre 2026 l’indice tedesco dei prezzi alla produzione del rame è pari a 158,5 (2021 = 100).", "A indice invariato, il valore di riferimento è 158,5. Su 54 periodi storici comparabili, gli scenari inferiore e superiore sono 151,22 e 178,16 punti.", "Chiedi un’offerta datata per le specifiche e la quantità di cavo, con prezzo a destinazione e data di consegna confermata."],
  },
};
