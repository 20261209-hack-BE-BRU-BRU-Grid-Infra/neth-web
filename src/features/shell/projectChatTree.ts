import { scopeHref } from "../scope/selection";
import type { WorkspaceItem } from "../scope/types";
import type { Locale } from "../preferences/locale";

type BranchItem = Pick<WorkspaceItem, "id" | "title" | "parent_id" | "kind"> & {
  kind: "project" | "folder" | "chat" | "brief";
};

export type ChatBranch = BranchItem & { children: ChatBranch[] };

export function projectChatTree(items: readonly WorkspaceItem[], customer: string, locale: Locale) {
  const roots: ChatBranch[] = [];
  const nodes = new Map<string, ChatBranch>();
  for (const { id, kind, parent_id, title, customer_id } of items) {
    if (customer_id !== customer || (kind !== "project" && kind !== "folder" && kind !== "chat" && kind !== "brief")) continue;
    nodes.set(id, { id, kind, title, parent_id, children: [] });
  }
  for (const node of nodes.values()) {
    if (node.kind === "project") {
      if (node.parent_id === null) roots.push(node);
      continue;
    }
    const parent = node.parent_id && nodes.get(node.parent_id);
    if (parent && (parent.kind === "project" || parent.kind === "folder")) parent.children.push(node);
  }
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
  const compare = (a: ChatBranch, b: ChatBranch) =>
    Number(b.kind === "folder") - Number(a.kind === "folder") || collator.compare(a.title, b.title) || a.id.localeCompare(b.id);
  for (const node of nodes.values()) node.children.sort(compare);
  return { roots: roots.sort(compare), nodes };
}

export function openChatPath(nodes: ReadonlyMap<string, ChatBranch>, projectId: string | null, linkedId: string | null) {
  const project = projectId && nodes.get(projectId);
  if (!project || project.kind !== "project" || project.parent_id !== null) return new Set<string>();
  const path = new Set([project.id]);
  const seen = new Set<string>();
  let node = linkedId ? nodes.get(linkedId) : undefined;
  while (node && node.id !== project.id && !seen.has(node.id)) {
    seen.add(node.id);
    node = node.parent_id ? nodes.get(node.parent_id) : undefined;
    if (node && node.id !== project.id && node.kind !== "folder") return path;
  }
  if (node?.id === project.id) for (const id of seen) if (nodes.get(id)?.kind === "folder") path.add(id);
  return path;
}

export function chatBranchHref(node: ChatBranch, customer: string, project: string) {
  if (node.kind === "project") return scopeHref("/workspace/chat", customer, node.id, { view: "library" });
  if (node.kind === "folder") return scopeHref("/workspace/folders", customer, project, { folder: node.id });
  if (node.kind === "brief") return scopeHref("/workspace/briefs/" + encodeURIComponent(node.id), customer, project);
  return scopeHref("/workspace/chat/" + encodeURIComponent(node.id), customer, project);
}
