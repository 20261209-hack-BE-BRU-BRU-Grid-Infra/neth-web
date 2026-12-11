import assert from "node:assert/strict";
import { test } from "node:test";
import { presenceTTL, readPeers, relativePoint, roomURL, type Room } from "./model";

const room: Room = {
  actor: "a".repeat(64),
  customer: "eb010e74-b2d4-4f8d-b76f-000000000001",
  id: "eb010e74-b2d4-4f8d-b76f-000000000002",
  surface: "presentation",
};
const peer = { actor: "b".repeat(64), label: "reviewer", x: 0.3, y: 0.5, slide: 1, activity: "pointing" };

test("binds membership and document identifiers to one presence endpoint", () => {
  assert.equal(roomURL(room), "/api/workspace/presentations/" + room.id + "/presence?customer_id=" + room.customer);
  assert.equal(roomURL({ ...room, id: room.id + "/child" }), null);
  assert.equal(roomURL({ ...room, actor: "anonymous" }), null);
});

test("accepts normalized peer positions after checking identity, kind, TTL and slide", () => {
  const roster = { peers: [peer, { ...peer, actor: room.actor }], ttl_ms: presenceTTL };
  assert.deepEqual(readPeers(roster, room), [{ actor: peer.actor, label: peer.label, x: 0.3, y: 0.5, slide: 1 }]);
  for (const invalid of [{ x: -1 }, { slide: 256 }, { label: "\ninvalid" }, { label: "Analyst aaaaaa" }, { activity: "typing" }]) {
    assert.deepEqual(readPeers({ peers: [{ ...peer, ...invalid }], ttl_ms: presenceTTL }, room), []);
  }
  assert.deepEqual(readPeers({ ...roster, ttl_ms: 60000 }, room), []);
  const chatPeer = { ...peer, activity: "typing", x: 0, y: 0 };
  assert.equal(readPeers({ peers: [chatPeer], ttl_ms: presenceTTL }, { ...room, surface: "chat" })[0]?.slide, undefined);
});

test("computes pointer positions relative to the visible document rectangle including scrolling and zoom", () => {
  assert.deepEqual(relativePoint(200, 95, { left: 100, top: -5, width: 400, height: 200 }), { x: 0.25, y: 0.5 });
  assert.equal(relativePoint(30, 10, { left: 60, top: 0, width: 400, height: 200 }), null);
  assert.equal(relativePoint(0, 0, { left: 0, top: 0, width: 0, height: 40 }), null);
});
