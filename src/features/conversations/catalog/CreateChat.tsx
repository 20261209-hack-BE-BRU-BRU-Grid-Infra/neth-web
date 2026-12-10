"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "neth-web-ui-components";
import type { Locale } from "@/features/preferences/locale";
import { validWorkspaceTitle } from "@/features/scope/selection";
import { chatCatalogCopy } from "./copy";
import styles from "./ChatCatalog.module.css";

type CreateChatProps = {
  id: string;
  locale: Locale;
  folders: readonly { id: string; name: string }[];
  initialFolder: string;
  onCreate: (name: string, folderId: string | null) => Promise<void>;
  onClose: () => void;
};

export function CreateChat({ id, locale, folders, initialFolder, onCreate, onClose }: CreateChatProps) {
  const copy = chatCatalogCopy[locale];
  const [name, setName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [folder, setFolder] = useState(initialFolder);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const submitting = useRef(false);
  const validFolder = folders.some(item => item.id === folder) ? folder : "";
  const nameValid = validWorkspaceTitle(name);
  const showNameError = !nameValid && (nameTouched || name.length > 0);
  const nameErrorId = `${id}-name-error`;
  useEffect(() => { input.current?.focus(); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !nameValid) return;
    submitting.current = true;
    setBusy(true);
    setFailed(false);
    try {
      await onCreate(name.trim(), validFolder || null);
      onClose();
    } catch {
      setFailed(true);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return <form id={id} className={styles.createForm} aria-label={copy.newChat} onSubmit={submit}>
    <label className={styles.field}>{copy.name}
      <input ref={input} className={styles.input} value={name} onChange={event => setName(event.target.value)}
        onBlur={() => setNameTouched(true)} aria-invalid={showNameError || undefined}
        aria-describedby={showNameError ? nameErrorId : undefined}
        required disabled={busy} autoComplete="off"/>
    </label>
    <label className={styles.field}>{copy.folder}
      <select className={styles.select} value={validFolder} onChange={event => setFolder(event.target.value)} disabled={busy}>
        <option value="">{copy.noFolder}</option>
        {folders.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
      </select>
    </label>
    <div className={styles.actions}>
      <Button type="submit" disabled={!nameValid || busy}>{busy ? copy.creating : copy.create}</Button>
      <Button variant="ghost" disabled={busy} onClick={onClose}>{copy.cancel}</Button>
    </div>
    {showNameError && <p id={nameErrorId} role="alert" className={styles.error}>{copy.nameRule}</p>}
    {failed && <p role="alert" className={styles.error}>{copy.createFailed}</p>}
  </form>;
}
