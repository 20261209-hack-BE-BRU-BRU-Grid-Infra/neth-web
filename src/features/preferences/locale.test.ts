import strict from "node:assert/strict";
import { test } from "node:test";
import { preferredLocale } from "./locale";

test("saved preferences override browser regional and weighting hints", () => {
  strict.equal(preferredLocale("it", "de-DE,fr;q=0.9"), "it");
  strict.equal(preferredLocale(undefined, "nl-BE,fr-BE;q=0.8,en;q=0.2"), "fr");
  strict.equal(preferredLocale("bad", "fr;q=0,de;q=garbage,it;q=0.7"), "it");
  strict.equal(preferredLocale(undefined, null), "en");
});
