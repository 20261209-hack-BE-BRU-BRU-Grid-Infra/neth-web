"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { NethChat } from "neth-web-ui-chat";
import { Icon, Select } from "neth-web-ui-components";
import { ChatPresence } from "@/features/collaboration/ChatPresence";
import { MarketCountryProvider, useSelectedMarketCountry } from "@/features/market-map/selectedCountry";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceItem } from "@/features/scope/types";
import { buildBriefCommand, saveBrief, savedBriefId } from "./briefCommand";
import { conversationCopy } from "./copy";
import { ChatWorkbench } from "./tools/ChatWorkbench";

type ConversationProps = {
  actor: string;
  chat?: WorkspaceItem;
  documentId?: string;
};

export function WorkspaceConversation(props: ConversationProps) {
  return <MarketCountryProvider key={props.chat?.id ?? "personal"}>
    <Composer {...props}/>
  </MarketCountryProvider>;
}

function Composer({ actor, chat, documentId }: ConversationProps) {
  const scope = useWorkspaceScope();
  const { customer, project } = scope;
  const { locale } = usePreferences();
  const selectedCountry = useSelectedMarketCountry();
  const router = useRouter();
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => { live.current = false; };
  }, []);
  if (!customer) return null;

  const customerId = customer.id;
  const canEdit = customer.role === "owner" || customer.role === "editor";
  const title = chat?.title ?? conversationCopy[locale].personal;
  const draft = chat ? [actor, customerId, chat.id] : [actor, "personal"];
  if (documentId) draft.push("artifact", documentId);

  async function createBrief(answerId: string, prompt?: string) {
    if (!canEdit || !project) throw Error();
    const parentId = chat?.parent_id ?? project.id;
    const id = await savedBriefId(actor, customerId, parentId, chat?.id ?? null, answerId);
    const request = buildBriefCommand(id, answerId, customerId, parentId, title,
      chat ? { kind: "shared", chatId: chat.id, question: prompt } : { kind: "personal" }, locale);
    const saved = await saveBrief(request, scope.command, scope.readDocument);
    if (!live.current) return;
    if (chat) {
      window.dispatchEvent(new CustomEvent("neth:chat-tool", { detail: { chatId: chat.id, tool: "brief", artifact: saved } }));
    } else {
      router.push(scope.href("/workspace/briefs/" + saved, { project: project.id }));
    }
  }

  const composer = <NethChat locale={locale} Icon={Icon} Select={Select} headingLevel={documentId ? 2 : 1}
    chatId={chat?.id} chatTitle={title} readOnly={!canEdit && !!chat} selectedCountry={selectedCountry}
    draftScope={actor ? JSON.stringify(draft) : undefined} onCreateBrief={canEdit && project ? createBrief : undefined}/>;
  return <ChatWorkbench chatId={chat?.id} embedded={!!documentId}>
    {chat ? <ChatPresence chatId={chat.id}>{composer}</ChatPresence> : composer}
  </ChatWorkbench>;
}
