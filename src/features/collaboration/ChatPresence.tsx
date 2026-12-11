"use client";

import type { ReactNode } from "react";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { useRoomPresence } from "./useRoomPresence";
import styles from "./Presence.module.css";

const typingCopy = { en:"is typing", es:"está escribiendo", de:"schreibt", fr:"écrit", it:"sta scrivendo" };

export function ChatPresence({chatId, children}: {chatId:string; children:ReactNode}) {
  const {snapshot, chats} = useWorkspaceScope();
  const {locale} = usePreferences();
  const current = snapshot && chats.some(chat => chat.id === chatId);
  const {peers, track, leave} = useRoomPresence({
    customer:current ? snapshot.customer.id : "", actor:current ? snapshot.actor : "", id:chatId, surface:"chat",
  });

  return <div className={styles.chat} onInputCapture={event => {
    const field = event.target;
    if (!(field instanceof HTMLTextAreaElement) || !field.matches("[data-neth-chat] textarea[aria-label][aria-describedby]")) return;
    if (field.value.trim()) track({activity:"typing"}); else leave();
  }} onBlurCapture={event => {
    if (event.target instanceof HTMLTextAreaElement) leave();
  }} onKeyDownCapture={event => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing
      && event.target instanceof HTMLTextAreaElement) leave();
  }}>
    {children}
    <div role="status" aria-live="polite" aria-atomic="true" className={styles.typing}>
      {peers.map(person => <span data-chat-typing="" data-actor={person.actor} key={person.actor}>
        <bdi>{person.label}</bdi> {typingCopy[locale]} <code title={person.actor}>#{person.actor.slice(0,8)}</code>
      </span>)}
    </div>
  </div>;
}
