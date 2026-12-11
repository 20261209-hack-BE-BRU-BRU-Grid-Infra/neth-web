import assert from "node:assert/strict";
import { test } from "node:test";
import type { WorkspaceItem } from "../scope/types";
import { projectNote } from "./projectNotes";

const brief: WorkspaceItem = {
  id: "brief", customer_id: "customer", parent_id: "project", title: "Market outlook", kind: "brief", revision: 1,
  updated_by: "editor", body: { answer_id: "answer", text: "Published observation", requires_review: false, cards: [], sources: [] },
};

function withBody(body: WorkspaceItem["body"]) {
  return { ...brief, body: { ...brief.body, ...body } };
}

const eu = {
  label: "EU producer price index", publisher: "Eurostat", country: "EU", geo: "EU27_2020",
  url: "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpp_m?geo=EU27_2020",
};

test("preserves a buyer's note verbatim and keeps source geographies distinct from the answer market", () => {
  const notes = "  Check delivery dates.\nAsk the buyer.  ";
  const belgium = { label: "Elia observation", publisher: "Elia", url: "https://opendata.elia.be/explore/", country: "BE", geo: "BE" };
  const card = { title: "Quarter hour", body: "Observed price", type: "observation", sources: [belgium, eu] };
  assert.deepEqual(projectNote(withBody({ notes, data: { country: "GR" }, sources: [eu], cards: [card] })),
    { text: notes, countries: ["GR", "EU", "BE"] });
});

test("ignores unrelated, ambiguous and unsafe citation geography", () => {
  const sources = [
    { ...eu, url: "https://example.org/market", country: "BE", geo: "BE" },
    { ...eu, url: "file:///EU" },
    { ...eu, url: eu.url + "&geo=BE" },
    { ...eu, country: "BE", geo: "BE" },
    { ...eu, geo: undefined },
  ];
  assert.deepEqual(projectNote(withBody({ notes: "Ask about Germany.", data: { country: "XX" }, sources }))?.countries, []);
});

test("keeps old notes unscoped and never copies a finding or presentation into a note", () => {
  const unscoped = { ...brief, body: { country: "DE", notes: "Follow up." } };
  assert.deepEqual(projectNote(unscoped), { text: "Follow up.", countries: [] });
  assert.equal(projectNote({ ...unscoped, kind: "presentation" }), null);
  for (const notes of [undefined, null, "  \n ", { text: "annotation" }]) {
    assert.equal(projectNote(withBody({ notes, text: "This finding is not an editorial note." })), null);
  }
});
