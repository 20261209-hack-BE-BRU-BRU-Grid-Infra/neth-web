"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";
import { Icon } from "neth-web-ui-components";
import { briefCopy } from "../briefs/copy";
import { chatCatalogCopy } from "../conversations/catalog/copy";
import { usePreferences } from "../preferences/Preferences";
import { useWorkspaceScope } from "../scope/WorkspaceScope";
import { linkedItemId } from "../scope/selection";
import { chatBranchHref, openChatPath, projectChatTree, type ChatBranch } from "./projectChatTree";
import { navigation } from "./workspaceNav";
import styles from "./ProjectChatsStyles.module.css";

type BranchContext = {
  customer: string;
  project: string;
  activeId: string | null;
  route: string;
  openPath: ReadonlySet<string>;
  labels: Record<ChatBranch["kind"], string>;
  running: ReadonlySet<string>;
  onNavigate?: () => void;
};

function Branch({ node, context }: { node: ChatBranch; context: BranchContext }) {
  const id = useId();
  const [choice, setChoice] = useState<{ route: string; open: boolean } | null>(null);
  const onPath = context.openPath.has(node.id);
  const open = choice && (choice.route === context.route || !onPath) ? choice.open : onPath;
  const expandable = node.children.length > 0;
  const link = chatBranchHref(node, context.customer, context.project);
  const label = context.labels[node.kind] + " · " + node.title;
  const icon = node.kind === "brief" ? "evidence" : node.kind;
  const busy = node.kind === "chat" && context.running.has(node.id);
  return <li data-kind={node.kind}>
    <div className={styles.row}>
      {expandable && <button type="button" className={styles.disclosure}
        aria-label={label} title={label} aria-expanded={open} aria-controls={id}
        onClick={() => setChoice({ route: context.route, open: !open })}>
        <Icon name={icon} size={17}/><Icon name={open ? "chevron-down" : "chevron-right"} size={15}/>
      </button>}
      <Link href={link} prefetch={false} onNavigate={context.onNavigate} title={label} aria-label={label} className={styles.link}
        aria-current={context.activeId === node.id ? "page" : undefined} aria-busy={busy || undefined}>
        {!expandable && <span className={styles.itemIcon}>
          {busy ? <span className={styles.spinner}/> : node.kind !== "chat" && <Icon name={icon} size={17}/>}
        </span>}
        <bdi>{node.title}</bdi>
      </Link>
    </div>
    {expandable && <ul id={id} className={styles.children} hidden={!open}>
      {open && node.children.map(child => <Branch key={child.id} node={child} context={context}/>)}
    </ul>}
  </li>;
}

export function ProjectChats({ title, onNavigate }: { title: string; onNavigate?: () => void }) {
  const { snapshot, project, chats, error, href } = useWorkspaceScope();
  const { locale } = usePreferences();
  const path = usePathname();
  const query = useSearchParams();
  const folderId = query.get("folder");
  const room = path === "/workspace/chat" && query.get("view") !== "library" ? query.get("room") ?? chats[0]?.id : null;
  const heading = useId();
  const [running, setRunning] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    function onBusy(event: Event) {
      if (!(event instanceof CustomEvent)) return;
      const detail = event.detail;
      if (!detail || typeof detail.chatId !== "string" || typeof detail.running !== "boolean") return;
      setRunning(previous => {
        if (previous.has(detail.chatId) === detail.running) return previous;
        const next = new Set(previous);
        if (detail.running) next.add(detail.chatId);
        else next.delete(detail.chatId);
        return next;
      });
    }
    window.addEventListener("neth:chat-busy", onBusy);
    return () => window.removeEventListener("neth:chat-busy", onBusy);
  }, []);
  const tree = useMemo(() => snapshot ? projectChatTree(snapshot.items, snapshot.customer.id, locale) : null, [snapshot, locale]);
  const linked = linkedItemId(path, folderId) ?? room ?? null;
  if (!snapshot || !tree?.roots.length || error === "forbidden" || error === "session") return null;
  const activeId = linked ?? (path === "/workspace/chat" ? project?.id ?? null : null);
  const customer = snapshot.customer.id;
  const openPath = openChatPath(tree.nodes, project?.id ?? null, linked);
  const route = JSON.stringify([path, project?.id, linked]);
  const copy = chatCatalogCopy[locale];
  const canCreate = snapshot.customer.role === "owner" || snapshot.customer.role === "editor";
  const labels = { project: copy.project, folder: copy.folder, brief: briefCopy[locale].brief, chat: navigation[locale].chat };
  return <nav className={styles.tree} aria-labelledby={heading} data-project-chats="">
    <div className={styles.heading}>
      <h2 id={heading}>{title}</h2>
      {project && canCreate && <Link href={href("/workspace/chat", {view:"library", new:"chat"})}
        onNavigate={onNavigate} className={styles.add} title={copy.newChat} aria-label={copy.newChat}><Icon name="plus" size={15}/></Link>}
    </div>
    <ul className={styles.roots}>
      {tree.roots.map(node => <Branch key={customer + "/" + node.id} node={node}
        context={{ customer, project: node.id, activeId: node.id === project?.id ? activeId : null,
          route, openPath, labels, running, onNavigate }}/>)}
    </ul>
  </nav>;
}
