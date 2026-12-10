import strict from "node:assert/strict";
import { test } from "node:test";
import { authDestination, memberInviteToken, readUser, registerAccount, signedInDestination, signIn } from "./session";

const scopeId = "dc654888-614a-4255-8d71-267cf2119afe";
const documentId = "d1ea4cb2-e0c4-4746-b033-5ad7d82b1222";

test("a canvas invitation survives both same-origin sign-in hops", () => {
  const invite = "#canvas=dc654888-614a-4255-8d71-267cf2119afe." + "_".repeat(43);
  for (const path of ["/login", "/workspace"] as const) {
    strict.equal(authDestination(path, invite), path + invite);
    for (const invalid of ["", "#//example.invalid", "#redirect=https://example.invalid", invite.slice(0, -1), invite + "\n"]) {
      strict.equal(authDestination(path, invalid), path);
    }
  }
});

test("first sign-in restores the workspace page, document and customer scope", () => {
  const pages = ["", "/projects", "/customers", "/members", "/folders", "/markets", "/chat/personal"];
  for (const section of ["chat", "briefs", "presentations", "canvas"]) {
    pages.push("/" + section, "/" + section + "/" + documentId);
  }
  for (const page of pages) {
    const target = "/workspace" + page + "?customer=" + scopeId + "&project=" + documentId;
    const login = new URL(authDestination("/login", "", target), "https://example.invalid");
    strict.equal(login.pathname, "/login");
    strict.equal(login.searchParams.get("returnTo"), target);
    strict.equal(signedInDestination(login.search, ""), target);
  }
  const market = "/workspace/markets?country=GR";
  strict.equal(authDestination("/workspace", "", market), market);
  const chat = "/workspace/chat?folder=" + scopeId + "&chat=" + documentId;
  strict.equal(authDestination("/workspace", "", chat), chat);
  const linkedBrief = "/workspace/canvas?brief=" + documentId + "&customer=" + scopeId;
  const login = new URL(authDestination("/login", "", linkedBrief), "https://example.invalid");
  strict.equal(signedInDestination(login.search, ""), linkedBrief);
});

test("invitation secrets survive sign-in only as fragments", () => {
  const canvas = "#canvas=" + documentId + "." + "_".repeat(43);
  const member = "#invite=" + "af".repeat(32);
  for (const [target, fragment] of [["/workspace/canvas/" + documentId, canvas], ["/workspace/members", member]]) {
    const login = new URL(authDestination("/login", fragment, target), "https://example.invalid");
    strict.equal(login.hash, fragment);
    strict.equal(login.searchParams.get("returnTo"), target);
    strict.equal(signedInDestination(login.search, login.hash), target + fragment);
  }
  strict.equal(memberInviteToken(member), "af".repeat(32));
  for (const invalid of [member + "\n", member.toUpperCase(), member.slice(0, -1), member + "&x=1"]) {
    strict.equal(memberInviteToken(invalid), null);
    strict.equal(authDestination("/workspace", invalid, "/workspace/members"), "/workspace/members");
  }
  strict.equal(authDestination("/workspace", member, "/workspace/chat"), "/workspace/chat");
});

test("rejects invalid workspace destinations, scope values and ambiguous callback queries", () => {
  for (const invalid of [
    "https://example.invalid/workspace/chat", "//example.invalid/workspace", "/login", "/workspace/admin",
    "/workspace/../login", "/workspace%2fchat", "/workspace/chat/123", "/workspace/members/" + scopeId,
    "/workspace/chat/" + scopeId + "/more", "/workspace?customer=unknown", "/workspace?country=EL",
    "/workspace/markets?country=be", "/workspace?customer=" + scopeId + "&customer=" + scopeId,
    "/workspace/chat?name=hello", "/workspace/chat?customer=" + encodeURIComponent(scopeId + "\n"),
    "/workspace/members?brief=" + documentId, "/workspace/canvas?brief=unknown",
    "/workspace/members?invite=" + "a".repeat(64), "/workspace/members#invite=" + "a".repeat(64),
  ]) {
    strict.equal(authDestination("/login", "", invalid), "/login", invalid);
    strict.equal(signedInDestination("?" + new URLSearchParams({ returnTo: invalid }), ""), "/workspace", invalid);
  }
  strict.equal(signedInDestination("?returnTo=/workspace/chat&returnTo=/workspace/briefs", ""), "/workspace");
  strict.equal(signedInDestination("?returnTo=/workspace/chat&unknown=1", ""), "/workspace");
});

