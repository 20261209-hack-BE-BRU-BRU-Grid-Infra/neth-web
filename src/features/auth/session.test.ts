import strict from "node:assert/strict";
import { test } from "node:test";
import { authDestination, readUser, signIn } from "./session";

test("a canvas invitation survives both same-origin sign-in hops", () => {
  const invite = "#canvas=dc654888-614a-4255-8d71-267cf2119afe." + "_".repeat(43);
  for (const path of ["/login", "/workspace"] as const) {
    strict.equal(authDestination(path, invite), path + invite);
    for (const invalid of ["", "#//example.invalid", "#redirect=https://example.invalid", invite.slice(0, -1), invite + "\n"]) {
      strict.equal(authDestination(path, invalid), path);
    }
  }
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

test("expired sessions return to sign-in", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 401 }));
  strict.equal(await readUser(new AbortController().signal), null);
});

test("malformed sessions and upstream failures do not authenticate a user", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ user: { name: true, role: 42 } }));
  await strict.rejects(readUser(new AbortController().signal), /Invalid session/);
});
