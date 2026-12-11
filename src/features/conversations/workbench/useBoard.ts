"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WorkspaceRequestError } from "@/features/scope/client";
import { joinTurns, parsePage, type BoardPage } from "./model";

type Problem = "unavailable" | "denied";
type Result = { page: BoardPage | null; problem?: Problem; olderProblem?: boolean; olderPending?: boolean };
const denied = (error: unknown) => error instanceof WorkspaceRequestError && [401, 403, 404].includes(error.status);

async function fetchPage(chatId: string, signal: AbortSignal, before?: number) {
  const query = new URLSearchParams({ chat_id: chatId });
  if (before !== undefined) query.set("before", String(before));
  const response = await fetch("/api/chat/tasks?" + query, {
    credentials: "same-origin", mode: "same-origin", cache: "no-store",
    signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
  });
  if (!response.ok) throw new WorkspaceRequestError(response.status);
  return parsePage(await response.json(), chatId);
}

export function useBoard(chatId: string) {
  const [state, setState] = useState<Result>({ page: null });
  const [reload, setReload] = useState(0);
  const [before, setBefore] = useState<number>();
  const last = useRef<BoardPage | null>(null);
  const generation = useRef(0);
  const [revoked, setRevoked] = useState(false);
  const revoke = useCallback(() => {
    ++generation.current;
    last.current = null;
    setRevoked(true); setBefore(undefined); setState({ page: null, problem: "denied" });
  }, []);
  const retry = useCallback(() => { setRevoked(false); setReload(count => count + 1); }, []);

  useEffect(() => {
    if (revoked) return;
    const permitted = generation.current;
    const controller = new AbortController();
    const active = () => !controller.signal.aborted && permitted === generation.current;
    let timer: ReturnType<typeof setTimeout>;
    let polling = false;
    let queued = false;
    const request = async () => {
      clearTimeout(timer);
      if (!active() || document.hidden) return;
      if (polling) { queued = true; return; }
      polling = true;
      try {
        const page = await fetchPage(chatId, controller.signal);
        if (!active()) return;
        const previous = last.current;
        if (previous && previous.cursor === page.cursor && previous.turns[0]?.id === page.turns[0]?.id) {
          setState(old => old.problem ? { ...old, problem: undefined } : old);
          return;
        }
        // Preserve explicitly loaded older pages when a new question moves the first page.
        if (previous && page.next !== null && page.turns.some(turn => previous.turns.some(old => old.id === turn.id))) {
          page.turns = joinTurns(page.turns, previous.turns);
          page.next = previous.next === null ? null : Math.min(page.next, previous.next);
        }
        last.current = page;
        setState(old => ({ ...old, page, problem: undefined }));
      } catch (error) {
        if (!active()) return;
        if (denied(error)) revoke();
        else setState(old => ({ ...old, problem: "unavailable" }));
      } finally {
        polling = false;
        if (active()) {
          const pending = last.current?.turns.some(turn => turn.status === "pending");
          timer = setTimeout(() => void request(), queued ? 150 : pending ? 1500 : 5000);
          queued = false;
        }
      }
    };
    const refresh = () => { void request(); };
    const onActivity = (event: Event) => {
      if (event instanceof CustomEvent && event.detail?.chatId === chatId) refresh();
    };
    void request();
    window.addEventListener("neth:market-changed", refresh);
    window.addEventListener("neth:chat-updated", onActivity);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer); controller.abort();
      window.removeEventListener("neth:market-changed", refresh);
      window.removeEventListener("neth:chat-updated", onActivity);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [chatId, reload, revoked, revoke]);

  useEffect(() => {
    if (before === undefined || revoked) return;
    const permitted = generation.current;
    const controller = new AbortController();
    const active = () => !controller.signal.aborted && permitted === generation.current;
    async function older() {
      setState(old => ({ ...old, olderPending: true, olderProblem: false }));
      try {
        const more = await fetchPage(chatId, controller.signal, before);
        if (!active() || !last.current || last.current.next !== before) return;
        const page = { ...last.current, turns: joinTurns(last.current.turns, more.turns), next: more.next };
        last.current = page;
        setState(old => ({ ...old, page, olderProblem: false }));
      } catch (error) {
        if (!active()) return;
        if (denied(error)) revoke();
        else setState(old => ({ ...old, olderProblem: true }));
      } finally {
        if (active()) { setBefore(undefined); setState(old => ({ ...old, olderPending: false })); }
      }
    }
    void older();
    return () => controller.abort();
  }, [chatId, before, revoked, revoke]);

  return { ...state, retry, loadEarlier: () => {
    if (last.current?.next && !state.olderPending) setBefore(last.current.next);
  } };
}
