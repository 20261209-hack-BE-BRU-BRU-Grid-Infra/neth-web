import type { Locale } from "@/features/preferences/locale";

export type Workflow = "markets" | "briefs" | "presentations";

type Example = { choice: string; title: string; detail: string; action: string };
type WorkflowCopy = {
  heading: string;
  examples: Record<Workflow, Example>;
  caseTitle: string;
  caseDetail: string;
  caseAction: string;
};

export const workflowCopy: Record<Locale, WorkflowCopy> = {
  en: {
    heading: "What do you need to find out?",
    examples: {
      markets: { choice: "Where are material prices moving?", title: "A year of German copper prices", detail: "Compare monthly producer prices for copper, aluminium and electrical equipment. Open the Eurostat series to check the period, units and quality flags.", action: "Explore markets" },
      briefs: { choice: "What evidence supports this finding?", title: "Trace a finding back to its source", detail: "This brief links an EU copper observation to Eurostat and flags the estimated value. Save findings with their sources and add questions for your reviewer.", action: "Open project briefs" },
      presentations: { choice: "What should I take to the meeting?", title: "Present the evidence behind a purchase", detail: "Build slides from a reviewed brief. Each observation keeps its source and reference month, including in the PowerPoint export.", action: "Open presentations" },
    },
    caseTitle: "Should we request a new cable quote?",
    caseDetail: "Follow a buyer from a change in Germany’s copper index to the questions a supplier must answer about price and delivery.",
    caseAction: "See the cable procurement case",
  },
  es: {
    heading: "¿Qué necesitas averiguar?",
    examples: {
      markets: { choice: "¿Cómo evolucionan los precios de los materiales?", title: "Un año de precios del cobre en Alemania", detail: "Compara los precios mensuales de producción del cobre, el aluminio y los equipos eléctricos. Consulta la serie de Eurostat para comprobar el periodo, las unidades y los indicadores de calidad.", action: "Explorar mercados" },
      briefs: { choice: "¿Qué fuentes respaldan este hallazgo?", title: "Del hallazgo a la fuente original", detail: "Este informe vincula un dato del cobre en la UE con Eurostat e identifica el valor estimado. Guarda los hallazgos con sus fuentes y añade preguntas para la revisión.", action: "Abrir los informes del proyecto" },
      presentations: { choice: "¿Qué llevo a la reunión?", title: "Presenta los datos que respaldan una compra", detail: "Genera diapositivas a partir de un informe revisado. Cada observación conserva su fuente y su mes de referencia, también al exportar a PowerPoint.", action: "Abrir las presentaciones" },
    },
    caseTitle: "¿Conviene pedir una nueva oferta para el cable?",
    caseDetail: "Sigue el análisis de un comprador desde un cambio en el índice alemán del cobre hasta las preguntas sobre el precio y la entrega que debe responder el proveedor.",
    caseAction: "Ver el caso de compra de cable",
  },
  de: {
    heading: "Was möchten Sie herausfinden?",
    examples: {
      markets: { choice: "Wie entwickeln sich die Materialpreise?", title: "Ein Jahr Kupferpreise in Deutschland", detail: "Vergleichen Sie monatliche Erzeugerpreise für Kupfer, Aluminium und elektrische Ausrüstungen. Prüfen Sie Zeitraum, Einheit und Qualitätskennzeichen in der Eurostat-Reihe.", action: "Märkte ansehen" },
      briefs: { choice: "Welche Quelle belegt diesen Befund?", title: "Vom Befund zur Originalquelle", detail: "Dieser Bericht verknüpft einen EU-Kupferwert mit Eurostat und kennzeichnet den geschätzten Wert. Speichern Sie Befunde mit Quellen und Fragen für die Prüfung.", action: "Projektberichte öffnen" },
      presentations: { choice: "Was nehme ich mit ins Gespräch?", title: "Einkaufsentscheidungen mit Zahlen belegen", detail: "Erstellen Sie Folien aus einem geprüften Bericht. Quelle und Bezugsmonat jeder Beobachtung bleiben auch beim PowerPoint-Export erhalten.", action: "Präsentationen öffnen" },
    },
    caseTitle: "Brauchen wir ein neues Kabelangebot?",
    caseDetail: "Verfolgen Sie, wie ein Einkäufer aus einer Änderung des deutschen Kupferindex Fragen zu Preis und Liefertermin für den Anbieter ableitet.",
    caseAction: "Fallbeispiel zum Kabeleinkauf ansehen",
  },
  fr: {
    heading: "Que cherchez-vous à savoir ?",
    examples: {
      markets: { choice: "Comment évoluent les prix des matériaux ?", title: "Un an de prix du cuivre en Allemagne", detail: "Comparez les prix à la production mensuels du cuivre, de l’aluminium et des équipements électriques. Consultez la série Eurostat pour vérifier la période, l’unité et les indicateurs de qualité.", action: "Explorer les marchés" },
      briefs: { choice: "Quelle source étaye ce constat ?", title: "Remonter du constat à la source", detail: "Cette note relie une observation sur le cuivre dans l’UE à Eurostat et signale la valeur estimée. Conservez les sources et ajoutez vos questions pour la relecture.", action: "Ouvrir les notes du projet" },
      presentations: { choice: "Que présenter en réunion ?", title: "Présenter les données qui motivent un achat", detail: "Créez des diapositives à partir d’une note relue. Chaque observation conserve sa source et son mois de référence, y compris dans le fichier PowerPoint.", action: "Ouvrir les présentations" },
    },
    caseTitle: "Faut-il demander un nouveau devis pour le câble ?",
    caseDetail: "Suivez une acheteuse qui, après une variation de l’indice allemand du cuivre, prépare ses questions au fournisseur sur le prix et le délai de livraison.",
    caseAction: "Voir le cas d’achat de câble",
  },
  it: {
    heading: "Cosa vuoi sapere?",
    examples: {
      markets: { choice: "Come cambiano i prezzi dei materiali?", title: "Un anno di prezzi del rame in Germania", detail: "Confronta i prezzi mensili alla produzione di rame, alluminio e apparecchiature elettriche. Consulta la serie Eurostat per verificare periodo, unità di misura e indicatori di qualità.", action: "Esplora i mercati" },
      briefs: { choice: "Quali fonti confermano questo dato?", title: "Dal dato alla fonte originale", detail: "Questo rapporto collega un dato sul rame nell’UE a Eurostat e segnala il valore stimato. Salva le conclusioni con le fonti e aggiungi domande per la revisione.", action: "Apri i rapporti del progetto" },
      presentations: { choice: "Cosa porto alla riunione?", title: "Presenta i dati alla base di un acquisto", detail: "Crea diapositive da un rapporto revisionato. Ogni osservazione conserva la fonte e il mese di riferimento anche nel file PowerPoint.", action: "Apri le presentazioni" },
    },
    caseTitle: "Serve un nuovo preventivo per il cavo?",
    caseDetail: "Segui il percorso di un acquirente, dalla variazione dell’indice tedesco del rame alle domande da porre al fornitore sul prezzo e sulla consegna.",
    caseAction: "Guarda il caso di acquisto del cavo",
  },
};
