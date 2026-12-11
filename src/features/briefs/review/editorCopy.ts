import type { Locale } from "@/features/preferences/locale";

const en = {
  summary: "Brief summary", slide: "Slide", editSummary: "Edit summary", editSlide: "Edit slide",
  body: "Slide text", original: "View original wording", editedBy: "Edited by", saved: "Changes saved.",
  invalidText: "Enter text within the character limit. Use plain text, tabs or line breaks.",
  latest: "Latest saved text", select: "Choose a slide",
};

export const editorCopy: Record<Locale, typeof en> = {
  en,
  es: {
    summary: "Resumen del informe", slide: "Diapositiva", editSummary: "Editar resumen", editSlide: "Editar diapositiva",
    body: "Texto de la diapositiva", original: "Ver redacción original", editedBy: "Editado por", saved: "Cambios guardados.",
    invalidText: "Introduce texto dentro del límite de caracteres. Usa texto sin formato, tabulaciones o saltos de línea.",
    latest: "Último texto guardado", select: "Elegir diapositiva",
  },
  de: {
    summary: "Zusammenfassung des Kurzberichts", slide: "Folie", editSummary: "Zusammenfassung bearbeiten", editSlide: "Folie bearbeiten",
    body: "Folientext", original: "Ursprünglichen Wortlaut anzeigen", editedBy: "Bearbeitet von", saved: "Änderungen gespeichert.",
    invalidText: "Geben Sie Text innerhalb der Zeichenbegrenzung ein. Verwenden Sie Klartext, Tabulatoren oder Zeilenumbrüche.",
    latest: "Zuletzt gespeicherter Text", select: "Folie auswählen",
  },
  fr: {
    summary: "Résumé de la note", slide: "Diapositive", editSummary: "Modifier le résumé", editSlide: "Modifier la diapositive",
    body: "Texte de la diapositive", original: "Voir le texte d’origine", editedBy: "Modifié par", saved: "Modifications enregistrées.",
    invalidText: "Saisissez du texte dans la limite indiquée. Utilisez du texte brut, des tabulations ou des retours à la ligne.",
    latest: "Dernier texte enregistré", select: "Choisir une diapositive",
  },
  it: {
    summary: "Sintesi del rapporto", slide: "Diapositiva", editSummary: "Modifica sintesi", editSlide: "Modifica diapositiva",
    body: "Testo della diapositiva", original: "Mostra il testo originale", editedBy: "Modificato da", saved: "Modifiche salvate.",
    invalidText: "Inserisci il testo entro il limite indicato. Usa testo semplice, tabulazioni o interruzioni di riga.",
    latest: "Ultimo testo salvato", select: "Scegli una diapositiva",
  },
};
