import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { geoArea, geoContains, geoOrthographic, geoPath } from "d3-geo";
import { countryGeometry, globeCoordinates } from "./globeGeometry";
import type { WorldCountry } from "./world-geography";

const { countries }: { countries: WorldCountry[] } = JSON.parse(readFileSync("public/maps/world-countries.v1.json", "utf8"));

function geometry(code: string) {
  return countryGeometry(countries.find(country => country.code === code)!);
}

test("converts plate carrée points back to longitude and latitude", () => {
  assert.deepEqual(globeCoordinates([0, 0]), [-180, 90]);
  assert.deepEqual(globeCoordinates([720, 360]), [180, -90]);
  assert.deepEqual(globeCoordinates([360, 180]), [0, 0]);
});

test("keeps every country smaller than a hemisphere after spherical clipping", () => {
  for (const country of countries) {
    const area = geoArea(countryGeometry(country));
    assert.ok(area > 0 && area < 2 * Math.PI, country.name);
  }
});

test("preserves enclaves, overseas territories, and countries crossing the date line", () => {
  assert.equal(geoContains(geometry("ZA"), [28.2, -29.5]), false);
  assert.equal(geoContains(geometry("LS"), [28.2, -29.5]), true);
  assert.equal(geoContains(geometry("FR"), [-53.15, 3.75]), true);
  assert.equal(geoContains(geometry("FJ"), [178.02, -18.02]), true);
  assert.equal(geoContains(geometry("FJ"), [-179.9, -16.83]), true);
});

test("country paths disappear beyond the limb and reappear when the globe turns", () => {
  const projection = geoOrthographic().clipAngle(90);
  const path = geoPath(projection);
  assert.equal(path(geometry("JP")), null);
  projection.rotate([-138, -35]);
  assert.ok(path(geometry("JP")));
});
