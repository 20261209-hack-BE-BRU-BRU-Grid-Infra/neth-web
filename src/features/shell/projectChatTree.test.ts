import assert from "node:assert/strict";
import { test } from "node:test";
import type { WorkspaceItem } from "../scope/types";
import { chatBranchHref, openChatPath, projectChatTree } from "./projectChatTree";

function row(id: string, kind: WorkspaceItem["kind"], parent_id: string | null, customer_id = "A"): WorkspaceItem {
  return { id, kind, parent_id, customer_id, title: id, revision: 1, updated_by: "owner", body: {} };
}

const rows = [
  row("P1", "project", null), row("P2", "project", null), row("folder", "folder", "P1"),
  row("nested", "folder", "folder"), row("Room 10", "chat", "nested"), row("Room 2", "chat", "nested"),
  row("Unfiled", "chat", "P1"), row("Remote", "chat", "P2"), row("Note", "brief", "folder"),
  row("Other tenant", "project", null, "B"), row("Other chat", "chat", "Other tenant", "B"),
  row("Crossed", "chat", "P1", "B"), row("Missing parent", "chat", "absent"),
  row("cycle1", "folder", "cycle2"), row("cycle2", "folder", "cycle1"),
];

test("left navigation retains folder ancestry, project-root chats, and same-customer boundaries", () => {
  const { roots } = projectChatTree(rows, "A", "en");
  assert.deepEqual(roots.map(item => item.id), ["P1", "P2"]);
  assert.deepEqual(roots[0].children.map(item => item.id), ["folder", "Unfiled"]);
  const nested = roots[0].children[0].children;
  assert.deepEqual(nested.map(item => item.id), ["nested"]);
  assert.deepEqual(nested[0].children.map(item => item.id), ["Room 2", "Room 10"]);
  assert.deepEqual(roots[1].children.map(item => item.id), ["Remote"]);
  assert.deepEqual(projectChatTree(rows, "B", "en").roots.map(item => item.id), ["Other tenant"]);
});

test("direct links open only the current project's ancestors and never follow a cycle", () => {
  const { nodes } = projectChatTree(rows, "A", "en");
  assert.deepEqual([...openChatPath(nodes, "P1", "Room 10")].sort(), ["P1", "folder", "nested"]);
  for (const id of ["Remote", "absent", "cycle1", "Other chat", "Unfiled", null]) {
    assert.deepEqual([...openChatPath(nodes, "P1", id)], ["P1"]);
  }
  assert.deepEqual([...openChatPath(nodes, null, "Room 10")], []);
});

test("the project, folder and room links target their own canonical scoped routes", () => {
  const { nodes } = projectChatTree(rows, "A", "en");
  assert.equal(chatBranchHref(nodes.get("P2")!, "A", "P1"), "/workspace/chat?customer=A&project=P2#project-chats");
  assert.equal(chatBranchHref(nodes.get("folder")!, "A", "P1"), "/workspace/folders?customer=A&project=P1&folder=folder");
  assert.equal(chatBranchHref(nodes.get("Room 2")!, "A", "P1"), "/workspace/chat/Room%202?customer=A&project=P1");
});
