"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { Icon, type IconName } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceCustomer, WorkspaceItem, WorkspaceKind } from "@/features/scope/types";
import { HIERARCHY_COPY } from "./copy";
import { EntryForm, ScopeStatus } from "./EntryForm";
import s from "./HierarchyStyles.module.css";

type Editable = "folder" | "chat";
type EntryKind = Exclude<WorkspaceKind, "project">;
type Entry = WorkspaceItem & { kind: EntryKind };
type FormTarget = { kind: Editable; id?: string };

const icons: Record<EntryKind, IconName> = {
  folder: "grid", chat: "chat", brief: "evidence", presentation: "play", canvas: "network",
};

function folderPath(items: WorkspaceItem[], project: WorkspaceItem, folder: string | null) {
  if (folder === null) return [];
  const folders = new Map(items.filter(item => item.kind === "folder" && item.customer_id === project.customer_id)
    .map(item => [item.id, item]));
  let current = folders.get(folder);
  const trail: WorkspaceItem[] = [];
  const visited = new Set<string>();
  while (current && !visited.has(current.id)) {
    trail.push(current);
    if (current.parent_id === project.id) return trail.reverse();
    visited.add(current.id);
    current = current.parent_id ? folders.get(current.parent_id) : undefined;
  }
  return null;
}

function folderLink(path: string, id: string) {
  return path + (path.includes("?") ? "&" : "?") + "folder=" + encodeURIComponent(id);
}

function entryLink(entry: Entry, href: (path: string) => string) {
  if (entry.kind === "folder") return folderLink(href("/workspace/folders"), entry.id);
  const route = { chat: "chat", brief: "briefs", presentation: "presentations", canvas: "canvas" }[entry.kind];
  return href(`/workspace/${route}/${encodeURIComponent(entry.id)}`);
}

