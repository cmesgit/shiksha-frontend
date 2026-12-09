import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

// Minimal localStorage for node — the helper touches nothing else.
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const { rememberRoom, readActiveRoom, forgetRoom } = await import("./activeRoom.js");

beforeEach(() => store.clear());

test("a remembered room is returned to the same account", () => {
  rememberRoom({ id: "r1", userId: 7, title: "Maths", code: "abc-defg-hij", isHost: true });
  const room = readActiveRoom(7);
  assert.equal(room.id, "r1");
  assert.equal(room.code, "abc-defg-hij");
  assert.equal(room.isHost, true);
});

test("another account on the same browser is never offered it", () => {
  rememberRoom({ id: "r1", userId: 7 });
  assert.equal(readActiveRoom(8), null);
  assert.equal(readActiveRoom(null), null);
  // ...and reading it as someone else does not delete it for the owner.
  assert.equal(readActiveRoom(7).id, "r1");
});

test("nothing is remembered without a room id or an account", () => {
  rememberRoom({ id: "", userId: 7 });
  rememberRoom({ id: "r1", userId: null });
  assert.equal(readActiveRoom(7), null);
});

test("a stale record expires", () => {
  rememberRoom({ id: "r1", userId: 7 });
  const rec = JSON.parse(store.get("live.activeRoom.v1"));
  rec.savedAt = Date.now() - 7 * 60 * 60 * 1000;
  store.set("live.activeRoom.v1", JSON.stringify(rec));
  assert.equal(readActiveRoom(7), null);
  assert.equal(store.size, 0);
});

test("forgetRoom only forgets the room it names", () => {
  rememberRoom({ id: "r2", userId: 7 });
  forgetRoom("r1");
  assert.equal(readActiveRoom(7).id, "r2");
  forgetRoom("r2");
  assert.equal(readActiveRoom(7), null);
});

test("corrupt storage reads as nothing", () => {
  store.set("live.activeRoom.v1", "{not json");
  assert.equal(readActiveRoom(7), null);
});
