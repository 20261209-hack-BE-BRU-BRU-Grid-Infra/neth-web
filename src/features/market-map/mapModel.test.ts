import assert from "node:assert/strict";
import { test } from "node:test";
import type { MarketSignal, MarketSnapshot } from "../geography/model";
import { changeFromLastMonth, countriesToFetch, countryClients, countrySignals, latestMarketReadings } from "./mapModel";

test("tenant client markers count distinct authorized customers, including unsupported regions", () => {
  const client = { id: "a", name: "Copper Buyer", country: "US", role: "owner" as const };
  const groups = countryClients([client, client, { ...client, id: "b", country: "us" }]);
  assert.deepEqual(groups.get("US")?.map(row => row.id), ["a", "b"]);
  assert.deepEqual(countriesToFetch("US", ["US"], false), []);
  assert.deepEqual(countriesToFetch("BE", ["DE", "BE", "US"], false), ["BE", "DE"]);
  assert.equal(countriesToFetch("EU", [], true).length, 28);
});

test("a regional aggregate or missing receipt cannot create a national map signal", () => {
  const signal: MarketSignal = { country: "BE", source: "Elia", value: 120, unit: "EUR/MWh", observed_at: "2026-12-10T12:00:00Z", url: "https://opendata.elia.be" };
  const entries: MarketSnapshot["entries"] = { power_market: { signal, status: { country: "BE", source: "Elia", status: "ok" } } };
  assert.deepEqual(countrySignals({ country: "EU", entries }), []);
  assert.deepEqual(countrySignals({ country: "BE", entries }), [{ material: "power_market", signal }]);
  assert.deepEqual(countrySignals({ country: "BE", entries: { power_market: { signal } } }), []);
});

test("monthly change requires consecutive published months", () => {
  const signal: MarketSignal = { country: "DE", source: "Eurostat", value: 110, unit: "Index (2021 = 100)", observed_at: "2026-03-01", url: "https://ec.europa.eu",
    history: [{ date: "2026-02-01", value: 100 }, { date: "2026-03-01", value: 110 }] };
  assert.ok(Math.abs((changeFromLastMonth(signal) ?? 0) - 0.1) < 1e-8);
  assert.equal(changeFromLastMonth({ ...signal, history: [{ date: "2026-01-01", value: 100 }, { date: "2026-03-01", value: 110 }] }), undefined);
});

test("world activity shows one latest verified observation per reporting geography", () => {
  const reading = (country: "BE" | "DE", observed_at: string) => ({
    signal: { country, source: "Eurostat" as const, observed_at, url: "https://ec.europa.eu", unit: "Index", value: 104 },
    status: { country, source: "Eurostat" as const, status: "ok" as const },
  });
  const old = reading("BE", "2026-06-01");
  const latest = reading("BE", "2026-10-01");
  const german = reading("DE", "2026-09-01");
  const result = latestMarketReadings([
    { country: "DE", entries: { cable: german } },
    { country: "EU", entries: { power_market: latest } },
    { country: "BE", entries: { cable: old, line: latest } },
    { country: "FR", entries: {} },
  ]);
  assert.deepEqual(result.map(row => [row.signal.country, row.material]), [["BE", "line"], ["DE", "cable"]]);
});