function Directory({ customer, project, trail, items }: {
  customer: WorkspaceCustomer; project: WorkspaceItem; trail: WorkspaceItem[]; items: WorkspaceItem[];
}) {
  const { href } = useWorkspaceScope();
  const { locale } = usePreferences();
  const c = HIERARCHY_COPY[locale];
  const heading = useId();
  const formId = useId();
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [form, setForm] = useState<FormTarget | null>(null);
  const [saved, setSaved] = useState(false);
  const [search, setSearch] = useState("");
  const current = trail.at(-1) ?? project;
  const root = href("/workspace/folders");
  const entries = items.filter((item): item is Entry =>
    item.kind !== "project" && item.parent_id === current.id && item.customer_id === customer.id);
  const target = form?.id ? entries.find(item => item.id === form.id && item.kind === form.kind) : undefined;
  const normalize = (value: string) => value.toLocaleLowerCase(locale).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const query = normalize(search.trim());
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
  const visible = entries.filter(item => normalize(item.title).includes(query)).sort((a, b) =>
    Number(b.kind === "folder") - Number(a.kind === "folder") || collator.compare(a.title, b.title));

  function edit(next: FormTarget, button: HTMLButtonElement) {
    trigger.current = button;
    setSaved(false);
    setForm(next);
  }

  function closeForm() {
    setForm(null);
    trigger.current?.focus();
  }

  return <section className={s.page}>
    <header className={s.header}>
      <div className={s.titleGroup}>
        <nav aria-label={c.folders}>
          <ol className={s.breadcrumb}>
            {[project, ...trail].map((item, index) => <li key={item.id} className={s.inline}>
              {index > 0 && <Icon name="chevron-right" size={14}/>}
              {item.id === current.id ? <span aria-current="page"><bdi>{item.title}</bdi></span> :
                <Link href={index === 0 ? root : folderLink(root, item.id)}><bdi>{item.title}</bdi></Link>}
            </li>)}
          </ol>
        </nav>
        <h1>{trail.length ? <bdi>{current.title}</bdi> : c.folders}</h1>
        {!trail.length && <p className={s.intro}>{c.foldersHint}</p>}
      </div>
      <div className={s.actions}>
        <button className={s.button} type="button" onClick={event => edit({ kind: "folder" }, event.currentTarget)}
          aria-expanded={form?.kind === "folder" && !form.id} aria-controls={form ? formId : undefined}>
          <Icon name="plus" size={18}/>{c.createFolder}
        </button>
        <button className={s.secondary} type="button" onClick={event => edit({ kind: "chat" }, event.currentTarget)}
          aria-expanded={form?.kind === "chat" && !form.id} aria-controls={form ? formId : undefined}>
          <Icon name="chat" size={18}/>{c.createChat}
        </button>
      </div>
    </header>
    {form && <div id={formId}>
      {form.id && !target ? <div className={s.notice}>
        <p role="alert">{c.errorMissing}</p>
        <button className={s.secondary} type="button" onClick={closeForm}>{c.cancel}</button>
      </div> : <EntryForm key={form.id ?? form.kind} kind={form.kind} customer={customer} item={target}
        parentId={current.id} onCancel={closeForm} onSaved={() => {
          setSearch("");
          setSaved(true);
          closeForm();
        }}/>}
    </div>}
    {saved && <p role="status" className={s.success}>{c.updated}</p>}
    <section className={s.section} aria-labelledby={heading}>
      <div className={s.sectionHead}>
        <div className={s.inline}>
          <h2 className={s.sectionTitle} id={heading}>{trail.length ? c.contents : c.projectRoot}</h2>
          <span className={s.count}>{visible.length}</span>
        </div>
        {entries.length > 0 && <label className={s.filter}>{c.search}
          <input type="search" value={search} onChange={event => setSearch(event.target.value)}/>
        </label>}
      </div>
      {!visible.length ? <p className={s.empty}>{query ? c.noMatches : trail.length ? c.emptyDirectory : c.noFolders}</p> :
        <ul className={s.table}>
          {visible.map(item => <li className={s.tableRow} key={item.id}>
            <Link href={entryLink(item, href)} className={`${s.cardMain} ${s.titleLink}`}>
              <span className={s.cardIcon}><Icon name={icons[item.kind]} size={20}/></span>
              <span className={s.cardBody}>
                <strong className={s.itemTitle}><bdi>{item.title}</bdi></strong>
                <small className={s.detail}> · {c[item.kind]}</small>
              </span>
            </Link>
            {(item.kind === "folder" || item.kind === "chat") && <button type="button" className={s.secondary}
              aria-label={`${c.rename} · ${item.title}`} aria-expanded={form?.id === item.id}
              onClick={event => edit({ kind: item.kind === "folder" ? "folder" : "chat", id: item.id }, event.currentTarget)}>
              <Icon name="edit" size={16}/>{c.rename}
            </button>}
          </li>)}
        </ul>}
    </section>
  </section>;
}

export function Folders({ requestedFolder }: { requestedFolder: string | null }) {
  const scope = useWorkspaceScope();
  const { locale } = usePreferences();
  const c = HIERARCHY_COPY[locale];
  const { snapshot, customer, project } = scope;
  if (scope.error || !snapshot || !customer || snapshot.customer.id !== customer.id)
    return <section className={s.page}><h1>{c.folders}</h1><ScopeStatus/></section>;
  if (!project || project.customer_id !== customer.id) return <section className={s.page}>
    <h1>{c.folders}</h1><p className={s.notice}>{c.selectProject}</p>
    <div className={s.actions}><Link className={s.button} href={scope.href("/workspace/projects")}>{c.projects}</Link></div>
  </section>;
  const trail = folderPath(snapshot.items, project, requestedFolder);
  if (trail === null) return <section className={s.page}>
    <h1>{c.folders}</h1><p role="alert" className={s.notice}>{c.errorMissing}</p>
    <div className={s.actions}>
      <Link className={s.button} href={scope.href("/workspace/folders")}>{c.projectRoot}</Link>
      <button className={s.secondary} type="button" onClick={() => void scope.refresh()}>{c.retry}</button>
    </div>
  </section>;
  return <Directory key={`${customer.id}/${project.id}/${requestedFolder ?? ""}`} customer={customer}
    project={project} items={snapshot.items} trail={trail}/>;
}
