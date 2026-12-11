import { Icon, type IconName } from "neth-web-ui-components";
import type { TechnologyStage } from "./technologyCopy";
import styles from "./ArchitectureStage.module.css";

const icons: readonly (readonly IconName[])[] = [
  ["network", "settings", "folder"],
  ["evidence", "search", "network"],
  ["layers", "grid", "folder"],
  ["globe", "play", "clipboard"],
];

export function TechnologyDiagram({ stage, step }: { stage: TechnologyStage; step: number }) {
  return <span className={styles.techDiagram} aria-hidden="true">
    {stage.nodes.map(([title, detail], index) => <span key={title} className={styles.techNode}
      data-planned={(step === 1 || step === 3) && index === 2}>
      <Icon name={icons[step][index]} size="2.25rem" />
      <strong>{title}</strong><span>{detail}</span>
      {step === 2 && index < 2 && <Icon className={styles.connector} name="arrow-right" size="1.25rem" />}
    </span>)}
  </span>;
}
