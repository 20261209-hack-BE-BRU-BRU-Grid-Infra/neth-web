"use client";

import { useLayoutEffect, useRef } from "react";
import styles from "./ArchitectureDiagram.module.css";

const blocks = [
  { x: 40, width: 250, title: "Neth Workspace" },
  { x: 420, width: 360, title: "Neth Covenant" },
  { x: 890, width: 360, title: "Neth KEV" },
] as const;

const connections = [
  { start: 290, end: 418, label: "Rust API" },
  { start: 780, end: 888, label: "/v1/decisions" },
] as const;

function visibility(index: number, step: number) {
  if (step === 3) return "summary";
  if (index < step) return "past";
  return index === step ? "active" : "hidden";
}

function GatewayParts() {
  return <>
    <g transform="translate(74 70)" className={styles.schematic}>
      <path d="M-35 0h15l12-16H9M-20 0H9m-29 0 12 16H9" />
      <circle cx="-35" cy="0" r="4" /><circle cx="14" cy="-16" r="4" />
      <circle cx="14" cy="0" r="4" /><circle cx="14" cy="16" r="4" />
    </g>
    <text className={styles.partTitle} x="74" y="118">OpenClaw</text>
    <text className={styles.detail} x="74" y="142">MCP / A2A</text>
    <g transform="translate(251 54)" className={styles.schematic}>
      <rect x="-29" y="0" width="58" height="37" rx="3" />
      <path d="m-15 9 8 9-8 9m15 0h12" />
    </g>
    <text className={styles.partTitle} x="251" y="118">Rust</text>
    <text className={styles.detail} x="251" y="142">neth-ai-core</text>
  </>;
}

function DecisionParts({ labels }: { labels: DiagramProps["classifierLabels"] }) {
  return <>
    <g transform="translate(74 67)" className={styles.schematic}>
      <path d="m-28-9 28-13 28 13L0 4ZM-28 1 0 14 28 1m-56 11L0 25l28-13" />
    </g>
    <text className={styles.partTitle} x="74" y="118">{labels[0]}</text>
    <text className={styles.detail} x="74" y="142">{labels[1]}</text>
    <g transform="translate(251 69)" className={styles.schematic}>
      <path d="m-31-19 24 10V9l-24 10ZM31-19 7-9V9l24 10ZM-6 0H6" />
    </g>
    <text className={styles.partTitle} x="251" y="118">KEV</text>
    <text className={styles.detail} x="251" y="142">{labels[2]}</text>
  </>;
}

type DiagramProps = {
  step: number;
  labels: readonly [string, string, string];
  classifierLabels: readonly [string, string, string];
  print?: boolean;
};

export function ArchitectureDiagram({ step, labels, classifierLabels, print = false }: DiagramProps) {
  const svg = useRef<SVGSVGElement>(null);
  const previous = useRef(step);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = step;
    svg.current?.setAttribute("data-from", String(from + 1));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (print || from >= step || step === 3 || motion.matches) return;
    const dot = svg.current?.querySelector<SVGCircleElement>(`[data-travel="${step}"]`);
    if (!dot) return;
    const edge = connections[step - 1];
    const distance = edge.end - edge.start;
    const timing = { duration: 500 + distance * 1.1, delay: 820 + (step - from - 1) * 90 };
    const move = dot.animate(
      [
        { transform: "translateX(0px)", easing: "cubic-bezier(.333333,0,.666667,0)" },
        { transform: `translateX(${distance / 2}px)`, offset: .5, easing: "cubic-bezier(.333333,1,.666667,1)" },
        { transform: `translateX(${distance}px)` },
      ],
      timing,
    );
    const fade = dot.animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], timing);
    const cancel = () => { move.cancel(); fade.cancel(); };
    motion.addEventListener("change", cancel);
    return () => { motion.removeEventListener("change", cancel); cancel(); };
  }, [step, print]);

  const accessibleLabels = blocks.slice(0, step + 1).map(({ title }, i) => `${title} — ${labels[i]}`);
  return <svg ref={svg} className={styles.diagram} data-step={step + 1} data-print={print}
    viewBox="0 0 1280 700" role="img" aria-label={accessibleLabels.join(" → ")}>
    <g className={styles.camera}>
      {connections.map(({ start, end, label }, index) =>
        <g key={label} className={styles.edge} data-edge={index + 1} data-state={visibility(index + 1, step)}>
          <path className={styles.line} d={`M${start} 330H${end}`} pathLength="1" />
          <path className={styles.arrow} d={`M${end - 11} 324l12 6-12 6z`} />
          <text className={styles.edgeLabel} x={(start + end) / 2} y="314">{label}</text>
        </g>)}
      {blocks.map(({ x, width, title }, index) =>
        <g key={title} className={styles.node} data-state={visibility(index, step)} data-node={index + 1}>
          <rect className={styles.shadow} x={x + 5} y="201" width={width} height="270" />
          <rect className={styles.box} x={x} y="195" width={width} height="270" />
          {index === 0 ? <g>
            <text className={styles.title} x="165" y="330">{title}</text>
            <text className={styles.partTitle} x="165" y="359">Next.js + React</text>
          </g> : <>
            <text className={styles.title} x={x + width / 2} y="233">{title}</text>
            <g transform={`translate(${x + 18} 257)`}>
              <rect className={styles.part} width="148" height="188" rx="4" />
              <text className={styles.plus} x="162" y="102">+</text>
              <rect className={styles.part} x="176" width="148" height="188" rx="4" />
              {index === 1 ? <GatewayParts /> : <DecisionParts labels={classifierLabels} />}
            </g>
          </>}
        </g>)}
      {blocks.map(({ x, width, title }, index) =>
        <g key={title} className={styles.badge} data-badge={index + 1} data-visible={step === 3}>
          <rect x={x} y="485" width={width} height="32" />
          <text x={x + width / 2} y="506">{labels[index]}</text>
        </g>)}
      {connections.map(({ start }, index) =>
        <circle key={start} className={styles.dot} data-travel={index + 1} cx={start} cy="330" r="6" />)}
    </g>
  </svg>;
}
