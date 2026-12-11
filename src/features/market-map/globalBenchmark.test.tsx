import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { LOCALES } from "../preferences/locale";
import { MarketDetails, WorldActivity } from "./MarketDetails";

test("world activity keeps the dated Pink Sheet and its monthly copper units visible when country feeds fail", () => {
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(<WorldActivity markets={[]} pending={false} unavailable locale={locale} select={() => {}}/>);
    assert.match(html, /data-global-benchmark="copper"/);
    assert.match(html, /dateTime="2026-12-02"/i);
    assert.match(html, /dateTime="2026-11"/i);
    assert.match(html, /<data value="13109">/);
    assert.match(html, /dateTime="2026-10"/i);
    assert.match(html, /<data value="14508">/);
    assert.match(html, /USD/);
    assert.match(html, /CMO-Pink-Sheet-December-2026\.pdf#page=2/);
    assert.match(html, /href="https:\/\/www\.worldbank\.org\/en\/research\/commodity-markets"/);
  }
});

test("the world benchmark is never attributed to a national market", () => {
  for (const country of ["BE", "US"]) {
    const html = renderToStaticMarkup(<MarketDetails country={country} customers={[]} locale="en"
      href="/workspace/markets" refresh={() => {}}/>);
    assert.doesNotMatch(html, /data-global-benchmark|CMO-Pink-Sheet/);
  }
});
