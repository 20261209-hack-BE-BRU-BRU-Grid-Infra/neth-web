"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { Icon } from "neth-web-ui-components";
import { chatCatalogCopy } from "../conversations/catalog/copy";
import { usePreferences } from "../preferences/Preferences";
import { useWorkspaceScope } from "../scope/WorkspaceScope";
import { linkedItemId } from "../scope/selection";
import { chatBranchHref, openChatPath, projectChatTree, type ChatBranch } from "./projectChatTree";
import styles from "./ProjectChatsStyles.module.css";

type BranchContext = {
  customer: string;
  project: string;
  activeId: string | null;
  route: string;
  openPath: ReadonlySet<string>;
  labels: { project: string; folder: string };
  onNavigate?: () => void;
};

function Branch({ node, context }: { node: ChatBranch; context: BranchContext }) {
  const id = useId();
  const [choice, setChoice] = useState<{ route: string; open: boolean } | null>(null);
  const onPath = context.openPath.has(node.id);
  const open = choice && (choice.route === context.route || !onPath) ? choice.open : onPath;
  const expandable = node.kind !== "chat" && node.children.length > 0;
  const link = chatBranchHref(node, context.customer, context.project);
  return <li data-kind={node.kind}>
    <div className={styles.row}>
      {expandable && <button type="button" className={styles.disclosure}
        aria-label={(node.kind === "project" ? context.labels.project : context.labels.folder) + " · " + node.title}
        aria-expanded={open} aria-controls={id}
        onClick={() => setChoice({ route: context.route, open: !open })}>
        <Icon name={open ? "chevron-down" : "chevron-right"} size={14}/>
      </button>}
      <Link href={link} prefetch={false} onClick={context.onNavigate} title={node.title} className={styles.link}
        aria-current={context.activeId === node.id ? "page" : undefined}>
        <Icon name={node.kind === "project" ? "project" : node.kind === "folder" ? "folder" : "chat"} size={15}/>
        <bdi>{node.title}</bdi>
      </Link>
    </div>
    {expandable && <ul id={id} className={styles.children} hidden={!open}>
      {open && node.children.map(child => <Branch key={child.id} node={child} context={context}/>)}
    </ul>}
  </li>;
}

export function ProjectChats({ title, onNavigate }: { title: string; onNavigate?: () => void }) {
  const { snapshot, project, error } = useWorkspaceScope();
  const { locale } = usePreferences();
  const path = usePathname();
  const folderId = useSearchParams().get("folder");
  const heading = useId();
  const tree = useMemo(() => snapshot ? projectChatTree(snapshot.items, snapshot.customer.id, locale) : null, [snapshot, locale]);
  const linked = linkedItemId(path, folderId);
  if (!snapshot || !tree?.roots.length || error === "forbidden" || error === "session") return null;
  const activeId = path === "/workspace/chat" ? project?.id ?? null : linked;
  const customer = snapshot.customer.id;
  const openPath = openChatPath(tree.nodes, project?.id ?? null, linked);
  const route = JSON.stringify([path, project?.id, folderId]);
  const labels = chatCatalogCopy[locale];
  return <nav className={styles.tree} aria-labelledby={heading} data-project-chats="">
    <h2 id={heading}>{title}</h2>
    <ul className={styles.roots}>
      {tree.roots.map(node => <Branch key={customer + "/" + node.id} node={node}
        context={{ customer, project: node.id, activeId: node.id === project?.id ? activeId : null,
          route, openPath, labels, onNavigate }}/>)}
    </ul>
  </nav>;
}
