import type { IconName } from "neth-web-ui-components";
import type { Locale } from "@/features/preferences/locale";

export const sections = [
  { key: "overview", path: "/workspace", icon: "home", group: "work" },
  { key: "chat", path: "/workspace/chat", icon: "chat", group: "work" },
  { key: "briefs", path: "/workspace/briefs", icon: "evidence", group: "work" },
  { key: "canvas", path: "/workspace/canvas", icon: "network", group: "work" },
  { key: "presentations", path: "/workspace/presentations", icon: "presentation", group: "work" },
  { key: "markets", path: "/workspace/markets", icon: "globe", group: "work" },
  { key: "projects", path: "/workspace/projects", icon: "project", group: "manage" },
  { key: "folders", path: "/workspace/folders", icon: "folder", group: "manage" },
  { key: "members", path: "/workspace/members", icon: "members", group: "manage" },
  { key: "customers", path: "/workspace/customers", icon: "settings", group: "manage" },
] as const satisfies ReadonlyArray<{ key:string; path:string; icon:IconName; group:string }>;

type Label = (typeof sections)[number]["key"] | "work" | "manage" | "currentProject" | "recent"
  | "openMenu" | "closeMenu" | "projectChoice" | "customerChoice" | "more" | "noProject" | "recover" | "forbidden" | "expired";

export const navigation: Record<Locale, Record<Label, string>> = {
  en: { overview:"Overview", chat:"Chat", briefs:"Briefs", canvas:"Canvas", presentations:"Presentations", markets:"Markets", projects:"Projects", folders:"Folders", members:"Members", customers:"Customers", work:"Workspace", manage:"Organization", currentProject:"Project", recent:"Project chats", openMenu:"Open workspace menu", closeMenu:"Close workspace menu", projectChoice:"Switch project", customerChoice:"Switch customer", noProject:"Select a project", more:"More", recover:"Open my default workspace", forbidden:"You no longer have access to this customer workspace.", expired:"Your session has expired." },
  es: { overview:"Resumen", chat:"Chat", briefs:"Informes", canvas:"Lienzo", presentations:"Presentaciones", markets:"Mercados", projects:"Proyectos", folders:"Carpetas", members:"Miembros", customers:"Clientes", work:"Espacio de trabajo", manage:"Organización", currentProject:"Proyecto", recent:"Chats del proyecto", openMenu:"Abrir menú del espacio de trabajo", closeMenu:"Cerrar menú del espacio de trabajo", projectChoice:"Cambiar proyecto", customerChoice:"Cambiar cliente", noProject:"Selecciona un proyecto", more:"Más", recover:"Abrir mi espacio predeterminado", forbidden:"Ya no tienes acceso al espacio de este cliente.", expired:"Tu sesión ha caducado." },
  de: { overview:"Übersicht", chat:"Chat", briefs:"Kurzberichte", canvas:"Canvas", presentations:"Präsentationen", markets:"Märkte", projects:"Projekte", folders:"Ordner", members:"Mitglieder", customers:"Kunden", work:"Arbeitsbereich", manage:"Organisation", currentProject:"Projekt", recent:"Projektchats", openMenu:"Arbeitsbereichsmenü öffnen", closeMenu:"Arbeitsbereichsmenü schließen", projectChoice:"Projekt wechseln", customerChoice:"Kunde wechseln", noProject:"Projekt auswählen", more:"Mehr", recover:"Meinen Standardarbeitsbereich öffnen", forbidden:"Sie haben keinen Zugriff mehr auf diesen Kundenarbeitsbereich.", expired:"Ihre Sitzung ist abgelaufen." },
  fr: { overview:"Vue d’ensemble", chat:"Chat", briefs:"Notes de synthèse", canvas:"Canevas", presentations:"Présentations", markets:"Marchés", projects:"Projets", folders:"Dossiers", members:"Membres", customers:"Clients", work:"Espace de travail", manage:"Organisation", currentProject:"Projet", recent:"Conversations du projet", openMenu:"Ouvrir le menu de l’espace de travail", closeMenu:"Fermer le menu de l’espace de travail", projectChoice:"Changer de projet", customerChoice:"Changer de client", noProject:"Choisir un projet", more:"Plus", recover:"Ouvrir mon espace par défaut", forbidden:"Vous n’avez plus accès à l’espace de ce client.", expired:"Votre session a expiré." },
  it: { overview:"Panoramica", chat:"Chat", briefs:"Rapporti", canvas:"Tela", presentations:"Presentazioni", markets:"Mercati", projects:"Progetti", folders:"Cartelle", members:"Membri", customers:"Clienti", work:"Area di lavoro", manage:"Organizzazione", currentProject:"Progetto", recent:"Chat del progetto", openMenu:"Apri il menu dell’area di lavoro", closeMenu:"Chiudi il menu dell’area di lavoro", projectChoice:"Cambia progetto", customerChoice:"Cambia cliente", noProject:"Seleziona un progetto", more:"Altro", recover:"Apri la mia area predefinita", forbidden:"Non hai più accesso all’area di questo cliente.", expired:"La sessione è scaduta." },
};

export function sectionFor(path: string) {
  return sections.find(({path: prefix}) => prefix === path || (prefix !== "/workspace" && path.startsWith(prefix + "/")));
}
