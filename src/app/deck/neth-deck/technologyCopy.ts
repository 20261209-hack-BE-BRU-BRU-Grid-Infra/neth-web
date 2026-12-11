import type { DeckLocale } from "./copy";

type Node = readonly [name: string, detail: string];
export type TechnologyStage = {
  label: string;
  title: string;
  body: string;
  nodes: readonly [Node, Node, Node];
  connections: readonly [string, string];
  deployment?: {
    cloudLabel: string;
    localLabel: string;
    localNodes: readonly [Node, Node, Node];
    localConnections: readonly [string, string];
  };
  source?: string;
  sourceUrl?: string;
};

type TechnologySection = {
  title: string;
  stages: readonly [TechnologyStage, TechnologyStage, TechnologyStage, TechnologyStage];
};

export const apertusSource = "https://github.com/swiss-ai/apertus-legal/tree/main/apertus_1";
function craSource(locale: DeckLocale) {
  return `https://digital-strategy.ec.europa.eu/${locale}/policies/cyber-resilience-act`;
}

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
        label: "Sovereign AI", title: "Where does the brief run?",
        body: "The hackathon runs on Azure. In the on-premises design, the company controls access, keys and data. With Apertus installed and market records stored on site, buyers can draft briefs without Wi-Fi or internet. Refreshing sources needs a connection. CRA design priorities include signed updates and vulnerability handling.",
        nodes: [["Container Registry", "Build images"], ["Container Apps", "Run services"], ["PostgreSQL", "Store records"]],
        connections: ["Pinned image", "Read and write"],
        deployment: {
          cloudLabel: "Hackathon deployment · Azure", localLabel: "Company-controlled design · on premises",
          localNodes: [["Workstation", "Local access"], ["Apertus", "On-site inference"], ["Local storage", "Sources and briefs"]],
          localConnections: ["Ask locally", "Read and save"],
        },
        source: "EU Cyber Resilience Act (CRA)", sourceUrl: craSource("en"),
      },
      {
        label: "AI model", title: "Apertus drafts the buyer’s request",
        body: "Neth uses Apertus, the Swiss model from EPFL, ETH Zurich and CSCS, to draft the supplier quotation request in our film. The buyer asks for a delivered cable price and a lead time. The model’s publishers document training data and copyright practices under the EU AI Act.",
        nodes: [["Apertus", "Swiss AI"], ["Supplier request", "Price and lead time"], ["Neth film", "On-screen quotation"]],
        connections: ["Drafts text", "Film excerpt"],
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
        label: "IA soberana", title: "¿Dónde se genera el informe?",
        body: "El hackatón usa Azure. En la arquitectura local, la empresa controla los accesos, las claves y los datos. Con Apertus instalado y los datos de mercado guardados en la empresa, se pueden redactar informes sin wifi ni internet. Actualizar las fuentes requiere conexión. El diseño contempla actualizaciones firmadas y gestión de vulnerabilidades según el CRA.",
        nodes: [["Container Registry", "Crea imágenes"], ["Container Apps", "Ejecuta servicios"], ["PostgreSQL", "Guarda registros"]],
        connections: ["Imagen fijada", "Lee y escribe"],
        deployment: {
          cloudLabel: "Despliegue del hackatón · Azure", localLabel: "Diseño local · bajo control de la empresa",
          localNodes: [["Puesto de trabajo", "Acceso local"], ["Apertus", "Inferencia local"], ["Almacén local", "Fuentes e informes"]],
          localConnections: ["Consulta local", "Lee y guarda"],
        },
        source: "Reglamento de Ciberresiliencia de la UE (CRA)", sourceUrl: craSource("es"),
      },
      {
        label: "Modelo de IA", title: "Apertus redacta la solicitud de oferta",
        body: "Neth usa Apertus, el modelo suizo de EPFL, ETH Zúrich y CSCS, para redactar la solicitud de oferta del vídeo. La compradora pide el precio del cable puesto en destino y el plazo de entrega. Los autores del modelo documentan los datos de entrenamiento y las prácticas sobre derechos de autor conforme al Reglamento de IA de la UE.",
        nodes: [["Apertus", "IA suiza"], ["Solicitud de oferta", "Precio y plazo"], ["Vídeo de Neth", "Cita en pantalla"]],
        connections: ["Redacta el texto", "Extracto del vídeo"],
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
        label: "Souveräne KI", title: "Wo entsteht der Bericht?",
        body: "Beim Hackathon läuft Neth auf Azure. Im lokalen Entwurf kontrolliert das Unternehmen Zugriffe, Schlüssel und Daten. Mit lokal installiertem Apertus und gespeicherten Marktdaten kann der Einkauf Berichte ohne WLAN oder Internet erstellen. Neue Quelldaten erfordern Internetzugang. Zu den CRA-Entwurfszielen gehören signierte Updates und der Umgang mit Schwachstellen.",
        nodes: [["Container Registry", "Images bauen"], ["Container Apps", "Dienste betreiben"], ["PostgreSQL", "Daten speichern"]],
        connections: ["Fixiertes Image", "Lesen und schreiben"],
        deployment: {
          cloudLabel: "Hackathon-Betrieb · Azure", localLabel: "Lokaler Entwurf · unter eigener Kontrolle",
          localNodes: [["Arbeitsplatz", "Lokaler Zugriff"], ["Apertus", "Lokale Inferenz"], ["Firmenspeicher", "Quellen und Berichte"]],
          localConnections: ["Lokale Anfrage", "Lesen und sichern"],
        },
        source: "EU-Verordnung über Cyberresilienz (CRA)", sourceUrl: craSource("de"),
      },
      {
        label: "KI-Modell", title: "Apertus formuliert die Angebotsanfrage",
        body: "Neth nutzt Apertus, das Schweizer Modell von EPFL, ETH Zürich und CSCS, für die Angebotsanfrage im Film. Der Einkauf fragt nach dem Kabelpreis frei Lieferort und der Lieferzeit. Die Herausgeber dokumentieren Trainingsdaten und den Umgang mit Urheberrechten im Rahmen der EU-KI-Verordnung.",
        nodes: [["Apertus", "Schweizer KI"], ["Angebotsanfrage", "Preis und Lieferzeit"], ["Neth-Film", "Zitat im Bild"]],
        connections: ["Textentwurf", "Filmauszug"],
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
        label: "IA souveraine", title: "Où Neth produit-il la note ?",
        body: "Pour le hackathon, Neth tourne sur Azure. Dans l’architecture sur site, l’entreprise contrôle les accès, les clés et les données. Avec Apertus installé et les données de marché stockées sur place, l’acheteur peut rédiger une note sans Wi-Fi ni internet. Actualiser les sources exige une connexion. Le CRA guide la conception des mises à jour signées et la gestion des vulnérabilités.",
        nodes: [["Container Registry", "Crée les images"], ["Container Apps", "Héberge les services"], ["PostgreSQL", "Stocke les données"]],
        connections: ["Image épinglée", "Lit et écrit"],
        deployment: {
          cloudLabel: "Déploiement du hackathon · Azure", localLabel: "Architecture sur site · contrôlée par l’entreprise",
          localNodes: [["Poste de travail", "Accès local"], ["Apertus", "Inférence locale"], ["Stockage local", "Sources et notes"]],
          localConnections: ["Requête locale", "Lit et enregistre"],
        },
        source: "Règlement européen sur la cyberrésilience (CRA)", sourceUrl: craSource("fr"),
      },
      {
        label: "Modèle d’IA", title: "Apertus rédige la demande de devis",
        body: "Neth utilise Apertus, le modèle suisse de l’EPFL, de l’ETH Zurich et du CSCS, pour rédiger la demande de devis du film. L’acheteur demande le prix du câble livré et le délai de livraison. Les éditeurs documentent les données d’entraînement et leurs pratiques en matière de droit d’auteur au titre du règlement européen sur l’IA.",
        nodes: [["Apertus", "IA suisse"], ["Demande de devis", "Prix et délai"], ["Film de Neth", "Citation à l’écran"]],
        connections: ["Rédige le texte", "Extrait du film"],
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
        label: "IA sovrana", title: "Dove viene preparato il rapporto?",
        body: "Per l’hackathon Neth gira su Azure. Nell’architettura in sede l’azienda controlla accessi, chiavi e dati. Con Apertus installato e i dati di mercato conservati in sede, chi acquista può redigere un rapporto senza Wi-Fi né internet. Per aggiornare le fonti serve una connessione. Il progetto tiene conto del CRA per gli aggiornamenti firmati e la gestione delle vulnerabilità.",
        nodes: [["Container Registry", "Crea le immagini"], ["Container Apps", "Esegue i servizi"], ["PostgreSQL", "Conserva i dati"]],
        connections: ["Digest fissato", "Legge e scrive"],
        deployment: {
          cloudLabel: "Ambiente dell’hackathon · Azure", localLabel: "Architettura in sede · sotto il controllo dell’azienda",
          localNodes: [["Postazione", "Accesso locale"], ["Apertus", "Inferenza locale"], ["Archivio locale", "Fonti e rapporti"]],
          localConnections: ["Richiesta locale", "Legge e salva"],
        },
        source: "Regolamento UE sulla ciberresilienza (CRA)", sourceUrl: craSource("it"),
      },
      {
        label: "Modello di IA", title: "Apertus redige la richiesta di preventivo",
        body: "Neth usa Apertus, il modello svizzero di EPFL, ETH Zurigo e CSCS, per redigere la richiesta di preventivo del filmato. L’acquirente chiede il prezzo del cavo comprensivo di consegna e i tempi di fornitura. Gli autori documentano i dati di addestramento e le pratiche sul diritto d’autore ai sensi del regolamento europeo sull’IA.",
        nodes: [["Apertus", "IA svizzera"], ["Richiesta di preventivo", "Prezzo e tempi"], ["Filmato di Neth", "Citazione sullo schermo"]],
        connections: ["Redige il testo", "Estratto del filmato"],
        source: "Documentazione del modello Apertus",
      },
    ],
  },
};
