import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { LOCALES } from "../preferences/locale";
import { WorkflowPreview } from "./WorkflowPreview";
import { landingCopy } from "./copy";
import { workflowCopy } from "./workflowCopy";

test("all supported languages expose the three choices and a working market entry point", () => {
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(<WorkflowPreview locale={locale} busy={landingCopy[locale].busy} pending={null} enter={() => {}} />);
    assert.equal(html.match(/type="radio"/g)?.length, 3);
    assert.equal(html.match(/checked=""/g)?.length, 1);
    assert.ok(html.includes(workflowCopy[locale].examples.markets.title));
    assert.match(html, /data-destination="\/workspace\/markets"/);
    assert.match(html, /<button[^>]*>/);
    assert.doesNotMatch(html, /<button[^>]* disabled/);
  }
});

test("a pending demo session disables the entry point and names the action in progress", () => {
  const html = renderToStaticMarkup(<WorkflowPreview locale="es" busy={landingCopy.es.busy} pending="/workspace/markets" enter={() => {}} />);
  assert.match(html, /<button[^>]* disabled/);
  assert.ok(html.includes(landingCopy.es.busy));
});
