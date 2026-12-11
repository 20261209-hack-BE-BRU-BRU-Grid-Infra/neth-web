"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/features/preferences/locale";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceItem } from "@/features/scope/types";
import { briefCopy } from "./copy";
import s from "./Briefs.module.css";

type Fields = { title: string; notes: string };
type Draft = Fields & { revision: number; base: Fields };
type Props = {
  item: WorkspaceItem;
  locale: Locale;
  onSaved: (item: WorkspaceItem) => void;
  onConflict: () => Promise<void>;
};

function fromItem(item: WorkspaceItem): Draft {
  const fields = { title: item.title, notes: typeof item.body.notes === "string" ? item.body.notes : "" };
  return { ...fields, base: fields, revision: item.revision };
}

function statusCode(error: unknown) {
  return typeof error === "object" && error !== null && "status" in error && typeof error.status === "number"
    ? error.status : undefined;
}

export function ArtifactNotes({ item, locale, onSaved, onConflict }: Props) {
  const { command } = useWorkspaceScope();
  const t = briefCopy[locale];
  const heading = useId();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [waitingForRevision, setWaitingForRevision] = useState(false);
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const current = fromItem(item);
  const title = draft?.title.trim() ?? "";
  const validTitle = title.length > 0 && Array.from(title).length <= 120
    && !/[\u0000-\u001f\u007f-\u009f\ud800-\udfff]/u.test(title);
  const validNotes = draft === null || (Array.from(draft.notes).length <= 8000
    && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\ud800-\udfff]/u.test(draft.notes));
  const newer = draft !== null && current.revision > draft.revision;
  const conflict = newer || waitingForRevision;
  const editedTitle = draft !== null && title !== draft.base.title;
  const editedNotes = draft !== null && draft.notes !== draft.base.notes;

  function startEdit() {
    setFailure("");
    setWaitingForRevision(false);
    setDraft(current);
  }

  function resolve(keepDraft: boolean) {
    if (!draft || !newer) return;
    setDraft({
      ...current,
      title: keepDraft && editedTitle ? draft.title : current.title,
      notes: keepDraft && editedNotes ? draft.notes : current.notes,
    });
    setWaitingForRevision(false);
    setFailure("");
  }

  async function reload() {
    try {
      await onConflict();
    } catch {
      setFailure(t.unavailable);
    }
  }

  async function retryReload() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setFailure("");
    try {
      await reload();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current || !draft || conflict || !validTitle || !validNotes || !(editedTitle || editedNotes)) return;
    lock.current = true;
    setBusy(true);
    setFailure("");
    try {
      const result = await command({
        action: "update_item", customer_id: item.customer_id, id: item.id, revision: draft.revision,
        ...(editedTitle ? { title } : {}),
        ...(editedNotes ? { body: { notes: draft.notes } } : {}),
      });
      const saved = result.item;
      if (!saved || saved.id !== item.id || saved.customer_id !== item.customer_id
        || saved.kind !== item.kind || saved.revision <= draft.revision) throw new Error("Invalid saved document");
      onSaved(saved);
      setDraft(null);
    } catch (error) {
      const status = statusCode(error);
      if (status === 409) {
        setWaitingForRevision(true);
        await reload();
      } else {
        setFailure(status ? `${t.saveFailed} (HTTP ${status})` : t.saveFailed);
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <section className={s.notesPanel} aria-labelledby={heading} aria-busy={busy} data-editor-dirty={editedTitle || editedNotes}>
    <div className={s.sectionHeading}>
      <h2 id={heading}>{t.sectionNotes}</h2>
      {!draft && <button type="button" className={s.secondaryButton} data-action={`edit-${item.kind}`}
        onClick={startEdit}>{t.edit}</button>}
    </div>
    {!draft ? <p className={current.notes ? s.notesText : s.muted}>{current.notes || t.noNotes}</p> :
      <form className={s.editForm} onSubmit={event => { void save(event); }}>
        <label className={s.field}>{t.title}
          <input className={s.fieldInput} name="title" required autoFocus value={draft.title} aria-invalid={!validTitle}
            aria-describedby={!validTitle ? `${heading}-title-error` : undefined}
            disabled={busy} onChange={event => setDraft({ ...draft, title: event.currentTarget.value })}/>
        </label>
        {!validTitle && <p id={`${heading}-title-error`} className={s.messageError}>{t.invalidTitle}</p>}
        <label className={s.field}>{t.notes}
          <textarea className={s.fieldTextarea} name="notes" rows={5} value={draft.notes} aria-invalid={!validNotes}
            aria-describedby={!validNotes ? `${heading}-notes-error` : undefined}
            disabled={busy} onChange={event => setDraft({ ...draft, notes: event.currentTarget.value })}/>
        </label>
        {!validNotes && <p id={`${heading}-notes-error`} className={s.messageError}>{t.notesTooLong}</p>}
        {conflict && <div className={s.conflictPanel}>
          <p role="status"><strong>{t.conflict}</strong> {t.noteConflict}</p>
          {newer ? <>
            <p>{t.revision} {current.revision}</p>
            <dl>
              <dt>{t.title}</dt><dd>{current.title}</dd>
              <dt>{t.notes}</dt><dd className={s.notesText}>{current.notes || t.noNotes}</dd>
            </dl>
            <div className={s.actions}>
              <button type="button" className={s.secondaryButton} disabled={busy} onClick={() => resolve(true)}>{t.keepDraft}</button>
              <button type="button" className={s.secondaryButton} disabled={busy} onClick={() => resolve(false)}>{t.reloadLatest}</button>
            </div>
          </> : <button type="button" className={s.secondaryButton} disabled={busy}
            onClick={() => { void retryReload(); }}>{t.refresh}</button>}
        </div>}
        {failure && <p role="alert" className={s.messageError}>{failure}</p>}
        <div className={s.actions}>
          <button type="submit" className={s.primaryButton} data-action={`save-${item.kind}-edits`}
            disabled={busy || conflict || !validTitle || !validNotes || !(editedTitle || editedNotes)}>{t.save}</button>
          <button type="button" className={s.secondaryButton} disabled={busy}
            onClick={() => setDraft(null)}>{t.cancel}</button>
        </div>
      </form>}
  </section>;
}
