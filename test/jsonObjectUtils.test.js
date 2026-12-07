import assert from "node:assert/strict";
import test from "node:test";
import { parseMessageToObject } from "../src/utils/jsonObjectUtils.js";

test("parses standard JSON object message", () => {
  const result = parseMessageToObject('{"type":"ping","id":42}');
  assert.equal(result.isValidJson, true);
  assert.equal(result.hasPartialJson, false);
  assert.equal(result.hasNestedData, false);
  assert.deepEqual(result.parsedData, { type: "ping", id: 42 });
});

test("unwraps double-encoded JSON string into a proper object", () => {
  const doubleEncoded = JSON.stringify(JSON.stringify({ event: "order", amount: 199 }));
  const result = parseMessageToObject(doubleEncoded);
  assert.equal(result.isValidJson, true);
  assert.deepEqual(result.parsedData, { event: "order", amount: 199 });
});

test("recursively parses nested stringified JSON fields while preserving string primitives", () => {
  const raw = JSON.stringify({
    event: "message",
    userId: "12345",
    payload: JSON.stringify({ nested: true, items: [1, 2, 3] }),
  });
  const result = parseMessageToObject(raw);
  assert.equal(result.isValidJson, true);
  assert.equal(result.hasNestedData, true);
  assert.equal(result.nestedParsedData.userId, "12345");
  assert.deepEqual(result.nestedParsedData.payload, { nested: true, items: [1, 2, 3] });
});

test("parses SignalR messages with trailing record separator", () => {
  const raw = '{"type":1,"target":"ReceiveMessage","arguments":["Hej"]}\x1e';
  const result = parseMessageToObject(raw);
  assert.equal(result.isValidJson, true);
  assert.equal(result.hasPartialJson, true);
  assert.deepEqual(result.parsedData, {
    type: 1,
    target: "ReceiveMessage",
    arguments: ["Hej"],
  });
});

test("parses Socket.IO prefixed JSON array payloads", () => {
  const raw = '42["chat",{"text":"Hej Danmark"}]';
  const result = parseMessageToObject(raw);
  assert.equal(result.isValidJson, true);
  assert.equal(result.hasPartialJson, true);
  assert.deepEqual(result.parsedData, ["chat", { text: "Hej Danmark" }]);
});

test("marks plain non-JSON text as invalid JSON", () => {
  const result = parseMessageToObject("plain heartbeat text");
  assert.equal(result.isValidJson, false);
  assert.equal(result.parsedData, null);
});
