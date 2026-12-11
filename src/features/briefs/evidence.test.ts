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

const copper = {
  ...reference, label: "Germany · copper", country: "DE", geo: "DE",
  url: reference.url.replace("EU27_2020", "DE"),
};
const observation = { type: "observation", title: "Copper index", body: "October observation", sources: [copper] };
const latest = { date: "2026-10-01", value: 138 };
const monthly = {
  country: "DE", material: "cable", unit: "Index (2021 = 100)", status: "available",
  source_metadata: { country: "DE", geo: "DE", url: copper.url },
  history: [{ date: "2025-10-01", value: 120 }, latest],
};

test("generated findings use the archived receipts and chart only the first matching observation", () => {
  const sections = [evidenceGap, { ...observation, type: "recommendation" }, observation, { ...observation, title: "Comparison" }];
  const generated = { title: "Copper buyer briefing", text: "Review the yearly change.", sections };
  const parsed = readBriefEvidence({ ...brief, cards: [observation], generated, data: monthly });
  assert.ok(parsed?.generated);
  assert.equal(parsed.text, brief.text);
  assert.equal(parsed.cards[0].body, observation.body);
  assert.equal(parsed.generated.title, generated.title);
  assert.equal(parsed.generated.text, generated.text);
  assert.deepEqual(parsed.generated.sections[0].sources, []);
  assert.deepEqual(parsed.generated.sections[2].sources, parsed.cards[0].sources);
  const history = { country: "DE", sector: "copper", latest: "2026-10", rows: [
    { month: "2025-10", value: 120 }, { month: "2026-10", value: 138 },
  ] };
  assert.deepEqual(parsed.cards[0].history, history);
  const slideHistory = [undefined, undefined, history, undefined];
  assert.deepEqual(parsed.generated.sections.map(section => section.history), slideHistory);
  const deck = readPresentationSlides({ slides: sections, data: monthly,
    slide_overrides: { "2": { title: "Edited heading", body: "Edited interpretation" } } });
  assert.deepEqual(deck.map(slide => slide.history), slideHistory);
  assert.equal(deck[2].title, "Edited heading");
});

test("a malformed or ungrounded generated section leaves the original brief usable", () => {
  for (const invalid of [
    { ...observation, sources: [report] }, { ...observation, sources: [] },
    { ...observation, type: "discussion" }, { ...observation, body: " " },
  ]) {
    const generated = { title: "Draft", text: "Model summary", sections: [observation, invalid] };
    const parsed = readBriefEvidence({ ...brief, cards: [observation], generated });
    assert.ok(parsed);
    assert.equal(parsed.generated, undefined);
    assert.equal(parsed.text, brief.text);
    assert.equal(parsed.cards[0].sources[0].url, copper.url);
  }
});

test("monthly history requires a complete matching country, publisher, period, series and unit", () => {
  for (const invalid of [
    { source_metadata: undefined }, { source_metadata: { ...monthly.source_metadata, geo: "ES" } },
    { country: undefined }, { material: "line" }, { unit: "EUR/MWh" }, { history: undefined },
    { history: [...monthly.history, { ...latest, value: 139 }] }, { analysis: { latest: { ...latest, value: 137 } } },
  ]) {
    const [slide] = readPresentationSlides({ slides: [observation], data: { ...monthly, ...invalid } });
    assert.equal(slide.history, undefined);
  }
  for (const invalid of [
    { geo: undefined }, { country: "ES" }, { publisher: "Elia" }, { period: "PT15M" },
    { date: "2026-09-01" }, { date: "2026-09-01", observed_at: "2026-09-01" },
    { url: copper.url + "&geo=DE" },
  ]) {
    const source = { ...copper, ...invalid };
    const data = { ...monthly, source_metadata: { ...monthly.source_metadata, url: source.url } };
    const [slide] = readPresentationSlides({ data, slides: [{ ...observation, sources: [source] }] });
    assert.equal(slide.history, undefined);
  }
});

test("legacy unscoped Eurostat observations keep EU aggregate history", () => {
  const { country, source_metadata, ...legacy } = monthly;
  const [slide] = readPresentationSlides({ data: legacy, slides: [{ ...observation, sources: [reference] }] });
  assert.equal(slide.history?.country, "EU");
  assert.equal(slide.history?.rows.length, 2);
});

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
