"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Icon } from "neth-web-ui-components";
import { briefCopy } from "../briefs/copy";
import { marketName } from "../geography/markets";
import type { Locale } from "../preferences/locale";
import { useWorkspaceScope } from "../scope/WorkspaceScope";
import { type ProjectNote, projectNote } from "./projectNotes";
import styles from "./NoteStyles.module.css";

const PAGE_SIZE = 6;
const copy = {
  en: { more: "Check more briefs", empty: "No editorial notes for this market.", error: "Some brief notes could not be loaded." },
  es: { more: "Consultar más informes", empty: "No hay notas editoriales para este mercado.", error: "No se pudieron cargar las notas de algunos informes." },
  de: { more: "Weitere Berichte prüfen", empty: "Für diesen Markt gibt es keine redaktionellen Notizen.", error: "Einige Berichtsnotizen konnten nicht geladen werden." },
  fr: { more: "Consulter d’autres notes de synthèse", empty: "Aucune note éditoriale pour ce marché.", error: "Certaines notes éditoriales n’ont pas pu être chargées." },
  it: { more: "Consulta altri rapporti", empty: "Nessuna nota redazionale per questo mercato.", error: "Non è stato possibile caricare le note di alcuni rapporti." },
};
type Entry = { revision: number; note: ProjectNote | null; failed?: true };
type Props = { country?: string; locale: Locale };

// The workspace replaces this reader when actor, project or access scope changes.
const summaries = new WeakMap<ReturnType<typeof useWorkspaceScope>["readDocument"], Map<string, Entry>>();

function ScopedNotes({ country, locale }: Props) {
  const { documents, readDocument, href } = useWorkspaceScope();
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [entries, setEntries] = useState(() => new Map(summaries.get(readDocument)));
  const c = briefCopy[locale], t = copy[locale];
  const briefs = documents.filter(item => item.kind === "brief");
  const page = briefs.slice(0, limit);
  const next = page.find(item => (entries.get(item.id)?.revision ?? -1) < item.revision);
  const id = next?.id, revision = next?.revision;

  useEffect(() => {
    if (id === undefined || revision === undefined) return;
    const controller = new AbortController();
    const accept = (entry: Entry) => {
      if (controller.signal.aborted) return;
      if (!entry.failed) {
        const cache = summaries.get(readDocument) ?? new Map<string, Entry>();
        cache.set(id, entry);
        summaries.set(readDocument, cache);
      }
      setEntries(previous => new Map(previous).set(id, entry));
    };
    readDocument(id, controller.signal).then(full => {
      if (full.revision < revision) throw new Error("Brief revision is out of date");
      accept({ revision: full.revision, note: projectNote(full) });
    }).catch(() => accept({ revision, note: null, failed: true }));
    return () => controller.abort();
  }, [id, revision, readDocument]);

  const failed = page.some(item => entries.get(item.id)?.failed);
  const notes = page.flatMap(item => {
    const entry = entries.get(item.id);
    return entry && entry.revision >= item.revision && entry.note && (!country || entry.note.countries.includes(country))
      ? [{ item, note: entry.note }] : [];
  });
  return <section className={styles.notes} aria-label={c.sectionNotes} data-project-market-notes="">
    <header><h4>{c.sectionNotes}</h4><Link href={href("/workspace/briefs")}>{c.openBriefs}<Icon name="arrow-up-right" size={13}/></Link></header>
    {notes.length > 0 && <ul>{notes.map(({ item, note }) => <li key={item.id}>
      <Link href={href("/workspace/briefs/" + encodeURIComponent(item.id))}><bdi>{item.title}</bdi></Link>
      <p dir="auto">{note.text}</p>
      <div className={styles.tags}>{note.countries.length ? note.countries.map(code =>
        <span key={code} data-note-country={code}>{marketName(code, locale)}</span>) : <span>{c.project}</span>}</div>
    </li>)}</ul>}
    {next && <p className={styles.status} role="status">{c.loading}</p>}
    {failed && <div className={styles.status} role="alert">{t.error} <Button variant="ghost" onClick={() =>
      setEntries(previous => new Map([...previous].filter(([, entry]) => !entry.failed)))}>{c.retry}</Button></div>}
    {!next && !failed && !notes.length && page.length === briefs.length && <p className={styles.status}>{country ? t.empty : c.noNotes}</p>}
    {page.length < briefs.length && <Button variant="secondary" disabled={!!next} onClick={() => setLimit(limit + PAGE_SIZE)}>{t.more}</Button>}
  </section>;
}

export function ProjectMarketNotes(props: Props) {
  const { customer, project, snapshot, error, refresh } = useWorkspaceScope();
  const c = briefCopy[props.locale];
  if (error) return <section className={styles.notes} aria-label={c.sectionNotes}>
    <h4>{c.sectionNotes}</h4><p className={styles.status} role="alert">{c.unavailable}</p>
    <Button variant="ghost" onClick={() => void refresh()}>{c.retry}</Button>
  </section>;
  if (!customer || !project || !snapshot) return null;
  return <ScopedNotes key={JSON.stringify([snapshot.actor, customer.id, project.id])} {...props}/>;
}
