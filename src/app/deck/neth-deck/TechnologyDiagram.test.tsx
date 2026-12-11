import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { LOCALES } from "@/features/preferences/locale";
import { ArchitectureStage } from "./ArchitectureStage";
import { architectureSection, kinds } from "./story";
import { apertusSource, technologyCopy, technologyReplayLabels } from "./technologyCopy";

const diagrams = [
  ["tools", ["operational", "association"]],
  ["retrieval", ["operational", "proposed"]],
  ["deployment", ["operational", "operational"]],
  ["apertus", ["operational", "operational"]],
] as const;

function assertFlow(markup: string, labels: readonly string[], kinds: readonly string[], interactive: boolean) {
  const nodes = [...markup.matchAll(/<(\w+)\b[^>]*\bdata-tech-node="(\d+)"[^>]*>/g)];
  assert.deepEqual(nodes.map(node => node[2]), ["1", "2", "3"]);
  const connections = [...markup.matchAll(/<[^>]*\bdata-tech-connection="(\d+)"[^>]*>/g)];
  assert.deepEqual(connections.map(link => link[1]), ["1", "2"]);
  const labelTags = [...markup.matchAll(/<[^>]+\bdata-tech-label\b[^>]*>([^<]*)</g)];
  assert.deepEqual(labelTags.map(tag => tag[1]), labels.map(label => renderToStaticMarkup(<>{label}</>)));
  for (const [index, link] of connections.entries()) assert.ok(link[0].includes(`data-kind="${kinds[index]}"`));

  for (const [index, node] of nodes.entries()) {
    assert.equal(node[1], interactive ? "button" : "span");
    if (interactive) {
      assert.match(node[0], /aria-pressed="false"/);
      const describedBy = node[0].match(/aria-describedby="([^"]+)"/)?.[1].split(" ");
      const adjacentIds = labelTags.slice(Math.max(index - 1, 0), index + 1).map(tag => {
        const id = tag[0].match(/\bid="([^"]+)"/)?.[1];
        assert.ok(id);
        return id;
      });
      assert.deepEqual(describedBy, adjacentIds);
    }
  }
}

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
        if (kind !== "deployment") {
          assertFlow(markup, stage.connections, connectionKinds, markup === screen);
          if (kind === "apertus") assert.ok(markup.includes(`href="${apertusSource}"`));
          continue;
        }

        assert.match(markup, /data-tech-deployment\b/);
        assert.ok(markup.includes(`href="https://digital-strategy.ec.europa.eu/${locale}/policies/cyber-resilience-act"`));
        const deployment = stage.deployment;
        assert.ok(deployment);
        assert.notEqual(deployment.cloudLabel, deployment.localLabel);
        const lanes = [...markup.matchAll(/<section\b[^>]*\bdata-tech-lane="(\w+)"[^>]*>[\s\S]*?<\/section>/g)];
        assert.deepEqual(lanes.map(lane => lane[1]), ["azure", "local"]);
        const laneContent = [
          [deployment.cloudLabel, stage.nodes],
          [deployment.localLabel, deployment.localNodes],
        ] as const;
        for (const [i, [title, nodes]] of laneContent.entries()) {
          const lane = lanes[i][0];
          const heading = lane.match(/<h3\b[^>]*\bid="([^"]+)"[^>]*>([^<]*)<\/h3>/);
          assert.ok(heading);
          assert.equal(heading[2], renderToStaticMarkup(<>{title}</>));
          assert.ok(lane.slice(0, lane.indexOf(">")).includes(`aria-labelledby="${heading[1]}"`));
          for (const [name, detail] of nodes) {
            assert.ok(lane.includes(renderToStaticMarkup(<strong>{name}</strong>)));
            assert.ok(lane.includes(renderToStaticMarkup(<span>{detail}</span>)));
          }
        }
        assertFlow(lanes[0][0], stage.connections, connectionKinds, markup === screen);
        assertFlow(lanes[1][0], deployment.localConnections, ["design", "design"], markup === screen);
        if (markup === screen) assert.equal([...lanes[0][0].matchAll(/\bdata-tech-packet\b/g)].length, 2);
        assert.doesNotMatch(lanes[1][0], /\bdata-tech-packet\b/);
      }
    }
  });
}
