import strict from "node:assert/strict";
import { test } from "node:test";
import { readUser, signIn } from "./session";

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
