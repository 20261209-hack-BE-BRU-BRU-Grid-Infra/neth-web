"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Select } from "neth-web-ui-components";
import type { Locale } from "@/features/preferences/locale";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { WorkspaceRequestError } from "@/features/scope/client";
import type { WorkspaceItem } from "@/features/scope/types";
import { briefCopy } from "../copy";
import { readPresentationSlides } from "../evidence";
import s from "../Briefs.module.css";
import { draftStorageKey, readEditorialDraft, storeEditorialDraft } from "./draftStorage";
import { editorCopy } from "./editorCopy";
import { editorialTarget, keepDraft, sameFields, validFields, type EditorialDraft } from "./editorModel";
import { ReviewComments } from "./ReviewComments";

type Props = {
  item: WorkspaceItem;
  locale: Locale;
  onSaved: (item: WorkspaceItem) => void;
  onConflict: () => Promise<void>;
  selectedSlide?: number;
  onSelectSlide?: (index: number) => void;
};

export function DocumentReview({ renderBrief, ...props }: Props & { renderBrief?: (editor: ReactNode) => ReactNode }) {
  const { snapshot } = useWorkspaceScope();
  const role = snapshot?.members.find(member => member.actor === snapshot.actor)?.role;
  if (!snapshot || props.item.customer_id !== snapshot.customer.id || (role !== "owner" && role !== "editor")) {
    return renderBrief ? renderBrief(null) : null;
  }
  const storageKey = draftStorageKey(snapshot.actor, snapshot.customer.id, props.item.id);
  const editor = <ContentEditor key={storageKey} {...props} storageKey={storageKey}/>;
  return <>
    {renderBrief ? renderBrief(editor) : editor}
    <ReviewComments key={storageKey + "-comments"} item={props.item} locale={props.locale} onSaved={props.onSaved}/>
  </>;
}

