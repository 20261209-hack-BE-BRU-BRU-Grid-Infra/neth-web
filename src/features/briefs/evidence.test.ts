import assert from "node:assert/strict";
import { test } from "node:test";
import { readAdditionalPresentationSources, readBriefEvidence, readPresentationSlides, safeCitationUrl } from "./evidence";

const report = {
  label: "The Transmission Grid Investment and Supply Chain Assessment Report 2026",
  publisher: "ENTSO-E",
  language: "en",
  date: "2026-11-03",
  published_at: "2026-11-03",
  url: "https://eepublicdownloads.blob.core.windows.net/public-cdn-container/clean-documents/Publications/Position%20papers%20and%20reports/2026/entso-e_report_investment_supply_chain_assessment_2026_261030.pdf#page=16",
};
const reference = {
  label: "Union européenne - 27 pays (à partir de 2020) · Métallurgie du cuivre (valeur imputée par Eurostat ou d'autres organismes destinataires)",
  publisher: "Eurostat",
  date: "2026-10-01",
  observed_at: "2026-10-01",
  period: "month",
  url: "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpp_m?freq=M&indic_bt=PRC_PRR&nace_r2=C2444&s_adj=NSA&unit=I21&geo=EU27_2020&lang=fr&lastTimePeriod=60",
};
const evidenceGap = {
  title: "Plazos históricos de aprovisionamiento",
  body: "Las fuentes consultadas no aportan un plazo comparable para este equipo. El plazo de los cables no permite calcular el plazo de una línea aérea.",
  type: "evidence_gap",
  sources: [],
};
const brief = {
  answer_id: "31ad83f7-c900-4d70-935d-d36fc8ec189d",
  requires_review: true,
  text: evidenceGap.body,
  cards: [evidenceGap],
  sources: [],
};

test("an evidence gap survives archiving without inheriting unrelated citations", () => {
  const parsed = readBriefEvidence({ ...brief, sources: [report] });
  assert.ok(parsed);
  assert.equal(parsed.text, evidenceGap.body);
  assert.equal(parsed.answerId, brief.answer_id);
  assert.equal(parsed.requiresReview, true);
  assert.deepEqual(parsed.cards, [
    { title: evidenceGap.title, body: evidenceGap.body, kind: "evidence_gap", sources: [] },
  ]);
  const [source] = parsed.sources;
  assert.equal(source.provider, report.publisher);
  assert.equal(source.publishedAt, report.published_at);
  assert.equal(source.sourceDate, undefined);
  assert.equal(source.observedAt, undefined);
  assert.equal(source.url, report.url);
});

test("monthly duplicate citations and distinct periods from the same series retain their precision", () => {
  const previous = { ...reference, date: "2026-09-01", observed_at: "2026-09-01", period: undefined };
  const card = { ...evidenceGap, type: "observation", sources: [reference, previous] };
  const parsed = readBriefEvidence({ ...brief, cards: [card], sources: [reference] });
  assert.ok(parsed);
  assert.deepEqual(parsed.sources.map(source => source.referencePeriod), ["2026-10", "2026-09"]);
  assert.ok(parsed.sources.every(source => !source.observedAt && !source.sourceDate));
  assert.equal(parsed.cards[0].sources[0].title, reference.label);
  assert.equal(parsed.cards[0].kind, "observation");
});

test("citation geography comes from the stored source even when the project market differs", () => {
  const eu = { ...reference, country: "EU", geo: "EU27_2020" };
  const parsed = readBriefEvidence({ ...brief, country: "GR", sources: [eu, report] });
  assert.ok(parsed);
  assert.equal(parsed.sources[0].country, "EU");
  assert.equal(parsed.sources[0].geo, "EU27_2020");
  assert.equal(parsed.sources[1].country, undefined);
});

