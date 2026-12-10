"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { NethChat } from "neth-web-ui-chat";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceItem } from "@/features/scope/types";
import { ArtifactNotes } from "./ArtifactNotes";
import { BriefEvidence } from "./BriefEvidence";
import { briefCopy } from "./copy";
import { readAdditionalPresentationSources, readPresentationSlides } from "./evidence";
import { PresentationViewer } from "./PresentationViewer";
import s from "./Briefs.module.css";

type ArtifactKind = "brief" | "presentation";

export function ArtifactDetail({ id, kind }: { id: string; kind: ArtifactKind }) {
  const { locale } = usePreferences();
  const t = briefCopy[locale];
  const { snapshot, customer, project, documents, loading, error, refresh, href } = useWorkspaceScope();
  const indexLabel = kind === "brief" ? t.allBriefs : t.allDecks;
  const metadata = documents.find(row => row.id === id && row.kind === kind && row.customer_id === customer?.id);

  if (!snapshot || !customer || !project || !metadata) {
    const pending = loading && !error;
    const message = error ? t.unavailable : pending ? t.loading : !project ? t.selectProject : t.notFound;
    return <section className={s.page} aria-busy={pending}>
      <h1>{kind === "brief" ? t.brief : t.presentation}</h1>
      <p role={error ? "alert" : "status"}>{message}</p>
      {error && <button className={s.secondaryButton} onClick={() => { void refresh().catch(() => undefined); }}>{t.retry}</button>}
      {!pending && <Link className={s.textLink} href={href(!project ? "/workspace/projects" : `/workspace/${kind}s`)}>
        <Icon name="arrow-left" size={16} />{!project ? t.chooseProject : indexLabel}
      </Link>}
    </section>;
  }

  return <ScopedDocument key={`${snapshot.actor}/${customer.id}/${project.id}/${id}`} metadata={metadata}
    kind={kind} project={project} actor={snapshot.actor} />;
}

