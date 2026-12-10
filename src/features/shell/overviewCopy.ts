import type { Locale } from "@/features/preferences/locale";

type Labels = { start: string; intro: string; active: string };
export const overviewCopy: Record<Locale, Labels> = {
  en: { start:"Ask Neth", intro:"Track grid materials and electricity markets. Turn a sourced answer into a brief for your project.", active:"Project workspace" },
  es: { start:"Pregunta a Neth", intro:"Sigue los materiales de red y los mercados eléctricos. Convierte una respuesta con fuentes en un informe de proyecto.", active:"Espacio del proyecto" },
  de: { start:"Neth fragen", intro:"Verfolgen Sie Netzmaterialien und Strommärkte. Erstellen Sie aus einer belegten Antwort ein Briefing für Ihr Projekt.", active:"Projektarbeitsbereich" },
  fr: { start:"Demander à Neth", intro:"Suivez les matériaux du réseau et les marchés de l’électricité. Transformez une réponse sourcée en note pour votre projet.", active:"Espace du projet" },
  it: { start:"Chiedi a Neth", intro:"Segui i materiali di rete e i mercati elettrici. Trasforma una risposta con fonti in una sintesi per il progetto.", active:"Area del progetto" },
};
