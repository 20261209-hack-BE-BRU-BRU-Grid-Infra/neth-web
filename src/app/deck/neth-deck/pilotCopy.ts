export const pilotCopy = {
  en: {
    signal: {
      label: "A public market signal",
      title: "How much demand should a cable buyer plan for?",
      body: "The estimate signals demand across Europe. Ask cable suppliers for firm quotes and lead times before changing a tender date.",
      fact: "EU grid investment needed by 2030 to meet REPowerEU goals, according to the Commission’s May 2022 estimate.",
      source: "European Commission",
    },
    pilot: {
      label: "Proposed pilot",
      title: "What would it cost to run Neth daily?",
      body: "Host a pilot on Azure and give the same market questions to Neth and the team preparing briefings manually.",
      items: [
        "Check source freshness daily and count repeated stories before publishing each briefing.",
        "Meter compute and model token costs in euros per verified briefing.",
        "Compare time to answer and the share of answers reviewers correct in both workflows.",
      ],
    },
    access: "Vimeo restricts playback to authorized viewers.",
  },
  es: {
    signal: {
      label: "Una señal pública del mercado",
      title: "¿Qué demanda debería prever quien compra cables?",
      body: "La estimación apunta a una demanda europea. Antes de cambiar una licitación, pida a los proveedores ofertas en firme y plazos de entrega.",
      fact: "Inversión necesaria en las redes de la UE hasta 2030 para cumplir los objetivos de REPowerEU, según la estimación de mayo de 2022.",
      source: "Comisión Europea",
    },
    pilot: {
      label: "Piloto propuesto",
      title: "¿Cuánto costaría usar Neth a diario?",
      body: "El piloto se alojaría en Azure. Neth y el equipo que elabora los informes manualmente recibirían las mismas preguntas de mercado.",
      items: [
        "Comprobar cada día la vigencia de las fuentes e identificar noticias duplicadas antes de publicar cada informe.",
        "Medir el coste de cómputo y de los tokens del modelo en euros por informe verificado.",
        "Comparar el tiempo de respuesta y la proporción de respuestas que los revisores corrigen con cada método.",
      ],
    },
    access: "Vimeo limita la reproducción a las personas autorizadas.",
  },
  de: {
    signal: {
      label: "Ein öffentliches Marktsignal",
      title: "Mit welcher Nachfrage sollte der Kabeleinkauf rechnen?",
      body: "Die Schätzung gibt einen Hinweis auf die europaweite Nachfrage. Fragen Sie Lieferanten nach verbindlichen Angeboten und Lieferzeiten, bevor Sie Ausschreibungstermine ändern.",
      fact: "Geschätzter Investitionsbedarf für EU-Stromnetze bis 2030, um die REPowerEU-Ziele zu erreichen. Die Schätzung stammt vom Mai 2022.",
      source: "Europäische Kommission",
    },
    pilot: {
      label: "Vorschlag für den Pilotbetrieb",
      title: "Was würde der tägliche Betrieb von Neth kosten?",
      body: "Neth würde im Pilotbetrieb auf Azure laufen. Das Team würde dieselben Marktfragen mit Neth und in Handarbeit bearbeiten.",
      items: [
        "Täglich prüfen, ob Quellen aktuell sind, und doppelte Meldungen vor der Veröffentlichung erfassen.",
        "Kosten für Rechenleistung und Modell-Tokens in Euro je geprüftem Bericht erfassen.",
        "Antwortzeit und Anteil der Antworten mit fachlichem Korrekturbedarf in beiden Verfahren vergleichen.",
      ],
    },
    access: "Vimeo erlaubt die Wiedergabe nur berechtigten Personen.",
  },
  fr: {
    signal: {
      label: "Un signal de marché public",
      title: "Quelle demande anticiper pour les achats de câbles ?",
      body: "Cette estimation éclaire la demande européenne. Avant de déplacer un appel d’offres, demandez aux fournisseurs des offres fermes et leurs délais de livraison.",
      fact: "Investissement nécessaire dans les réseaux européens d’ici 2030 pour atteindre les objectifs de REPowerEU, selon l’estimation de mai 2022.",
      source: "Commission européenne",
    },
    pilot: {
      label: "Projet pilote proposé",
      title: "Combien coûterait Neth au quotidien ?",
      body: "Le pilote serait hébergé sur Azure. Neth et l’équipe qui prépare les notes manuellement traiteraient les mêmes questions de marché.",
      items: [
        "Vérifier chaque jour l’actualité des sources et repérer les doublons avant de publier une note.",
        "Mesurer le coût du calcul et des jetons du modèle en euros par note vérifiée.",
        "Comparer le délai de réponse et la part des réponses corrigées à la relecture pour chaque méthode.",
      ],
    },
    access: "Vimeo réserve la lecture aux personnes autorisées.",
  },
  it: {
    signal: {
      label: "Un segnale di mercato pubblico",
      title: "Quale domanda deve prevedere chi acquista cavi?",
      body: "La stima indica la domanda su scala europea. Prima di cambiare la data di gara, chiedete ai fornitori offerte vincolanti e tempi di consegna.",
      fact: "Investimenti necessari nelle reti elettriche dell’UE entro il 2030 per raggiungere gli obiettivi REPowerEU, secondo la stima di maggio 2022.",
      source: "Commissione europea",
    },
    pilot: {
      label: "Proposta di progetto pilota",
      title: "Quanto costerebbe usare Neth ogni giorno?",
      body: "Il pilota verrebbe ospitato su Azure. Neth e il team che prepara i rapporti manualmente riceverebbero le stesse domande di mercato.",
      items: [
        "Verificare ogni giorno che le fonti siano aggiornate e individuare le notizie duplicate prima di pubblicare ogni rapporto.",
        "Misurare in euro il costo di calcolo e dei token del modello per ogni rapporto verificato.",
        "Confrontare i tempi di risposta e la quota di risposte corrette in fase di revisione per ciascun metodo.",
      ],
    },
    access: "Vimeo consente la riproduzione solo alle persone autorizzate.",
  },
} as const;
