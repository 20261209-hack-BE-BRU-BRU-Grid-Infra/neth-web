"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchDocument, WorkspaceRequestError } from "@/features/scope/client";
import type { WorkspaceItem } from "@/features/scope/types";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { mergeProjectMaterials, readProjectMaterials, withProjectMaterials, type ProjectMaterials } from "./projectMaterials";

type Snapshot = { item: WorkspaceItem; materials: ProjectMaterials };
type Phase = "loading" | "ready" | "failed" | "saving" | "conflict" | "reloading";

function decode(item: WorkspaceItem | undefined): Snapshot {
  if (item?.kind !== "project") throw new WorkspaceRequestError(502);
  return { item, materials: readProjectMaterials(item.body) };
}

export function useProjectMaterials({ customer_id: customerId, id }: WorkspaceItem) {
  const { command } = useWorkspaceScope();
  const [base, setBase] = useState<Snapshot | null>(null);
  const [draft, setDraft] = useState<ProjectMaterials | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [error, setError] = useState<unknown>(null);
  const lifetime = useRef<AbortController | null>(null);
  const running = useRef(false);
  const dirty = !!base && JSON.stringify(draft) !== JSON.stringify(base.materials);

  const read = useCallback(async (signal: AbortSignal) =>
    decode(await fetchDocument(customerId, id, signal)), [customerId, id]);

  function accept(snapshot: Snapshot, next = snapshot.materials) {
    setBase(snapshot);
    setDraft(next);
    setError(null);
    setPhase("ready");
  }

  useEffect(() => {
    const controller = new AbortController();
    lifetime.current = controller;
    running.current = false;
    setBase(null);
    setDraft(null);
    setError(null);
    setPhase("loading");
    read(controller.signal).then(snapshot => {
      if (!controller.signal.aborted) accept(snapshot);
    }).catch(cause => {
      if (!controller.signal.aborted) { setError(cause); setPhase("failed"); }
    });
    return () => controller.abort();
  }, [read]);

  async function reload(keepEdits: boolean) {
    const signal = lifetime.current?.signal;
    if (!signal || signal.aborted || running.current || (phase !== "failed" && phase !== "conflict")) return;
    running.current = true;
    setPhase("reloading");
    setError(null);
    try {
      const latest = await read(signal);
      if (signal.aborted) return;
      accept(latest, keepEdits && base && draft
        ? mergeProjectMaterials(base.materials, draft, latest.materials) : latest.materials);
    } catch (cause) {
      if (!signal.aborted) { setError(cause); setPhase(phase); }
    } finally {
      if (!signal.aborted) running.current = false;
    }
  }

  async function save(): Promise<boolean> {
    const signal = lifetime.current?.signal;
    if (!signal || signal.aborted || running.current || phase !== "ready" || !base || !draft) return false;
    if (!dirty) return true;
    running.current = true;
    setPhase("saving");
    setError(null);
    try {
      const body = withProjectMaterials(base.item.body, draft);
      const result = await command({ action: "update_item", customer_id: customerId, id, revision: base.item.revision, body });
      if (signal.aborted) return false;
      accept(decode(result.item));
      return true;
    } catch (cause) {
      if (!signal.aborted) {
        setError(cause);
        setPhase(cause instanceof WorkspaceRequestError && cause.status === 409 ? "conflict" : "ready");
      }
      return false;
    } finally {
      if (!signal.aborted) running.current = false;
    }
  }

  return { draft, setDraft, title: base?.item.title, phase, error, dirty, reload, save };
}
