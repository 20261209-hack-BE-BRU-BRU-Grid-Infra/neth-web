import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchDocument, parseSnapshot, submitCommand, WorkspaceRequestError } from "./client";
import { belongsToProject, collectionPath, linkedItemId, projectItems, scopeHref, validWorkspaceTitle } from "./selection";
import { WorkspaceStore } from "./store";
import type { WorkspaceItem } from "./types";

const actor = "a".repeat(64);
const customer = { id: "customer-a", name: "Grid", country: "BE", role: "owner" };
function row(id: string, kind: WorkspaceItem["kind"], parent_id: string | null): WorkspaceItem {
  return { id, kind, parent_id, customer_id: customer.id, title: id, body: {}, revision: 1, updated_by: actor };
}
const items = [row("p1", "project", null), row("p2", "project", null), row("folder", "folder", "p2"),
  row("nested", "folder", "folder"), row("chat", "chat", "nested"), row("brief", "brief", "nested"),
  row("deck", "presentation", "brief"), row("canvas", "canvas", "p1")];
const data = { actor, customer, customers: [customer], members: [{ actor, role: "owner", label: "analyst.be" }], items, cursor: 2 };

test("project selection resolves nested documents and never falls back from an explicit unknown project", () => {
  const all = [...items, row("orphan", "chat", "absent"), row("cycle", "folder", "cycle")];
  assert.equal(projectItems(all, null, "deck").project?.id, "p2");
  assert.deepEqual(projectItems(all, "p2", null).documents.map(item => item.id), ["brief", "deck"]);
  assert.deepEqual(projectItems(all, "p1", "chat").chats, []);
  assert.equal(projectItems(all, "revoked", "brief").project, null);
  assert.equal(belongsToProject(all, all[6], "p1"), false);
  assert.equal(belongsToProject(all, all[6], "p2"), true);
  assert.equal(belongsToProject(all, all[all.length - 1], "p2"), false);
});

test("only same-origin workspace links retain scope, with old item IDs removed when switching", () => {
  assert.equal(scopeHref("/workspace/chat/chat", "customer-a", "p2"), "/workspace/chat/chat?customer=customer-a&project=p2");
  assert.equal(scopeHref("/workspace/folders", "customer-a", "p2", { project: null, folder: "sub/d" }),
    "/workspace/folders?customer=customer-a&folder=sub%2Fd");
  assert.equal(collectionPath("/workspace/briefs/old"), "/workspace/briefs");
  assert.equal(linkedItemId("/workspace/presentations/deck", null), "deck");
  assert.equal(linkedItemId("/workspace/folders", "sub"), "sub");
  for (const unsafe of ["//outside.invalid/workspace", "/login", "javascript:alert(1)"]) {
    assert.throws(() => scopeHref(unsafe, null, null));
  }
});

test("title bounds count Unicode scalars, allow trimmed names, and reject embedded controls", () => {
  assert.equal(validWorkspaceTitle(" 🛰 ".trim()), true);
  assert.equal(validWorkspaceTitle("  Sample  "), true);
  assert.equal(validWorkspaceTitle("🛰".repeat(120)), true);
  for (const value of ["", " ", "x\ny", "a\u0085b", "🛰".repeat(121), "\ud800"]) {
    assert.equal(validWorkspaceTitle(value), false);
  }
});

test("wrong customer, foreign documents, missing actor membership and duplicate identifiers are rejected", () => {
  const parsed = parseSnapshot(data, customer.id);
  assert.equal(parsed.members[0].label, "analyst.be");
  assert.equal(parsed.items.length, items.length);
  assert.throws(() => parseSnapshot(data, "different-customer"));
  for (const invalid of [
    { ...data, actor: "b".repeat(64) }, { ...data, customers: [] },
    { ...data, items: [...items, items[0]] }, { ...data, items: [{ ...items[0], customer_id: "another" }] },
  ]) assert.throws(() => parseSnapshot(invalid, null), WorkspaceRequestError);
});

test("commands inject authorized customer identity and reject conflicting client scope before any write", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async (input: unknown, init: RequestInit) => {
    assert.equal(input, "/api/workspace");
    assert.equal(init.credentials, "same-origin");
    assert.equal(init.cache, "no-store");
    assert.deepEqual(JSON.parse(String(init.body)), { action: "create_item", kind: "chat", id: "chat", parent_id: "nested", title: "Research", customer_id: customer.id });
    return Response.json({ item: items[4] });
  });
  const payload = { action: "create_item", kind: "chat", id: "chat", parent_id: "nested", title: "Research" } as const;
  await assert.rejects(submitCommand({ ...payload, customer_id: "other" }, customer.id), { status: 403 });
  assert.equal(fetch.mock.callCount(), 0);
  assert.equal((await submitCommand(payload, customer.id)).item?.id, "chat");
});

test("a document response must match both requested identity and customer", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ item: items[6] }));
  await assert.rejects(fetchDocument(customer.id, "brief"), { status: 502 });
  await assert.rejects(fetchDocument("other", "deck"), { status: 502 });
  assert.equal((await fetchDocument(customer.id, "deck")).kind, "presentation");
});

test("older in-flight snapshots cannot restore revoked access, and an explicit retry recovers", async t => {
  let finishSlow = (_response: Response) => {};
  const slow = new Promise<Response>(resolve => { finishSlow = resolve; });
  const responses = [slow, Promise.resolve(Response.json(data)), Promise.resolve(new Response(null, { status: 503 })),
    Promise.resolve(new Response(null, { status: 403 })), Promise.resolve(Response.json(data))];
  t.mock.method(globalThis, "fetch", async () => {
    const next = responses.shift();
    assert.ok(next);
    return next;
  });
  const store = new WorkspaceStore(customer.id);
  const stop = store.start({ window: new EventTarget(), document: Object.assign(new EventTarget(), { visibilityState: "visible" }) });
  try {
    await store.refresh();
    assert.equal(store.getState().snapshot?.actor, actor);
    await store.refresh();
    assert.equal(store.getState().snapshot?.customer.id, customer.id);
    assert.equal(store.getState().error, "unavailable");
    await store.refresh();
    assert.deepEqual(store.getState(), { snapshot: null, error: "forbidden" });
    finishSlow(Response.json(data));
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.deepEqual(store.getState(), { snapshot: null, error: "forbidden" });
    await store.refresh();
    assert.equal(store.getState().snapshot?.actor, actor);
    store.sessionExpired();
    assert.deepEqual(store.getState(), { snapshot: null, error: "session" });
  } finally {
    stop();
  }
});
