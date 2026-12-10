"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NethChat } from "neth-web-ui-chat";
import { Button, Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceCustomer, WorkspaceItem } from "@/features/scope/types";
import { ChatCatalog } from "./catalog/ChatCatalog";
import { buildBriefCommand, saveBrief, savedBriefId } from "./briefCommand";
import { conversationCopy } from "./copy";
import styles from "./Conversation.module.css";

export function ConversationPage({ requestedId }: { requestedId?: string }) {
  const scope = useWorkspaceScope();
  // The workspace shell renders the loading, sign-in and membership recovery screens.
  if (!scope.snapshot || !scope.customer || scope.error === "session" || scope.error === "forbidden") return null;
  return <Room key={JSON.stringify([scope.snapshot.actor, scope.customer.id, scope.project?.id, requestedId])}
    requestedId={requestedId} actor={scope.snapshot.actor} customer={scope.customer}/>;
}

function Room({ requestedId, actor, customer }: {
  requestedId?: string; actor: string; customer: WorkspaceCustomer;
}) {
  const scope = useWorkspaceScope();
  const { locale } = usePreferences();
  const t = conversationCopy[locale];
  const router = useRouter();
  const { project, folders, chats } = scope;
  // Keep the active composer attached to its original chat when another member creates or renames one.
  const [initialChat] = useState(chats[0]?.id);
  const chat = chats.find(item => item.id === (requestedId ?? initialChat));
  const personal = requestedId === "personal";
  const catalog = !requestedId;
  const canEdit = customer.role === "owner" || customer.role === "editor";
  const personalTitle = t.personal;
  const canSave = canEdit && !!project && (personal || !!chat);
  const destination = { project: project?.id ?? null };
  const libraryHref = scope.href("/workspace/chat", destination) + "#project-chats";
  const live = useRef(true);
  const pendingIds = useRef(new Map<string, string>());

  useEffect(() => {
    live.current = true;
    return () => { live.current = false; };
  }, []);

  // A retry after a lost response reuses the first write's ID.
  function writeId(key: string) {
    const previous = pendingIds.current.get(key);
    if (previous) return previous;
    const id = crypto.randomUUID();
    pendingIds.current.set(key, id);
    return id;
  }

  async function createChat(name: string, folderId: string | null) {
    if (!canEdit || !project || (folderId && !folders.some(folder => folder.id === folderId))) throw Error();
    const parentId = folderId ?? project.id;
    const key = JSON.stringify(["chat", parentId, name]);
    const result = await scope.command({
      action: "create_item", kind: "chat", customer_id: customer.id, id: writeId(key), parent_id: parentId, title: name,
    });
    if (result.item?.kind !== "chat" || result.item.customer_id !== customer.id) throw Error();
    if (live.current) router.push(scope.href("/workspace/chat/" + result.item.id, destination));
  }

  async function createBrief(answerId: string, prompt?: string) {
    if (!canSave || !project) throw Error();
    const parentId = chat?.parent_id ?? project.id;
    const id = await savedBriefId(actor, customer.id, parentId, chat?.id ?? null, answerId);
    const request = buildBriefCommand(
      id, answerId, customer.id, parentId, chat?.title ?? personalTitle,
      chat ? { kind: "shared", chatId: chat.id, question: prompt } : { kind: "personal" },
    );
    const saved = await saveBrief(request, scope.command, scope.readDocument);
    if (live.current) router.push(scope.href("/workspace/briefs/" + saved, destination));
  }

  const named = (item: WorkspaceItem) => ({ id: item.id, name: item.title });
  const missing = !personal && !!requestedId && !chat;
  const folder = chat && folders.find(item => item.id === chat.parent_id);
  const context = personal ? [t.private] : [customer.name, project?.title, folder?.title].filter(Boolean);

  return <div className={styles.page}>
    <header className={styles.context}>
      <ol className={styles.path}>
        {context.map((part, i) => <li key={i}>{i === 0 ? <Icon name={personal ? "user" : "layers"} size={16}/>
          : <Icon name="chevron-right" size={14}/>}<span>{part}</span></li>)}
      </ol>
      <div className={styles.links}>
        <Link href={catalog ? "#project-chats" : libraryHref}><Icon name="chat" size={16}/>{t.browse}</Link>
        {!personal && <Link href={scope.href("/workspace/chat/personal", destination)}><Icon name="user" size={16}/>{t.personal}</Link>}
      </div>
    </header>
    {scope.error === "unavailable" && <div className={styles.noticeBar}>
      <p role="status">{t.loadError}</p>
      <Button variant="ghost" onClick={() => void scope.refresh()}><Icon name="refresh"/>{t.retry}</Button>
    </div>}
    {missing && <section className={styles.status}>
      <h1>{t.chats}</h1><p role="alert">{t.missing}</p>
      <Button variant="secondary" onClick={() => void scope.refresh()}><Icon name="refresh"/>{t.retry}</Button>
    </section>}
    {personal && canSave && <p className={styles.notice}>{t.shareWith} <strong>{customer.name} / {project?.title}</strong>.</p>}
    {(personal || chat) && <NethChat key={chat?.id ?? "personal"} locale={locale} Icon={Icon} headingLevel={1}
      chatId={chat?.id} chatTitle={chat?.title ?? personalTitle} readOnly={!canEdit && !personal}
      draftScope={actor ? JSON.stringify(personal ? [actor, "personal"] : [actor, customer.id, chat?.id]) : undefined}
      onCreateBrief={canSave ? createBrief : undefined}/>}
    {catalog && <>
      {!chat && <h1>{t.chats}</h1>}
      <div className={styles.catalog} id="project-chats">
        <ChatCatalog locale={locale} customerId={customer.id} projectId={project?.id ?? null}
          projects={scope.projects.map(named)} folders={folders.map(named)}
          chats={chats.map(item => ({ ...named(item), folderId: item.parent_id === project?.id ? null : item.parent_id }))}
          canCreate={canEdit} onSelectProject={scope.selectProject} onCreate={createChat}/>
      </div>
      {!project && <Link href={scope.href("/workspace/projects")}>{t.projects}</Link>}
    </>}
  </div>;
}