function ScopedDocument({ metadata, kind, project, actor }: {
  metadata: WorkspaceItem; kind: ArtifactKind; project: WorkspaceItem; actor: string;
}) {
  const { locale } = usePreferences();
  const { readDocument, command, href, folders, chats, documents, error, refresh } = useWorkspaceScope();
  const router = useRouter();
  const t = briefCopy[locale];
  const [item, setItem] = useState<WorkspaceItem | null>(null);
  const [readError, setReadError] = useState(false);
  const [creation, setCreation] = useState<"idle" | "pending" | "error">("idle");
  const [openChatId, setOpenChatId] = useState<string | null>(null);
  const panelId = useId();
  const creationId = useRef<string | null>(null);
  const generating = useRef(false);
  const alive = useRef(false);
  const currentRead = useRef<AbortController | null>(null);
  const { id, customer_id: customerId, revision } = metadata;

  const accept = useCallback((full: WorkspaceItem) => {
    if (full.id !== id || full.kind !== kind || full.customer_id !== customerId) {
      throw new Error("Unexpected document identity");
    }
    if (alive.current) {
      setReadError(false);
      setItem(previous => previous && previous.revision > full.revision ? previous : full);
    }
  }, [id, kind, customerId]);

  const reload = useCallback(async () => {
    currentRead.current?.abort();
    const controller = new AbortController();
    currentRead.current = controller;
    try {
      const full = await readDocument(id, controller.signal);
      if (!controller.signal.aborted) accept(full);
    } catch (failure) {
      if (!controller.signal.aborted && alive.current) {
        const status = failure && typeof failure === "object" && "status" in failure ? failure.status : null;
        if (status === 401 || status === 403 || status === 404) setItem(null);
        setReadError(true);
      }
    }
  }, [id, readDocument, accept]);

  useEffect(() => {
    alive.current = true;
    void reload();
    return () => {
      alive.current = false;
      currentRead.current?.abort();
    };
  }, [reload, revision]);

  async function generate() {
    if (!item || generating.current) return;
    generating.current = true;
    setCreation("pending");
    const requestedId = creationId.current ?? crypto.randomUUID();
    creationId.current = requestedId;
    try {
      const result = await command({
        action: "create_presentation", customer_id: customerId, brief_id: item.id, parent_id: item.id,
        id: requestedId, title: item.title,
      });
      const deck = result.item;
      if (!deck || deck.id !== requestedId || deck.kind !== "presentation" || deck.customer_id !== customerId) {
        throw new Error("Missing generated presentation");
      }
      if (alive.current) router.push(href(`/workspace/presentations/${requestedId}`));
    } catch {
      // A dropped response can follow a successful write. Reopen that same deck on retry.
      try {
        const existing = await readDocument(requestedId);
        if (existing.kind !== "presentation" || existing.body.brief_id !== id) throw new Error("Unrelated presentation");
        if (alive.current) router.push(href(`/workspace/presentations/${requestedId}`));
      } catch {
        if (alive.current) setCreation("error");
      }
    } finally {
      generating.current = false;
    }
  }

  const inProject = item && (item.parent_id === project.id || folders.some(folder => folder.id === item.parent_id)
    || (kind === "presentation" && documents.some(doc => doc.kind === "brief" && doc.id === item.parent_id)));
  const indexLabel = kind === "brief" ? t.allBriefs : t.allDecks;
  const typeLabel = kind === "brief" ? t.brief : t.presentation;
  if (!item || !inProject) {
    return <section className={s.page} aria-busy={!readError && !item}>
      <Link className={s.textLink} href={href(`/workspace/${kind}s`)}><Icon name="arrow-left" size={16}/>{indexLabel}</Link>
      <h1>{typeLabel}</h1>
      <p role={readError ? "alert" : "status"}>{readError ? t.unavailable : item ? t.notFound : t.loading}</p>
      {readError && <button className={s.secondaryButton} onClick={() => { void reload(); }}>{t.retry}</button>}
    </section>;
  }

  const sourceChat = chats.find(chat => chat.id === item.body.chat_id);
  const chatOpen = !!sourceChat && sourceChat.id === openChatId;
  const sourceBrief = documents.find(row => row.kind === "brief" && row.id === item.body.brief_id);
  const relatedDecks = kind === "brief" ? documents.filter(row => row.kind === "presentation" && row.parent_id === id) : [];
  const slides = kind === "presentation" ? readPresentationSlides(item.body) : [];
  const copiedRevision = typeof item.body.brief_revision === "number" ? item.body.brief_revision : null;
  const stale = sourceBrief && copiedRevision !== null && sourceBrief.revision > copiedRevision;
  const sourceTitle = typeof item.body.brief_title === "string" ? item.body.brief_title : sourceBrief?.title;
  return <article className={s.page} data-artifact-kind={kind} data-artifact-id={id}>
    <nav aria-label={t.projectLibrary} className={s.breadcrumbs}>
      <Link className={s.textLink} href={href(`/workspace/${kind}s`)}><Icon name="arrow-left" size={16}/>{indexLabel}</Link>
      <span aria-hidden="true">/</span><span>{project.title}</span>
    </nav>
    {(readError || error) && <div role="alert" className={s.readError}><p>{t.unavailable}</p>
      <button className={s.secondaryButton} onClick={() => {
        if (error) void refresh().catch(() => undefined);
        if (readError) void reload();
      }}>{t.retry}</button>
    </div>}
    <header className={s.documentHeader}>
      <div className={s.headerText}>
        <p className={s.eyebrow}><Icon name={kind === "brief" ? "evidence" : "play"} size={16}/>{typeLabel}</p>
        <h1>{item.title}</h1>
        <div className={s.metadata}>
          <span><Icon name="layers" size={15}/>{t.revision} {item.revision}</span>
          {item.body.requires_review === true && <span className={s.review}><Icon name="alert" size={15}/>{t.reviewRequired}</span>}
        </div>
      </div>
      <div className={s.headerActions}>
        {kind === "brief" && <><button type="button" className={s.primaryButton} data-action="generate-presentation"
          disabled={creation === "pending"} onClick={() => { void generate(); }}>
          <Icon name="play" size={17}/>{creation === "pending" ? t.creating : t.saveDeck}
        </button>
        <Link className={s.secondaryButton} href={href("/workspace/canvas", {brief: id})}><Icon name="network" size={17}/>{t.openCanvas}</Link></>}
        {sourceChat && <button type="button" className={s.secondaryButton} data-action="toggle-source-chat"
          aria-expanded={chatOpen} aria-controls={panelId} onClick={() => setOpenChatId(chatOpen ? null : sourceChat.id)}>
          <Icon name={chatOpen ? "close" : "chat"} size={17}/>{chatOpen ? t.closeSourceChat : t.openSourceChat}
        </button>}
        {creation === "error" && <p className={s.messageError} role="alert">{t.saveFailed}</p>}
      </div>
    </header>
    {relatedDecks.length > 0 && <nav aria-label={t.presentations} className={s.relatedDecks}>
      <h2>{t.presentations}</h2>
      <ul className={s.libraryList}>{relatedDecks.map(deck => <li key={deck.id}>
        <Link className={s.libraryLink} href={href(`/workspace/presentations/${deck.id}`)} data-artifact-id={deck.id}>
          <span className={s.libraryIcon}><Icon name="play" size={18}/></span>
          <span className={s.libraryItem}><strong>{deck.title}</strong><small>{t.revision} {deck.revision}</small></span>
          <Icon name="chevron-right" size={16}/>
        </Link>
      </li>)}</ul>
    </nav>}
    <div className={s.readingSurface} data-chat-open={chatOpen}>
      {sourceChat && <aside id={panelId} className={s.chatPanel} hidden={!chatOpen} aria-label={t.sourceChat} data-source-chat={sourceChat.id}>
        {chatOpen && <NethChat key={sourceChat.id} chatId={sourceChat.id} chatTitle={sourceChat.title} Icon={Icon}
          headingLevel={2} locale={locale} draftScope={JSON.stringify([actor, customerId, sourceChat.id, "artifact", id])}/>}
      </aside>}
      <div className={s.documentContent}>
    {kind === "brief" ? <BriefEvidence body={item.body} locale={locale}/> : <>
      {sourceTitle && <div className={s.origin}>
        <Icon name="evidence" size={20}/><div><small>{t.sourceBrief}{copiedRevision !== null && ` · ${t.revision} ${copiedRevision}`}</small>
          {sourceBrief ? <Link href={href(`/workspace/briefs/${sourceBrief.id}`)}>{sourceTitle}</Link> : <span>{sourceTitle}</span>}
          {stale && <p>{t.newerDeck}</p>}
        </div>
      </div>}
      <PresentationViewer title={item.title} locale={locale} slides={slides}
        additionalSources={readAdditionalPresentationSources(item.body, slides)}/>
    </>}
    <ArtifactNotes item={item} locale={locale} onSaved={accept} onConflict={reload}/>
    {sourceChat && <Link className={s.origin} href={href(`/workspace/chat/${sourceChat.id}`)}>
      <Icon name="chat" size={21}/><div><small>{t.sourceChat}</small><strong>{sourceChat.title}</strong></div><Icon name="arrow-right" size={18}/>
    </Link>}
      </div>
    </div>
  </article>;
}
