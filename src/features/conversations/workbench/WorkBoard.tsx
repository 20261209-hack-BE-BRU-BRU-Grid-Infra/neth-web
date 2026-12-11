"use client";

import { Button, Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { AgentConversation } from "./AgentConversation";
import { boardCopy } from "./copy";
import type { ToolTarget } from "./model";
import { TaskItem } from "./TaskItem";
import { useBoard } from "./useBoard";
import styles from "./WorkBoard.module.css";

interface Props { chatId: string; view: "tasks" | "agents"; agentId?: string }

export function WorkBoard(props: Props) {
  const scope = useWorkspaceScope();
  const { locale } = usePreferences();
  const t = boardCopy[locale];
  if (scope.loading) return <p role="status">{t.loading}</p>;
  if (!scope.snapshot && scope.error === "unavailable") return <div className={styles.notice}>
    <p role="alert">{t.unavailable}</p><Button variant="ghost" onClick={() => void scope.refresh()}>{t.retry}</Button>
  </div>;
  if (!scope.snapshot || !scope.customer || !scope.chats.some(chat => chat.id === props.chatId)
      || scope.error === "session" || scope.error === "forbidden") return <p role="alert">{t.denied}</p>;
  return <Board key={JSON.stringify([scope.snapshot.actor, scope.customer.id, props.chatId])} {...props}/>;
}

function Board({ chatId, view, agentId }: Props) {
  const { locale } = usePreferences();
  const { customer } = useWorkspaceScope();
  const t = boardCopy[locale];
  const { page, problem, olderProblem, olderPending, retry, loadEarlier } = useBoard(chatId);
  const onOpen = (target: ToolTarget) => window.dispatchEvent(new CustomEvent("neth:chat-tool", { detail: { chatId, ...target } }));
  const hasPending = page?.turns.some(turn => turn.status === "pending");
  return <section className={styles.board} aria-label={t[view]} data-workbench={view}>
    {!page && !problem && <p role="status" className={styles.muted}>{t.loading}</p>}
    {problem && <div className={styles.notice}><p role="alert">{t[problem]}</p>
      <Button variant="ghost" onClick={retry}><Icon name="refresh" size={16}/>{t.retry}</Button></div>}
    {view === "tasks" && page && (page.turns.length === 0 ? <p className={styles.empty}>{t.emptyTasks}</p>
      : (["pending", "completed", "failed", "cancelled"] as const).map(status => {
        const turns = page.turns.filter(turn => turn.status === status);
        if (!turns.length && status !== "pending") return null;
        return <section key={status} className={styles.group}><h3>{t.groups[status]} <span>{turns.length}</span></h3>
          {!turns.length && <p className={styles.muted}>{t.pendingEmpty}</p>}
          {turns.map(task => <TaskItem key={task.id} task={task} locale={locale} onOpen={onOpen}
            initialOpen={status === "pending" || (!hasPending && page.turns[0].id === task.id)}/>)}
        </section>;
      }))}
    {view === "agents" && page && <AgentConversation key={agentId} chatId={chatId} locale={locale} page={page} agentId={agentId}
      writable={customer?.role === "owner" || customer?.role === "editor"} onOpen={onOpen} refresh={retry}/>}
    {page?.next != null && <div className={styles.more}>
      {olderProblem && <p role="alert">{t.unavailableOlder}</p>}
      <Button variant="ghost" disabled={olderPending} onClick={loadEarlier}>{olderPending ? t.loading : t.older}</Button>
    </div>}
  </section>;
}
