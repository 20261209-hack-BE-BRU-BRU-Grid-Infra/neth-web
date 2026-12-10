import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchCountryDashboard } from "./fetchCountryDashboard";
import { readCountryDashboard } from "./useCountryDashboard";
import { parseDashboard } from "../market/dashboard";

const unavailable = { source: "Market signals", status: "unavailable" };
const aggregate = { country: "BE", signals: [], source_status: [unavailable] };
const withheld = { country: "BE", signals: [], source_status: [
  { source: "Eurostat", material: "cable", country: "BE", geo: "BE", status: "ok", value_available: false },
] };

test("one unavailable aggregate recovers from the same market on its second request", async (t) => {
  const signal = new AbortController().signal;
  let calls = 0;
  t.mock.method(globalThis, "fetch", async (path: string, init: RequestInit) => {
    assert.equal(path, "/api/dashboard?country=BE");
    assert.equal(init.signal, signal);
    assert.equal(init.cache, "no-store");
    assert.equal(init.credentials, "same-origin");
    return Response.json(++calls === 1 ? aggregate : withheld);
  });
  const result = await readCountryDashboard("BE", signal);
  assert.equal(calls, 2);
  assert.equal(result.data?.entries.cable?.status?.value_available, false);
});

test("a continuing aggregate outage stops after the second request and permits a manual refresh", async (t) => {
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => Response.json(++calls <= 2 ? aggregate : withheld));
  const read = () => readCountryDashboard("BE", new AbortController().signal);
  await assert.rejects(read());
  assert.equal(calls, 2);
  assert.equal((await read()).data?.entries.cable?.status?.status, "ok");
  assert.equal(calls, 3);
});

test("publisher gaps, malformed or cross-country receipts and terminal HTTP errors get one request", async (t) => {
  let reply = Response.json(withheld);
  const fetch = t.mock.method(globalThis, "fetch", async () => reply);
  const read = () => readCountryDashboard("BE", new AbortController().signal);
  assert.equal((await read()).data?.entries.cable?.signal, undefined);
  assert.equal(fetch.mock.callCount(), 1);
  for (const bad of [{ ...aggregate, country: "ES" }, { ...aggregate, source_status: [] },
    { ...aggregate, source_status: [{ ...unavailable, geo: "DE" }] },
    { ...withheld, source_status: [{ ...withheld.source_status[0], geo: "DE" }] }]) {
    const before = fetch.mock.callCount();
    reply = Response.json(bad);
    await assert.rejects(read());
    assert.equal(fetch.mock.callCount(), before + 1);
  }
  for (const status of [401, 403, 429, 503]) {
    const before = fetch.mock.callCount();
    reply = new Response(null, { status });
    if (status === 401) assert.equal((await read()).problem, "signIn");
    else await assert.rejects(read());
    assert.equal(fetch.mock.callCount(), before + 1);
  }
});

test("leaving the market cancels its pending aggregate recovery", async (t) => {
  const request = new AbortController();
  const fetch = t.mock.method(globalThis, "fetch", async () => {
    request.abort();
    return Response.json(aggregate);
  });
  await assert.rejects(readCountryDashboard("BE", request.signal));
  assert.equal(fetch.mock.callCount(), 1);
});

test("the overview receives its actual personal reviews before the retry settles or fails", async (t) => {
  const partial = { ...aggregate, reviews_status: "ok", reviews: [
    { request_id: "review-01", text: "Check the copper receipt", decision: "pending" },
  ] };
  const received: string[] = [];
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => {
    if (++calls === 1) return Response.json(partial);
    assert.deepEqual(received, ["review-01"]);
    throw new TypeError("Connection closed");
  });
  await assert.rejects(fetchCountryDashboard("BE", new AbortController().signal, body => {
    received.push(...parseDashboard(body, "BE").reviews.map(row => row.request_id));
  }));
  assert.equal(calls, 2);
  assert.deepEqual(received, ["review-01"]);
});
