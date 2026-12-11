export const roomTools = ["artifacts", "brief", "presentation", "canvas", "map", "agents", "tasks"] as const;
export type RoomTool = typeof roomTools[number];
export type DocumentTool = "brief" | "presentation" | "canvas";
export type PanelSelection = {
  tool: RoomTool | "closed";
  artifact?: string;
  country?: string;
  agent?: "market" | "brief" | "region";
  sourceBrief?: string;
};

export const isDocumentTool = (tool: RoomTool | "closed"): tool is DocumentTool =>
  tool === "brief" || tool === "presentation" || tool === "canvas";

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
function parseTool(value: unknown): RoomTool | undefined {
  return roomTools.find(tool => tool === value);
}

function selection(tool: RoomTool, artifact: unknown, country: unknown, agent: unknown): PanelSelection {
  if (isDocumentTool(tool) && typeof artifact === "string" && uuid.test(artifact)) return { tool, artifact: artifact.toLowerCase() };
  if (tool === "map" && typeof country === "string" && /^[A-Z]{2}$/i.test(country)) return { tool, country: country.toUpperCase() };
  if (tool === "agents" && (agent === "market" || agent === "brief" || agent === "region")) return { tool, agent };
  return { tool };
}

export function selectedPanel(query: Pick<URLSearchParams, "get">, personal = false): PanelSelection {
  const tool = query.get("tool");
  if (tool === null || tool === "closed" || (personal && tool !== "map")) return { tool: "closed" };
  const result = selection(parseTool(tool) ?? "artifacts", query.get("artifact"), query.get("country"), query.get("agent"));
  const sourceBrief = query.get("sourceBrief");
  if (result.tool === "canvas" && !result.artifact && sourceBrief && uuid.test(sourceBrief)) result.sourceBrief = sourceBrief.toLowerCase();
  return result;
}

export function eventPanel(detail: unknown, chatId: string): PanelSelection | null {
  if (!detail || typeof detail !== "object" || !("chatId" in detail) || detail.chatId !== chatId || !("tool" in detail)) return null;
  const tool = parseTool(detail.tool);
  if (!tool) return null;
  const result = selection(tool, "artifact" in detail && detail.artifact, "country" in detail && detail.country,
    "agent" in detail && detail.agent);
  // A malformed document address cannot become a request to open another document.
  if ("artifact" in detail && detail.artifact != null && !result.artifact) return null;
  return result;
}

export function panelHref(url: URL, next: PanelSelection, chatId?: string, defaultCountry?: string) {
  const query = new URLSearchParams(url.search);
  query.set("tool", next.tool);
  for (const key of ["artifact", "country", "agent", "sourceBrief"] as const) {
    const value = next[key] ?? (key === "country" && next.tool === "map" ? defaultCountry : undefined);
    if (value) query.set(key, value);
    else query.delete(key);
  }
  // The catalog can also host a conversation. Keep that exact room when its tool link is revisited.
  if (chatId && url.pathname === "/workspace/chat") query.set("room", chatId);
  else query.delete("room");
  return url.pathname + "?" + query.toString();
}
