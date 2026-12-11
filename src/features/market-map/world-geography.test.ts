import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { countryAtLocation, loadWorldGeography, type WorldCountry } from "./world-geography";

const reference = JSON.parse(readFileSync("public/maps/world-countries.v1.json", "utf8"));
const countries: WorldCountry[] = reference.countries;

test("loads one same-origin public map, retries a failure and shares a successful request", async (t) => {
  let response = new Response("offline", { status: 503 });
  const network = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "/maps/world-countries.v1.json");
    assert.equal(init.credentials, "omit");
    return response;
  });
  await assert.rejects(loadWorldGeography());
  response = Response.json({ schema: 1, countries: [{ code: "ZZ" }] });
  await assert.rejects(loadWorldGeography());
  response = Response.json(reference);
  const [first, second] = await Promise.all([loadWorldGeography(), loadWorldGeography()]);
  assert.equal(first, second);
  assert.equal(network.mock.callCount(), 3);
  assert.equal(first.length, 240);
  assert.equal(new Set(first.map((country) => country.code)).size, first.length);
  assert.equal(reference.source.license, "Public domain");
});

test("locates EU, island, overseas, and non-EU points without sending the coordinates", () => {
  for (const [latitude, longitude, code] of [
    [50.85, 4.35, "BE"], [52.52, 13.405, "DE"], [40.4168, -3.7038, "ES"],
    [49.6116, 6.1319, "LU"], [35.875, 14.438, "MT"], [48.8566, 2.3522, "FR"],
    [3.75, -53.15, "FR"], [38.907, -77.037, "US"], [-18.02, 178.02, "FJ"],
  ] as const) {
    assert.equal(countryAtLocation(countries, latitude, longitude, 100)?.code, code, `At ${latitude}, ${longitude}`);
  }
  const france = countries.find((country) => country.code === "FR")!;
  assert.ok(france.extent[0] < france.bounds[0] - 70, "country focus uses metropolitan France");
});

test("returns no country on water, for uncertain positions, on disputed units or outside valid ranges", () => {
  assert.equal(countryAtLocation(countries, 0, 0), undefined);
  assert.equal(countryAtLocation(countries, 50.85, 4.35, 200_000), undefined);
  assert.equal(countryAtLocation(countries, 9.443889, 46.731595), undefined);
  for (const [lat, lon, accuracy] of [[NaN, 0, 1], [91, 0, 1], [0, 181, 1], [0, 0, -1]]) {
    assert.equal(countryAtLocation(countries, lat, lon, accuracy), undefined);
  }
});

test("respects polygon holes and the device uncertainty radius at a shared frontier", () => {
  const place: WorldCountry = {
    code: "AA", name: "West", anchor: [356, 180], bounds: [350, 170, 360, 190],
    extent: [350, 170, 360, 190], path: "M350,170 360,170 360,190 350,190ZM354,178 354,182 356,182 356,178Z",
  };
  const east = { ...place, code: "BB", name: "East", extent: [360, 170, 370, 190], path: "M360,170 370,170 370,190 360,190Z" } satisfies WorldCountry;
  assert.equal(countryAtLocation([place, east], 0, -2.5), undefined);
  assert.equal(countryAtLocation([place, east], 0, 0), undefined);
  assert.equal(countryAtLocation([place, east], 0, 0.05, 10_000), undefined);
  assert.equal(countryAtLocation([place, east], 0, 0.05, 100)?.code, "BB");
});
