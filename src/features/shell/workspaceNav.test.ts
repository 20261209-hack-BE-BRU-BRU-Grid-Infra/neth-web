import assert from "node:assert/strict";
import { test } from "node:test";
import { LOCALES } from "../preferences/locale";
import { navigation, sectionFor, sections } from "./workspaceNav";

test("every destination has one section and a visible label in each supported language", () => {
  assert.equal(new Set(sections.map(section => section.path)).size, sections.length);
  for (const section of sections) {
    assert.equal(sectionFor(section.path)?.key, section.key);
    for (const locale of LOCALES) assert.ok(navigation[locale][section.key].trim());
  }
});

test("document routes select their own section without matching similarly named paths", () => {
  for (const key of ["chat", "canvas", "briefs", "presentations"]) {
    assert.equal(sectionFor("/workspace/" + key + "/c318dc6b-1b20-4a41-8c05-f07d6aa077fc")?.key, key);
  }
  assert.equal(sectionFor("/workspace/chat/personal")?.key, "chat");
  assert.equal(sectionFor("/workspace/chatter"), undefined);
  assert.equal(sectionFor("/"), undefined);
});
