import test from "node:test";
import assert from "node:assert/strict";
import { copperGrowth, copperSeries, briefSource } from "./evidenceWindow";
import { isArchitectureSlide, kinds, slideContents, slideFromHash, storyStart } from "./story";
import { architectureCopy } from "./architectureCopy";
import { LOCALES } from "@/features/preferences/locale";

test("every slide has a stable link and a localized title", () => {
  kinds.forEach((_, index) => assert.equal(slideFromHash("#" + (index + 1)), index));
  for (const hash of ["#0", "#2invalid", "#-3", "#1.5", ""]) assert.equal(slideFromHash(hash), 0);
  assert.equal(slideFromHash("#200"), kinds.length - 1);
  for (const locale of LOCALES) {
    const slides = slideContents(locale);
    assert.equal(slides.length, kinds.length);
    assert.equal(new Set(slides.map(slide => slide.title)).size, kinds.length);
    assert.deepEqual(slides.filter((_, index) => isArchitectureSlide(index)), architectureCopy[locale].stages);
    assert.equal(slideFromHash("#5"), storyStart);
    assert.equal(slideFromHash("#8"), storyStart + 3);
  }
});

test("the chart and the supplier brief keep their distinct source windows", () => {
  assert.equal(copperSeries.history[0].date, "2025-10-01");
  assert.equal(copperSeries.history.at(-1)?.date, "2026-10-01");
  assert.equal(Number((copperGrowth * 100).toFixed(2)), 28.55);
  assert.equal(new URL(briefSource).searchParams.get("sinceTimePeriod"), "2021-12");
  assert.equal(new URL(briefSource).searchParams.get("untilTimePeriod"), "2026-10");
});
