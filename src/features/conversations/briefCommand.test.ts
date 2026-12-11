import assert from "node:assert/strict";
import { test } from "node:test";
import type { WorkspaceItem } from "@/features/scope/types";
import { buildBriefCommand, saveBrief, savedBriefId } from "./briefCommand";

test("a shared brief references its stored answer and retains the chat's folder", () => {
  const request = buildBriefCommand("brief", "answer", "buyer", "cables", "Desk", {
    kind: "shared", chatId: "room", question: "  Which cable prices changed?\n\nAttached source\nprivate row",
  }, "es");
  assert.deepEqual(request, {
    action: "create_brief", id: "brief", answer_id: "answer", customer_id: "buyer",
    parent_id: "cables", chat_id: "room", title: "Which cable prices changed?", locale: "es",
  });
});

test("the editable title fits the storage limit even with astral codepoints", () => {
  const request = buildBriefCommand("brief", "answer", "buyer", "project", "Desk", {
    kind: "shared", chatId: "room", question: "🧭".repeat(121),
  });
  assert.equal(request.title, "🧭".repeat(119) + "…");
});

test("saving from personal history exposes only the selected answer reference", () => {
  const request = buildBriefCommand("brief", "answer", "buyer", "project", "Personal history", { kind: "personal" });
  assert.deepEqual(request, {
    action: "create_brief", id: "brief", answer_id: "answer", customer_id: "buyer",
    parent_id: "project", title: "Personal history",
  });
});

test("reloading or opening another tab preserves the RFC UUIDv5 for exactly one destination", async () => {
  const expected = "1bcf188c-124d-5970-aede-c26d08c13701";
  assert.equal(await savedBriefId("actor", "buyer", "folder", "chat", "answer"), expected);
  for (const identity of [
    ["member", "buyer", "folder", "chat", "answer"], ["actor", "other", "folder", "chat", "answer"],
    ["actor", "buyer", "project", "chat", "answer"], ["actor", "buyer", "folder", null, "answer"],
    ["actor", "buyer", "folder", "chat", "another"],
  ] as const) {
    const [actor, customer, parent, chat, answer] = identity;
    assert.notEqual(await savedBriefId(actor, customer, parent, chat, answer), expected);
  }
});

test("a retry opens an edited brief only when the stored answer and destination still match", async () => {
  const request = buildBriefCommand("brief", "answer", "buyer", "folder", "Desk", { kind: "shared", chatId: "room" });
  const existing: WorkspaceItem = {
    id: "brief", kind: "brief", customer_id: "buyer", parent_id: "folder", title: "Reviewed by the buyer",
    revision: 3, updated_by: "editor", body: { answer_id: "answer", chat_id: "room", notes: "Approved" },
  };
  const conflict = async () => { throw Object.assign(new Error("Conflict"), { status: 409 }); };
  assert.equal(await saveBrief(request, conflict, async () => existing), existing.id);
  for (const mismatch of [
    { customer_id: "other" }, { parent_id: "other" }, { body: { answer_id: "other", chat_id: "room" } },
    { body: { answer_id: "answer" } },
  ]) {
    await assert.rejects(saveBrief(request, conflict, async () => ({ ...existing, ...mismatch })));
  }
  const denied = Object.assign(new Error("Forbidden"), { status: 403 });
  await assert.rejects(saveBrief(request, async () => { throw denied; }, async () => {
    assert.fail("A forbidden save must not trigger a document lookup.");
  }), error => error === denied);
});
