"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { projectMaterialCopy } from "./projectMaterialCopy";
import {
  MATERIAL_LIMITS, normalizeProjectSource, ProjectMaterialsError, readProjectFile,
  withProjectMaterials, type ProjectMaterials,
} from "./projectMaterials";
import s from "./ProjectMaterialsStyles.module.css";

type Props = {
  value: ProjectMaterials;
  onChange: (next: ProjectMaterials) => void;
  disabled?: boolean;
  onPendingChange?: (pending: boolean) => void;
};
type FieldError = ProjectMaterialsError["code"] | "fileReadError";

export function ProjectMaterialFields({ value, onChange, disabled = false, onPendingChange }: Props) {
  const { locale } = usePreferences();
  const copy = projectMaterialCopy[locale];
  const id = useId();
  const picker = useRef<HTMLInputElement>(null);
  const importSession = useRef(0);
  const [url, setUrl] = useState("");
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<FieldError>();
  const pending = reading || Boolean(url.trim());
  useEffect(() => { onPendingChange?.(pending); }, [onPendingChange, pending]);
  useEffect(() => {
    setReading(false);
    return () => { importSession.current++; };
  }, [disabled, value]);

  function report(cause: unknown) {
    setError(cause instanceof ProjectMaterialsError ? cause.code : "fileReadError");
  }
  function apply(next: ProjectMaterials) {
    withProjectMaterials({}, next);
    onChange(next);
    setError(undefined);
  }
  function changeNotes(notes: string) {
    try { apply({ ...value, notes }); } catch (cause) { report(cause); }
  }
  function addSource() {
    if (!url.trim()) return;
    try {
      apply({ ...value, sources: [...value.sources, normalizeProjectSource(url)] });
      setUrl("");
    } catch (cause) { report(cause); }
  }
  function remove(entry: string, kind: "files" | "sources") {
    const next = kind === "files" ? { ...value, files: value.files.filter(file => file.name !== entry) }
      : { ...value, sources: value.sources.filter(source => source !== entry) };
    onChange(next);
    setError(undefined);
  }
  async function importFiles(list: FileList | null) {
    if (!list?.length || disabled || reading) return;
    if (value.files.length + list.length > MATERIAL_LIMITS.files) { setError("files"); return; }
    const session = ++importSession.current;
    setReading(true);
    setError(undefined);
    try {
      const files = await Promise.all(Array.from(list, readProjectFile));
      if (session === importSession.current) apply({ ...value, files: [...value.files, ...files] });
    } catch (cause) {
      if (session === importSession.current) report(cause);
    } finally {
      if (session === importSession.current) setReading(false);
    }
  }

  return <fieldset className={s.fields} disabled={disabled || reading} aria-label={copy.setupTitle}>
    <label className={s.label} htmlFor={id + "-notes"}>{copy.notes}
      <textarea id={id + "-notes"} rows={3} value={value.notes} placeholder={copy.notesPlaceholder}
        onChange={event => changeNotes(event.target.value)}/>
    </label>
    <div className={s.references}>
      <label className={s.label} htmlFor={id + "-url"}>{copy.sources}</label>
      <div className={s.url}>
        <Icon name="search" size={16}/>
        <input id={id + "-url"} aria-label={copy.sourceLabel} type="text" inputMode="url" value={url}
          autoComplete="off" spellCheck={false} placeholder={copy.sourcePlaceholder}
          aria-describedby={url.trim() ? id + "-pending" : undefined}
          onChange={event => { setUrl(event.target.value); setError(undefined); }}
          onKeyDown={event => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); addSource(); }
          }}/>
        {url.trim() && <button type="button" aria-label={copy.addSource} title={copy.addSource} onClick={addSource}>
          <Icon name="plus" size={16}/>
        </button>}
      </div>
      {url.trim() && <small className={s.hint} id={id + "-pending"}>{copy.sourcePending}</small>}
      {value.sources.length > 0 && <ul className={s.items}>
        {value.sources.map(source => <li key={source}>
          <span dir="ltr" className={s.source}>{source}</span>
          <button type="button" aria-label={copy.remove + " · " + source} onClick={() => remove(source, "sources")}>
            <Icon name="close" size={14}/>
          </button>
        </li>)}
      </ul>}
      <input ref={picker} type="file" accept=".txt,.md" multiple hidden onChange={event => {
        void importFiles(event.currentTarget.files);
        event.currentTarget.value = "";
      }}/>
      <button type="button" className={s.drop} data-over={dragging || undefined}
        aria-label={copy.addFiles} aria-describedby={id + "-files-help"} onClick={() => picker.current?.click()}
        onDragOver={event => { event.preventDefault(); setDragging(!disabled && !reading); }}
        onDragLeave={event => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false);
        }}
        onDrop={event => { event.preventDefault(); setDragging(false); void importFiles(event.dataTransfer.files); }}>
        <span>{copy.drop}</span>
        <span className={s.pick}>
          <Icon name="plus" size={16}/>{copy.addFiles}
        </span>
      </button>
      <small id={id + "-files-help"} className={s.hint}>{copy.fileHelp}</small>
      {value.files.length > 0 && <ul className={s.items}>
        {value.files.map(file => <li key={file.name}>
          <details className={s.preview}><summary><bdi>{file.name}</bdi></summary><pre>{file.text}</pre></details>
          <button type="button" aria-label={copy.remove + " · " + file.name} onClick={() => remove(file.name, "files")}>
            <Icon name="close" size={14}/>
          </button>
        </li>)}
      </ul>}
      {reading && <small role="status" className={s.hint}>{copy.importing}</small>}
      {error && <p role="alert" className={s.error}>{error === "fileReadError" ? copy.fileReadError : copy.errors[error]}</p>}
    </div>
  </fieldset>;
}
