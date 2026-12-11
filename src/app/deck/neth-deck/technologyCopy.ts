import type { DeckLocale } from "./copy";

type Node = readonly [name: string, detail: string];
export type TechnologyStage = {
  label: string;
  title: string;
  body: string;
  nodes: readonly [Node, Node, Node];
  connections: readonly [string, string];
  source?: string;
};

type TechnologySection = {
  title: string;
  stages: readonly [TechnologyStage, TechnologyStage, TechnologyStage, TechnologyStage];
};

export const apertusSource = "https://github.com/swiss-ai/apertus-legal/tree/main/apertus_1";

export const technologyReplayLabels: Record<DeckLocale, string> = {
  en: "Replay animation",
  es: "Repetir animación",
  de: "Animation wiederholen",
  fr: "Rejouer l’animation",
  it: "Ripeti l’animazione",
};

export const technologyCopy: Record<DeckLocale, TechnologySection> = {
  en: {
    title: "Inside Neth’s architecture",
    stages: [
      {
        label: "Agent access", title: "Who can call the briefing tool?",
        body: "Covenant accepts authenticated MCP and A2A calls to the OpenClaw briefing tool. Vercel Board tracks tasks within a run. On a separate Ubuntu host, OpenShell restricts the tool’s network access. MCPFS exposes a read-only file explaining how Neth prepares a brief.",
        nodes: [["OpenClaw", "MCP and A2A"], ["OpenShell", "Restricted network"], ["MCPFS", "Read-only method"]],
        connections: ["Sandboxed call", "Same Ubuntu VM"],
      },
      {
        label: "Evidence retrieval", title: "How does Neth find a relevant source?",
        body: "Neth retrieves dated records for a brief (RAG). PostgreSQL with pgvector ranks candidate passages by word similarity and a link through a shared topic. The analyst checks the original passage. Neth’s research roadmap covers model caching (CAG) and deeper knowledge-graph reasoning (KAG and GraphRAG).",
        nodes: [["RAG", "Dated records"], ["pgvector", "Similarity ranking"], ["KAG / GraphRAG", "Research roadmap"]],
        connections: ["Ranks records", "Future research"],
      },
      {
        label: "Azure deployment", title: "Where does the brief run?",
        body: "Azure Container Registry builds the Docker images. Terraform pins their digests for deployment to Azure Container Apps. The public web app sends requests to private services, which read and write project records in PostgreSQL.",
        nodes: [["Container Registry", "Build images"], ["Container Apps", "Run services"], ["PostgreSQL", "Store records"]],
        connections: ["Pinned image", "Read and write"],
      },
      {
        label: "AI model", title: "Apertus in the demo",
        body: "Apertus, the Swiss model from EPFL, ETH Zurich and CSCS, drafted the supplier quotation request in our film. Its publishers document training data and copyright practices under the EU AI Act. Using Apertus in Neth’s live service would require a separate deployment assessment.",
        nodes: [["Apertus", "Swiss AI"], ["Demo film", "Drafted the request"], ["Live deployment", "Under evaluation"]],
        connections: ["Drafted text", "Future review"],
        source: "Apertus model documentation",
      },
    ],
  },
  es: {
    title: "La arquitectura de Neth",
    stages: [
      {
        label: "Acceso de los agentes", title: "¿Quién puede solicitar un informe?",
        body: "Covenant admite llamadas autenticadas por MCP y A2A a la herramienta de informes de OpenClaw. Vercel Board registra las tareas de cada ejecución. En un servidor Ubuntu independiente, OpenShell limita el acceso de la herramienta a la red. MCPFS expone el método de elaboración de informes en un archivo de solo lectura.",
        nodes: [["OpenClaw", "MCP y A2A"], ["OpenShell", "Red restringida"], ["MCPFS", "Solo lectura"]],
        connections: ["Llamada aislada", "Misma máquina"],
      },
      {
        label: "Búsqueda de fuentes", title: "¿Cómo encuentra Neth una fuente pertinente?",
        body: "Neth recupera registros fechados para el informe (RAG). PostgreSQL con pgvector ordena los pasajes por similitud léxica y por un tema compartido. La analista comprueba el texto original. El plan de investigación contempla la caché del modelo (CAG) y el razonamiento con grafos de conocimiento (KAG y GraphRAG).",
        nodes: [["RAG", "Registros fechados"], ["pgvector", "Similitud léxica"], ["KAG / GraphRAG", "En estudio"]],
        connections: ["Ordena registros", "En estudio"],
      },
      {
        label: "Despliegue en Azure", title: "¿Dónde se genera el informe?",
        body: "Azure Container Registry construye las imágenes de Docker. Terraform fija sus identificadores de contenido para desplegarlas en Azure Container Apps. La aplicación web pública envía las consultas a servicios privados que leen y guardan los registros del proyecto en PostgreSQL.",
        nodes: [["Container Registry", "Crea imágenes"], ["Container Apps", "Ejecuta servicios"], ["PostgreSQL", "Guarda registros"]],
        connections: ["Imagen fijada", "Lee y escribe"],
      },
      {
        label: "Modelo de IA", title: "Apertus en la demostración",
        body: "Apertus, el modelo suizo de EPFL, ETH Zúrich y CSCS, redactó la solicitud de oferta que aparece en el vídeo. Sus autores documentan los datos de entrenamiento y las prácticas de derechos de autor conforme al Reglamento de IA de la UE. Su uso en el servicio de Neth requiere una evaluación aparte.",
        nodes: [["Apertus", "Swiss AI"], ["Vídeo de Neth", "Redactó la solicitud"], ["Servicio en línea", "En evaluación"]],
        connections: ["Redactó el texto", "Revisión futura"],
        source: "Documentación del modelo Apertus",
      },
    ],
  },
  de: {
    title: "Die Architektur von Neth",
    stages: [
      {
        label: "Agentenzugriff", title: "Wer kann einen Bericht anfordern?",
        body: "Covenant nimmt authentifizierte MCP- und A2A-Aufrufe für das Berichtswerkzeug von OpenClaw an. Vercel Board erfasst die Aufgaben je Durchlauf. Auf einem separaten Ubuntu-Host begrenzt OpenShell den Netzwerkzugriff des Werkzeugs. Über MCPFS lässt sich die Berichtsmethode als schreibgeschützte Datei lesen.",
        nodes: [["OpenClaw", "MCP und A2A"], ["OpenShell", "Netzzugriff begrenzt"], ["MCPFS", "Nur Lesezugriff"]],
        connections: ["Sandbox-Aufruf", "Dieselbe VM"],
      },
      {
        label: "Quellensuche", title: "Wie findet Neth eine passende Quelle?",
        body: "Neth ruft datierte Belege für den Bericht ab (RAG). PostgreSQL mit pgvector ordnet Textstellen nach Wortähnlichkeit und einem gemeinsamen Thema. Die Analystin prüft die Originalstelle. Zum Forschungsplan gehören Modell-Caching (CAG) und mehrstufige Schlüsse aus Wissensgraphen (KAG und GraphRAG).",
        nodes: [["RAG", "Datierte Belege"], ["pgvector", "Wortähnlichkeit"], ["KAG / GraphRAG", "Forschungsplan"]],
        connections: ["Belege ordnen", "Forschungsidee"],
      },
      {
        label: "Betrieb in Azure", title: "Wo entsteht der Bericht?",
        body: "Azure Container Registry baut die Docker-Images. Terraform legt für die Bereitstellung in Azure Container Apps den Digest jedes Images fest. Die öffentliche Webanwendung leitet Anfragen an private Dienste weiter. Diese lesen und speichern die Projektdaten in PostgreSQL.",
        nodes: [["Container Registry", "Images bauen"], ["Container Apps", "Dienste betreiben"], ["PostgreSQL", "Daten speichern"]],
        connections: ["Fixiertes Image", "Lesen und schreiben"],
      },
      {
        label: "KI-Modell", title: "Apertus im Demofilm",
        body: "Apertus, das Schweizer Modell von EPFL, ETH Zürich und CSCS, formulierte die Angebotsanfrage im Film. Die Herausgeber dokumentieren Trainingsdaten und den Umgang mit Urheberrechten im Rahmen der EU-KI-Verordnung. Der Einsatz im laufenden Neth-Dienst erfordert eine eigene Bewertung.",
        nodes: [["Apertus", "Swiss AI"], ["Demofilm", "Anfrage formuliert"], ["Produktivbetrieb", "In Prüfung"]],
        connections: ["Textentwurf", "Künftige Prüfung"],
        source: "Modelldokumentation zu Apertus",
      },
    ],
  },
  fr: {
    title: "L’architecture de Neth",
    stages: [
      {
        label: "Accès des agents", title: "Qui peut demander une note d’achat ?",
        body: "Covenant accepte les appels MCP et A2A authentifiés à l’outil de synthèse d’OpenClaw. Vercel Board suit les tâches de chaque exécution. Sur un serveur Ubuntu distinct, OpenShell limite l’accès de l’outil au réseau. MCPFS donne accès en lecture seule au fichier qui décrit la méthode de synthèse.",
        nodes: [["OpenClaw", "MCP et A2A"], ["OpenShell", "Accès réseau limité"], ["MCPFS", "Lecture seule"]],
        connections: ["Appel isolé", "Même machine"],
      },
      {
        label: "Recherche de sources", title: "Comment Neth trouve-t-il une source pertinente ?",
        body: "Neth recherche des documents datés pour la note (RAG). PostgreSQL avec pgvector classe les passages selon leur proximité lexicale et un thème commun. L’analyste vérifie le texte original. Le programme de recherche porte sur la mise en cache du modèle (CAG) et le raisonnement par graphes de connaissances (KAG et GraphRAG).",
        nodes: [["RAG", "Documents datés"], ["pgvector", "Proximité lexicale"], ["KAG / GraphRAG", "À l’étude"]],
        connections: ["Trie les sources", "Piste de recherche"],
      },
      {
        label: "Déploiement Azure", title: "Où Neth produit-il la note ?",
        body: "Azure Container Registry construit les images Docker. Terraform fixe l’empreinte de chaque image à déployer dans Azure Container Apps. L’application web publique transmet les demandes à des services privés qui consultent et enregistrent les données du projet dans PostgreSQL.",
        nodes: [["Container Registry", "Crée les images"], ["Container Apps", "Héberge les services"], ["PostgreSQL", "Stocke les données"]],
        connections: ["Image épinglée", "Lit et écrit"],
      },
      {
        label: "Modèle d’IA", title: "Apertus dans la démonstration",
        body: "Apertus, le modèle suisse de l’EPFL, de l’ETH Zurich et du CSCS, a rédigé la demande de devis du film. Ses éditeurs documentent les données d’entraînement et leurs pratiques en matière de droits d’auteur au titre du règlement européen sur l’IA. Son utilisation dans le service de Neth nécessite une évaluation distincte.",
        nodes: [["Apertus", "Swiss AI"], ["Film de Neth", "Demande de devis"], ["Mise en service", "À l’étude"]],
        connections: ["Texte rédigé", "Examen à venir"],
        source: "Documentation du modèle Apertus",
      },
    ],
  },
  it: {
    title: "L’architettura di Neth",
    stages: [
      {
        label: "Accesso degli agenti", title: "Chi può richiedere un rapporto?",
        body: "Covenant accetta chiamate MCP e A2A autenticate allo strumento di OpenClaw che prepara i rapporti. Vercel Board segue le attività di ogni esecuzione. Su un host Ubuntu separato, OpenShell limita l’accesso dello strumento alla rete. MCPFS espone in sola lettura il file che descrive il metodo di analisi.",
        nodes: [["OpenClaw", "MCP e A2A"], ["OpenShell", "Accesso limitato"], ["MCPFS", "Sola lettura"]],
        connections: ["Chiamata isolata", "Stessa macchina"],
      },
      {
        label: "Ricerca delle fonti", title: "Come trova Neth una fonte pertinente?",
        body: "Neth recupera documenti datati per il rapporto (RAG). PostgreSQL con pgvector ordina i passaggi per somiglianza lessicale e per argomento condiviso. L’analista verifica il testo originale. Il piano di ricerca comprende la cache del modello (CAG) e il ragionamento sui grafi di conoscenza (KAG e GraphRAG).",
        nodes: [["RAG", "Documenti datati"], ["pgvector", "Affinità lessicale"], ["KAG / GraphRAG", "In studio"]],
        connections: ["Ordina le fonti", "Ricerca futura"],
      },
      {
        label: "Distribuzione su Azure", title: "Dove viene preparato il rapporto?",
        body: "Azure Container Registry crea le immagini Docker. Terraform ne fissa i digest per la distribuzione in Azure Container Apps. L’applicazione web pubblica inoltra le richieste ai servizi privati che leggono e scrivono i dati del progetto in PostgreSQL.",
        nodes: [["Container Registry", "Crea le immagini"], ["Container Apps", "Esegue i servizi"], ["PostgreSQL", "Conserva i dati"]],
        connections: ["Digest fissato", "Legge e scrive"],
      },
      {
        label: "Modello di IA", title: "Apertus nella dimostrazione",
        body: "Apertus, il modello svizzero di EPFL, ETH Zurigo e CSCS, ha redatto la richiesta di preventivo nel filmato. Gli autori documentano i dati di addestramento e le pratiche sul diritto d’autore ai sensi del regolamento europeo sull’IA. L’impiego nel servizio di Neth richiede una valutazione separata.",
        nodes: [["Apertus", "Swiss AI"], ["Filmato di Neth", "Testo della richiesta"], ["Servizio in rete", "In valutazione"]],
        connections: ["Testo redatto", "Verifica futura"],
        source: "Documentazione del modello Apertus",
      },
    ],
  },
};
