"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Button, Icon, Select } from "neth-web-ui-components";
import type { Locale } from "@/features/preferences/locale";
import { CreateChat } from "./CreateChat";
import { chatCatalogCopy } from "./copy";
import styles from "./ChatCatalog.module.css";

type NamedItem = { id: string; name: string };
type CatalogChat = NamedItem & { folderId: string | null; updatedAt?: string | null };

export type ChatCatalogProps = {
  locale: Locale;
  customerId: string;
  projectId: string | null;
  projects: readonly NamedItem[];
  folders: readonly NamedItem[];
  chats: readonly CatalogChat[];
  canCreate: boolean;
  creating: boolean;
  onCreatingChange: (open: boolean) => void;
  onSelectProject: (id: string) => void;
  onCreate: (name: string, folderId: string | null) => Promise<void>;
};

// Folder IDs come from the workspace store as UUIDs.
const unfiled = "unfiled";

export function ChatCatalog(props: ChatCatalogProps) {
  return <ProjectLibrary key={JSON.stringify([props.customerId, props.projectId])} {...props}/>;
}

function ProjectLibrary({ locale, customerId, projectId, projects, folders, chats, canCreate, creating, onCreatingChange, onSelectProject, onCreate }: ChatCatalogProps) {
  const copy = chatCatalogCopy[locale];
  const sectionId = useId();
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState("");
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (!creating && restoreFocus.current) {
      restoreFocus.current = false;
      document.getElementById(sectionId + "-new")?.focus();
    }
  }, [creating, sectionId]);
  const folderOptions = folders.map(item => ({ value: item.id, label: item.name }));
  const folderNames = new Map(folders.map(item => [item.id, item.name]));
  const filter = folder === unfiled || folderNames.has(folder) ? folder : "";
  const match = query.trim().normalize("NFC").toLocaleLowerCase(locale);
  const filtered = chats.filter(chat =>
    (!filter || filter === (chat.folderId ?? unfiled)) &&
    chat.name.normalize("NFC").toLocaleLowerCase(locale).includes(match)
  );
  const context = new URLSearchParams({ customer: customerId, project: projectId ?? "" });
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });

  return <section className={styles.catalog} aria-labelledby={sectionId}>
    <header className={styles.header}>
      <h2 id={sectionId}>{copy.title}</h2>
      {canCreate && projectId && <Button id={sectionId + "-new"} variant="secondary" aria-expanded={creating}
        aria-controls={creating ? sectionId + "-create" : undefined} onClick={() => onCreatingChange(true)} disabled={creating}>
        <Icon name="plus"/>{copy.newChat}
      </Button>}
    </header>
    <div className={styles.tools}>
      <div className={styles.field}>
        <Select label={copy.project} caption={copy.project} value={projectId ?? ""} placeholder={copy.selectProject}
          options={projects.map(item => ({ value: item.id, label: item.name }))} onChange={onSelectProject}/>
      </div>
      {projectId && <>
        <div className={styles.field}>
          <Select label={copy.folder} caption={copy.folder} value={filter} onChange={setFolder}
            options={[{ value: "", label: copy.allFolders }, { value: unfiled, label: copy.noFolder }, ...folderOptions]}/>
        </div>
        <label className={styles.field}>{copy.search}
          <span className={styles.searchBox}><Icon name="search"/>
            <input type="search" value={query} onChange={event => setQuery(event.target.value)}/>
          </span>
        </label>
      </>}
    </div>
    {creating && canCreate && projectId && <CreateChat id={sectionId + "-create"} locale={locale} folders={folders}
      initialFolder={folderNames.has(filter) ? filter : ""} onCreate={onCreate} onClose={() => {
        restoreFocus.current = true;
        onCreatingChange(false);
      }}/>}
    {projectId && (filtered.length ? <ul className={styles.list}>
      {filtered.map(chat => {
        const timestamp = chat.updatedAt ? Date.parse(chat.updatedAt) : NaN;
        return <li key={chat.id}>
          <Link className={styles.row} href={`/workspace/chat/${encodeURIComponent(chat.id)}?${context}`}>
            <span className={styles.chatIcon}><Icon name="chat"/></span>
            <span className={styles.details}>
              <strong>{chat.name}</strong>
              <span className={styles.meta}>
                <span>{chat.folderId ? folderNames.get(chat.folderId) : copy.noFolder}</span>
                {Number.isFinite(timestamp) && <time dateTime={chat.updatedAt ?? undefined}>{dateFormat.format(timestamp)}</time>}
              </span>
            </span>
            <Icon name="chevron-right"/>
          </Link>
        </li>;
      })}
    </ul> : <div className={styles.empty}>
      <p role="status">{chats.length ? copy.noMatches : copy.noChats}</p>
      {(filter || match) && <Button variant="secondary" onClick={() => { setFolder(""); setQuery(""); }}>{copy.clearFilters}</Button>}
    </div>)}
  </section>;
}
