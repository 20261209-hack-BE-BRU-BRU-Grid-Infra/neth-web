import { ringsFor, type WorldCountry } from "./world-geography";

type Point = [number, number];
type CountryGeometry = { type: "MultiPolygon"; coordinates: Point[][][] };

const converted = new WeakMap<WorldCountry, CountryGeometry>();

export function globeCoordinates([x, y]: readonly [number, number]): Point {
  return [x / 2 - 180, 90 - y / 2];
}

function isExterior(ring: readonly Point[]) {
  let area = 0;
  let previous = ring[ring.length - 1];
  for (const point of ring) {
    area += previous[0] * point[1] - point[0] * previous[1];
    previous = point;
  }
  return area > 0;
}

export function countryGeometry(country: WorldCountry): CountryGeometry {
  const cached = converted.get(country);
  if (cached) return cached;

  const polygons: Point[][][] = [];
  // The asset preserves Natural Earth's polygon order: each exterior precedes its holes.
  // Clockwise geographic exteriors have positive signed area in the SVG's downward y-axis.
  for (const ring of ringsFor(country)) {
    const coordinates = ring.map(globeCoordinates);
    coordinates.push(coordinates[0]);
    if (isExterior(ring)) {
      polygons.push([coordinates]);
    } else {
      polygons[polygons.length - 1].push(coordinates);
    }
  }
  const geometry: CountryGeometry = { type: "MultiPolygon", coordinates: polygons };
  converted.set(country, geometry);
  return geometry;
}
