import type { DeckLocale } from "./copy";

type Stage = { label: string; title: string; body: string };

type ArchitectureCopy = {
  title: string;
  count: (step: number) => string;
  hint: string;
  next: string;
  previous: string;
  diagram: string;
  enlarge: string;
  close: string;
  stages: readonly [Stage, Stage, Stage, Stage];
  badges: readonly [string, string, string];
};

export const architectureCopy: Record<DeckLocale, ArchitectureCopy> = {
  en: {
    enlarge: "Enlarge diagram", close: "Close",
    title: "How Neth answers a procurement question",
    count: step => `Step ${step} of 4`,
    hint: "Click, Space or → to advance",
    next: "Next", previous: "Back",
    diagram: "The project workspace connects to the agent gateway and market core. The core can send dated evidence to KEV for classification.",
    stages: [
      { label: "1 · Project workspace", title: "Ask in project chat", body: "A buyer signs in and asks which suppliers report delivery delays. The Next.js and React workspace sends the question to Neth’s Rust backend, which checks the session and starts the analysis." },
      { label: "2 · Agent gateway", title: "Find the source", body: "The Covenant gateway connects OpenClaw tools to Neth’s Rust market core. The core retrieves public records and keeps the publisher, date and link with each finding." },
      { label: "3 · Evidence classifier", title: "Classify the signal", body: "For eligible reports, the core sends the dated excerpt to KEV. A Qwen base model with the Kev adapter scores cost pressure, supply constraints and other signals. Each score stays linked to its source." },
      { label: "Summary", title: "Review the evidence", body: "The buyer opens the cited report in the workspace, checks what it says about delivery times and decides whether to request a quote. The purchasing decision stays with the buyer." },
    ],
    badges: ["Project question", "Dated sources", "Signal for review"],
  },
  es: {
    enlarge: "Ampliar diagrama", close: "Cerrar",
    title: "Cómo responde Neth a una consulta de compras",
    count: step => `Paso ${step} de 4`,
    hint: "Clic, espacio o → para avanzar",
    next: "Siguiente", previous: "Atrás",
    diagram: "El espacio del proyecto se conecta a la pasarela de agentes y al núcleo de análisis. El núcleo puede enviar fuentes fechadas a KEV para clasificarlas.",
    stages: [
      { label: "1 · Espacio del proyecto", title: "Consultar en el chat", body: "Una compradora inicia sesión y pregunta qué proveedores comunican retrasos. La interfaz en Next.js y React envía la consulta al backend de Neth en Rust, que comprueba la sesión e inicia el análisis." },
      { label: "2 · Pasarela de agentes", title: "Localizar la fuente", body: "La pasarela Covenant conecta las herramientas de OpenClaw con el núcleo de análisis en Rust. El núcleo consulta documentos públicos y conserva el editor, la fecha y el enlace junto a cada hallazgo." },
      { label: "3 · Clasificador", title: "Clasificar la señal", body: "Si el informe cumple los criterios, el núcleo envía el fragmento fechado a KEV. Un modelo Qwen con el adaptador Kev evalúa si el texto indica presión sobre los costes, limitaciones de suministro u otra señal. Cada puntuación conserva su fuente." },
      { label: "Resumen", title: "Revisar las fuentes", body: "La compradora abre el informe citado en el proyecto, comprueba qué dice sobre los plazos de entrega y decide si solicita un presupuesto. La decisión de compra sigue en sus manos." },
    ],
    badges: ["Consulta del proyecto", "Fuentes fechadas", "Señal para revisión"],
  },
  de: {
    enlarge: "Diagramm vergrößern", close: "Schließen",
    title: "Wie Neth eine Einkaufsfrage beantwortet",
    count: step => `Schritt ${step} von 4`,
    hint: "Weiter mit Klick, Leertaste oder →",
    next: "Weiter", previous: "Zurück",
    diagram: "Der Projektbereich ist mit dem Agenten-Gateway und dem Analysekern verbunden. Der Kern kann datierte Quellen zur Einordnung an KEV senden.",
    stages: [
      { label: "1 · Projektbereich", title: "Im Projektchat fragen", body: "Eine Einkäuferin meldet sich an und fragt, welche Lieferanten Verzögerungen melden. Die Oberfläche in Next.js und React sendet die Frage an das Rust-Backend von Neth. Es prüft die Sitzung und startet die Analyse." },
      { label: "2 · Agenten-Gateway", title: "Die Quelle finden", body: "Das Gateway Covenant verbindet die OpenClaw-Werkzeuge mit dem Analysekern in Rust. Dieser ruft öffentliche Berichte ab und hält für jeden Befund Herausgeber, Datum und Link fest." },
      { label: "3 · Klassifikation", title: "Das Signal einordnen", body: "Bei geeigneten Berichten sendet der Kern den datierten Auszug an KEV. Ein Qwen-Modell mit Kev-Adapter bewertet, ob der Text auf Kostendruck, Lieferengpässe oder etwas anderes hinweist. Jede Bewertung verweist auf die Quelle." },
      { label: "Überblick", title: "Die Belege prüfen", body: "Die Einkäuferin öffnet den zitierten Bericht im Projekt, prüft die Angaben zur Lieferzeit und entscheidet, ob sie ein Angebot anfordert. Die Kaufentscheidung liegt bei ihr." },
    ],
    badges: ["Projektfrage", "Datierte Quellen", "Signal zur Prüfung"],
  },
  fr: {
    enlarge: "Agrandir le schéma", close: "Fermer",
    title: "Comment Neth répond à une question d’achat",
    count: step => `Étape ${step} sur 4`,
    hint: "Clic, espace ou → pour avancer",
    next: "Suivant", previous: "Retour",
    diagram: "L’espace projet communique avec la passerelle d’agents et le moteur d’analyse. Le moteur peut transmettre des sources datées à KEV pour les classer.",
    stages: [
      { label: "1 · Espace projet", title: "Interroger le chat du projet", body: "Une acheteuse se connecte et demande quels fournisseurs signalent des retards. L’interface en Next.js et React transmet la question au backend de Neth, écrit en Rust, qui vérifie la session et lance l’analyse." },
      { label: "2 · Passerelle d’agents", title: "Retrouver la source", body: "La passerelle Covenant relie les outils OpenClaw au moteur d’analyse de Neth, écrit en Rust. Le moteur consulte les publications et associe à chaque constat son éditeur, sa date et son lien." },
      { label: "3 · Classification", title: "Qualifier le signal", body: "Pour les rapports admissibles, le moteur transmet l’extrait daté à KEV. Un modèle Qwen avec l’adaptateur Kev évalue si le texte signale une pression sur les coûts, des contraintes d’approvisionnement ou un autre phénomène. Chaque score renvoie à sa source." },
      { label: "Synthèse", title: "Vérifier les éléments cités", body: "L’acheteuse ouvre le rapport cité dans le projet, vérifie les délais annoncés et décide de demander ou non un devis. La décision d’achat lui appartient." },
    ],
    badges: ["Question du projet", "Sources datées", "Signal à vérifier"],
  },
  it: {
    enlarge: "Ingrandisci diagramma", close: "Chiudi",
    title: "Come Neth risponde a una domanda sugli acquisti",
    count: step => `Passaggio ${step} di 4`,
    hint: "Clic, spazio o → per avanzare",
    next: "Avanti", previous: "Indietro",
    diagram: "Lo spazio di progetto si collega al gateway degli agenti e al motore di analisi. Il motore può inviare le fonti datate a KEV per classificarle.",
    stages: [
      { label: "1 · Spazio di progetto", title: "Chiedere nella chat", body: "Una responsabile acquisti accede e chiede quali fornitori segnalano ritardi. L’interfaccia in Next.js e React invia la domanda al backend di Neth, scritto in Rust, che verifica la sessione e avvia l’analisi." },
      { label: "2 · Gateway degli agenti", title: "Trovare la fonte", body: "Il gateway Covenant collega gli strumenti OpenClaw al motore di analisi di Neth, scritto in Rust. Il motore consulta i documenti pubblici e associa a ogni riscontro l’editore, la data e il link." },
      { label: "3 · Classificatore", title: "Classificare il segnale", body: "Per i rapporti idonei, il motore invia l’estratto datato a KEV. Un modello Qwen con l’adattatore Kev valuta se il testo segnala pressioni sui costi, vincoli di fornitura o altro. Ogni punteggio rimanda alla fonte." },
      { label: "Riepilogo", title: "Verificare le fonti", body: "La responsabile acquisti apre il rapporto citato nel progetto, verifica i tempi di consegna e decide se chiedere un preventivo. La decisione d’acquisto spetta a lei." },
    ],
    badges: ["Domanda del progetto", "Fonti datate", "Segnale da verificare"],
  },
};
