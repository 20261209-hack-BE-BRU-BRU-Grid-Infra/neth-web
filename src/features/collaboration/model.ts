export type Surface = "brief" | "presentation" | "chat";
export type Point = { x: number; y: number };
export type Update = Point & { slide?: number } | { activity: "typing" };
export type Peer = Point & { actor: string; label: string; slide?: number };
export type Room = { customer: string; id: string; actor: string; surface: Surface };

const id = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const actorId = /^[a-f0-9]{64}$/;
export const presenceTTL = 15_000;

export function roomURL(room: Room): string | null {
  if (!id.test(room.customer) || !id.test(room.id) || !actorId.test(room.actor)) return null;
  return `/api/workspace/${room.surface}s/${room.id}/presence?customer_id=${room.customer}`;
}

function normalized(n: unknown): n is number {
  return typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 1;
}

export function relativePoint(x: number, y: number, rect: Pick<DOMRect, "left" | "top" | "width" | "height">): Point | null {
  if (rect.width <= 0 || rect.height <= 0) return null;
  const point = { x: (x - rect.left) / rect.width, y: (y - rect.top) / rect.height };
  return normalized(point.x) && normalized(point.y) ? point : null;
}

export function readPeers(input: unknown, room: Room): Peer[] {
  if (!input || typeof input !== "object" || !("ttl_ms" in input) || input.ttl_ms !== presenceTTL
    || !("peers" in input) || !Array.isArray(input.peers) || input.peers.length > 32) return [];
  const peers = new Map<string, Peer>();
  const activity = room.surface === "chat" ? "typing" : "pointing";
  for (const row of input.peers) {
    if (!row || typeof row !== "object" || typeof row.actor !== "string" || !actorId.test(row.actor)
      || row.actor === room.actor || !normalized(row.x) || !normalized(row.y) || row.activity !== activity
      || typeof row.label !== "string") continue;
    if (!/^[a-z0-9][a-z0-9._-]{2,63}$/.test(row.label) && row.label !== "Analyst " + row.actor.slice(0, 6)) continue;
    const slide = row.slide ?? 0;
    if (room.surface === "presentation" && (!Number.isSafeInteger(slide) || slide < 0 || slide > 255)) continue;
    peers.set(row.actor, {actor:row.actor, label:row.label, x:row.x, y:row.y, ...(room.surface === "presentation" && {slide})});
  }
  return [...peers.values()];
}
