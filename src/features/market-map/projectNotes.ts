import { type BriefSource, readBriefEvidence } from "../briefs/evidence";
import { isMarket, marketGeo } from "../geography/model";
import type { WorkspaceItem } from "../scope/types";

export type ProjectNote = { text: string; countries: string[] };

function publisherCountry(source: BriefSource) {
  if (!source.url || !isMarket(source.country) || source.geo !== marketGeo(source.country)) return;
  const url = new URL(source.url);
  if (!url.hash && url.origin === "https://ec.europa.eu" &&
      url.pathname === "/eurostat/api/dissemination/statistics/1.0/data/sts_inpp_m") {
    const geographies = url.searchParams.getAll("geo");
    if (geographies.length === 1 && geographies[0] === source.geo) return source.country;
  }
  if (source.country === "BE" &&
      (url.origin === "https://opendata.elia.be" || url.origin === "https://corporate.press.engie.be")) return source.country;
}

export function projectNote(item: WorkspaceItem): ProjectNote | null {
  const { notes, data } = item.body;
  if (item.kind !== "brief" || typeof notes !== "string" || !notes.trim()) return null;
  const countries = new Set<string>();
  const evidence = readBriefEvidence(item.body);
  if (evidence) {
    if (data && typeof data === "object" && "country" in data && isMarket(data.country)) countries.add(data.country);
    for (const source of evidence.sources) {
      const country = publisherCountry(source);
      if (country) countries.add(country);
    }
  }
  return { text: notes, countries: [...countries] };
}
