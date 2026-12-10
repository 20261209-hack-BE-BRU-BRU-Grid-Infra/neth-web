"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createBriefNode } from "neth-web-ui-canvas";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { validWorkspaceTitle } from "@/features/scope/selection";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceCommand, WorkspaceItem } from "@/features/scope/types";
import { canvasCopy } from "./copy";
import s from "./CanvasStyles.module.css";

type LibraryProps = {
  project: WorkspaceItem;
  canvases: WorkspaceItem[];
  initialBriefId?: string;
  brief?: WorkspaceItem;
};

export function CanvasLibrary({ project, canvases, initialBriefId, brief }: LibraryProps) {
  const { locale } = usePreferences();
  const { href, folders } = useWorkspaceScope();
  const t = canvasCopy[locale];
  const [editing, setEditing] = useState(Boolean(brief));
  const [query, setQuery] = useState("");
  const createButton = useRef<HTMLButtonElement>(null);
  const search = query.trim().toLocaleLowerCase(locale);
  const matches = canvases.filter(item => item.title.toLocaleLowerCase(locale).includes(search))
    .sort((a, b) => a.title.localeCompare(b.title, locale, { numeric: true }));
  const folderNames = new Map(folders.map(folder => [folder.id, folder.title]));
  return <section className={s.page} aria-labelledby="canvas-heading">
    <header className={s.heading}>
      <div><p className={s.context}><bdi>{project.title}</bdi></p><h1 id="canvas-heading">{t.title}</h1>
        <p className={s.description}>{t.description}</p></div>
      {initialBriefId && !brief ? <Link className={s.action} href={href("/workspace/canvas")}>{t.back}</Link>
      : !editing && <button className={s.primary} type="button" ref={createButton} onClick={() => setEditing(true)}>
        <Icon name="plus" size={16}/>{t.newCanvas}
      </button>}
    </header>
    {initialBriefId && !brief && <p className={s.message} role="alert">{t.briefMissing}</p>}
    {editing && (!initialBriefId || brief) && <CreateCanvas project={project} brief={brief} onCancel={() => {
      setEditing(false);
      requestAnimationFrame(() => createButton.current?.focus());
    }}/>}
    {canvases.length > 0 ? <>
      <label className={s.search}><Icon name="search" size={17}/>
        <input type="search" placeholder={t.search} aria-label={t.search}
          value={query} onChange={event => setQuery(event.currentTarget.value)}/></label>
      {matches.length === 0 ? <p className={s.state} role="status">{t.noMatches}</p> :
        <ul className={s.list} aria-label={t.title}>{matches.map(item => <li key={item.id}>
          <Link href={href("/workspace/canvas/" + encodeURIComponent(item.id))} className={s.card} data-artifact-id={item.id}>
            <span className={s.symbol}><Icon name="network" size={22}/></span>
            <span className={s.cardText}><strong dir="auto">{item.title}</strong>
              <span><bdi>{folderNames.get(item.parent_id ?? "") ?? project.title}</bdi>{" · "}{t.revision} {item.revision.toLocaleString(locale)}</span></span>
            <Icon name="chevron-right" size={17}/>
          </Link>
        </li>)}</ul>}
    </> : <div className={s.state}><Icon name="network" size={24}/><p>{t.empty}</p></div>}
  </section>;
}

function CreateCanvas({ project, brief, onCancel }: {
  project: WorkspaceItem; brief?: WorkspaceItem; onCancel: () => void;
}) {
  const { locale } = usePreferences();
  const { command, readDocument, href } = useWorkspaceScope();
  const router = useRouter();
  const t = canvasCopy[locale];
  const [title, setTitle] = useState(brief?.title ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const pending = useRef(false);
  const attempt = useRef<(Extract<WorkspaceCommand, { action: "create_item" }> & { id: string }) | null>(null);
  const active = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    active.current = true;
    input.current?.focus();
    return () => { active.current = false; };
  }, []);

  const name = title.trim();
  const length = Array.from(name).length;
  const titleLimit = 120;
  const valid = validWorkspaceTitle(name);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || pending.current) return;
    pending.current = true;
    setStatus("saving");
    try {
      if (attempt.current?.title !== name) {
        const full = brief && await readDocument(brief.id);
        if (!active.current) return;
        if (full && (full.kind !== "brief" || full.id !== brief?.id || full.customer_id !== project.customer_id)) {
          throw new Error("Unrecognized source brief");
        }
        const nodes = full ? [createBriefNode({ id: full.id, title: full.title,
          body: { text: typeof full.body.text === "string" ? full.body.text : undefined } })] : [];
        attempt.current = { action: "create_item", kind: "canvas", customer_id: project.customer_id,
          parent_id: project.id, id: crypto.randomUUID(), title: name, body: { version: 1, nodes, edges: [] } };
      }
      const { id } = attempt.current;
      const result = await command(attempt.current);
      if (result.item?.id !== id || result.item.kind !== "canvas" || result.item.customer_id !== project.customer_id) {
        throw new Error("Unrecognized canvas");
      }
      if (active.current) router.push(href("/workspace/canvas/" + encodeURIComponent(id)));
    } catch {
      if (active.current) setStatus("error");
    } finally {
      pending.current = false;
    }
  }

  return <form className={s.form} onSubmit={submit} aria-label={t.newCanvas}>
    <label htmlFor="canvas-name">{t.name}</label>
    <input id="canvas-name" ref={input} required maxLength={titleLimit * 2} value={title} disabled={status === "saving"}
      aria-invalid={Boolean(name) && !valid} aria-describedby={length >= 100 ? "canvas-name-limit" : undefined}
      onChange={event => setTitle(event.currentTarget.value)}/>
    {length >= 100 && <small id="canvas-name-limit">{length.toLocaleString(locale)} / {titleLimit.toLocaleString(locale)}</small>}
    {brief && <p className={s.brief}><Icon name="evidence" size={16}/>{t.sourceBrief}
      <Link href={href("/workspace/briefs/" + encodeURIComponent(brief.id))}><bdi>{brief.title}</bdi></Link></p>}
    {status === "error" && <p role="alert" className={s.message}>{t.createError}</p>}
    <div className={s.actions}>
      <button type="submit" className={s.primary} disabled={!valid || status === "saving"}>
        {status === "saving" ? t.creating : t.create}</button>
      <button type="button" className={s.action} onClick={onCancel} disabled={status === "saving"}>{t.cancel}</button>
    </div>
  </form>;
}
