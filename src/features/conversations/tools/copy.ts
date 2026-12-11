import type { Locale } from "@/features/preferences/locale";

const en = {
  tools: "Chat tools", open: "Open tools", close: "Close tools", chat: "Back to chat", choose: "Choose a tool",
  expand: "Expand tools to fill workspace", restore: "Restore split view", resize: "Resize chat tools",
  resizeHint: "Drag or use the left and right arrow keys to resize chat tools",
  artifacts: "Artifacts", canvas: "Canvas", map: "Market map", agents: "Agents", tasks: "Tasks",
  brief: "Brief", presentation: "Presentation", all: "All documents", search: "Find a document",
  empty: "There are no documents here yet.", emptyMatch: "No documents match your search.",
  briefHint: "Ask Neth for a brief in this chat, or save a sourced answer as a brief.",
  back: "Document list", unavailable: "This document is unavailable in the selected project.", revision: "Revision",
};

export const toolsCopy: Record<Locale, typeof en> = {
  en,
  es: {
    tools:"Herramientas del chat",open:"Abrir herramientas",close:"Cerrar herramientas",chat:"Volver al chat",choose:"Elige una herramienta",
    expand:"Ampliar las herramientas a todo el espacio de trabajo",restore:"Restaurar la vista dividida",resize:"Cambiar el ancho de las herramientas del chat",
    resizeHint:"Arrastra o usa las flechas izquierda y derecha para cambiar el ancho de las herramientas del chat",
    artifacts:"Documentos",canvas:"Lienzo",map:"Mapa de mercados",agents:"Agentes",tasks:"Tareas",brief:"Informe",presentation:"Presentación",
    all:"Todos los documentos",search:"Buscar un documento",empty:"Aún no hay documentos.",emptyMatch:"Ningún documento coincide con la búsqueda.",
    briefHint:"Pídele a Neth un informe en el chat o guarda como informe una respuesta con fuentes.",back:"Lista de documentos",
    unavailable:"El documento no está disponible en el proyecto seleccionado.",revision:"Revisión",
  },
  de: {
    tools:"Chatwerkzeuge",open:"Werkzeuge öffnen",close:"Werkzeuge schließen",chat:"Zurück zum Chat",choose:"Werkzeug auswählen",
    expand:"Werkzeuge im gesamten Arbeitsbereich anzeigen",restore:"Geteilte Ansicht wiederherstellen",resize:"Breite der Chatwerkzeuge ändern",
    resizeHint:"Ziehen oder die linke und rechte Pfeiltaste drücken, um die Breite der Chatwerkzeuge zu ändern",
    artifacts:"Dokumente",canvas:"Canvas",map:"Marktkarte",agents:"Agenten",tasks:"Aufgaben",brief:"Kurzbericht",presentation:"Präsentation",
    all:"Alle Dokumente",search:"Dokument finden",empty:"Hier gibt es noch keine Dokumente.",emptyMatch:"Keine passenden Dokumente gefunden.",
    briefHint:"Bitte Neth im Chat um einen Kurzbericht oder speichere eine Antwort mit Quellen als Kurzbericht.",back:"Dokumentliste",
    unavailable:"Dieses Dokument ist im ausgewählten Projekt nicht verfügbar.",revision:"Version",
  },
  fr: {
    tools:"Outils de la conversation",open:"Ouvrir les outils",close:"Fermer les outils",chat:"Revenir à la conversation",choose:"Choisir un outil",
    expand:"Étendre les outils à tout l’espace de travail",restore:"Rétablir la vue partagée",resize:"Ajuster la largeur des outils de la conversation",
    resizeHint:"Faites glisser le séparateur ou utilisez les flèches gauche et droite pour ajuster la largeur des outils",
    artifacts:"Documents",canvas:"Canevas",map:"Carte des marchés",agents:"Agents",tasks:"Tâches",brief:"Note de synthèse",presentation:"Présentation",
    all:"Tous les documents",search:"Rechercher un document",empty:"Aucun document pour le moment.",emptyMatch:"Aucun document ne correspond à votre recherche.",
    briefHint:"Demandez une note à Neth dans la conversation ou enregistrez une réponse sourcée sous forme de note.",back:"Liste des documents",
    unavailable:"Ce document est indisponible dans le projet sélectionné.",revision:"Révision",
  },
  it: {
    tools:"Strumenti della chat",open:"Apri strumenti",close:"Chiudi strumenti",chat:"Torna alla chat",choose:"Scegli uno strumento",
    expand:"Estendi gli strumenti a tutta l’area di lavoro",restore:"Ripristina la vista divisa",resize:"Ridimensiona gli strumenti della chat",
    resizeHint:"Trascina o usa le frecce sinistra e destra per regolare la larghezza degli strumenti della chat",
    artifacts:"Documenti",canvas:"Tela",map:"Mappa dei mercati",agents:"Agenti",tasks:"Attività",brief:"Rapporto",presentation:"Presentazione",
    all:"Tutti i documenti",search:"Cerca un documento",empty:"Non ci sono ancora documenti.",emptyMatch:"Nessun documento corrisponde alla ricerca.",
    briefHint:"Chiedi un rapporto a Neth in chat o salva come rapporto una risposta con fonti.",back:"Elenco documenti",
    unavailable:"Questo documento non è disponibile nel progetto selezionato.",revision:"Revisione",
  },
};
