import assert from "node:assert/strict";
import { test } from "node:test";
import { isMarket, marketGeo, parseMarket } from "./model";
import { historyWindow } from "./history";

const dataset = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpp_m";
const observed_at = "2026-10-01";
const retrieved_at = "2026-12-10T19:55:35Z";

function eurostatUrl(geo: string) {
  const query = new URLSearchParams({ freq: "M", indic_bt: "PRC_PRR", nace_r2: "C2444", s_adj: "NSA",
    unit: "I21", geo, lang: "en", lastTimePeriod: "60" });
  return `${dataset}?${query}`;
}

const copper = {
  source: "Eurostat", material: "cable", country: "DE", geo: "DE", url: eurostatUrl("DE"),
  title: "Germany producer prices · Copper production", observed_at, value: 158.5,
  unit: "Index (2021 = 100)", quality: null, freshness: "current", language: "en",
  dataset_label: "Industrial producer prices - monthly data",
};
const copperStatus = { source: "Eurostat", material: "cable", country: "DE", geo: "DE", status: "ok", freshness: "current" };
const elia = {
  source: "Elia", material: "power_market", country: "BE", geo: "BE", title: "Belgian quarter-hour imbalance settlement price",
  observed_at: "2026-12-10T17:15:00Z", value: 0, unit: "EUR/MWh", quality: "NotValidated", freshness: "current",
  url: "https://opendata.elia.be/api/explore/v2.1/catalog/datasets/ods162/records?where=datetime+%3D+date%272026-12-10T17%3A15%3A00Z%27&limit=2",
};
const eliaStatus = { source: elia.source, material: elia.material, country: "BE", geo: "BE", status: "ok", value_available: true };

test("six and twelve months are calendar windows ending at the latest published month", () => {
  const rows = ["2025-10-01", "2025-11-01", "2026-04-01", "2026-05-01", "2026-10-01"].map(date => ({ date, value: copper.value }));
  const result = parseMarket(snapshot("DE", [{ ...copper, history: rows }], [copperStatus]), "DE");
  const history = result.entries.cable?.signal?.history;
  assert.deepEqual(history, rows);
  assert.deepEqual(historyWindow(history!, "6"), rows.slice(3));
  assert.deepEqual(historyWindow(history!, "12"), rows.slice(1));
  assert.deepEqual(historyWindow(history!, "all"), rows);
});

test("a single reference month remains a single point and older dashboards retain their latest value", () => {
  const last = { date: copper.observed_at, value: copper.value };
  const single = parseMarket(snapshot("DE", [{ ...copper, history: [last] }], [copperStatus]), "DE");
  assert.deepEqual(single.entries.cable?.signal?.history, [last]);
  assert.equal(parseMarket(snapshot("DE", [copper], [copperStatus]), "DE").entries.cable?.signal?.history, undefined);
});

test("rejects unordered, duplicated, invalid, excessive and mismatched history, including monthly history on Elia", () => {
  const last = { date: copper.observed_at, value: copper.value };
  for (const history of [[], [last, last], [last, { ...last, date: "2025-01-01" }], [{ ...last, date: "2026-13-01" }, last],
    [{ ...last, date: "2025-01-15" }, last], [{ ...last, value: Infinity }], [{ ...last, value: 0 }, last],
    [{ ...last, value: 150 }], [{ ...last, date: "2026-09-01" }], Array.from({ length: 61 }, () => last)]) {
    assert.throws(() => parseMarket(snapshot("DE", [{ ...copper, history }], [copperStatus]), "DE"));
  }
  assert.throws(() => parseMarket(snapshot("BE", [{ ...elia, history: [last] }], [eliaStatus]), "BE"));
});

function snapshot(country: string, signals: readonly unknown[], source_status: readonly unknown[]) {
  return { country, retrieved_at, signals, source_status };
}

test("the workspace country and Eurostat geography remain distinct", () => {
  for (const country of ["BE", "DE", "ES", "FR", "IT", "GR", "EU"]) assert.equal(isMarket(country), true);
  for (const unsupported of ["EL", "EU27_2020", "de", "ZZ", null]) assert.equal(isMarket(unsupported), false);
  assert.equal(marketGeo("GR"), "EL");
  assert.equal(marketGeo("EU"), "EU27_2020");
  assert.equal(marketGeo("DE"), "DE");
});

