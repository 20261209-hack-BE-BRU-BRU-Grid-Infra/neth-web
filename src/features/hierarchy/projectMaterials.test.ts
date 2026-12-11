import assert from "node:assert/strict";
import { test } from "node:test";
import {
  emptyProjectMaterials, MATERIAL_LIMITS, mergeProjectMaterials, normalizeProjectSource, ProjectMaterialsError, readProjectFile,
  readProjectMaterials, withProjectMaterials,
} from "./projectMaterials";

const failure = (code: string) => (error: unknown) => error instanceof ProjectMaterialsError && error.code === code;
const initial = { country: "BE", custom: { budget: 0, locale: "fr" } };

test("project material changes preserve other project data, including when all references are removed", () => {
  const draft = { notes: "Market meeting\r\nMarch", sources: ["https://example.org/index"],
    files: [{ name: "Meeting.md", text: "# Supplier notes\n<em>Plain text</em> 🗎" }] };
  assert.deepEqual(readProjectMaterials(initial), emptyProjectMaterials());
  const changed = withProjectMaterials(initial, draft);
  assert.deepEqual(readProjectMaterials(changed), draft);
  assert.deepEqual(initial, { country: "BE", custom: { budget: 0, locale: "fr" } });
  assert.deepEqual(withProjectMaterials(changed, emptyProjectMaterials()), initial);
  assert.deepEqual(readProjectMaterials(changed), draft);
});

test("newer versions and unknown fields cannot be silently erased, including fields on a file", () => {
  const valid = { version: 1, ...emptyProjectMaterials() };
  for (const materials of [null, {}, { ...valid, version: 2 }, { ...valid, extra: {} }]) {
    assert.throws(() => withProjectMaterials({ materials }, emptyProjectMaterials()), failure("format"));
  }
  assert.throws(() => readProjectMaterials({ materials: { ...valid, files: [{ name: "F.md", text: "T", extra: true }] } }),
    failure("file"));
});

test("source URLs use HTTPS, contain no credentials, and obey the stored URL and list limits", () => {
  assert.equal(normalizeProjectSource("  https://EXAMPLE.org/a?q=1  "), "https://example.org/a?q=1");
  for (const url of ["http://example.org", "javascript:alert(1)", "file:///file.md", "https:example.org", "/relative",
    "https://person:password@example.org", "https://example.org/hi\nthere", "https://example.org/q\\z",
    "https://example.org/" + "x".repeat(MATERIAL_LIMITS.urlBytes)]) {
    assert.throws(() => normalizeProjectSource(url), failure("url"));
  }
  assert.throws(() => withProjectMaterials({}, { ...emptyProjectMaterials(), sources: ["https://example.org", "https://EXAMPLE.org/"] }),
    failure("sources"));
  const sources = Array.from({ length: MATERIAL_LIMITS.sources + 1 }, (_, i) => `https://example.org/${i}`);
  assert.throws(() => withProjectMaterials({}, { ...emptyProjectMaterials(), sources }), failure("sources"));
});

test("explicit UTF-8 text and Markdown import rejects invalid bytes, binary content, invalid names and oversized files", async () => {
  const text = "België 🇧🇪\n";
  assert.deepEqual(await readProjectFile(new File([text], "meeting.TXT")), { name: "meeting.TXT", text });
  for (const file of [new File(["x"], "program.exe"), new File(["q"], "../note.md"),
    new File(["\u0000\u0001"], "binary.txt"), new File([new Uint8Array([0xc3, 0x28])], "bad.md")]) {
    await assert.rejects(readProjectFile(file), failure("file"));
  }
  await assert.rejects(readProjectFile(new File(["é".repeat(MATERIAL_LIMITS.fileBytes / 2 + 1)], "large.txt")), failure("size"));
});

test("notes and file limits use UTF-8 bytes and reject duplicate file names", () => {
  const notes = "é".repeat(MATERIAL_LIMITS.notesBytes / 2);
  assert.equal(readProjectMaterials(withProjectMaterials({}, { ...emptyProjectMaterials(), notes })).notes, notes);
  assert.throws(() => withProjectMaterials({}, { ...emptyProjectMaterials(), notes: notes + "!" }), failure("notes"));
  const pair = [{ name: "Notes.md", text: "one" }, { name: "notes.MD", text: "two" }];
  assert.throws(() => withProjectMaterials({}, { ...emptyProjectMaterials(), files: pair }), failure("files"));
  const files = Array.from({ length: MATERIAL_LIMITS.files }, (_, i) => ({ name: `${i}.md`, text: "x".repeat(MATERIAL_LIMITS.fileBytes) }));
  assert.throws(() => withProjectMaterials({}, { ...emptyProjectMaterials(), files }), failure("size"));
  assert.throws(() => withProjectMaterials({}, { ...emptyProjectMaterials(), files: [...files, pair[0]] }), failure("files"));
});

test("the 64 KiB limit counts serialized bytes across the entire body and its JSON escapes", () => {
  const unchanged = { key: "a".repeat(MATERIAL_LIMITS.bodyBytes - 10) };
  assert.deepEqual(withProjectMaterials(unchanged, emptyProjectMaterials()), unchanged);
  assert.throws(() => withProjectMaterials({ key: unchanged.key + "x" }, emptyProjectMaterials()), failure("size"));
  const material = { ...emptyProjectMaterials(), notes: '"'.repeat(100) };
  assert.throws(() => withProjectMaterials({ padding: "a".repeat(MATERIAL_LIMITS.bodyBytes - 220) }, material), failure("size"));
});

test("conflict resolution keeps remote changes, explicitly removed references and locally edited text", () => {
  const shared = "https://example.org/shared", removed = "https://example.org/remove", changed = "https://example.org/changed";
  const original = { name: "note.md", text: "A" };
  const obsolete = { name: "suppliers.txt", text: "B" };
  const oldChat = { name: "chat.md", text: "unchanged" };
  const newFile = { name: "added.md", text: "C" };
  const base = { notes: "Before", sources: [shared, removed], files: [original, obsolete, oldChat] };
  const draft = { notes: "Before", sources: [shared, changed], files: [{ name: "Note.md", text: "Mine" }, oldChat] };
  const latest = { notes: "Their notes", sources: [removed, "https://example.org/theirs"], files: [obsolete, newFile] };
  assert.deepEqual(mergeProjectMaterials(base, draft, latest), {
    notes: "Their notes", sources: ["https://example.org/theirs", changed], files: [newFile, { name: "Note.md", text: "Mine" }],
  });
  assert.deepEqual(mergeProjectMaterials(base, { ...base, notes: "Edited" }, latest), { ...latest, notes: "Edited" });
});