test("demo signs in without transmitting a demo password", async (t) => {
  let path: unknown;
  let options: RequestInit | undefined;
  t.mock.method(globalThis, "fetch", async (target: unknown, init: RequestInit) => {
    path = target;
    options = init;
    return new Response(null, { status: 204 });
  });
  strict.equal(await signIn(), null);
  strict.equal(path, "/api/auth/demo");
  strict.equal(options?.method, "POST");
  strict.equal(options?.body, undefined);
});

test("registration posts only valid new credentials and uses the session cookie", async (t) => {
  const credentials = { username: "buyer.be", password: "á".repeat(6) };
  const fetchMock = t.mock.method(globalThis, "fetch", async (path: unknown, init: RequestInit) => {
    strict.equal(path, "/api/auth/register");
    strict.equal(init.method, "POST");
    strict.equal(init.credentials, "same-origin");
    strict.equal(init.cache, "no-store");
    strict.deepEqual(JSON.parse(String(init.body)), credentials);
    return new Response(null, { status: 200 });
  });
  for (const username of ["ab", "BUYER", "buyer\n", "_buyer", "a".repeat(65)]) {
    strict.equal(await registerAccount({ ...credentials, username }), "registrationInvalid");
  }
  for (const password of ["a".repeat(11), "á".repeat(65)]) {
    strict.equal(await registerAccount({ ...credentials, password }), "registrationInvalid");
  }
  strict.equal(fetchMock.mock.callCount(), 0);
  strict.equal(await registerAccount(credentials), null);
  strict.equal(fetchMock.mock.callCount(), 1);
});

test("registration distinguishes validation, username conflicts, throttling and service errors", async (t) => {
  const credentials = { username: "buyer.be", password: "test-password-only" };
  let status = 400;
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status }));
  strict.equal(await registerAccount(credentials), "registrationInvalid");
  status = 409;
  strict.equal(await registerAccount(credentials), "usernameTaken");
  status = 429;
  strict.equal(await registerAccount(credentials), "rateLimited");
  strict.equal(await signIn(credentials), "rateLimited");
  status = 503;
  strict.equal(await registerAccount(credentials), "unavailable");
});

test("expired sessions return to sign-in", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 401 }));
  strict.equal(await readUser(new AbortController().signal), null);
});

test("session reads and writes respect caller cancellation and a 15-second deadline", async (t) => {
  const deadline = new AbortController();
  const caller = new AbortController();
  const timeout = t.mock.method(AbortSignal, "timeout", (milliseconds: number) => {
    strict.equal(milliseconds, 15_000);
    return deadline.signal;
  });
  const signals: AbortSignal[] = [];
  t.mock.method(globalThis, "fetch", async (_path: unknown, init: RequestInit) => {
    strict.ok(init.signal);
    signals.push(init.signal);
    return Response.json({ user: { name: "Buyer", role: "member" } });
  });
  await readUser(caller.signal);
  await signIn(undefined, caller.signal);
  await signIn();
  strict.equal(timeout.mock.callCount(), 3);
  caller.abort();
  strict.deepEqual(signals.map(signal => signal.aborted), [true, true, false]);
  deadline.abort();
  strict.equal(signals[2].aborted, true);
});

test("malformed sessions and upstream failures do not authenticate a user", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ user: { name: true, role: 42 } }));
  await strict.rejects(readUser(new AbortController().signal), /Invalid session/);
});
