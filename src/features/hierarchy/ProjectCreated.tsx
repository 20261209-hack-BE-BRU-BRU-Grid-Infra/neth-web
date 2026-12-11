"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { WorkspaceRequestError } from "@/features/scope/client";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceItem } from "@/features/scope/types";
import { HIERARCHY_COPY } from "./copy";
import { EntryDialog } from "./EntryDialog";
import { hierarchyError } from "./EntryForm";
import { ProjectMaterialFields } from "./ProjectMaterialFields";
import { projectMaterialCopy } from "./projectMaterialCopy";
import { ProjectMaterialsError } from "./projectMaterials";
import { useProjectMaterials } from "./useProjectMaterials";
import s from "./EntryDialogStyles.module.css";

type Props = { project: WorkspaceItem; mode?: "created" | "manage"; onClose: () => void; onEditDetails?: () => void };

export function ProjectCreated({ project, mode = "created", onClose, onEditDetails }: Props) {
  return <ProjectSetup key={project.customer_id + "/" + project.id} project={project} mode={mode}
    onClose={onClose} onEditDetails={onEditDetails}/>;
}

function ProjectSetup({ project, mode, onClose, onEditDetails }: Props) {
  const { locale } = usePreferences();
  const { href } = useWorkspaceScope();
  const router = useRouter();
  const model = useProjectMaterials(project);
  const [pending, setPending] = useState(false);
  const [discard, setDiscard] = useState(false);
  const editor = useRef<HTMLDivElement>(null);
  const c = HIERARCHY_COPY[locale], t = projectMaterialCopy[locale];
  const scope = { customer: project.customer_id, project: project.id };
  const busy = model.phase === "saving" || model.phase === "reloading";
  const locked = model.dirty || pending || busy;
  const created = mode === "created";

  function keepEditing() {
    setDiscard(false);
    requestAnimationFrame(() => editor.current?.closest("dialog")?.querySelector<HTMLElement>("h2")?.focus());
  }
  function dismiss() {
    if (discard) keepEditing();
    else if (model.dirty || pending) setDiscard(true);
    else onClose();
  }
  async function finish() {
    if (pending || !(await model.save())) return;
    if (created) router.push(href("/workspace/folders", scope));
    else onClose();
  }

  return <EntryDialog title={created ? c.projectCreated : t.setupTitle} description={model.title ?? project.title}
    icon={created ? "check" : "project"} wide busy={busy} onDismiss={dismiss}>
    {discard && <div className={s.conflictActions}>
      <p role="alert">{t.discardPrompt}</p>
      <button type="button" autoFocus onClick={keepEditing}>{t.keepEditing}</button>
      <button type="button" onClick={onClose}>{t.discard}</button>
    </div>}
    <div hidden={discard} ref={editor}>
      <div className={s.followUp} aria-busy={busy || model.phase === "loading"}>
        {(model.phase === "loading" || model.phase === "reloading") && <p role="status">{t.loading}</p>}
        {model.draft && <ProjectMaterialFields value={model.draft} onChange={model.setDraft}
          disabled={model.phase !== "ready"} onPendingChange={setPending}/>}
        <SetupErrors model={model}/>
        <details className={s.destinations}>
          <summary>{t.tools}</summary>
          {onEditDetails && <button type="button" className={s.destination} disabled={locked} onClick={onEditDetails}>
            <Icon name="settings" size={18}/><span>{t.editDetails}</span><Icon name="chevron-right" size={16}/>
          </button>}
          <Destination path={href("/workspace/chat", { ...scope, view: "library" })} locked={locked} icon="chat" label={c.chats}/>
          <Destination path={href("/workspace/briefs", scope)} locked={locked} icon="evidence" label={c.briefs}/>
        </details>
        <button type="button" className={s.start} disabled={model.phase !== "ready" || pending}
          onClick={() => void finish()}>{model.phase === "saving" ? t.saving : created ? t.getStarted : t.save}</button>
      </div>
    </div>
  </EntryDialog>;
}

function Destination({ path, label, icon, locked }: {
  path: string; label: string; icon: "chat" | "evidence"; locked: boolean;
}) {
  const row = <><Icon name={icon} size={18}/><span>{label}</span><Icon name="chevron-right" size={16}/></>;
  return locked ? <button type="button" className={s.destination} disabled>{row}</button>
    : <Link className={s.destination} href={path}>{row}</Link>;
}

function SetupErrors({ model }: { model: ReturnType<typeof useProjectMaterials> }) {
  const { locale } = usePreferences();
  const c = HIERARCHY_COPY[locale], t = projectMaterialCopy[locale];
  const error = model.error instanceof ProjectMaterialsError ? t.errors[model.error.code]
    : model.error instanceof WorkspaceRequestError && model.error.status === 413 ? t.errors.size
    : model.error instanceof WorkspaceRequestError ? hierarchyError(model.error.status, c) : t.error;
  if (model.phase === "conflict") return <div className={s.conflictActions}>
    <p role="alert">{t.conflict}</p>
    {!!model.error && !(model.error instanceof WorkspaceRequestError && model.error.status === 409) && <p role="alert">{error}</p>}
    <button type="button" onClick={() => void model.reload(true)}>{c.keepEdits}</button>
    <button type="button" onClick={() => void model.reload(false)}>{c.useLatest}</button>
  </div>;
  if (!model.error) return null;
  return <div className={s.conflictActions}>
    <p role="alert">{error}</p>
    {model.phase === "failed" && <button type="button" onClick={() => void model.reload(false)}>{t.retry}</button>}
  </div>;
}
