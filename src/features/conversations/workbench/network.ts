import type { AgentNetworkEdge, AgentNetworkNode } from "neth-web-ui-3d";
import type { Locale } from "@/features/preferences/locale";
import { boardCopy, stepLabel } from "./copy";
import type { BoardPage, Step, Task } from "./model";

const recorded = (step: Step) => step.status === "running" || step.status === "completed" || step.status === "failed";
const toolId = (agent: string, step: Step) => "step:" + agent + ":" + step.id;

export function involves(task: Task, selected?: AgentNetworkNode): boolean {
  if (!selected) return false;
  if (selected.kind === "user") return !!task.author && "user:" + task.author.id === selected.id;
  if (selected.kind === "tool") return task.steps.some(step => recorded(step) && toolId(task.agent, step) === selected.id);
  return task.agent === selected.id || (selected.id === "neth" && !task.addressed);
}

export function network(page: BoardPage, locale: Locale) {
  const t = boardCopy[locale];
  const nodes = new Map<string, AgentNetworkNode>();
  const edges = new Map<string, AgentNetworkEdge>();
  const connect = (from: string, to: string) => edges.set(JSON.stringify([from, to]), { from, to });
  for (const id of page.agents) nodes.set(id, { id, kind: "agent", label: t.agentNames[id] });
  for (const task of page.turns) {
    if (!nodes.has(task.agent)) nodes.set(task.agent, { id: task.agent, kind: "agent", label: task.agent });
    if (task.author) {
      const id = "user:" + task.author.id;
      nodes.set(id, { id, kind: "user", label: task.author.label });
      if (!task.addressed && task.agent !== "neth") {
        nodes.set("neth", { id: "neth", label: "Neth", kind: "agent" });
        connect(id, "neth");
        connect("neth", task.agent);
      } else {
        connect(id, task.agent);
      }
    }
    for (const step of task.steps) {
      if (!recorded(step)) continue;
      const id = toolId(task.agent, step);
      if (!nodes.has(id)) {
        nodes.set(id, { id, kind: "tool", label: stepLabel(step, locale), status: t[step.status] });
        connect(task.agent, id);
      }
    }
  }
  return { nodes: [...nodes.values()], edges: [...edges.values()] };
}
