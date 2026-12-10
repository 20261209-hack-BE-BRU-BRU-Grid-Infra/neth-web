import { fetchSnapshot, hasNewEvents, WorkspaceRequestError } from "./client";
import type { WorkspaceSnapshot } from "./types";

export type ScopeError = "session" | "forbidden" | "unavailable";
type ScopeState = { snapshot: WorkspaceSnapshot | null; error: ScopeError | null };
type BrowserEvents = { window: EventTarget; document: EventTarget & { visibilityState: string } };
const initial: ScopeState = { snapshot: null, error: null };
const pollInterval = 1500;
const membershipInterval = 30_000;

function classify(cause: unknown): ScopeError {
  if (cause instanceof WorkspaceRequestError) {
    if (cause.status === 401) return "session";
    if (cause.status === 403 || cause.status === 404) return "forbidden";
  }
  return "unavailable";
}

export class WorkspaceStore {
  private state: ScopeState = initial;
  private listeners = new Set<() => void>();
  private connection: AbortController | null = null;
  private sequence = 0;
  private lastSnapshotAt = 0;

  constructor(private selector: string | null) {}

  getState = () => this.state;
  serverState = () => initial;
  subscribe = (notify: () => void) => {
    this.listeners.add(notify);
    return () => { this.listeners.delete(notify); };
  };

  private publish(state: ScopeState) {
    this.state = state;
    for (const notify of this.listeners) notify();
  }

  private failure(cause: unknown) {
    const error = classify(cause);
    const shouldClear = error !== "unavailable" || (cause instanceof WorkspaceRequestError && cause.code === "invalid_workspace_response");
    if (shouldClear) this.sequence += 1;
    this.publish({ snapshot: shouldClear ? null : this.state.snapshot, error });
  }

  sessionExpired() {
    this.failure(new WorkspaceRequestError(401));
  }

  refresh = async () => {
    const signal = this.connection?.signal;
    if (!signal || signal.aborted) return;
    const attempt = ++this.sequence;
    try {
      const snapshot = await fetchSnapshot(this.selector, signal);
      if (signal.aborted || this.sequence !== attempt) return;
      this.lastSnapshotAt = Date.now();
      this.publish({ snapshot, error: null });
    } catch (cause) {
      if (!signal.aborted && this.sequence === attempt) this.failure(cause);
    }
  };

  start = (browser: BrowserEvents = { window, document }) => {
    const connection = new AbortController();
    this.connection = connection;
    let timer: ReturnType<typeof setTimeout>;
    let running = false;
    const check = async () => {
      if (running || connection.signal.aborted || browser.document.visibilityState === "hidden") return;
      const { snapshot, error } = this.state;
      if (error === "session" || error === "forbidden") return;
      running = true;
      try {
        if (!snapshot || error || Date.now() - this.lastSnapshotAt >= membershipInterval) {
          await this.refresh();
        } else {
          const changed = await hasNewEvents(snapshot.customer.id, snapshot.cursor, connection.signal);
          if (changed && !connection.signal.aborted && this.state.snapshot === snapshot) await this.refresh();
        }
      } catch (cause) {
        if (!connection.signal.aborted && this.state.snapshot === snapshot) this.failure(cause);
      } finally {
        running = false;
      }
    };
    const schedule = () => {
      timer = setTimeout(async () => {
        await check();
        if (!connection.signal.aborted) schedule();
      }, pollInterval);
    };
    const onReturn = () => {
      if (browser.document.visibilityState !== "hidden") void this.refresh();
    };
    void this.refresh();
    schedule();
    browser.window.addEventListener("focus", onReturn);
    browser.window.addEventListener("pageshow", onReturn);
    browser.document.addEventListener("visibilitychange", onReturn);
    return () => {
      connection.abort();
      clearTimeout(timer);
      browser.window.removeEventListener("focus", onReturn);
      browser.window.removeEventListener("pageshow", onReturn);
      browser.document.removeEventListener("visibilitychange", onReturn);
      this.connection = null;
    };
  };
}
