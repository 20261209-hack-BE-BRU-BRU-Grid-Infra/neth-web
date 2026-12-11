import assert from "node:assert/strict";
import { test } from "node:test";
import { joinTurns, parsePage } from "./model";
import { involves, network } from "./network";

const chatId = "659ffc27-1562-4b01-a1e2-ecfd39036520";
const id = "f059f495-054e-4ca7-9cd4-88df74ba916e";
const other = "bfc7841f-a0c9-4a6f-ba88-bafb8218df30";
const url = "/api/voice/summaries/" + id + "?chat_id=" + chatId;
const question = { request_id: id, text: "What should I buy?", locale: "en", country: "DE", agent_id: "market",
  state: "completed", author: { id: "member", label: "Buyer" }, steps: [{ id: "review", label: "Check sources", status: "completed" }] };
const response = (turn: Record<string, unknown>) => ({ turns: [turn], older: false, next_before: null, cursor: 3, agents: [{ id: "market" }] });
const answer = { text: "Review purchase options.", cards: [{ title: "Options", body: "...", sources: [
  { label: "Publisher", url: "https://ec.europa.eu/" }, { label: "User", url: "javascript:history.back()" }, { id: "unknown" },
] }] };

test("the board keeps attributable real steps, vetted citations and scoped document links", () => {
  const page = parsePage(response({ ...question, answer: { ...answer, open: { tool: "brief", artifact: other } } }), chatId);
  const [task] = page.turns;
  assert.deepEqual(page.agents, ["market"]);
  assert.deepEqual(task.author, { id: "member", label: "Buyer" });
  assert.equal(task.steps[0].status, "completed");
  assert.deepEqual(task.answer?.cards[0].sources.map(({ title, url }) => ({ title, url })), [{ title: "Publisher", url: "https://ec.europa.eu/" }]);
  assert.deepEqual(task.answer?.targets, [{ tool: "brief", artifact: other }]);
  assert.throws(() => parsePage({ ...response(question), chat_id: other }, chatId));
  assert.throws(() => parsePage(response({ ...question, state: "invented" }), chatId));
});
test("paired saved documents retain their own IDs and open only once", () => {
  const open = { tool: "presentation", artifact: other };
  const brief = { tool: "brief", artifact: id };
  const artifacts = [brief, { ...open, artifact: other.toUpperCase() }, { ...brief, artifact: "../another-chat" },
    { ...brief, artifact: "00000000-0000-0000-0000-000000000000" }, { tool: "execute", artifact: other }];
  assert.deepEqual(parsePage(response({ ...question, answer: { ...answer, open, artifacts } }), chatId).turns[0].answer?.targets, [open, brief]);
});
test("only recorded exchanges connect a participant, orchestrator and active tools", () => {
  const allowed = [{ id: "market" }, { id: "brief" }, { id: "region" }];
  const direct = { ...question, request_id: other, agent_id: "brief", addressed: true, steps: [
    { id: "prepare_document", status: "running", label: "Prepare the project document" },
    { id: "publish_answer", status: "pending", label: "Save the answer and evidence" },
    { id: "optional", status: "cancelled", label: "Cancelled before start" },
  ] };
  const page = parsePage({ ...response(question), agents: allowed, turns: [direct, question] }, chatId);
  const { nodes, edges } = network(page, "es");
  assert.deepEqual(edges, [{ from: "user:member", to: "brief" }, { from: "brief", to: "step:brief:prepare_document" },
    { from: "user:member", to: "neth" }, { from: "neth", to: "market" }, { from: "market", to: "step:market:review" }]);
  assert.ok(!nodes.some(node => node.id.includes("publish_answer")));
  assert.ok(!nodes.some(node => node.id.includes("optional")));
  assert.ok(nodes.some(node => node.id === "step:brief:prepare_document" && node.label === "Preparar el documento del proyecto"));
  assert.equal(involves(page.turns[0], nodes.find(node => node.id === "neth")), false);
  assert.equal(involves(page.turns[1], nodes.find(node => node.id === "neth")), true);
  assert.equal(involves(page.turns[0], { id: "step:brief:publish_answer", kind: "tool", label: "Save" }), false);
  assert.deepEqual(network({ ...page, turns: [] }, "en").edges, []);
});
test("source details distinguish markets and observation periods using the same feed", () => {
  const rows = ["2026-09-01", "2026-10-01"].map(observed_at => ({
    label: "Transformer index", url: "https://ec.europa.eu/", publisher: "Eurostat", country: "DE",
    geo: "DE", period: "month", observed_at,
  }));
  const market = { text: "Transformer prices changed", cards: [{ title: "Evidence", body: "Monthly", locale: "de", sources: rows }] };
  const card = parsePage(response({ ...question, answer: market }), chatId).turns[0].answer?.cards[0];
  assert.equal(card?.locale, "de");
  assert.deepEqual(card?.sources.map(s => [s.provider, s.country, s.referencePeriod]), [
    ["Eurostat", "DE", "2026-09"], ["Eurostat", "DE", "2026-10"],
  ]);
});
test("summary audio belongs to the exact task, chat and requested language", () => {
  const summary = { chat_id: chatId, locale: "en", audio_status: "ready", audio_url: url + "&locale=en", translations: [
    { locale: "es", text: "Revisar las opciones.", audio_status: "ready", audio_url: url + "&locale=es" },
    { locale: "fr", text: "Examiner.", audio_status: "ready", audio_url: url + "&locale=it" },
  ] };
  summary.translations.push({ locale: "es", text: "Duplicate", audio_status: "ready", audio_url: url + "&locale=es" });
  const read = (value: unknown) => parsePage(response({ ...question, answer: { ...answer, summary: value } }), chatId).turns[0].answer?.summary;
  assert.equal(read(summary)?.audio, url + "&locale=en");
  assert.equal(read(summary)?.translations[0].audio, url + "&locale=es");
  assert.equal(read(summary)?.translations[0].text, "Revisar las opciones.");
  assert.equal(read(summary)?.translations[1].audio, undefined);
  assert.equal(read(summary)?.translations.length, 2);
  for (const alternate of [url, url.replace(chatId, other), url.replace(id, other), "//bad.example" + url, url + "&extra=1"]) {
    assert.equal(read({ ...summary, audio_url: alternate })?.audio, undefined);
  }
  assert.equal(read({ ...summary, chat_id: other }), undefined);
});
test("live snapshots and history avoid duplicated tasks and malformed cursors", () => {
  const latest = parsePage(response(question), chatId).turns;
  const older = parsePage(response({ ...question, request_id: other }), chatId).turns;
  assert.deepEqual(joinTurns(latest, [...latest, ...older]).map(t => t.id), [id, other]);
  assert.throws(() => parsePage({ ...response(question), older: true, next_before: 0 }, chatId));
  assert.equal(parsePage({ ...response(question), older: true, next_before: 31 }, chatId).next, 31);
});
