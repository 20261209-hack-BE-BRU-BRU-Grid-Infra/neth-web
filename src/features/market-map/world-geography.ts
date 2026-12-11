/**
 * Natural Earth 1:50m, public domain. All 242 source features are represented by 240 keys.
 * Australia, Indian Ocean Territories, and Ashmore and Cartier Islands share source code AU.
 * Their rings are combined in AU, with the mainland label point used for the default camera.
 * The asset carries the release, source digest and URL. Geometry does not indicate feed coverage.
 */
export const WORLD_VIEWBOX = "0 0 720 360";

type Point = [number, number];
type Bounds = [number, number, number, number];

export type WorldCountry = {
  code: string;
  name: string;
  path: string;
  anchor: Point;
  /** Bounds around the principal landmass for an initial country view. */
  bounds: Bounds;
  /** Bounds of all rings, including islands and overseas territories. */
  extent: Bounds;
};

const RESOURCE = "/maps/world-countries.v1.json";
let pending: Promise<WorldCountry[]> | undefined;

function coordinates(value: unknown, count: number) {
  return Array.isArray(value) && value.length === count && value.every(Number.isFinite);
}

function isCountry(value: unknown): value is WorldCountry {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<WorldCountry>;
  return typeof item.code === "string" && /^([A-Z]{2}|ne:[A-Z]{3})$/.test(item.code) &&
    typeof item.name === "string" && item.name.length > 0 &&
    typeof item.path === "string" && /^M[\d., MZ]+Z$/.test(item.path) &&
    coordinates(item.anchor, 2) && coordinates(item.bounds, 4) && coordinates(item.extent, 4);
}

async function readWorld(): Promise<WorldCountry[]> {
  const result = await fetch(RESOURCE, { credentials: "omit" });
  if (!result.ok) throw new Error("The world map could not be loaded.");
  const world: unknown = await result.json();
  if (typeof world !== "object" || !world || !("schema" in world) || world.schema !== 1 ||
      !("countries" in world) || !Array.isArray(world.countries) || !world.countries.length ||
      !world.countries.every(isCountry)) throw new Error("Unexpected world map data.");
  return world.countries;
}

export function loadWorldGeography(): Promise<WorldCountry[]> {
  pending ??= readWorld().catch((error: unknown) => {
    pending = undefined;
    throw error;
  });
  return pending;
}

// The same rounded coordinates drive display and lookup. Only parse candidates on demand.
const ringsByCountry = new WeakMap<WorldCountry, Point[][]>();

export function ringsFor(country: WorldCountry) {
  let rings = ringsByCountry.get(country);
  if (rings) return rings;
  rings = country.path.slice(1, -1).split("ZM").map((ring) => ring.split(" ").map((pair) => {
    const [x, y] = pair.split(",").map(Number);
    return [x, y] as Point;
  }));
  ringsByCountry.set(country, rings);
  return rings;
}

function withinBounds([x, y]: Point, [left, top, right, bottom]: Bounds) {
  return left <= x && x <= right && top <= y && y <= bottom;
}

function distanceToEdge([x, y]: Point, a: Point, b: Point, longitudeScale: number) {
  const px = (x - a[0]) * longitudeScale;
  const py = y - a[1];
  const dx = (b[0] - a[0]) * longitudeScale;
  const dy = b[1] - a[1];
  const length = dx * dx + dy * dy;
  const ratio = length ? Math.min(1, Math.max(0, (px * dx + py * dy) / length)) : 0;
  return (px - ratio * dx) ** 2 + (py - ratio * dy) ** 2;
}

function locate(point: Point, country: WorldCountry, longitudeScale: number, marginSquared: number) {
  let inside = false;
  const [x, y] = point;
  for (const ring of ringsFor(country)) {
    let previous = ring[ring.length - 1];
    for (const current of ring) {
      if (distanceToEdge(point, previous, current, longitudeScale) <= marginSquared) return "border";
      if ((previous[1] > y) !== (current[1] > y) &&
          x < previous[0] + (current[0] - previous[0]) * (y - previous[1]) / (current[1] - previous[1]))
        inside = !inside;
      previous = current;
    }
  }
  return inside ? "inside" : "outside";
}

/** Coarse in-browser lookup. Near a border, on water, or on a disputed map unit, ask the user. */
export function countryAtLocation(
  countries: readonly WorldCountry[], latitude: number, longitude: number, accuracyMeters = 0,
): WorldCountry | undefined {
  if (![latitude, longitude, accuracyMeters].every(Number.isFinite) ||
      Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || accuracyMeters < 0) return;
  const point: Point = [(longitude + 180) * 2, (90 - latitude) * 2];
  const longitudeScale = Math.cos(latitude * Math.PI / 180);
  // Two SVG units per degree. The 1 km floor accommodates generalized boundaries.
  const marginSquared = (Math.max(accuracyMeters, 1000) * 2 / 111_195) ** 2;
  let selected: WorldCountry | undefined;
  for (const country of countries) {
    if (!withinBounds(point, country.extent)) continue;
    const where = locate(point, country, longitudeScale, marginSquared);
    if (where === "border") return;
    if (where === "inside") {
      if (selected || country.code.startsWith("ne:")) return;
      selected = country;
    }
  }
  return selected;
}
