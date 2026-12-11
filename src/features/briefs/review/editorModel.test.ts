import assert from "node:assert/strict";
import { test } from "node:test";
import type { WorkspaceItem } from "@/features/scope/types";
import { readPresentationSlides } from "../evidence";
import { draftStorageKey } from "./draftStorage";
import { editorialTarget, keepDraft, validFields } from "./editorModel";

const author = "a".repeat(64);
const source = { label: "Observation", url: "https://ec.europa.eu/" };
const stored = [
  { title: "First", body: "Original summary", type: "summary", sources: [] },
  { title: "Copper", body: "Original figure", type: "observation", sources: [source] },
];
const item: WorkspaceItem = {
  id: "brief-1", customer_id: "customer-1", parent_id: "project-1", revision: 3, updated_by: author,
  title: "Market evidence", kind: "presentation", body: { slides: stored },
};

test("edits replace only the selected slide wording in the displayed and exported model", () => {
  const body = { slides: stored, slide_overrides: { "1": {
    title: "Updated copper", body: "Confirmed volume", actor: author, updated_at: 42,
    sources: [{ label: "Unrelated", url: "https://example.com/" }], type: "forecast",
  } } };
  const slides = readPresentationSlides(body);
  assert.equal(slides[0].title, "First");
  assert.equal(slides[1].title, "Updated copper");
  assert.equal(slides[1].kind, "observation");
  assert.deepEqual(slides[1].sources.map(row => row.url), [source.url]);
  assert.deepEqual(editorialTarget({ ...item, body }, 1), {
    fields: { title: "Updated copper", text: "Confirmed volume" },
    original: { title: "Copper", text: "Original figure" }, author, updated: 42,
  });
  assert.equal(editorialTarget({ ...item, body: { ...body, slides: [{ broken: true }, stored[1]] } }, 0), undefined);
  assert.equal(editorialTarget({ ...item, body }, 2), undefined);
});

test("edited briefs retain original text and attribution across unrelated document updates", () => {
  const body = { text: "Original answer", editorial_text: "Edited narrative", editorial_by: author, editorial_at: 51 };
  const brief = { ...item, kind: "brief" as const, updated_by: "b".repeat(64), body };
  assert.deepEqual(editorialTarget(brief, 0), {
    fields: { title: "", text: "Edited narrative" }, original: { title: "", text: "Original answer" }, author, updated: 51,
  });
  assert.equal(editorialTarget({ ...brief, body: { text: "Original answer" } }, 0)?.author, undefined);
});

test("brief editors start from generated wording and preserve it beneath a reviewer edit", () => {
  const generated = { title: "Purchasing brief", text: "Confirm the supplier quotation.", sections: [
    { type: "evidence_gap", title: "Lead time", body: "The supplier has not confirmed a delivery date.", sources: [] },
  ] };
  const body = { text: "Original chat answer", answer_id: "brief-answer", requires_review: true, cards: [], generated };
  const brief = { ...item, kind: "brief" as const, title: "Renamed by reviewer", body };
  const baseline = { title: "", text: generated.text };
  assert.deepEqual(editorialTarget(brief, 0)?.fields, baseline);
  const edited = { ...body, editorial_text: "Request a dated quotation.", editorial_by: author, editorial_at: 51 };
  assert.deepEqual(editorialTarget({ ...brief, body: edited }, 0), {
    original: baseline, fields: { title: "", text: edited.editorial_text }, author, updated: 51,
  });
});

test("rebasing a conflicted draft retains only explicitly edited fields", () => {
  const base = { title: "Original", text: "Old" };
  const theirs = { title: "Their title", text: "Their wording" };
  const ours = { slide: 2, base, fields: { title: "Our title", text: "Old" }, revision: 6 };
  assert.deepEqual(keepDraft(ours, theirs, 8), {
    slide: 2, base: theirs, revision: 8, fields: { title: "Our title", text: "Their wording" },
  });
});

test("tab drafts belong to the signed-in user and validation counts Unicode code points", () => {
  assert.notEqual(draftStorageKey("A", "BC", "D"), draftStorageKey("AB", "C", "D"));
  assert.notEqual(draftStorageKey("A", "B", "D"), draftStorageKey("C", "B", "D"));
  assert.deepEqual(validFields("presentation", { title: "Copper", text: "🔩".repeat(4000) }), { titleValid: true, textValid: true });
  for (const text of ["", "   ", "a".repeat(4001), "direction\u202Eoverride"]) {
    assert.equal(validFields("presentation", { title: "Slide", text }).textValid, false);
  }
  assert.equal(validFields("brief", { title: "", text: "Two\nlines" }).textValid, true);
});
