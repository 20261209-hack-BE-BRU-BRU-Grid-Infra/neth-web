import assert from "node:assert/strict";
import { test } from "node:test";
import { workspaceAccessLocation } from "../../scope/selection";
import { eventPanel, panelHref, selectedPanel } from "./selection";

const brief = "f04817a5-edd3-42a0-a925-7656011fa901";
const room = "ca23eafa-ce75-49ba-be57-4fb88c16e95f";

test("a map history entry preserves its original country when another country or tool follows", () => {
  const origin = new URL("https://workspace.invalid/workspace/chat/" + room + "?customer=c&project=p");
  const original = new URL(panelHref(origin, {tool:"map"}, room, "BE"), origin);
  const germany = new URL(panelHref(original, {tool:"map", country:"DE"}, room, "BE"), origin);
  const tasks = new URL(panelHref(germany, {tool:"tasks"}, room, "DE"), origin);
  assert.deepEqual([original, germany, tasks, germany, original].map(url => selectedPanel(url.searchParams)), [
    {tool:"map", country:"BE"}, {tool:"map", country:"DE"}, {tool:"tasks"},
    {tool:"map", country:"DE"}, {tool:"map", country:"BE"},
  ]);
});

test("tool links round-trip one selection and retain the current project, customer and room", () => {
  const here = new URL("https://workspace.invalid/workspace/chat?project=p&customer=c&tool=map&country=BE#old");
  const saved = new URL(panelHref(here, {tool:"brief",artifact:brief}, room), here);
  assert.equal(saved.searchParams.get("room"), room);
  assert.equal(saved.searchParams.get("project"), "p");
  assert.equal(saved.searchParams.get("customer"), "c");
  assert.equal(saved.searchParams.has("country"), false);
  assert.equal(saved.hash, "");
  assert.deepEqual(selectedPanel(saved.searchParams), {tool:"brief",artifact:brief});
  const agent = new URL(panelHref(saved, {tool:"agents",agent:"market"}, room), saved);
  assert.equal(agent.searchParams.has("artifact"), false);
  assert.deepEqual(selectedPanel(agent.searchParams), {tool:"agents",agent:"market"});
  const canvas = new URL(panelHref(agent, {tool:"canvas", sourceBrief:brief}, room), here);
  assert.deepEqual(selectedPanel(canvas.searchParams), {tool:"canvas",sourceBrief:brief});
  assert.deepEqual(selectedPanel(new URL(panelHref(canvas, {tool:"brief",artifact:brief}, room), here).searchParams),
    {tool:"brief",artifact:brief});
  const named = new URL("/workspace/chat/" + room, here);
  assert.equal(new URL(panelHref(named, {tool:"closed"}, room), here).searchParams.has("room"), false);
});

test("only the selected room can request a known tool with a valid target", () => {
  assert.deepEqual(eventPanel({chatId:room,tool:"map",country:"de"}, room), {tool:"map",country:"DE"});
  assert.deepEqual(eventPanel({chatId:room,tool:"agents",agent:"brief"}, room), {tool:"agents",agent:"brief"});
  assert.deepEqual(eventPanel({chatId:room,tool:"presentation",artifact:brief.toUpperCase()}, room), {tool:"presentation",artifact:brief});
  for (const invalid of [null, {}, {chatId:"other",tool:"map"}, {chatId:room,tool:"arbitrary"},
    {chatId:room,tool:"brief",artifact:"relative/path"}, {chatId:room,tool:"tasks",artifact:brief}]) {
    assert.equal(eventPanel(invalid, room), null);
  }
});

test("deep links discard mismatched or malformed tool parameters", () => {
  assert.deepEqual(selectedPanel(new URLSearchParams()), {tool:"closed"});
  assert.deepEqual(selectedPanel(new URLSearchParams("tool=map&country=BE&artifact=" + brief)), {tool:"map",country:"BE"});
  assert.deepEqual(selectedPanel(new URLSearchParams("tool=map&country=javascript:")), {tool:"map"});
  assert.deepEqual(selectedPanel(new URLSearchParams("tool=agents&agent=unknown")), {tool:"agents"});
  assert.deepEqual(selectedPanel(new URLSearchParams("tool=closed&artifact=" + brief)), {tool:"closed"});
  assert.deepEqual(selectedPanel(new URLSearchParams("tool=unknown")), {tool:"artifacts"});
});

test("personal chat exposes a market map without sharing a room or opening project-only tools", () => {
  const url = new URL("https://workspace.invalid/workspace/chat/personal?customer=c&project=p&tool=agents&agent=market&room=" + room);
  assert.deepEqual(selectedPanel(url.searchParams, true), { tool: "closed" });
  const map = new URL(panelHref(url, {tool: "map"}, undefined, "BE"), url);
  assert.deepEqual(selectedPanel(map.searchParams, true), {tool: "map", country: "BE"});
  assert.equal(map.pathname, "/workspace/chat/personal");
  assert.equal(map.search, "?customer=c&project=p&tool=map&country=BE");
  const closed = new URL(panelHref(map, { tool: "closed" }), url);
  assert.deepEqual(selectedPanel(closed.searchParams, true), { tool: "closed" });
});

test("in-flight workspace access survives visual changes and expires on changes in actor scope or room", () => {
  const path = "/workspace/chat";
  const base = "customer=c&project=p";
  const current = workspaceAccessLocation(path, base, room);
  assert.equal(workspaceAccessLocation(path, base + "&room=" + room + "&tool=map&country=BE", room), current);
  assert.notEqual(workspaceAccessLocation(path, base + "&room=foreign&tool=tasks", room), current);
  assert.notEqual(workspaceAccessLocation(path, "project=other&customer=c", room), current);
  assert.notEqual(workspaceAccessLocation(path, "project=p&customer=other", room), current);
  assert.notEqual(workspaceAccessLocation(path + "/other", base), current);
  assert.notEqual(workspaceAccessLocation("/workspace/markets", "country=BE"), workspaceAccessLocation("/workspace/markets", "country=DE"));
});
