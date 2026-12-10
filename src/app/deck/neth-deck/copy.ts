import { europeanCopy } from "./europeanCopy";

const en = {
  deck: "Pitch deck", back: "Back to Neth", previous: "Previous slide", next: "Next slide",
  fullscreen: "Full screen", exitFullscreen: "Exit full screen",
  fullscreenError: "The browser could not switch display mode.", slide: "Slide",
  openVideo: "Open on Vimeo", playVideo: "Play video", language: "Language", theme: "Theme",
  coverAlt: "Overhead transmission lines crossing a row of pylons",
  cableAlt: "Cutaway of a three-phase submarine power cable",
  prompts: [
    "What changed for my product this week?",
    "Which sources could inform our next cable purchase?",
    "What should I know before meeting a balancing service provider?",
  ],
  stages: ["Public source", "Dated evidence", "Interpretation", "Team review"],
  checks: [
    "Check the source and publication date of each claim.",
    "Label observations and predictions separately.",
    "Identify gaps and disagreements in the evidence.",
  ],
  slides: [
    { label: "Neth", title: "Market intelligence for grid investment", body: "When should we order the cables for a grid expansion? Neth brings public market signals together to help a buyer choose a purchase window and explain the decision." },
    { label: "Questions from the field", title: "What does my team need to know today?", body: "Buyers watch delivery times, product teams track market changes, and partner managers prepare for meetings with balancing service providers." },
    { label: "Workflow", title: "From a market signal to a decision", body: "Neth links a signal to its source and date. The team can inspect the evidence before deciding whether to adjust the procurement schedule." },
    { label: "Evaluation", title: "Can a reviewer stand behind the answer?", body: "Can they trace each claim? Does it accurately reflect the source? Can they tell what changed since the previous briefing?" },
    { label: "Demo", title: "Bring your own market question", body: "Examine a source in the demo screenshot. Then open Neth, ask about your market, and follow the evidence behind the answer." },
  ],
} as const;

const es = {
  deck: "Presentación", back: "Volver a Neth", previous: "Diapositiva anterior", next: "Diapositiva siguiente",
  fullscreen: "Pantalla completa", exitFullscreen: "Salir de pantalla completa",
  fullscreenError: "El navegador no pudo cambiar el modo de visualización.", slide: "Diapositiva",
  openVideo: "Abrir en Vimeo", playVideo: "Reproducir vídeo", language: "Idioma", theme: "Tema",
  coverAlt: "Líneas aéreas de transporte de electricidad sobre torres de alta tensión",
  cableAlt: "Sección transversal de un cable eléctrico submarino trifásico",
  prompts: [
    "¿Qué ha cambiado esta semana para mi producto?",
    "¿Qué fuentes pueden orientar nuestra próxima compra de cables?",
    "¿Qué debo saber antes de reunirme con un proveedor de servicios de balance?",
  ],
  stages: ["Fuente pública", "Evidencia fechada", "Interpretación", "Revisión del equipo"],
  checks: [
    "Comprobar la fuente y la fecha de publicación de cada afirmación.",
    "Identificar las observaciones y las predicciones.",
    "Señalar las lagunas y las contradicciones entre las fuentes.",
  ],
  slides: [
    { label: "Neth", title: "Inteligencia de mercado para invertir en la red", body: "¿Cuándo conviene encargar los cables para ampliar la red? Neth reúne señales públicas del mercado para que el equipo de compras pueda elegir el momento y justificar su decisión." },
    { label: "Preguntas de los equipos", title: "¿Qué necesita saber hoy mi equipo?", body: "Compras sigue los plazos de entrega, los equipos de producto observan los cambios del mercado y los responsables de alianzas preparan reuniones con proveedores de servicios de balance." },
    { label: "Flujo de trabajo", title: "De la señal del mercado a la decisión", body: "Neth enlaza cada señal con su fuente y su fecha. El equipo revisa las pruebas antes de decidir si ajusta el calendario de compras." },
    { label: "Evaluación", title: "¿Se sostiene la respuesta al comprobarla?", body: "¿Se puede rastrear cada afirmación? ¿Refleja fielmente la fuente? ¿Queda claro qué ha cambiado desde el informe anterior?" },
    { label: "Demostración", title: "Plantea tu propia pregunta sobre el mercado", body: "Examina una fuente en la captura de la demostración. Después, abre Neth, pregunta por tu mercado y consulta las pruebas que respaldan la respuesta." },
  ],
} as const;

export const deckCopy = { en, es, ...europeanCopy };
export type DeckLocale = keyof typeof deckCopy;
