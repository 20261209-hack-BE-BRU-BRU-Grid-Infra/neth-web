import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { LOCALES } from "@/features/preferences/locale";
import { ArchitectureStage } from "./ArchitectureStage";
import { architectureSection, kinds } from "./story";
import { technologyCopy, technologyReplayLabels } from "./technologyCopy";

const diagrams = [
  ["tools", ["operational", "association"]],
  ["retrieval", ["operational", "proposed"]],
  ["deployment", ["operational", "operational"]],
  ["apertus", ["operational", "proposed"]],
] as const;

for (const locale of LOCALES) {
  test(`technology slides expose named connections and a static print diagram in ${locale}`, () => {
    const replay = technologyReplayLabels[locale];
    assert.ok(replay.trim());
    if (locale !== "en") assert.notEqual(replay, technologyReplayLabels.en);

    for (const [kind, connectionKinds] of diagrams) {
      const index = kinds.indexOf(kind);
      const section = architectureSection(index);
      assert.ok(section?.technology);
      const stage = technologyCopy[locale].stages[index - section.start];
      assert.equal(stage.connections.length, 2);
      assert.equal(new Set(stage.connections).size, 2);
      const props = { locale, index, section };
      const screen = renderToStaticMarkup(<ArchitectureStage {...props} onNavigate={() => {}} />);
      const print = renderToStaticMarkup(<ArchitectureStage {...props} />);

      assert.match(screen, /data-tech-motion="play"/);
      assert.match(screen, /data-tech-replay\b/);
      assert.ok(screen.includes(renderToStaticMarkup(<>{replay}</>)));
      assert.match(print, /data-tech-motion="static"/);
      assert.doesNotMatch(print, /data-tech-replay\b/);

      for (const markup of [screen, print]) {
        const nodes = [...markup.matchAll(/\bdata-tech-node="(\d+)"/g)];
        assert.deepEqual(nodes.map(match => match[1]), ["1", "2", "3"]);
        const connections = [...markup.matchAll(/<[^>]*\bdata-tech-connection="(\d+)"[^>]*>/g)];
        assert.deepEqual(connections.map(match => match[1]), ["1", "2"]);
        for (const [i, label] of stage.connections.entries()) {
          assert.ok(label.trim());
          assert.ok(markup.includes(renderToStaticMarkup(<>{label}</>)));
          assert.ok(connections[i][0].includes(`data-kind="${connectionKinds[i]}"`));
        }
      }
    }
  });
}
