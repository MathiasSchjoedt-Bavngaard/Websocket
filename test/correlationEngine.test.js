import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCorrelationIndex,
  extractCorrelationKey,
  MAX_PAIRS,
  MAX_PARSE_BYTES,
  MAX_PENDING,
  safeGetByPath,
} from "../src/utils/correlationEngine.js";

test("pairs JSON-RPC and common request/response fields and computes RTT", () => {
  const messages = [
    { messageId: "m1", direction: "outgoing", timestamp: 1000, data: JSON.stringify({ jsonrpc: "2.0", id: 42, method: "getUser" }) },
    { messageId: "m2", direction: "incoming", timestamp: 1010, data: JSON.stringify({ event: "broadcast" }) },
    { messageId: "m3", direction: "incoming", timestamp: 1037, data: JSON.stringify({ jsonrpc: "2.0", id: 42, result: { ok: true } }) },
  ];

  const { byMessageId, stats } = buildCorrelationIndex(messages, { connectionId: "conn-1", now: 2000 });
  assert.equal(stats.matched, 1);
  assert.equal(stats.avgRttMs, 37);
  assert.equal(byMessageId.get("m1").status, "matched");
  assert.equal(byMessageId.get("m1").rttMs, 37);
  assert.equal(byMessageId.get("m1").pairedMessageId, "m3");
  assert.equal(byMessageId.get("m3").pairedMessageId, "m1");
  assert.equal(byMessageId.get("m2"), undefined);
});

test("pairs Socket.IO acknowledgement frames across namespaces", () => {
  const messages = [
    { messageId: "s1", direction: "outgoing", timestamp: 5000, data: '42/admin,17["save",{"ok":true}]' },
    { messageId: "s2", direction: "incoming", timestamp: 5125, data: '43/admin,17[{"saved":true}]' },
  ];

  const { byMessageId } = buildCorrelationIndex(messages, { connectionId: "conn-sio", now: 6000 });
  assert.equal(byMessageId.get("s1").rttMs, 125);
  assert.equal(byMessageId.get("s1").pairedMessageId, "s2");
  assert.equal(byMessageId.get("s2").pairedMessageId, "s1");
});

test("flags unanswered requests as pending or timeout lazily without timers", () => {
  const messages = [
    { messageId: "old", direction: "outgoing", timestamp: 1000, data: JSON.stringify({ requestId: "r-old" }) },
    { messageId: "fresh", direction: "outgoing", timestamp: 14000, data: JSON.stringify({ requestId: "r-fresh" }) },
  ];

  const { byMessageId, stats } = buildCorrelationIndex(messages, {
    connectionId: "conn-1",
    timeoutMs: 10000,
    now: 15000,
  });

  assert.equal(byMessageId.get("old").status, "timeout");
  assert.equal(byMessageId.get("fresh").status, "pending");
  assert.equal(stats.timedOut, 1);
  assert.equal(stats.pending, 1);
});

test("blocks prototype pollution paths and respects MAX_PATH_DEPTH and MAX_PARSE_BYTES", () => {
  const obj = { meta: { correlationId: "abc" } };
  assert.equal(safeGetByPath(obj, "meta.correlationId"), "abc");
  assert.equal(safeGetByPath(obj, "__proto__.polluted"), null);
  assert.equal(safeGetByPath(obj, "constructor.prototype"), null);
  assert.equal(safeGetByPath(obj, "a.b.c.d.e.f.g"), null);

  const huge = `{"id":"1","pad":"${"x".repeat(MAX_PARSE_BYTES + 100)}"}`;
  assert.equal(extractCorrelationKey(huge), null);
});

test("enforces FIFO bounds on pending and matched pairs to prevent memory leaks", () => {
  const manyPending = [];
  for (let i = 0; i < MAX_PENDING + 50; i += 1) {
    manyPending.push({
      messageId: `p-${i}`,
      direction: "outgoing",
      timestamp: i,
      data: JSON.stringify({ id: `k-${i}` }),
    });
  }
  const resPending = buildCorrelationIndex(manyPending, { connectionId: "c", now: 1000 });
  assert.equal(resPending.stats.pending, MAX_PENDING);

  const manyPairs = [];
  for (let i = 0; i < MAX_PAIRS + 25; i += 1) {
    manyPairs.push(
      { messageId: `q-${i}`, direction: "outgoing", timestamp: i * 10, data: JSON.stringify({ id: i }) },
      { messageId: `a-${i}`, direction: "incoming", timestamp: i * 10 + 5, data: JSON.stringify({ id: i }) },
    );
  }
  const resPairs = buildCorrelationIndex(manyPairs, { connectionId: "c", now: 50000 });
  assert.equal(resPairs.byMessageId.size, MAX_PAIRS * 2);
});
