import assert from "node:assert/strict";
import test from "node:test";
import {
  computeLiveMetrics,
  MAX_EVENT_TYPES,
  normalizeWsUrlForGrouping,
} from "../src/utils/metricsTracker.js";

test("normalizeWsUrlForGrouping strips query tokens and credentials completely", () => {
  const safe = normalizeWsUrlForGrouping("wss://user:secret@api.example.com:8443/ws/live?token=eyJabc&api_key=123");
  assert.equal(safe, "wss://api.example.com:8443/ws/live");
  assert.equal(safe.includes("secret"), false);
  assert.equal(safe.includes("token"), false);
});

test("detects duplicate active connections and duplicate outbound subscriptions", () => {
  const now = 100_000;
  const connectionsMap = new Map([
    ["c1", { id: "c1", url: "wss://api.example.com/ws?token=aaa", status: "open", timestamp: now - 2000 }],
    ["c2", { id: "c2", url: "wss://api.example.com/ws?token=bbb", status: "open", timestamp: now - 1000 }],
    ["c3", { id: "c3", url: "wss://api.example.com/ws?token=ccc", status: "closed", timestamp: now - 5000 }],
  ]);

  const events = [
    { id: "c1", type: "message", direction: "outgoing", timestamp: now - 500, data: '{"action":"subscribe","room":"1"}' },
    { id: "c1", type: "message", direction: "outgoing", timestamp: now - 200, data: '{"action":"subscribe","room":"1"}' },
    { id: "c1", type: "message", direction: "incoming", timestamp: now - 100, data: '{"type":"tick","v":1}' },
  ];

  const metrics = computeLiveMetrics(events, connectionsMap, now);
  assert.equal(metrics.activeSocketCount, 2);
  assert.equal(metrics.duplicateConnections.length, 1);
  assert.equal(metrics.duplicateConnections[0].url, "wss://api.example.com/ws");
  assert.equal(metrics.duplicateConnections[0].count, 2);
  assert.equal(metrics.duplicateSubscriptions.length, 1);
  assert.equal(metrics.sparkline.length, 60);
});

test("caps tracked event types at MAX_EVENT_TYPES and safely handles prototype keys", () => {
  const now = 50_000;
  const events = [
    { id: "c1", type: "message", direction: "incoming", timestamp: now, data: '{"type":"__proto__"}' },
    { id: "c1", type: "message", direction: "incoming", timestamp: now, data: '{"type":"constructor"}' },
  ];
  for (let i = 0; i < MAX_EVENT_TYPES + 40; i += 1) {
    events.push({
      id: "c1",
      type: "message",
      direction: "incoming",
      timestamp: now,
      data: JSON.stringify({ type: `ev_${i}` }),
    });
  }

  const metrics = computeLiveMetrics(events, new Map(), now);
  assert.equal(({}).polluted, undefined);
  assert.ok(metrics.topEventTypes.length <= 12);
});
