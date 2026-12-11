import type { WorkspaceItem } from "./types";

export function validWorkspaceTitle(value: string): boolean {
  const characters = Array.from(value.trim());
  if (characters.length === 0 || characters.length > 120) return false;
  return characters.every(character => {
    const code = character.codePointAt(0) as number;
    return code >= 32 && (code < 127 || code > 159) && (code < 0xd800 || code > 0xdfff);
  });
}

function ancestorProject(items: readonly WorkspaceItem[], leaf: WorkspaceItem | undefined) {
  const byId = new Map(items.map(item => [item.id, item]));
  const seen = new Set<string>();
  let ancestor = leaf;
  while (ancestor?.parent_id && !seen.has(ancestor.id)) {
    seen.add(ancestor.id);
    ancestor = byId.get(ancestor.parent_id);
  }
  return ancestor?.kind === "project" && ancestor.parent_id === null && ancestor.customer_id === leaf?.customer_id ? ancestor.id : null;
}

export function belongsToProject(items: readonly WorkspaceItem[], leaf: WorkspaceItem, projectId: string | null) {
  return projectId !== null && ancestorProject(items, leaf) === projectId;
}

export function projectItems(items: readonly WorkspaceItem[], requestedId: string | null, linkedId: string | null) {
  const projects = items.filter(item => item.kind === "project" && item.parent_id === null);
  const proposed = requestedId ?? (linkedId ? ancestorProject(items, items.find(item => item.id === linkedId)) : null);
  const project = proposed === null ? projects[0] ?? null : projects.find(item => item.id === proposed) ?? null;
  const children = new Map<string, WorkspaceItem[]>();
  for (const item of items) {
    if (!item.parent_id || item.customer_id !== project?.customer_id || item.kind === "project") continue;
    const siblings = children.get(item.parent_id);
    if (siblings) siblings.push(item);
    else children.set(item.parent_id, [item]);
  }
  const scoped: WorkspaceItem[] = [];
  if (project) {
    const queue = [project.id];
    const visited = new Set(queue);
    for (let offset = 0; offset < queue.length; offset += 1) {
      for (const item of children.get(queue[offset]) ?? []) {
        if (visited.has(item.id)) continue;
        visited.add(item.id);
        scoped.push(item);
        if (item.kind === "folder" || item.kind === "brief") queue.push(item.id);
      }
    }
  }
  return { project, projects, folders: scoped.filter(row => row.kind === "folder"),
    chats: scoped.filter(row => row.kind === "chat"),
    documents: scoped.filter(row => row.kind === "canvas" || row.kind === "brief" || row.kind === "presentation") };
}

export type WorkspaceLinkParams = Record<string, string | null | undefined>;

export function scopeHref(path: string, customer: string | null, project: string | null, params: WorkspaceLinkParams = {}) {
  const url = new URL(path, "https://workspace.invalid");
  if (url.origin !== "https://workspace.invalid" || !(url.pathname === "/workspace" || url.pathname.startsWith("/workspace/"))) {
    throw new Error("Expected a workspace path");
  }
  for (const [key, value] of Object.entries({ customer, project, ...params })) {
    if (value == null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  return url.pathname + url.search + url.hash;
}

// On a scope switch, an old document ID cannot identify a document in the new project.
export function collectionPath(path: string) {
  return path.replace(/^(\/workspace\/(?:briefs|chat|canvas|presentations|folders))\/[^/]+\/?$/, "$1");
}

export function linkedItemId(path: string, folder: string | null) {
  const match = /^\/workspace\/(?:briefs|chat|canvas|presentations|folders)\/([a-zA-Z0-9_-]+)\/?$/.exec(path);
  return match?.[1] ?? (path === "/workspace/folders" ? folder : null);
}

// A tool switch keeps the room's in-flight reads and writes. Links to a different room or tenant invalidate them.
export function workspaceAccessLocation(path: string, search: string, catalogRoom?: string) {
  const query = new URLSearchParams(search);
  if (/^\/workspace\/chat(?:\/[^/]+)?\/?$/.test(path)) {
    for (const key of ["tool", "artifact", "country", "agent", "sourceBrief"]) query.delete(key);
    if (path === "/workspace/chat" && catalogRoom && !query.has("room")) query.set("room", catalogRoom);
    query.sort();
  }
  return path + "?" + query.toString();
}
