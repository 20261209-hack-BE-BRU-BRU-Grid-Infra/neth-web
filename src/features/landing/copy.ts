import type { Locale } from "@/features/preferences/locale";

export interface LandingCopy {
  title: string;
  intro: string;
  demo: string;
  resume: string;
  busy: string;
  error: string;
  rateLimited: string;
  pitch: string;
  workflows: string;
  chat: string;
  chatDetail: string;
  briefs: string;
  briefsDetail: string;
  canvas: string;
  canvasDetail: string;
  marketLabel: string;
  signal: string;
  unit: string;
  imputed: string;
  source: string;
  cableAlt: string;
  photoCrop: string;
  observations: string;
}

export const landingCopy: Record<Locale, LandingCopy> = {
  en: {
    title: "What drives grid costs?",
    intro: "Plan purchases using the EU copper producer price index and published lead times for high-voltage cables and transformers.",
    demo: "Try the demo",
    resume: "Open workspace",
    busy: "Opening…",
    error: "Your workspace couldn’t open. Please try again.",
    rateLimited: "Too many demo requests. Wait a moment before trying again.",
    pitch: "View pitch",
    workflows: "Workspace tools",
    chat: "Ask Neth",
    chatDetail: "Ask about a material or supplier and check the sources behind the answer.",
    briefs: "Market briefs",
    briefsDetail: "Turn a sourced answer into a brief for your next purchasing meeting.",
    canvas: "Shared canvas",
    canvasDetail: "Arrange market signals together on a shared board.",
    marketLabel: "Published market signal",
    signal: "EU copper producer price index",
    unit: "Index, 2021 = 100",
    imputed: "Imputed values (Eurostat flag i)",
    source: "Source",
    cableAlt: "Cross-section of a 150 kV three-phase submarine power cable",
    photoCrop: "Cropped photograph",
    observations: "Monthly index values",
  },
  es: {
    title: "¿De qué depende el coste de la red?",
    intro: "Planifica tus compras con el índice de precios de producción del cobre en la UE y los plazos de suministro publicados para cables de alta tensión y transformadores.",
    demo: "Probar la demo",
    resume: "Abrir el espacio de trabajo",
    busy: "Abriendo…",
    error: "No se ha podido abrir tu espacio de trabajo. Inténtalo de nuevo.",
    rateLimited: "Demasiadas solicitudes de demo. Espera un momento antes de volver a intentarlo.",
    pitch: "Ver la presentación",
    workflows: "Herramientas de trabajo",
    chat: "Preguntar a Neth",
    chatDetail: "Pregunta por un material o un proveedor y consulta las fuentes de la respuesta.",
    briefs: "Informes de mercado",
    briefsDetail: "Convierte una respuesta con fuentes en un informe para tu próxima reunión de compras.",
    canvas: "Lienzo compartido",
    canvasDetail: "Organiza las señales del mercado con tu equipo en un tablero compartido.",
    marketLabel: "Señal de mercado publicada",
    signal: "Índice de precios de producción del cobre en la UE",
    unit: "Índice, 2021 = 100",
    imputed: "Valores imputados (código i de Eurostat)",
    source: "Fuente",
    cableAlt: "Corte transversal de un cable eléctrico submarino trifásico de 150 kV",
    photoCrop: "Fotografía recortada",
    observations: "Valores mensuales del índice",
  },
  de: {
    title: "Was beeinflusst die Kosten im Netzbau?",
    intro: "Planen Sie Ihren Einkauf mit dem EU-Erzeugerpreisindex für Kupfer und den in Marktstudien erfassten Lieferzeiten für Hochspannungskabel und Transformatoren.",
    demo: "Demo starten",
    resume: "Arbeitsbereich öffnen",
    busy: "Wird geöffnet…",
    error: "Der Arbeitsbereich konnte nicht geöffnet werden. Bitte versuchen Sie es erneut.",
    rateLimited: "Zu viele Demo-Anfragen. Warten Sie einen Moment und versuchen Sie es erneut.",
    pitch: "Präsentation ansehen",
    workflows: "Werkzeuge im Arbeitsbereich",
    chat: "Neth fragen",
    chatDetail: "Fragen Sie nach einem Material oder Lieferanten und prüfen Sie die Quellen der Antwort.",
    briefs: "Marktberichte",
    briefsDetail: "Erstellen Sie aus einer Antwort mit Quellen einen Bericht für Ihre nächste Einkaufsbesprechung.",
    canvas: "Gemeinsame Pinnwand",
    canvasDetail: "Ordnen Sie Marktsignale gemeinsam mit Ihrem Team auf einer Pinnwand an.",
    marketLabel: "Veröffentlichtes Marktsignal",
    signal: "EU-Erzeugerpreisindex für Kupfer",
    unit: "Index, 2021 = 100",
    imputed: "Imputierte Werte (Eurostat-Kennzeichen i)",
    source: "Quelle",
    cableAlt: "Querschnitt eines dreiphasigen 150-kV-Seekabels",
    photoCrop: "Bildausschnitt",
    observations: "Monatliche Indexwerte",
  },
  fr: {
    title: "Qu’est-ce qui fait varier le coût du réseau ?",
    intro: "Préparez vos achats avec l’indice des prix à la production du cuivre dans l’UE et les délais d’approvisionnement relevés pour les câbles à haute tension et les transformateurs.",
    demo: "Essayer la démo",
    resume: "Ouvrir l’espace de travail",
    busy: "Ouverture…",
    error: "Impossible d’ouvrir votre espace de travail. Réessayez.",
    rateLimited: "Trop de demandes de démo. Patientez un instant avant de réessayer.",
    pitch: "Voir la présentation",
    workflows: "Outils de travail",
    chat: "Demander à Neth",
    chatDetail: "Posez une question sur un matériau ou un fournisseur et consultez les sources de la réponse.",
    briefs: "Notes de marché",
    briefsDetail: "Transformez une réponse sourcée en note de synthèse pour votre prochaine réunion achats.",
    canvas: "Tableau partagé",
    canvasDetail: "Organisez les signaux du marché avec votre équipe sur un même tableau.",
    marketLabel: "Indicateur de marché publié",
    signal: "Indice des prix à la production du cuivre dans l’UE",
    unit: "Indice, 2021 = 100",
    imputed: "Valeurs imputées (code i d’Eurostat)",
    source: "Source",
    cableAlt: "Coupe transversale d’un câble électrique sous-marin triphasé de 150 kV",
    photoCrop: "Photographie recadrée",
    observations: "Valeurs mensuelles de l’indice",
  },
  it: {
    title: "Da cosa dipendono i costi della rete?",
    intro: "Pianifica gli acquisti con l’indice dei prezzi alla produzione del rame nell’UE e i tempi di approvvigionamento rilevati per i cavi ad alta tensione e i trasformatori.",
    demo: "Prova la demo",
    resume: "Apri lo spazio di lavoro",
    busy: "Apertura…",
    error: "Impossibile aprire lo spazio di lavoro. Riprova.",
    rateLimited: "Troppe richieste di demo. Attendi un momento prima di riprovare.",
    pitch: "Guarda la presentazione",
    workflows: "Strumenti di lavoro",
    chat: "Chiedi a Neth",
    chatDetail: "Fai una domanda su un materiale o un fornitore e consulta le fonti della risposta.",
    briefs: "Rapporti di mercato",
    briefsDetail: "Trasforma una risposta corredata di fonti in un rapporto per la prossima riunione acquisti.",
    canvas: "Lavagna condivisa",
    canvasDetail: "Organizza i segnali di mercato insieme al tuo team su un’unica lavagna.",
    marketLabel: "Segnale di mercato pubblicato",
    signal: "Indice dei prezzi alla produzione del rame nell’UE",
    unit: "Indice, 2021 = 100",
    imputed: "Valori imputati (codice i di Eurostat)",
    source: "Fonte",
    cableAlt: "Sezione trasversale di un cavo elettrico sottomarino trifase da 150 kV",
    photoCrop: "Fotografia ritagliata",
    observations: "Valori mensili dell’indice",
  },
};
