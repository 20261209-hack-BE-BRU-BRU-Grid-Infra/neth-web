const copy = {
  en: ["You’re offline", "Reconnect to open the workspace and retrieve market evidence.", "Try again"],
  es: ["Estás sin conexión", "Vuelve a conectarte para abrir el espacio de trabajo y consultar las fuentes de mercado.", "Reintentar"],
  de: ["Du bist offline", "Stelle die Verbindung wieder her, um den Arbeitsbereich zu öffnen und Marktquellen abzurufen.", "Erneut versuchen"],
  fr: ["Vous êtes hors ligne", "Reconnectez-vous pour ouvrir l’espace de travail et consulter les sources de marché.", "Réessayer"],
  it: ["Sei offline", "Riconnettiti per aprire l’area di lavoro e consultare le fonti di mercato.", "Riprova"],
};

const preferences = Object.fromEntries(document.cookie.split("; ").map((pair) => pair.split("=")));
const languages = [preferences["neth-locale"], ...navigator.languages]
  .filter(Boolean)
  .map((language) => language.toLowerCase().split("-")[0]);
const locale = languages.find((language) => Object.hasOwn(copy, language)) ?? "en";
const theme = preferences["neth-theme"];
if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;

document.documentElement.lang = locale;
document.title = "Neth · " + copy[locale][0];
document.getElementById("title").textContent = copy[locale][0];
document.getElementById("message").textContent = copy[locale][1];
const retry = document.getElementById("retry");
retry.textContent = copy[locale][2];
if (location.pathname !== "/offline.html") retry.href = location.href;
