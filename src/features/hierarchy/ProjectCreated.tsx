"use client";

import Link from "next/link";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceItem } from "@/features/scope/types";
import { HIERARCHY_COPY } from "./copy";
import { EntryDialog } from "./EntryDialog";
import s from "./EntryDialogStyles.module.css";

export function ProjectCreated({ project, onClose }: { project: WorkspaceItem; onClose: () => void }) {
  const { locale } = usePreferences();
  const { href } = useWorkspaceScope();
  const c = HIERARCHY_COPY[locale];
  const scope = { customer: project.customer_id, project: project.id };

  return <EntryDialog title={c.projectCreated} description={project.title} icon="check" wide onDismiss={onClose}>
    <div className={s.followUp}>
      <div className={s.destinations}>
        <Link className={s.destination} href={href("/workspace/chat", { ...scope, view: "library" })}>
          <Icon name="chat" size={18}/><span>{c.chats}</span><Icon name="chevron-right" size={16}/>
        </Link>
        <Link className={s.destination} href={href("/workspace/briefs", scope)}>
          <Icon name="evidence" size={18}/><span>{c.briefs}</span><Icon name="chevron-right" size={16}/>
        </Link>
      </div>
      <Link className={s.start} href={href("/workspace/folders", scope)}>{c.openProject}</Link>
    </div>
  </EntryDialog>;
}
