import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const modules = {
  "ArchitectureStage.module.css": ["--bg", "--panel", "--ink", "--muted", "--line", "--accent"],
  "ArchitectureDiagram.module.css": ["--neth-surface", "--panel", "--ink", "--muted", "--accent"],
};

for (const [file, tokens] of Object.entries(modules)) {
  test(`${file} inherits the deck palette on screen and in print`, () => {
    const css = readFileSync(new URL(file, import.meta.url), "utf8");
    for (const token of tokens) {
      assert.ok(css.includes(`var(${token})`), `Missing deck theme token ${token}`);
    }
    assert.doesNotMatch(css, /color-scheme\s*:\s*(?:light|dark)\s*[;}]/i);

    // Include local custom properties so an alias cannot reintroduce a fixed palette.
    const paints = /(?:^|[;{])\s*(?:--[\w-]+|color|background(?:-color)?|fill|stroke)\s*:\s*([^;}]+)/g;
    const fixedColor = /#[\da-f]{3,8}\b|\b(?:rgb|hsl)a?\(\s*[\d.]|\b(?:white|black)\b/i;
    for (const [, paint] of css.matchAll(paints)) {
      assert.doesNotMatch(paint, fixedColor, `Fixed deck paint: ${paint}`);
    }
  });
}
