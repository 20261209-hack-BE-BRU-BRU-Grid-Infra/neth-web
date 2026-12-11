"use client";

import { type FormEvent, useId, useRef, useState } from "react";
import type { Locale } from "@/features/preferences/locale";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceItem } from "@/features/scope/types";
import { WorkspaceRequestError } from "@/features/scope/client";
import { commentCopy } from "./commentCopy";
import { readComments, validCommentText, type ReviewComment } from "./commentModel";
import shared from "../Briefs.module.css";
import styles from "./ReviewComments.module.css";

type Props = { item: WorkspaceItem; locale: Locale; onSaved: (item: WorkspaceItem) => void };
type Pending = { id: string; text: string };
type Mutation = { action: "add_comment"; comment_id: string; text: string }
  | { action: "review_comment"; comment_id: string; resolved: boolean };

function MemberTag({ actor, label }: { actor: string; label?: string }) {
  return <><strong><bdi>{label || actor.slice(0, 10)}</bdi></strong>
    {label && <code title={actor}><bdi>{actor.slice(0, 10)}</bdi></code>}</>;
}

function CommentTime({ seconds, formatter }: { seconds: number; formatter: Intl.DateTimeFormat }) {
  const date = new Date(seconds * 1000);
  return <time dateTime={date.toISOString()}>{formatter.format(date)}</time>;
}

function CommentRow({ row, locale, formatter, names, busy, review }: {
  row: ReviewComment; locale: Locale; formatter: Intl.DateTimeFormat; names: Map<string, string | undefined>;
  busy: boolean; review: (mutation: Mutation) => Promise<void>;
}) {
  const copy = commentCopy[locale];
  const textId = useId();
  return <li className={styles.row} data-comment-id={row.id} data-resolved={row.resolved}>
    <div className={styles.byline}>
      <span data-comment-author={row.actor}><MemberTag actor={row.actor} label={names.get(row.actor)}/></span>
      <CommentTime seconds={row.created_at} formatter={formatter}/>
      <span>{row.resolved ? copy.resolved : copy.open}</span>
    </div>
    <p id={textId} className={shared.notesText} dir="auto">{row.text}</p>
    {row.reviewed_by && row.reviewed_at !== undefined && <div className={styles.byline}>
      <span>{copy.reviewedBy}</span>
      <span data-comment-reviewer={row.reviewed_by}><MemberTag actor={row.reviewed_by} label={names.get(row.reviewed_by)}/></span>
      <CommentTime seconds={row.reviewed_at} formatter={formatter}/>
    </div>}
    <button type="button" className={shared.secondaryButton} disabled={busy}
      aria-describedby={textId} data-action={row.resolved ? "reopen-comment" : "resolve-comment"}
      onClick={() => { void review({ action: "review_comment", comment_id: row.id, resolved: !row.resolved }); }}>
      {row.resolved ? copy.reopen : copy.resolve}
    </button>
  </li>;
}

export function ReviewComments({ item, locale, onSaved }: Props) {
  const { command, snapshot } = useWorkspaceScope();
  const heading = useId();
  const copy = commentCopy[locale];
  const { comments, unreadable } = readComments(item.body.comments);
  const names = new Map(snapshot?.members.map(member => [member.actor, member.label?.trim()]));
  const formatter = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ error?: string; status?: string }>({});
  const pending = useRef<Pending | null>(null);
  const lock = useRef(false);
  const valid = validCommentText(draft);
  const invalid = draft.trim().length > 0 && !valid;

  async function mutate(mutation: Mutation) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setFeedback({});
    try {
      const result = await command({ ...mutation, customer_id: item.customer_id, id: item.id });
      const saved = result.item;
      if (!saved || saved.customer_id !== item.customer_id || saved.id !== item.id || saved.kind !== item.kind) {
        throw new Error("Unexpected document after comment update");
      }
      const confirmed = readComments(saved.body.comments).comments.find(row => row.id === mutation.comment_id);
      if (!confirmed || (mutation.action === "add_comment"
        ? confirmed.text !== mutation.text || confirmed.actor !== snapshot?.actor
        : confirmed.resolved !== mutation.resolved)) throw new Error("Comment update did not match");
      onSaved(saved);
      if (mutation.action === "add_comment") {
        pending.current = null;
        setDraft("");
        setFeedback({ status: copy.added });
      } else {
        setFeedback({ status: mutation.resolved ? copy.marked : copy.reopened });
      }
    } catch (cause) {
      const status = cause instanceof WorkspaceRequestError ? cause.status : 0;
      if (status === 409 && mutation.action === "add_comment") pending.current = null;
      const error = status === 403 || status === 401 || status === 404 ? copy.noAccess : status === 413 ? copy.full : copy.saveFailed;
      setFeedback({ error });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || lock.current) return;
    const text = draft.trim();
    if (!pending.current || pending.current.text !== text) pending.current = { id: crypto.randomUUID(), text };
    void mutate({ action: "add_comment", comment_id: pending.current.id, text });
  }

  return <section data-document-comments data-editor-dirty={draft.trim().length > 0} className={shared.notesPanel} aria-labelledby={heading} aria-busy={busy}>
    <h2 id={heading}>{copy.title}</h2>
    {unreadable && <p className={shared.messageError} role="alert">{copy.unreadable}</p>}
    {!unreadable && comments.length === 0 && <p className={shared.muted}>{copy.empty}</p>}
    {comments.length > 0 && <ol className={styles.list}>{comments.map(row =>
      <CommentRow key={row.id} row={row} locale={locale} formatter={formatter} names={names}
        busy={busy} review={mutate}/>)}</ol>}
    <form className={styles.form} onSubmit={add}>
      <label className={shared.field}>{copy.field}
        <textarea className={shared.fieldTextarea} name="comment" rows={3} required value={draft} disabled={busy}
          aria-invalid={invalid} aria-describedby={invalid ? heading + "-invalid" : undefined}
          onChange={event => { setDraft(event.currentTarget.value); setFeedback({}); }}/>
      </label>
      {invalid && <p id={heading + "-invalid"} className={shared.messageError}>{copy.invalid}</p>}
      <button className={shared.secondaryButton} type="submit" data-action="add-comment" disabled={!valid || busy}>{copy.add}</button>
    </form>
    {feedback.error && <p className={shared.messageError} role="alert">{feedback.error}</p>}
    <span role="status" aria-atomic="true">{feedback.status}</span>
  </section>;
}
