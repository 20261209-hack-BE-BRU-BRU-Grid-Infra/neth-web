export type User = { name: string; role: string };
export type AuthError = "invalid" | "unavailable";

const canvasInvite = /^#canvas=[\da-fA-F]{8}-[\da-fA-F]{4}-[\da-fA-F]{4}-[\da-fA-F]{4}-[\da-fA-F]{12}\.[A-Za-z\d_-]{43}$/;

export function authDestination(path: "/login" | "/workspace", fragment: string): string {
  return canvasInvite.exec(fragment)?.[0] === fragment ? path + fragment : path;
}

export async function signIn(credentials?: { username: string; password: string }): Promise<AuthError | null> {
  try {
    const response = await fetch(credentials ? "/api/auth/login" : "/api/auth/demo", {
      method: "POST", credentials: "same-origin", cache: "no-store",
      headers: credentials ? { "Content-Type": "application/json" } : undefined,
      body: credentials ? JSON.stringify(credentials) : undefined,
    });
    if (response.ok) return null;
    return response.status === 401 || response.status === 403 ? "invalid" : "unavailable";
  } catch {
    return "unavailable";
  }
}

export async function readUser(signal: AbortSignal): Promise<User | null> {
  const response = await fetch("/api/session", { credentials: "same-origin", cache: "no-store", signal });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Session service unavailable");
  const { user } = await response.json();
  if (!user || typeof user.name !== "string" || typeof user.role !== "string") {
    throw new Error("Invalid session response");
  }
  return { name: user.name, role: user.role };
}
