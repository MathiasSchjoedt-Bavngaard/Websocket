import assert from "node:assert/strict";
import test from "node:test";
import { describeCloseCode } from "../src/utils/wsCloseCodes.js";
import {
  analyzeHeartbeats,
  HEARTBEAT_WINDOW_SIZE,
  isHeartbeatMessage,
} from "../src/utils/heartbeatDetector.js";

test("describes standard RFC 6455 and application-defined close codes accurately", () => {
  assert.equal(describeCloseCode(1000).title, "Normal Closure");
  assert.equal(describeCloseCode(1006).severity, "error");
  assert.equal(describeCloseCode(1008).title, "Policy Violation");
  assert.equal(describeCloseCode(4001).title, "Application-Defined Close Code");
  assert.equal(describeCloseCode(3500).title, "Library / Framework Close Code");
});

test("classifies plain text, Socket.IO, SignalR, GraphQL-WS, STOMP, and custom heartbeats safely", () => {
  assert.equal(isHeartbeatMessage({ data: "ping" }), true);
  assert.equal(isHeartbeatMessage({ data: "2" }), true);
  assert.equal(isHeartbeatMessage({ data: "3" }), true);
  assert.equal(isHeartbeatMessage({ data: '{"type":6}\x1e' }), true);
  assert.equal(isHeartbeatMessage({ data: '{"type":"ka"}' }), true);
  assert.equal(isHeartbeatMessage({ data: "\n" }), true);
  assert.equal(isHeartbeatMessage({ data: '{"type":"order_update","id":1}' }), false);
  assert.equal(isHeartbeatMessage({ data: '{"op":"hb"}' }, "op=hb"), true);
  // Reject prototype-pollution custom rule
  assert.equal(isHeartbeatMessage({ data: '{"a":1}' }, "__proto__=object"), false);
});

test("detects overdue heartbeats using bounded rolling median window", () => {
  const msgs = [];
  for (let i = 0; i < HEARTBEAT_WINDOW_SIZE + 15; i += 1) {
    msgs.push({ messageId: `h-${i}`, timestamp: 1000 + i * 5000, data: "ping" });
  }
  const lastTs = msgs[msgs.length - 1].timestamp;

  const healthy = analyzeHeartbeats(msgs, { now: lastTs + 4000, isOpen: true });
  assert.equal(healthy.count, HEARTBEAT_WINDOW_SIZE + 15);
  assert.equal(healthy.expectedIntervalMs, 5000);
  assert.equal(healthy.isOverdue, false);

  const zombie = analyzeHeartbeats(msgs, { now: lastTs + 20000, isOpen: true });
  assert.equal(zombie.isOverdue, true);
});
