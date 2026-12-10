"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import type { Locale } from "@/features/preferences/locale";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceItem } from "@/features/scope/types";
import { briefCopy } from "./copy";
import s from "./Briefs.module.css";

type ArtifactKind = "brief" | "presentation";

function searchText(text: string, locale: Locale) {
  return text.toLocaleLowerCase(locale).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function ProjectArtifacts({ project, kind, locale }: { project: WorkspaceItem; kind: ArtifactKind; locale: Locale }) {
  const { documents, folders, chats, href } = useWorkspaceScope();
  const [query, setQuery] = useState("");
  const c = briefCopy[locale];
  const briefs = kind === "brief";
  const icon = briefs ? "evidence" : "layers";
  const base = briefs ? "/workspace/briefs" : "/workspace/presentations";
  const searchLabel = briefs ? c.searchBriefs : c.searchDecks;
  const artifacts = documents.filter(doc => doc.kind === kind && doc.customer_id === project.customer_id);

  if (!artifacts.length) return <div className={s.libraryState}>
    <Icon name={icon} size={26}/>
    <h2>{briefs ? c.noBriefs : c.noDecks}</h2>
    <p>{briefs ? c.noBriefsHint : c.noDecksHint}</p>
    <Link className={s.libraryAction} href={href(briefs ? "/workspace/chat" : "/workspace/briefs")}>
      {briefs ? c.openChat : c.openBriefs}<Icon name="arrow-right" size={16}/>
    </Link>
  </div>;

  const locations = new Map<string, string>([...folders, ...chats, ...documents].map(item => [item.id, item.title]));
  const location = (item: WorkspaceItem) => locations.get(item.parent_id ?? "") ?? project.title;
  const term = searchText(query, locale);
  const visible = artifacts.filter(item => !term || searchText(item.title + " " + location(item), locale).includes(term))
    .sort((a, b) => a.title.localeCompare(b.title, locale, { numeric: true }));

  return <>
    <label className={s.librarySearch}>
      <Icon name="search" size={18}/>
      <input type="search" value={query} onChange={event => setQuery(event.currentTarget.value)}
        aria-label={searchLabel} placeholder={searchLabel}/>
    </label>
    {visible.length ? <ul className={s.libraryList} aria-label={briefs ? c.allBriefs : c.allDecks}>
      {visible.map(item => <li key={item.id}>
        <Link className={s.libraryLink} href={href(base + "/" + encodeURIComponent(item.id))} data-artifact-id={item.id}>
          <span className={s.libraryIcon}><Icon name={icon} size={22}/></span>
          <span className={s.libraryItem}>
            <strong dir="auto">{item.title}</strong>
            <span className={s.metadata}><bdi>{location(item)}</bdi> · {c.revision} {item.revision.toLocaleString(locale)}</span>
          </span>
          <Icon name="chevron-right" size={16}/>
        </Link>
      </li>)}
    </ul> : <p className={s.libraryState} role="status">{c.noMatches}</p>}
  </>;
}

export function ArtifactLibrary({ kind }: { kind: ArtifactKind }) {
  const { customer, project, loading, error, refresh, href } = useWorkspaceScope();
  const { locale } = usePreferences();
  const c = briefCopy[locale];
  return <section className={s.library} aria-labelledby="library-title">
    <header className={s.libraryHeader}>
      <p className={s.eyebrow}>{c.projectLibrary}{!error && customer && project && <> / <bdi>{project.title}</bdi></>}</p>
      <h1 id="library-title">{kind === "brief" ? c.briefs : c.presentations}</h1>
    </header>
    {error ? <div className={s.libraryState}>
      <p role="alert">{c.unavailable}</p>
      <button type="button" className={s.libraryAction} onClick={() => { void refresh().catch(() => undefined); }}>{c.retry}</button>
    </div> : loading ? <p className={s.libraryState} role="status">{c.loading}</p>
    : customer && project ? <ProjectArtifacts key={customer.id + "/" + project.id + "/" + kind} project={project} kind={kind} locale={locale}/>
    : <div className={s.libraryState}>
      <p>{c.selectProject}</p>
      <Link className={s.libraryAction} href={href("/workspace/projects")}>{c.chooseProject}<Icon name="arrow-right" size={16}/></Link>
    </div>}
  </section>;
}
