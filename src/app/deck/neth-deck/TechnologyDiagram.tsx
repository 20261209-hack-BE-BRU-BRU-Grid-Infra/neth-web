import { Icon, type IconName } from "neth-web-ui-components";
import { Fragment, useId, useState } from "react";
import type { TechnologyStage } from "./technologyCopy";
import styles from "./TechnologyDiagram.module.css";

const icons: readonly (readonly IconName[])[] = [
  ["network", "settings", "folder"],
  ["evidence", "search", "network"],
  ["layers", "grid", "folder"],
  ["globe", "clipboard", "play"],
];

type ConnectionKind = "operational" | "association" | "proposed" | "design";
const connections: readonly (readonly [ConnectionKind, ConnectionKind])[] = [
  ["operational", "association"],
  ["operational", "proposed"],
  ["operational", "operational"],
  ["operational", "operational"],
];

function Connection({ kind, index, label, id, emphasized }: {
  kind: ConnectionKind; index: number; label: string; id: string; emphasized: boolean;
}) {
  return <span className={styles.edge} data-tech-connection={index + 1} data-kind={kind} data-emphasized={emphasized}>
    <span className={styles.rail} aria-hidden="true">
      <svg viewBox="0 0 100 16" preserveAspectRatio="none" focusable="false">
        <path className={styles.line} d="M0 8H97" pathLength="1" />
        {kind === "association"
          ? <path className={styles.tip} d="M3 4V12M97 4V12" />
          : <path className={styles.tip} d="m87 2 10 6-10 6" />}
      </svg>
      {kind === "operational" && <span className={styles.packet} data-tech-packet />}
    </span>
    <span id={id} className={styles.label} data-tech-label>{label}</span>
  </span>;
}

type FlowProps = {
  nodes: TechnologyStage["nodes"];
  labels: TechnologyStage["connections"];
  icons: readonly IconName[];
  kinds: readonly [ConnectionKind, ConnectionKind];
  interactive: boolean;
};

function TechnologyFlow({ nodes, labels, icons, kinds, interactive }: FlowProps) {
  const id = useId();
  const [focused, setFocused] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const active = focused ?? selected;
  const edgeId = (index: number) => `${id}-link-${index}`;
  return <div className={styles.flow} data-tech-motion={interactive ? "play" : "static"}>
    {nodes.map(([title, detail], index) => {
      const attrs = {
        className: styles.node, "data-tech-node": index + 1, "data-emphasized": active === index,
        "data-planned": kinds[index - 1] === "proposed",
      };
      const content = <><Icon name={icons[index]} size="2.25rem" /><strong>{title}</strong><span>{detail}</span></>;
      const adjacent = [index - 1, index].filter(i => i >= 0 && i < kinds.length).map(edgeId);
      return <Fragment key={title}>
        {interactive
          ? <button type="button" {...attrs} aria-pressed={selected === index} aria-describedby={adjacent.join(" ")}
              onFocus={() => setFocused(index)} onBlur={() => setFocused(null)}
              onClick={() => setSelected(value => value === index ? null : index)}>{content}</button>
          : <span {...attrs}>{content}</span>}
        {index < kinds.length && <Connection kind={kinds[index]} index={index} id={edgeId(index)}
          label={labels[index]} emphasized={active === index || active === index + 1} />}
      </Fragment>;
    })}
  </div>;
}

export function TechnologyDiagram({ stage, step, interactive }: { stage: TechnologyStage; step: number; interactive: boolean }) {
  const id = useId();
  const primary = <TechnologyFlow nodes={stage.nodes} labels={stage.connections} icons={icons[step]}
    kinds={connections[step]} interactive={interactive} />;
  const deployment = stage.deployment;
  if (!deployment) return primary;
  return <div className={styles.deployment} data-tech-deployment data-interactive={interactive}>
    <section className={styles.lane} aria-labelledby={`${id}-azure`} data-tech-lane="azure">
      <h3 id={`${id}-azure`}>{deployment.cloudLabel}</h3>
      {primary}
    </section>
    <section className={styles.lane} aria-labelledby={`${id}-local`} data-tech-lane="local">
      <h3 id={`${id}-local`}>{deployment.localLabel}</h3>
      <TechnologyFlow nodes={deployment.localNodes} labels={deployment.localConnections}
        icons={["grid", "spark", "folder"]} kinds={["design", "design"]} interactive={interactive} />
    </section>
  </div>;
}
