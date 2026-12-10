import type { Locale } from "@/features/preferences/locale";

const en = {
  market: "Market intelligence", title: "A clearer view of grid markets.", intro: "Track what changed in European power markets, follow the evidence, and prepare your next procurement or partner briefing.",
  demo: "Try the demo", signIn: "Sign in", open: "Open workspace", deck: "Pitch deck", language: "Language", light: "Use light theme", dark: "Use dark theme",
  coverage: "European grid markets", imageAlt: "High-voltage transmission towers and power lines", sources: "Source briefings", procurement: "Materials & supply", partners: "Market participants",
  sourceText: "Check the publisher and date behind a market development.", materialText: "Investigate changes affecting materials and compare cost scenarios.", partnerText: "Prepare an evidence-based conversation with a market partner.",
  user: "Username", password: "Password", signing: "Signing in…", loginTitle: "Welcome to Neth", loginIntro: "Sign in to your market intelligence workspace.", or: "or",
  invalid: "Check your username and password.", unavailable: "The service is unavailable. Please try again.", signedOut: "Sign out", retry: "Try again", loading: "Opening your workspace…",
  overview: "Market overview", workspace: "Workspace", chat: "Ask Neth", account: "Signed in as", skip: "Skip to content", back: "Home", nav: "Workspace navigation",
};
type Copy = typeof en;

