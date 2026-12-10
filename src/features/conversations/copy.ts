import type { Locale } from "@/features/preferences/locale";

const en = {
  chats: "Chats", browse: "Browse chats", personal: "Personal history", private: "Private conversation",
  shareWith: "Saving a brief shares that answer with", projects: "Projects", retry: "Try again",
  loadError: "The chat list could not be refreshed.", missing: "This chat is unavailable in the selected project.",
};

export const conversationCopy: Record<Locale, typeof en> = {
  en,
  es: {
    chats: "Chats", browse: "Ver chats", personal: "Historial personal", private: "Conversación privada",
    shareWith: "Al guardar un informe, compartirás esa respuesta con", projects: "Proyectos", retry: "Reintentar",
    loadError: "No se ha podido actualizar la lista de chats.", missing: "Este chat no está disponible en el proyecto seleccionado.",
  },
  de: {
    chats: "Chats", browse: "Chats durchsuchen", personal: "Persönlicher Verlauf", private: "Privater Chat",
    shareWith: "Beim Speichern eines Kurzberichts wird diese Antwort geteilt mit", projects: "Projekte", retry: "Erneut versuchen",
    loadError: "Die Chatliste konnte nicht aktualisiert werden.", missing: "Dieser Chat ist im ausgewählten Projekt nicht verfügbar.",
  },
  fr: {
    chats: "Conversations", browse: "Parcourir les conversations", personal: "Historique personnel", private: "Conversation privée",
    shareWith: "Enregistrer une note partage cette réponse avec", projects: "Projets", retry: "Réessayer",
    loadError: "Impossible d’actualiser la liste des conversations.", missing: "Cette conversation est indisponible dans le projet sélectionné.",
  },
  it: {
    chats: "Chat", browse: "Sfoglia le chat", personal: "Cronologia personale", private: "Conversazione privata",
    shareWith: "Se salvi una sintesi, condividerai questa risposta con", projects: "Progetti", retry: "Riprova",
    loadError: "Impossibile aggiornare l’elenco delle chat.", missing: "Questa chat non è disponibile nel progetto selezionato.",
  },
};