test("legacy dates, genuine quarter hours, and publication dates remain distinct", () => {
  const time = "2026-12-10T09:45:00Z";
  const reading = { label: "Elia", url: "https://opendata.elia.be/explore/", date: time, period: "PT15M" };
  const archived = { ...report, date: "2026-12-01" };
  const slides = readPresentationSlides({ slides: [
    { ...evidenceGap, type: "forecast", sources: [reading, archived] },
    { title: "Reviewer notes", body: "", type: "notes", sources: [] },
  ] });
  assert.deepEqual(slides.map(slide => slide.kind), ["forecast", "summary"]);
  const [signal, publication] = slides[0].sources;
  assert.equal(signal.observedAt, time);
  assert.equal(signal.sourceDate, undefined);
  assert.equal(publication.publishedAt, report.published_at);
  assert.equal(publication.sourceDate, archived.date);
  assert.equal(publication.observedAt, undefined);
});

test("presentation-level sources stay apart from an evidence gap and retain distinct periods on a shared URL", () => {
  const localized = { ...reference, country: "EU", geo: "EU27_2020" };
  const previous = { ...localized, observed_at: "2026-09-01", date: "2026-09-01" };
  const body = {
    slides: [evidenceGap, { title: "Dernière observation", body: reference.label, type: "observation", sources: [localized] }],
    sources: [report, localized, previous, report],
  };
  const slides = readPresentationSlides(body);
  const additional = readAdditionalPresentationSources(body, slides);
  assert.deepEqual(slides[0].sources, []);
  assert.equal(slides[0].kind, "evidence_gap");
  assert.deepEqual(slides[1].sources.map(source => source.referencePeriod), ["2026-10"]);
  assert.equal(additional.length, 2);
  assert.equal(additional[0].title, report.label);
  assert.equal(additional[0].url, report.url);
  assert.equal(additional[0].publishedAt, report.published_at);
  assert.equal(additional[1].title, reference.label);
  assert.equal(additional[1].url, reference.url);
  assert.equal(additional[1].country, "EU");
  assert.equal(additional[1].geo, "EU27_2020");
  assert.equal(additional[1].referencePeriod, "2026-09");
});

test("missing or malformed presentation inventories never produce partial additional citations", () => {
  const body = { slides: [evidenceGap] };
  const slides = readPresentationSlides(body);
  assert.deepEqual(readAdditionalPresentationSources(body, slides), []);
  assert.deepEqual(readAdditionalPresentationSources({ ...body, sources: [report, {}] }, slides), []);
  const invalid = { slides: [{ title: "Incomplete finding" }], sources: [report] };
  assert.deepEqual(readAdditionalPresentationSources(invalid, readPresentationSlides(invalid)), []);
});

test("invalid or credentialed destinations are inert and citation titles remain available", () => {
  for (const url of ["javascript:void(0)", "//example.org", "/relative", "https://@example.org",
    "https://u:p@example.org/", "https://example.org:9000/", "https://a.example/ a", "https://a.example/\\b",
    "https:///example.org", "http://example.org"]) {
    assert.equal(safeCitationUrl(url), null);
  }
  assert.equal(safeCitationUrl("http://opendata.elia.be:80/explore/"), "https://opendata.elia.be/explore/");
  const parsed = readBriefEvidence({ ...brief, sources: [{ ...report, url: "data:text/html,hi" }] });
  assert.equal(parsed?.sources[0].url, "");
  assert.equal(parsed?.sources[0].title, report.label);
});

test("invalid review flags or malformed card structures never appear as a verified empty brief", () => {
  assert.equal(readBriefEvidence({ ...brief, requires_review: "false" }), null);
  assert.equal(readBriefEvidence({ ...brief, cards: [{ title: "Missing body", sources: [] }] }), null);
  assert.equal(readBriefEvidence({ ...brief, sources: null }), null);
  assert.deepEqual(readPresentationSlides({ slides: [{ ...evidenceGap, sources: [{}] }] }), []);
  const published = readBriefEvidence({ ...brief, requires_review: false, sources: undefined });
  assert.equal(published?.requiresReview, false);
});