export const COPY: Record<Locale, Copy> = {
  en,
  es: {
    market: "Inteligencia de mercado", title: "Una visión clara del mercado eléctrico.", intro: "Sigue los cambios en los mercados eléctricos europeos, consulta las fuentes y prepara tu próxima reunión de compras o con un socio.",
    demo: "Probar la demo", signIn: "Iniciar sesión", open: "Abrir espacio de trabajo", deck: "Presentación", language: "Idioma", light: "Usar tema claro", dark: "Usar tema oscuro",
    coverage: "Mercados eléctricos europeos", imageAlt: "Torres y líneas de transmisión de alta tensión", sources: "Informes con fuentes", procurement: "Materiales y suministro", partners: "Agentes del mercado",
    sourceText: "Consulta el autor y la fecha de cada novedad del mercado.", materialText: "Investiga los cambios en los materiales y compara escenarios de costes.", partnerText: "Prepara una conversación con un socio a partir de fuentes verificables.",
    user: "Usuario", password: "Contraseña", signing: "Iniciando sesión…", loginTitle: "Te damos la bienvenida a Neth", loginIntro: "Accede a tu espacio de inteligencia de mercado.", or: "o",
    invalid: "Comprueba tu usuario y contraseña.", unavailable: "El servicio no está disponible. Inténtalo de nuevo.", signedOut: "Cerrar sesión", retry: "Reintentar", loading: "Abriendo tu espacio…",
    overview: "Resumen del mercado", workspace: "Espacio de trabajo", chat: "Preguntar a Neth", account: "Sesión de", skip: "Ir al contenido", back: "Inicio", nav: "Navegación del espacio",
  },
  de: {
    market: "Marktanalyse", title: "Mehr Klarheit im Strommarkt.", intro: "Verfolgen Sie Veränderungen in Europas Strommärkten, prüfen Sie die Quellen und bereiten Sie Einkaufs- und Partnergespräche vor.",
    demo: "Demo starten", signIn: "Anmelden", open: "Arbeitsbereich öffnen", deck: "Präsentation", language: "Sprache", light: "Helles Design", dark: "Dunkles Design",
    coverage: "Europäische Strommärkte", imageAlt: "Hochspannungsmasten und Freileitungen", sources: "Quellenberichte", procurement: "Material und Beschaffung", partners: "Marktteilnehmer",
    sourceText: "Prüfen Sie Herausgeber und Datum einer Marktentwicklung.", materialText: "Untersuchen Sie Veränderungen bei Materialien und vergleichen Sie Kostenszenarien.", partnerText: "Bereiten Sie Gespräche mit Marktpartnern anhand belegter Informationen vor.",
    user: "Benutzername", password: "Passwort", signing: "Anmeldung läuft…", loginTitle: "Willkommen bei Neth", loginIntro: "Melden Sie sich in Ihrem Arbeitsbereich für Marktanalysen an.", or: "oder",
    invalid: "Prüfen Sie Benutzername und Passwort.", unavailable: "Der Dienst ist nicht erreichbar. Bitte versuchen Sie es erneut.", signedOut: "Abmelden", retry: "Erneut versuchen", loading: "Arbeitsbereich wird geöffnet…",
    overview: "Marktüberblick", workspace: "Arbeitsbereich", chat: "Neth fragen", account: "Angemeldet als", skip: "Zum Inhalt", back: "Start", nav: "Arbeitsbereich-Navigation",
  },
  fr: {
    market: "Veille de marché", title: "Une vision claire des marchés électriques.", intro: "Suivez les évolutions des marchés européens de l’électricité, consultez les sources et préparez vos achats ou vos échanges avec un partenaire.",
    demo: "Essayer la démo", signIn: "Se connecter", open: "Ouvrir l’espace de travail", deck: "Présentation", language: "Langue", light: "Activer le thème clair", dark: "Activer le thème sombre",
    coverage: "Marchés électriques européens", imageAlt: "Pylônes et lignes électriques à haute tension", sources: "Notes sourcées", procurement: "Matériaux et achats", partners: "Acteurs du marché",
    sourceText: "Retrouvez l’éditeur et la date d’une information de marché.", materialText: "Étudiez les changements liés aux matériaux et comparez les scénarios de coût.", partnerText: "Préparez un échange avec un partenaire à partir de sources vérifiables.",
    user: "Identifiant", password: "Mot de passe", signing: "Connexion en cours…", loginTitle: "Bienvenue sur Neth", loginIntro: "Connectez-vous à votre espace de veille de marché.", or: "ou",
    invalid: "Vérifiez votre identifiant et votre mot de passe.", unavailable: "Le service est indisponible. Réessayez.", signedOut: "Se déconnecter", retry: "Réessayer", loading: "Ouverture de votre espace…",
    overview: "Vue du marché", workspace: "Espace de travail", chat: "Demander à Neth", account: "Compte", skip: "Aller au contenu", back: "Accueil", nav: "Navigation de l’espace de travail",
  },
  it: {
    market: "Analisi di mercato", title: "Una visione chiara dei mercati elettrici.", intro: "Segui i cambiamenti nei mercati elettrici europei, consulta le fonti e prepara le decisioni di acquisto o un incontro con un partner.",
    demo: "Prova la demo", signIn: "Accedi", open: "Apri lo spazio di lavoro", deck: "Presentazione", language: "Lingua", light: "Attiva tema chiaro", dark: "Attiva tema scuro",
    coverage: "Mercati elettrici europei", imageAlt: "Tralicci e linee di trasmissione ad alta tensione", sources: "Rassegna delle fonti", procurement: "Materiali e forniture", partners: "Operatori di mercato",
    sourceText: "Verifica la fonte e la data degli sviluppi di mercato.", materialText: "Analizza le variazioni dei materiali e confronta gli scenari di costo.", partnerText: "Prepara un incontro con un partner usando fonti verificabili.",
    user: "Nome utente", password: "Password", signing: "Accesso in corso…", loginTitle: "Benvenuti su Neth", loginIntro: "Accedi al tuo spazio di analisi di mercato.", or: "oppure",
    invalid: "Controlla il nome utente e la password.", unavailable: "Il servizio non è disponibile. Riprova.", signedOut: "Esci", retry: "Riprova", loading: "Apertura dello spazio…",
    overview: "Panoramica del mercato", workspace: "Spazio di lavoro", chat: "Chiedi a Neth", account: "Accesso come", skip: "Vai al contenuto", back: "Home", nav: "Navigazione dello spazio di lavoro",
  },
};
