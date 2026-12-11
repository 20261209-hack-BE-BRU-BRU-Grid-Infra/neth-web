"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  createContext, type ReactNode, useCallback, useContext, useEffect, useLayoutEffect,
  useMemo, useState, useSyncExternalStore,
} from "react";
import { fetchDocument, submitCommand, WorkspaceRequestError } from "./client";
import { belongsToProject, collectionPath, linkedItemId, projectItems, scopeHref, workspaceAccessLocation, type WorkspaceLinkParams } from "./selection";
import { type ScopeError, WorkspaceStore } from "./store";
import type {
  WorkspaceCommand, WorkspaceCommandResult, WorkspaceCustomer, WorkspaceItem, WorkspaceMember, WorkspaceSnapshot,
} from "./types";

type Scope = ReturnType<typeof projectItems> & {
  snapshot: WorkspaceSnapshot | null;
  customer: WorkspaceCustomer | null;
  customers: WorkspaceCustomer[];
  members: WorkspaceMember[];
  loading: boolean;
  error: ScopeError | null;
  selectCustomer: (id: string | null) => void;
  selectProject: (id: string | null) => void;
  refresh: () => Promise<void>;
  command: (payload: WorkspaceCommand) => Promise<WorkspaceCommandResult>;
  readDocument: (id: string, signal?: AbortSignal) => Promise<WorkspaceItem>;
  href: (path: string, params?: WorkspaceLinkParams) => string;
};

const Context = createContext<Scope | null>(null);

export function useWorkspaceScope() {
  const scope = useContext(Context);
  if (!scope) throw new Error("WorkspaceScopeProvider required");
  return scope;
}

export function WorkspaceScopeProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const query = useSearchParams();
  const router = useRouter();
  const selector = query.get("customer");
  const projectSelector = query.get("project");
  const linked = linkedItemId(path, query.get("folder")) ?? (path === "/workspace/chat" ? query.get("room") : null);
  const store = useMemo(() => new WorkspaceStore(selector), [selector]);
  const state = useSyncExternalStore(store.subscribe, store.getState, store.serverState);
  useEffect(store.start, [store]);

  const location = path + "?" + query.toString();
  const [switchingFrom, setSwitchingFrom] = useState<string | null>(null);
  const switching = switchingFrom === location;
  useEffect(() => { if (!switching) setSwitchingFrom(null); }, [switching]);
  const snapshot = switching ? null : state.snapshot;
  const selection = useMemo(() => projectItems(snapshot?.items ?? [], projectSelector, linked), [snapshot, projectSelector, linked]);
  const customerId = snapshot?.customer.id ?? null;
  const projectId = selection.project?.id ?? null;
  const actor = snapshot?.actor ?? null;
  const accessLocation = workspaceAccessLocation(path, query.toString(), selection.chats[0]?.id);

  // An operation started under a previous route must never publish its result into a new scope.
  const access = useMemo(() => ({ active: false, actor, customerId, projectId, location: accessLocation, store }),
    [actor, customerId, projectId, accessLocation, store]);
  useLayoutEffect(() => {
    access.active = true;
    return () => { access.active = false; };
  }, [access]);
  const requireAccess = useCallback(() => {
    const current = access.store.getState();
    if (current.error === "session") throw new WorkspaceRequestError(401);
    if (!access.active || !current.snapshot || current.snapshot.actor !== access.actor || current.snapshot.customer.id !== access.customerId) {
      throw new WorkspaceRequestError(403, "inactive_scope");
    }
    return current.snapshot;
  }, [access]);
  const href = useCallback((target: string, params?: WorkspaceLinkParams) =>
    scopeHref(target, customerId ?? selector, projectId ?? projectSelector, params),
  [customerId, selector, projectId, projectSelector]);
  function navigate(customer: string | null, project: string | null) {
    const inChatLibrary = path === "/workspace/chat" && query.get("view") === "library";
    const next = scopeHref(collectionPath(path), customer, project, inChatLibrary ? { view: "library" } : {});
    if (next === window.location.pathname + window.location.search) return;
    access.active = false;
    setSwitchingFrom(location);
    router.push(next, { scroll: false });
  }

  const command = useCallback(async (payload: WorkspaceCommand) => {
    const current = requireAccess();
    try {
      const result = await submitCommand(payload, current.customer.id);
      requireAccess();
      await store.refresh();
      requireAccess();
      return result;
    } catch (cause) {
      if (access.active && cause instanceof WorkspaceRequestError) {
        if (cause.status === 401) store.sessionExpired();
        if (cause.status === 403 || cause.status === 409) await store.refresh();
      }
      throw cause;
    }
  }, [access, requireAccess, store]);
  const readDocument = useCallback(async (id: string, signal?: AbortSignal) => {
    const current = requireAccess();
    try {
      const item = await fetchDocument(current.customer.id, id, signal);
      const latest = requireAccess();
      const activeProject = projectItems(latest.items, projectSelector, linked).project?.id ?? null;
      if (activeProject !== projectId || !belongsToProject(latest.items, item, projectId)) throw new WorkspaceRequestError(404, "outside_project");
      return item;
    } catch (cause) {
      if (access.active && cause instanceof WorkspaceRequestError) {
        if (cause.status === 401) store.sessionExpired();
        else if (cause.status === 403 || cause.status === 404) await store.refresh();
      }
      throw cause;
    }
  }, [access, linked, projectId, projectSelector, requireAccess, store]);

  const value: Scope = { ...selection, snapshot, customer: snapshot?.customer ?? null, customers: snapshot?.customers ?? [],
    members: snapshot?.members ?? [], loading: switching || (!state.snapshot && !state.error), error: switching ? null : state.error,
    selectCustomer: id => navigate(id, null), selectProject: id => navigate(customerId ?? selector, id),
    refresh: store.refresh, href, command, readDocument };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
