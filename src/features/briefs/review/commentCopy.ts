import type { Locale } from "@/features/preferences/locale";

const english = {
  title: "Review comments", empty: "No comments yet.", field: "New comment", add: "Post comment",
  resolve: "Resolve", reopen: "Reopen", open: "Open", resolved: "Resolved", reviewedBy: "Reviewed by",
  added: "Comment posted.", marked: "Comment resolved.", reopened: "Comment reopened.",
  invalid: "Use up to 2,000 characters. Only line breaks and tabs are allowed as control characters.",
  saveFailed: "Couldn’t save the change. Check your connection and try again.",
  unreadable: "Some comments could not be read. Reload the document to try again.",
  full: "This document has reached its comment limit.", noAccess: "You no longer have access to this document.",
};
type Copy = typeof english;

export const commentCopy: Record<Locale, Copy> = {
  en: english,
  es: {
    title: "Comentarios de revisión", empty: "Aún no hay comentarios.", field: "Nuevo comentario", add: "Publicar comentario",
    resolve: "Resolver", reopen: "Reabrir", open: "Abierto", resolved: "Resuelto", reviewedBy: "Revisado por",
    added: "Comentario publicado.", marked: "Comentario resuelto.", reopened: "Comentario reabierto.",
    invalid: "Usa un máximo de 2.000 caracteres. Solo se admiten saltos de línea y tabulaciones como caracteres de control.",
    saveFailed: "No se pudo guardar el cambio. Comprueba la conexión y vuelve a intentarlo.",
    unreadable: "No se pudieron leer algunos comentarios. Vuelve a cargar el documento.",
    full: "Este documento ha alcanzado el límite de comentarios.", noAccess: "Ya no tienes acceso a este documento.",
  },
  de: {
    title: "Kommentare zur Prüfung", empty: "Noch keine Kommentare.", field: "Neuer Kommentar", add: "Kommentar senden",
    resolve: "Erledigen", reopen: "Erneut öffnen", open: "Offen", resolved: "Erledigt", reviewedBy: "Geprüft von",
    added: "Kommentar gesendet.", marked: "Kommentar erledigt.", reopened: "Kommentar erneut geöffnet.",
    invalid: "Verwenden Sie bis zu 2.000 Zeichen. Als Steuerzeichen sind nur Zeilenumbrüche und Tabulatoren erlaubt.",
    saveFailed: "Die Änderung konnte nicht gespeichert werden. Prüfen Sie die Verbindung und versuchen Sie es erneut.",
    unreadable: "Einige Kommentare konnten nicht gelesen werden. Laden Sie das Dokument erneut.",
    full: "Dieses Dokument hat das Kommentarlimit erreicht.", noAccess: "Sie haben keinen Zugriff mehr auf dieses Dokument.",
  },
  fr: {
    title: "Commentaires de révision", empty: "Aucun commentaire pour le moment.", field: "Nouveau commentaire", add: "Publier le commentaire",
    resolve: "Résoudre", reopen: "Rouvrir", open: "Ouvert", resolved: "Résolu", reviewedBy: "Révisé par",
    added: "Commentaire publié.", marked: "Commentaire résolu.", reopened: "Commentaire rouvert.",
    invalid: "Utilisez 2 000 caractères maximum. Seuls les sauts de ligne et les tabulations sont autorisés comme caractères de contrôle.",
    saveFailed: "Impossible d’enregistrer la modification. Vérifiez la connexion et réessayez.",
    unreadable: "Certains commentaires sont illisibles. Rechargez le document.",
    full: "Ce document a atteint la limite de commentaires.", noAccess: "Vous n’avez plus accès à ce document.",
  },
  it: {
    title: "Commenti di revisione", empty: "Nessun commento.", field: "Nuovo commento", add: "Pubblica commento",
    resolve: "Risolvi", reopen: "Riapri", open: "Aperto", resolved: "Risolto", reviewedBy: "Revisionato da",
    added: "Commento pubblicato.", marked: "Commento risolto.", reopened: "Commento riaperto.",
    invalid: "Usa al massimo 2.000 caratteri. Gli unici caratteri di controllo ammessi sono a capo e tabulazioni.",
    saveFailed: "Impossibile salvare la modifica. Controlla la connessione e riprova.",
    unreadable: "Alcuni commenti non sono leggibili. Ricarica il documento.",
    full: "È stato raggiunto il limite dei commenti per questo documento.", noAccess: "Non hai più accesso a questo documento.",
  },
};
