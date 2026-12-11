"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Icon } from "neth-web-ui-components";
import { AgentNetwork } from "neth-web-ui-3d";
import { useSelectedMarketCountry } from "@/features/market-map/selectedCountry";
import type { Locale } from "@/features/preferences/locale";
import { boardCopy } from "./copy";
import { type AgentId, type BoardPage, type ToolTarget, isAgentId } from "./model";
import { involves, network } from "./network";
import { TaskItem } from "./TaskItem";
import styles from "./WorkBoard.module.css";

type Options = { chatId: string; locale: Locale; page: BoardPage; agentId?: string; writable: boolean;
  refresh: () => void; onOpen: (target: ToolTarget) => void };

function AgentForm({ chatId, agent, locale, busy, onSent, disabled }: {
  chatId: string; agent: AgentId; locale: Locale; busy: boolean; onSent: () => void; disabled: boolean;
}) {
  const t = boardCopy[locale];
  const selectedCountry = useSelectedMarketCountry();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [issue, setIssue] = useState<"sendFailed" | "denied" | "busy" | null>(null);
  const controller = useRef<AbortController | null>(null);
  const previous = useRef<{ message: string; locale: Locale; country?: string; id: string } | null>(null);
  useEffect(() => () => { controller.current?.abort(); controller.current = null; }, []);
  async function send() {
    const message = text.trim();
    if (!message || controller.current || disabled || busy) return;
    const run = new AbortController();
    controller.current = run;
    if (previous.current?.message !== message || previous.current.locale !== locale || previous.current.country !== selectedCountry) {
      previous.current = { message, locale, country: selectedCountry, id: crypto.randomUUID() };
    }
    setIssue(null); setSending(true);
    try {
      const response = await fetch("/api/chat/agents/" + agent + "/messages?" + new URLSearchParams({ chat_id: chatId }), {
        method: "POST", mode: "same-origin", credentials: "same-origin", cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_id: previous.current.id, text: message, locale, selected_country: selectedCountry }),
        signal: AbortSignal.any([run.signal, AbortSignal.timeout(25_000)]),
      });
      if (run.signal.aborted) return;
      if (!response.ok) {
        setIssue([401, 403, 404].includes(response.status) ? "denied" : response.status === 409 ? "busy" : "sendFailed");
        if (response.status === 401 || response.status === 403 || response.status === 404) onSent();
        return;
      }
      setText(""); previous.current = null; onSent();
    } catch { if (!run.signal.aborted) setIssue("sendFailed"); }
    finally { if (!run.signal.aborted) { controller.current = null; setSending(false); } }
  }
  return <form className={styles.form} data-editor-dirty={!!text.trim()} onSubmit={event => { event.preventDefault(); void send(); }}>
    <label>{t.agentQuestion}
      <textarea rows={2} value={text} maxLength={4000} disabled={disabled || sending}
        onChange={event => { setText(event.target.value); setIssue(null); }}/>
    </label>
    <div>{disabled ? <p>{t.noAgentAccess}</p> : busy ? <p>{t.busy}</p> : null}
      <Button variant="secondary" type="submit" disabled={disabled || busy || sending || !text.trim()}>
        <Icon name="send" size={16}/>{sending ? t.sending : t.send}
      </Button>
    </div>
    {issue && <p className={styles.problem} role="alert">{t[issue]}</p>}
  </form>;
}

export function AgentConversation({ chatId, locale, page, agentId, writable, refresh, onOpen }: Options) {
  const t = boardCopy[locale];
  const [picked, pick] = useState<string | null>(isAgentId(agentId) ? agentId : null);
  const { nodes, edges } = useMemo(() => network(page, locale), [page, locale]);
  const selected = nodes.find(node => node.id === picked) ?? nodes.find(node => node.kind === "agent");
  const agent = selected && isAgentId(selected.id) && page.agents.includes(selected.id) ? selected.id : undefined;
  const conversation = page.turns.filter(turn => involves(turn, selected));
  return <div className={styles.agentPanel}>
    <AgentNetwork nodes={nodes} edges={edges} selectedId={selected?.id} onSelect={pick} locale={locale}/>
    {page.agents.length > 0 && <label className={styles.selector}>{t.chooseAgent}
      <select value={agent ?? ""} onChange={event => pick(event.target.value)}>
        {!agent && <option value="" disabled>{selected?.label ?? t.chooseAgent}</option>}
        {page.agents.map(id => <option key={id} value={id}>{t.agentNames[id]}</option>)}
      </select>
    </label>}
    {agent && <AgentForm key={agent} chatId={chatId} agent={agent} locale={locale} disabled={!writable}
      busy={page.turns.some(turn => turn.status === "pending")} onSent={refresh}/>}
    {selected && <section className={styles.thread} aria-label={selected.label}>
      <h3>{selected.label}</h3>
      {conversation.length === 0 && <p className={styles.muted}>{t.emptyAgent}</p>}
      {conversation.map((task, index) => <TaskItem key={task.id} task={task} locale={locale} initialOpen={index === 0} onOpen={onOpen}/>)}
    </section>}
  </div>;
}
