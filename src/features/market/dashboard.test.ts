import assert from "node:assert/strict";
import { test } from "node:test";
import { parseDashboard } from "./dashboard";
import { displayDate, observedDate, signalTitle } from "./format";

const sample = {
  title: "Test observation", source: "Example source", material: "cable",
  url: "https://example.org/observations", observed_at: "2026-11-01",
};
const feed = {
  signals: [sample], source_status: [{ source: "Example source", status: "ok" }],
  reviews: [], reviews_status: "ok",
};

test("a zero is retained and an absent value stays absent", () => {
  const signal = { ...sample, value: 0, unit: "index" };
  const data = parseDashboard({ ...feed, signals: [signal, sample, signal] });
  assert.equal(data.signals.length, 2);
  assert.equal(data.signals[0].value, 0);
  assert.equal(data.signals[1].value, undefined);
  assert.equal(data.signals[0].published_at, undefined);
});

test("source URLs must be HTTP(S) and omit credentials", () => {
  for (const url of ["javascript:alert(1)", "//example.org/", "https://user:pass@example.org/"]) {
    assert.throws(() => parseDashboard({ ...feed, signals: [{ ...sample, url }] }));
  }
});

test("partial outages are preserved and invalid decisions fail closed", () => {
  const outage = parseDashboard({ ...feed, reviews_status: "unavailable" });
  assert.equal(outage.reviews_status, "unavailable");
  assert.equal(outage.signals.length, 1);
  const reviews = [{ request_id: "1", text: "Review this", decision: "unknown" }];
  assert.throws(() => parseDashboard({ ...feed, reviews }));
});

test("categorized rejections survive a refresh and approvals cannot carry rejection reasons", () => {
  const reviewed = { request_id: "request", text: "Review", decision: "reject", reason: "citation" };
  const data = parseDashboard({ ...feed, reviews: [reviewed] });
  assert.equal(data.reviews[0].reason, "citation");
  for (const invalid of [{ ...reviewed, reason: "typo" }, { ...reviewed, decision: "approve" }]) {
    assert.throws(() => parseDashboard({ ...feed, reviews: [invalid] }));
  }
});

test("calendar dates use their original day, and unparseable dates are labelled", () => {
  const expected = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeZone: "UTC" });
  assert.equal(displayDate("2026-11-01", "es", "n/d"), expected.format(new Date("2026-11-01T00:00:00Z")));
  assert.equal(displayDate("not a date", "es", "n/d"), "n/d");
});

test("data issues can withhold a reachable feed while other proxy values remain attributable", () => {
  const retrieved_at = "2026-12-10T10:00:00Z";
  const status = {
    source: "Elia", status: "ok", material: "power_market", value_available: false,
    quality: "DataIssue", observed_at: "2026-12-10T09:45:00Z", freshness: "current",
  };
  const metric = {
    ...sample, title: "EU-27 producer prices · Copper production (latest value imputed by Eurostat)",
    source: "Eurostat", quality: "i", freshness: "stale", value: 110,
  };
  const result = parseDashboard({ ...feed, retrieved_at, source_status: [status], signals: [metric] });
  assert.deepEqual(result.source_status[0], status);
  assert.equal(result.retrieved_at, retrieved_at);
  assert.equal(result.signals[0].freshness, "stale");
  assert.equal(result.signals[0].quality, "i");
  assert.match(signalTitle(result.signals[0], "es"), /cobre/i);
  assert.match(observedDate(result.signals[0], "es").date, /noviembre/i);
});

test("the overview keeps personal reviews when a scoped publisher is unreachable", () => {
  const review = { request_id: "turn", text: "Review a quote", decision: "pending" };
  const source = { source: "Market signals", status: "unavailable" };
  const scoped = { ...feed, country: "BE", signals: [], source_status: [source], reviews: [review] };
  assert.equal(parseDashboard(scoped, "BE").reviews[0].request_id, "turn");
  assert.throws(() => parseDashboard(scoped, "DE"));
});

test("national source coverage preserves unpublished and out-of-scope statuses", () => {
  const german = { source: "Eurostat", material: "cable", country: "DE", geo: "DE", status: "ok", value_available: false };
  const belgian = { source: "Elia", material: "power_market", country: "BE", geo: "BE", status: "out_of_scope" };
  const data = parseDashboard({ ...feed, country: "DE", signals: [], source_status: [german, belgian] }, "DE");
  assert.equal(data.source_status[0].value_available, false);
  assert.equal(data.source_status[1].status, "out_of_scope");
  assert.equal(data.source_status[1].country, "BE");
  assert.deepEqual(data.signals, []);
});

test("a recognized publisher URL cannot carry a different unvalidated market signal", () => {
  const url = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpp_m?geo=DE&nace_r2=C2444&freq=M&indic_bt=PRC_PRR&s_adj=NSA&unit=I21";
  const copper = { ...sample, source: "Eurostat", country: "DE", geo: "DE", unit: "Index (2021 = 100)", value: 100, url };
  const status = { source: "Eurostat", material: "cable", country: "DE", geo: "DE", status: "ok" };
  const rows = [copper, { ...copper, material: "unverified", country: "BE" }];
  assert.throws(() => parseDashboard({ ...feed, country: "DE", signals: rows, source_status: [status] }, "DE"));
});
