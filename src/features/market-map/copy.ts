import type { Locale } from "../preferences/locale";

const en = {
  title: "Market atlas", select: "Country or region", locate: "Use my location", world: "World view",
  signal: "Market signals", clients: "Clients", all: "Check all EU markets", checking: "Checking markets…",
  footprint: "Countries with a client", details: "Open market history",
  locateWait: "Finding your country…", denied: "Location access is off. Choose a country below.",
  unresolved: "Your country could not be determined. Choose it below.",
  noData: "No observations are published for this country in the available feeds.", source: "Source",
  previous: "from previous month", shape: "World map with selectable market and client markers",
  mapError: "The map could not load. You can still select a market.",
};
export const mapCopy: Record<Locale, typeof en> = {
  en,
  es: {
    title: "Atlas de mercados", select: "País o región", locate: "Usar mi ubicación", world: "Vista mundial",
    signal: "Señales de mercado", clients: "Clientes", all: "Consultar todos los mercados de la UE", checking: "Consultando mercados…",
    footprint: "Países con clientes", details: "Abrir el histórico del mercado",
    locateWait: "Buscando tu país…", denied: "El acceso a la ubicación está desactivado. Selecciona un país.",
    unresolved: "No se ha podido determinar tu país. Selecciónalo en la lista.",
    noData: "Las fuentes disponibles no publican observaciones para este país.", source: "Fuente",
    previous: "frente al mes anterior", shape: "Mapa mundial con marcadores seleccionables de mercados y clientes", mapError: "No se pudo cargar el mapa. Puedes elegir un mercado.",
  },
  de: {
    title: "Marktatlas", select: "Land oder Region", locate: "Meinen Standort verwenden", world: "Weltansicht",
    signal: "Marktsignale", clients: "Kunden", all: "Alle EU-Märkte prüfen", checking: "Märkte werden geprüft…",
    footprint: "Länder mit Kunden", details: "Marktverlauf öffnen",
    locateWait: "Land wird ermittelt…", denied: "Der Standortzugriff ist deaktiviert. Wählen Sie ein Land.",
    unresolved: "Ihr Land konnte nicht bestimmt werden. Wählen Sie es aus.",
    noData: "Die verfügbaren Quellen veröffentlichen keine Beobachtungen für dieses Land.", source: "Quelle",
    previous: "gegenüber dem Vormonat", shape: "Weltkarte mit auswählbaren Markt- und Kundenmarkierungen", mapError: "Die Karte konnte nicht geladen werden. Sie können einen Markt auswählen.",
  },
  fr: {
    title: "Atlas des marchés", select: "Pays ou région", locate: "Utiliser ma position", world: "Vue mondiale",
    signal: "Signaux du marché", clients: "Clients", all: "Consulter tous les marchés de l’UE", checking: "Consultation en cours…",
    footprint: "Pays avec des clients", details: "Ouvrir l’historique du marché",
    locateWait: "Recherche de votre pays…", denied: "La localisation est désactivée. Choisissez un pays.",
    unresolved: "Votre pays n’a pas pu être déterminé. Sélectionnez-le dans la liste.",
    noData: "Les sources disponibles ne publient aucune observation pour ce pays.", source: "Source",
    previous: "par rapport au mois précédent", shape: "Carte mondiale avec marqueurs de marchés et de clients sélectionnables", mapError: "La carte n’a pas pu être chargée. Vous pouvez choisir un marché.",
  },
  it: {
    title: "Atlante dei mercati", select: "Paese o regione", locate: "Usa la mia posizione", world: "Vista mondiale",
    signal: "Segnali di mercato", clients: "Clienti", all: "Verifica tutti i mercati UE", checking: "Verifica dei mercati…",
    footprint: "Paesi con clienti", details: "Apri lo storico del mercato",
    locateWait: "Ricerca del paese…", denied: "L’accesso alla posizione è disattivato. Scegli un paese.",
    unresolved: "Impossibile determinare il tuo paese. Selezionalo dall’elenco.",
    noData: "Le fonti disponibili non pubblicano osservazioni per questo paese.", source: "Fonte",
    previous: "rispetto al mese precedente", shape: "Mappa mondiale con indicatori selezionabili di mercati e clienti", mapError: "Impossibile caricare la mappa. Puoi comunque scegliere un mercato.",
  },
};