function ContentEditor({ item, locale, onSaved, onConflict, selectedSlide, onSelectSlide, storageKey }:
  Props & { storageKey: string }) {
  const { command, members } = useWorkspaceScope();
  const common = briefCopy[locale];
  const copy = editorCopy[locale];
  const heading = useId();
  const [choice, setChoice] = useState(0);
  const [draft, setDraft] = useState<EditorialDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const lock = useRef(false);
  const [staleRevision, setStaleRevision] = useState<number | null>(null);
  const deck = item.kind === "presentation";
  const slides = deck ? readPresentationSlides(item.body) : [];
  const displayIndex = Math.min(selectedSlide ?? choice, Math.max(0, slides.length - 1));
  const index = draft?.slide ?? displayIndex;
  const target = editorialTarget(item, index);
  const changed = !!draft && !sameFields(draft.fields, draft.base);
  const conflict = !!target && !!draft && item.revision > draft.revision && !sameFields(draft.base, target.fields);
  const waiting = staleRevision !== null && item.revision <= staleRevision;
  const validity = draft ? validFields(item.kind, draft.fields) : { titleValid: true, textValid: true };
  const limit = deck ? 4000 : 8000;

  useEffect(() => {
    const restored = readEditorialDraft(storageKey);
    setDraft(restored);
    if (restored) {
      setChoice(restored.slide);
      onSelectSlide?.(restored.slide);
    }
  }, [storageKey, onSelectSlide]);

  function edit(next: EditorialDraft | null) {
    setError("");
    setSaved(false);
    setStaleRevision(null);
    setDraft(next);
    storeEditorialDraft(storageKey, next);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current || !draft || !target || conflict || waiting || !changed || !validity.titleValid || !validity.textValid) return;
    lock.current = true;
    setBusy(true);
    setError("");
    const revision = item.revision;
    try {
      const result = await command({
        action: "update_item", id: item.id, customer_id: item.customer_id, revision,
        body: deck ? { edit_slide: { index: draft.slide, title: draft.fields.title.trim(), body: draft.fields.text } }
          : { editorial_text: draft.fields.text },
      });
      const next = result.item;
      if (!next || next.id !== item.id || next.customer_id !== item.customer_id || next.kind !== item.kind
        || next.revision <= revision) throw new Error("Unexpected editorial update");
      onSaved(next);
      edit(null);
      setSaved(true);
    } catch (cause) {
      if (cause instanceof WorkspaceRequestError && cause.status === 409) {
        setStaleRevision(revision);
        try { await onConflict(); } catch { setError(common.unavailable); }
      } else {
        setError(common.saveFailed);
      }
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }

  if (!target) return null;
  const section = deck ? copy.slide + " " + (index + 1) : copy.summary;
  const label = target.author && members.find(member => member.actor === target.author)?.label;
  return <section className={deck ? s.notesPanel : s.narrative} aria-labelledby={heading} data-review-content={item.kind} data-editor-dirty={changed}>
    <div className={s.sectionHeading}>
      <h2 id={heading}>{section}</h2>
      {!draft && <button type="button" className={s.secondaryButton} data-action="edit-document-content"
        onClick={() => edit({ slide: index, base: target.fields, fields: target.fields, revision: item.revision })}>
        {deck ? copy.editSlide : copy.editSummary}
      </button>}
    </div>
    {!deck && !draft && <p dir="auto">{target.fields.text}</p>}
    {deck && <Select label={copy.select} caption={copy.select} data-scope="review-slide"
      value={String(index)} disabled={!!draft}
      options={slides.map((slide, i) => ({value: String(i), label: `${i + 1}. ${slide.title}`}))}
      onChange={value => {
        const next = Number(value);
        setChoice(next);
        onSelectSlide?.(next);
        setSaved(false);
      }}/>}
    {target.author && <p className={s.metadata} data-editor-actor={target.author}>
      <span>{copy.editedBy} <bdi title={target.author}>{label ? label + " · " : ""}{target.author.slice(0, 8)}</bdi></span>
      {target.updated && <time dateTime={new Date(target.updated * 1000).toISOString()}>
        {new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(target.updated * 1000)}
      </time>}
    </p>}
    {!sameFields(target.fields, target.original) && <details className={s.evidenceDetails}>
      <summary>{copy.original}</summary>
      {deck && <strong dir="auto">{target.original.title}</strong>}
      <p className={s.notesText} dir="auto">{target.original.text}</p>
    </details>}
    {draft && <form className={s.editForm} onSubmit={save}>
      {deck && <label className={s.field}>{common.title}
        <input className={s.fieldInput} name="slide-title" value={draft.fields.title} disabled={busy} autoFocus
          aria-invalid={!validity.titleValid} aria-describedby={!validity.titleValid ? heading + "-title" : undefined}
          onChange={event => edit({ ...draft, fields: { ...draft.fields, title: event.currentTarget.value } })}/>
      </label>}
      {!validity.titleValid && <p className={s.messageError} id={heading + "-title"}>{common.invalidTitle}</p>}
      <label className={s.field}>{deck ? copy.body : copy.summary}
        <textarea className={s.fieldTextarea} name={deck ? "slide-body" : "editorial-text"} rows={6} value={draft.fields.text}
          disabled={busy} autoFocus={!deck} aria-invalid={!validity.textValid} aria-describedby={heading + "-limit"}
          onChange={event => edit({ ...draft, fields: { ...draft.fields, text: event.currentTarget.value } })}/>
      </label>
      <small id={heading + "-limit"} className={validity.textValid ? s.muted : s.messageError}>
        {!validity.textValid && copy.invalidText + " "}{Array.from(draft.fields.text).length.toLocaleString(locale)} / {limit.toLocaleString(locale)}
      </small>
      {(conflict || waiting) && <div className={s.conflictPanel}>
        <p role="status">{common.conflict} {common.noteConflict}</p>
        {conflict ? <>
          <strong>{copy.latest}</strong>
          {deck && <p>{target.fields.title}</p>}
          <p className={s.notesText} dir="auto">{target.fields.text}</p>
          <div className={s.actions}>
            <button type="button" className={s.secondaryButton} onClick={() => edit(keepDraft(draft, target.fields, item.revision))}>{common.keepDraft}</button>
            <button type="button" className={s.secondaryButton} onClick={() => edit({ ...draft, base: target.fields, fields: target.fields, revision: item.revision })}>{common.reloadLatest}</button>
          </div>
        </> : <button type="button" className={s.secondaryButton} onClick={() => {
          void onConflict().catch(() => setError(common.unavailable));
        }}>{common.refresh}</button>}
      </div>}
      {error && <p className={s.messageError} role="alert">{error}</p>}
      <div className={s.actions}>
        <button type="submit" className={s.primaryButton} data-action="save-document-content"
          disabled={busy || conflict || waiting || !changed || !validity.textValid || !validity.titleValid}>{common.save}</button>
        <button type="button" className={s.secondaryButton} disabled={busy} onClick={() => edit(null)}>{common.cancel}</button>
      </div>
    </form>}
    {saved && <p role="status">{copy.saved}</p>}
  </section>;
}