test("the selected country retains its numeric value, unit, reference period and publisher URL", () => {
  const parsed = parseMarket(snapshot("DE", [copper], [copperStatus]), "DE");
  const observation = parsed.entries.cable?.signal;
  assert.equal(parsed.country, "DE");
  assert.equal(parsed.retrievedAt, retrieved_at);
  assert.equal(observation?.value, copper.value);
  assert.equal(observation?.unit, copper.unit);
  assert.equal(observation?.observed_at, observed_at);
  assert.equal(observation?.url, copper.url);
});

test("an unavailable Belgian series stays unavailable and does not borrow the EU index", () => {
  const status = { source: "Eurostat", country: "BE", geo: "BE", material: "cable", status: "unavailable" };
  const manufacturing = { ...copper, country: "BE", geo: "BE", material: "manufacturing", title: "Belgian manufacturing",
    url: eurostatUrl("BE").replace("nace_r2=C2444", "nace_r2=C"), value: 136 };
  const context = { ...status, material: "manufacturing", status: "ok" };
  const parsed = parseMarket(snapshot("BE", [manufacturing], [status, context]), "BE");
  assert.equal(parsed.entries.cable?.status?.status, "unavailable");
  assert.equal(parsed.entries.cable?.signal, undefined);
  assert.equal(parsed.entries.manufacturing?.signal?.value, 136);
  const european = { ...copper, country: "EU", geo: "EU27_2020", url: eurostatUrl("EU27_2020"), value: 160, quality: "i" };
  assert.throws(() => parseMarket(snapshot("DE", [european], [copperStatus]), "DE"));
});

test("unknown, absent or mismatched country envelopes are rejected", () => {
  assert.throws(() => parseMarket({ signals: [], source_status: [] }, "DE"));
  assert.throws(() => parseMarket(snapshot("ZZ", [], []), "DE"));
  assert.throws(() => parseMarket(snapshot("FR", [], []), "DE"));
});

test("a national label cannot override the geography or publisher of its citation", () => {
  const invalid = [
    { ...copper, geo: "EU27_2020" },
    { ...copper, url: eurostatUrl("EU27_2020") },
    { ...copper, url: `${copper.url}&geo=BE` },
    { ...copper, url: copper.url.replace("C2444", "C2711") },
    { ...copper, url: copper.url.replace("ec.europa.eu", "dataset.example.org") },
    { ...copper, source: "Unknown publisher" },
  ];
  for (const signal of invalid) {
    assert.throws(() => parseMarket(snapshot("DE", [signal], [copperStatus]), "DE"));
  }
});

test("Belgian balancing zero keeps its unit and appears only in Belgian or European context", () => {
  for (const country of ["BE", "EU"] as const) {
    const signal = parseMarket(snapshot(country, [elia], [eliaStatus]), country).entries.power_market?.signal;
    assert.equal(signal?.value, 0);
    assert.equal(signal?.unit, "EUR/MWh");
    assert.equal(signal?.quality, "NotValidated");
  }
  assert.throws(() => parseMarket(snapshot("DE", [elia], [eliaStatus]), "DE"));
  assert.throws(() => parseMarket(snapshot("BE", [{ ...elia, quality: "DataIssue" }], [eliaStatus]), "BE"));
});

test("a flagged Elia observation remains distinct from both zero and out-of-scope coverage", () => {
  const issue = { ...eliaStatus, quality: "DataIssue", value_available: false, observed_at: elia.observed_at };
  const belgian = parseMarket(snapshot("BE", [], [issue]), "BE").entries.power_market;
  assert.equal(belgian?.status?.status, "ok");
  assert.equal(belgian?.status?.value_available, false);
  assert.equal(belgian?.signal, undefined);

  const outside = { ...eliaStatus, status: "out_of_scope", value_available: false };
  const german = parseMarket(snapshot("DE", [], [outside]), "DE").entries.power_market;
  assert.equal(german?.status?.status, "out_of_scope");
  assert.equal(german?.signal, undefined);
});
