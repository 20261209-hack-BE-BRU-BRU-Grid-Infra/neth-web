import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import type { BriefSlide } from "../evidence";
import { buildPresentation } from "./powerpoint";

// Read the archive with the ZIP implementation shipped with the PowerPoint writer.
const zip = createRequire(import.meta.resolve("pptxgenjs"))("jszip");

test("PowerPoint keeps a finding, its source, and its editable monthly observations on the same slide", async () => {
  const source = { title: "Monthly producer prices", url: "https://ec.europa.eu/eurostat/", provider: "Eurostat", referencePeriod: "2026-03" };
  const observation: BriefSlide = {
    kind: "observation", title: "Revised finding", body: "Revised explanation", sources: [source],
    history: { country: "BE", sector: "copper", latest: "2026-03", rows: [
      { month: "2026-01", value: 121.75 }, { month: "2026-03", value: 118.25 },
    ] },
  };
  const deck = buildPresentation("Market briefing", [
    { kind: "evidence_gap", title: "Missing quote", body: "Request supplier evidence", sources: [] }, observation,
  ], "en");
  const archive = await zip.loadAsync(await deck.write({ outputType: "nodebuffer", compression: true }));
  const first = await archive.file("ppt/slides/slide1.xml").async("string");
  const second = await archive.file("ppt/slides/slide2.xml").async("string");
  assert.doesNotMatch(first, /<c:chart\b/);
  assert.match(second, /<c:chart\b/);
  for (const text of [observation.title, observation.body, source.title, source.provider, source.referencePeriod]) {
    assert.ok(second.includes(text));
  }

  const rels = await archive.file("ppt/slides/_rels/slide2.xml.rels").async("string");
  assert.ok(rels.includes(source.url));
  const chartName = /Target="(?:\/ppt|\.\.)\/charts\/(chart\d+\.xml)"/.exec(rels)?.[1];
  assert.ok(chartName);
  const chart = await archive.file(`ppt/charts/${chartName}`).async("string");
  for (const text of ["Belgium", "Copper production", "2021 = 100", "2026-01", "2026-03", "121.75", "118.25"]) {
    assert.ok(chart.includes(text));
  }
  assert.doesNotMatch(chart, /2026-02/);

  const chartRels = await archive.file(`ppt/charts/_rels/${chartName}.rels`).async("string");
  const workbookName = /Target="\.\.\/embeddings\/([^"/]+\.xlsx)"/.exec(chartRels)?.[1];
  assert.ok(workbookName);
  const workbook = await zip.loadAsync(await archive.file(`ppt/embeddings/${workbookName}`).async("uint8array"));
  const sheet = await workbook.file("xl/worksheets/sheet1.xml").async("string");
  const labels = await workbook.file("xl/sharedStrings.xml").async("string");
  assert.match(sheet, /<c r="B2"><v>121\.75<\/v><\/c>/);
  assert.match(sheet, /<c r="B3"><v>118\.25<\/v><\/c>/);
  assert.ok(labels.includes("2026-01") && labels.includes("2026-03"));
  assert.doesNotMatch(labels, /2026-02/);
});
