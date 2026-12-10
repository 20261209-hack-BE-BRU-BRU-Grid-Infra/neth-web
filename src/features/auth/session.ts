import { isMarket } from "../geography/model";

export type User = { name: string; role: string };
export type AuthError = "invalid" | "unavailable" | "rateLimited";
export type AccountError = AuthError | "registrationInvalid" | "usernameTaken";
type Credentials = { username: string; password: string };

const canvasInvite = /^#canvas=[\da-fA-F]{8}-[\da-fA-F]{4}-[\da-fA-F]{4}-[\da-fA-F]{4}-[\da-fA-F]{12}\.[A-Za-z\d_-]{43}$/;
const workspacePages = new Set(["/workspace", "/workspace/projects", "/workspace/customers", "/workspace/members", "/workspace/folders", "/workspace/markets", "/workspace/chat/personal"]);
const documentPages = new Set(["/workspace/chat", "/workspace/briefs", "/workspace/presentations", "/workspace/canvas"]);
const scopeKeys = new Set(["customer", "project", "folder", "chat"]);
const SESSION_TIMEOUT_MS = 15_000;

export function memberInviteToken(fragment: string): string | null {
  const match = /^#invite=([0-9a-f]{64})$/.exec(fragment);
  return match && match[0] === fragment ? match[1] : null;
}

function isUuid(value: string): boolean {
  return value.length === 36 && /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(value);
}

function isWorkspacePage(pathname: string): boolean {
  if (workspacePages.has(pathname) || documentPages.has(pathname)) return true;
  const slash = pathname.lastIndexOf("/");
  return documentPages.has(pathname.slice(0, slash)) && isUuid(pathname.slice(slash + 1));
}

function workspaceReturnPath(candidate?: string | null): string {
  if (!candidate) return "/workspace";
  const firstQuery = candidate.indexOf("?");
  const pathname = firstQuery < 0 ? candidate : candidate.slice(0, firstQuery);
  if (!isWorkspacePage(pathname)) return "/workspace";
  if (firstQuery < 0) return pathname;
  const scope = new URLSearchParams();
  for (const [key, value] of new URLSearchParams(candidate.slice(firstQuery + 1))) {
    const idKey = scopeKeys.has(key) || key === "brief" && pathname === "/workspace/canvas";
    const allowed = key === "country" ? isMarket(value) : idKey && isUuid(value);
    if (!allowed || scope.has(key)) return "/workspace";
    scope.set(key, value);
  }
  return scope.size ? pathname + "?" + scope.toString() : pathname;
}

export function authDestination(path: "/login" | "/workspace", fragment: string, requestedPath?: string | null): string {
  const target = workspaceReturnPath(requestedPath);
  const isMemberInvitation = target.split("?")[0] === "/workspace/members" && memberInviteToken(fragment) !== null;
  const suffix = isMemberInvitation || canvasInvite.exec(fragment)?.[0] === fragment ? fragment : "";
  if (path === "/workspace") return target + suffix;
  const query = target === "/workspace" ? "" : "?" + new URLSearchParams({ returnTo: target }).toString();
  return path + query + suffix;
}

export function signedInDestination(search: string, fragment: string): string {
  const query = new URLSearchParams(search);
  return authDestination("/workspace", fragment, query.size === 1 ? query.get("returnTo") : null);
}

function sessionSignal(caller?: AbortSignal): AbortSignal {
  const deadline = AbortSignal.timeout(SESSION_TIMEOUT_MS);
  return caller ? AbortSignal.any([caller, deadline]) : deadline;
}

async function sessionRequest(path: string, credentials?: Credentials, signal?: AbortSignal): Promise<number> {
  try {
    const response = await fetch(path, {
      method: "POST", credentials: "same-origin", cache: "no-store", signal: sessionSignal(signal),
      headers: credentials ? { "Content-Type": "application/json" } : undefined,
      body: credentials ? JSON.stringify(credentials) : undefined,
    });
    return response.status;
  } catch {
    return 0;
  }
}

export async function signIn(credentials?: Credentials, signal?: AbortSignal): Promise<AuthError | null> {
  const status = await sessionRequest(credentials ? "/api/auth/login" : "/api/auth/demo", credentials, signal);
  if (status >= 200 && status < 300) return null;
  if (status === 429) return "rateLimited";
  return status === 401 || status === 403 ? "invalid" : "unavailable";
}

export async function registerAccount(credentials: Credentials, signal?: AbortSignal): Promise<AccountError | null> {
  const { username, password } = credentials;
  const passwordBytes = new TextEncoder().encode(password).length;
  const usernameMatch = /^[a-z0-9][a-z0-9._-]{2,63}$/.exec(username);
  if (usernameMatch?.[0] !== username || passwordBytes < 12 || passwordBytes > 128) return "registrationInvalid";
  const status = await sessionRequest("/api/auth/register", credentials, signal);
  if (status >= 200 && status < 300) return null;
  if (status === 400) return "registrationInvalid";
  if (status === 409) return "usernameTaken";
  return status === 429 ? "rateLimited" : "unavailable";
}

export async function readUser(signal: AbortSignal): Promise<User | null> {
  const response = await fetch("/api/session", { credentials: "same-origin", cache: "no-store", signal: sessionSignal(signal) });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Session service unavailable");
  const { user } = await response.json();
  if (!user || typeof user.name !== "string" || typeof user.role !== "string") {
    throw new Error("Invalid session response");
  }
  return { name: user.name, role: user.role };
}
