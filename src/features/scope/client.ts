import type {
  WorkspaceCommand, WorkspaceCommandResult, WorkspaceCustomer, WorkspaceItem, WorkspaceKind,
  WorkspaceMember, WorkspaceSnapshot,
} from "./types";

export class WorkspaceRequestError extends Error {
  constructor(readonly status: number, readonly code: string | null = null) {
    super("Workspace request failed");
    this.name = "WorkspaceRequestError";
  }
}

function invalid(): never {
  throw new WorkspaceRequestError(502, "invalid_workspace_response");
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return invalid();
  return value as Record<string, unknown>;
}

function string(value: unknown): string {
  return typeof value === "string" && value.length > 0 ? value : invalid();
}

function integer(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : invalid();
}

function array<T>(value: unknown, parse: (row: unknown) => T): T[] {
  return Array.isArray(value) ? value.map(parse) : invalid();
}

function member(value: unknown): WorkspaceMember {
  const row = record(value);
  return { actor: string(row.actor), role: role(row.role), ...(typeof row.label === "string" ? { label: row.label } : {}) };
}

function role(value: unknown) {
  return value === "owner" || value === "editor" ? value : invalid();
}

function customer(value: unknown): WorkspaceCustomer {
  const row = record(value);
  return { id: string(row.id), name: string(row.name), country: string(row.country), role: role(row.role) };
}

const kinds = new Set<WorkspaceKind>(["project", "folder", "chat", "brief", "canvas", "presentation"]);

function item(value: unknown, customerId: string, full = false): WorkspaceItem {
  const row = record(value);
  if (row.customer_id !== customerId || !kinds.has(row.kind as WorkspaceKind)) return invalid();
  return { id: string(row.id), customer_id: customerId, parent_id: row.parent_id === null ? null : string(row.parent_id),
    kind: row.kind as WorkspaceKind, title: string(row.title), updated_by: string(row.updated_by),
    revision: integer(row.revision), body: row.body === undefined && !full ? {} : record(row.body) };
}

export function parseSnapshot(raw: unknown, requested: string | null): WorkspaceSnapshot {
  const value = record(raw);
  const selected = customer(value.customer);
  const customers = array(value.customers, customer);
  if (requested !== null && selected.id !== requested) return invalid();
  if (!customers.some(entry => entry.id === selected.id && entry.role === selected.role)) return invalid();
  const items = array(value.items, row => item(row, selected.id));
  if (new Set(items.map(row => row.id)).size !== items.length) return invalid();
  const actor = string(value.actor);
  const members = array(value.members, member);
  if (!members.some(entry => entry.actor === actor && entry.role === selected.role)) return invalid();
  return { actor, customer: selected, customers, items, members, cursor: integer(value.cursor) };
}

async function request(path: string, options?: RequestInit): Promise<Record<string, unknown>> {
  let response: Response;
  try {
    const timeout = AbortSignal.timeout(20_000);
    const signal = options?.signal ? AbortSignal.any([timeout, options.signal]) : timeout;
    response = await fetch(path, { ...options, signal, mode: "same-origin", credentials: "same-origin", cache: "no-store" });
  } catch (failure) {
    if (options?.signal?.aborted) throw failure;
    throw new WorkspaceRequestError(0, "network_error");
  }
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const code = body && typeof body === "object" && "error" in body && typeof body.error === "string" ? body.error : null;
    throw new WorkspaceRequestError(response.status, code);
  }
  return record(await response.json().catch(invalid));
}

export async function fetchSnapshot(selector: string | null, signal: AbortSignal) {
  const path = selector === null ? "/api/workspace" : "/api/workspace?" + new URLSearchParams({ customer_id: selector });
  return parseSnapshot(await request(path, { signal }), selector);
}

export async function fetchDocument(customerId: string, id: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ customer_id: customerId });
  const response = await request("/api/workspace/documents/" + encodeURIComponent(id) + "?" + params, { signal });
  const document = item(response.item, customerId, true);
  return document.id === id ? document : invalid();
}

export async function hasNewEvents(customerId: string, after: number, signal: AbortSignal) {
  const params = new URLSearchParams({ customer_id: customerId, after: String(after), limit: "100" });
  const value = await request("/api/workspace/events?" + params, { signal });
  if (!Array.isArray(value.events)) return invalid();
  const cursor = integer(value.cursor);
  return cursor !== after || value.events.length > 0;
}

export async function submitCommand(payload: WorkspaceCommand, customerId: string, signal?: AbortSignal): Promise<WorkspaceCommandResult> {
  const unscoped = payload.action === "create_customer" || payload.action === "join";
  if (!unscoped && payload.customer_id !== undefined && payload.customer_id !== customerId) {
    throw new WorkspaceRequestError(403, "scope_mismatch");
  }
  const value = await request("/api/workspace", { method: "POST", signal, headers: { "Content-Type": "application/json" },
    body: JSON.stringify(unscoped ? payload : { ...payload, customer_id: customerId }) });
  if (unscoped) return { customer: customer(value.customer) };
  if (payload.action === "create_invite") {
    return { token: string(value.token), expires_at: typeof value.expires_at === "number" ? integer(value.expires_at) : string(value.expires_at) };
  }
  if (payload.action === "remove_member") return value.ok === true ? { ok: true } : invalid();
  const changed = item(value.item, customerId, true);
  if (payload.id !== undefined && changed.id !== payload.id) return invalid();
  return { item: changed };
}
