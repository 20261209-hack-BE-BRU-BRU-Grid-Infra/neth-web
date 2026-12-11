"use client";

import { useState } from "react";
import { Icon, type IconName } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceItem } from "@/features/scope/types";
import { toolsCopy } from "./copy";
import { isDocumentTool, type DocumentTool, type PanelSelection } from "./selection";
import s from "./Tools.module.css";

const documentIcons: Record<DocumentTool, IconName> = { brief: "evidence", presentation: "presentation", canvas: "network" };
export function ToolDocuments({ selection, open }: { selection: PanelSelection; open: (next: PanelSelection) => void }) {
  const { locale } = usePreferences();
  const { documents, project } = useWorkspaceScope();
  const t = toolsCopy[locale];
  const [match, setMatch] = useState("");
  const kind = isDocumentTool(selection.tool) ? selection.tool : null;
  const query = match.trim().normalize().toLocaleLowerCase(locale);
  const permitted = documents.filter((doc): doc is WorkspaceItem & { kind: DocumentTool } =>
    doc.customer_id === project?.customer_id && (doc.kind === "brief" || doc.kind === "presentation" || doc.kind === "canvas"));
  const entries = permitted.filter(doc => (!kind || doc.kind === kind) && doc.title.normalize().toLocaleLowerCase(locale).includes(query))
    .sort((a, b) => a.title.localeCompare(b.title, locale, { numeric: true }) || a.id.localeCompare(b.id));
  return <div className={s.catalog}>
    <div className={s.filters}>
      <label className={s.control}><Icon name="search" size={16}/><input aria-label={t.search} placeholder={t.search}
        type="search" value={match} onChange={event => setMatch(event.currentTarget.value)}/></label>
      <select aria-label={t.all} value={kind ?? "artifacts"} className={s.select}
        onChange={event => open({ tool: event.currentTarget.value === "brief" ? "brief"
          : event.currentTarget.value === "presentation" ? "presentation" : "artifacts" })}>
        <option value="artifacts">{t.all}</option><option value="brief">{t.brief}</option><option value="presentation">{t.presentation}</option>
      </select>
    </div>
    {entries.length > 0 ? <ul className={s.entries}>{entries.map(doc => <li key={doc.id}>
      <button data-tool-document={doc.id} type="button" className={s.doc} onClick={() => open({tool:doc.kind,artifact:doc.id})}>
        <span className={s.symbol}><Icon name={documentIcons[doc.kind]} size={20}/></span>
        <span className={s.name}><strong dir="auto">{doc.title}</strong><small>{t[doc.kind]} · {t.revision} {doc.revision.toLocaleString(locale)}</small></span>
        <Icon name="chevron-right" size={15}/>
      </button></li>)}</ul>
      : <div className={s.empty}><p role="status">{query ? t.emptyMatch : t.empty}</p>
        {!query && <p>{t.briefHint}</p>}</div>}
  </div>;
}
