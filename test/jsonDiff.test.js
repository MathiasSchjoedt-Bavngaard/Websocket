import assert from "node:assert/strict";
import test from "node:test";
import {
  computeJsonDiff,
  diffRawMessages,
  findPreviousComparableMessage,
  MAX_ARRAY_ITEMS,
  MAX_DIFF_DEPTH,
  MAX_PAYLOAD_BYTES,
  toRfc6902Patch,
} from "../src/utils/jsonDiff.js";

test("computes nested object additions, removals, changes, and RFC 6902 patch", () => {
  const before = { user: { name: "Alice", hp: 100 }, oldField: true };
  const after = { user: { name: "Alice", hp: 85, shield: 20 } };

  const diff = computeJsonDiff(before, after);
  assert.equal(diff.hasChanges, true);
  assert.equal(diff.stats.added, 1);
  assert.equal(diff.stats.removed, 1);
  assert.equal(diff.stats.changed, 1);
  assert.equal(diff.truncated, false);

  const patch = toRfc6902Patch(diff);
  assert.deepEqual(patch, [
    { op: "replace", path: "/user/hp", value: 85 },
    { op: "add", path: "/user/shield", value: 20 },
    { op: "remove", path: "/oldField" },
  ]);
});

test("matches arrays of objects by stable id key to avoid noisy index shifts", () => {
  const before = [{ id: "a", score: 1 }, { id: "b", score: 2 }];
  const after = [{ id: "b", score: 2 }, { id: "a", score: 9 }];

  const diff = computeJsonDiff(before, after);
  assert.equal(diff.stats.changed, 1);
  assert.equal(diff.stats.added, 0);
  assert.equal(diff.stats.removed, 0);
});

test("safely handles prototype pollution keys without polluting Object.prototype", () => {
  const rawA = '{"normal":1}';
  const rawB = '{"normal":1,"__proto__":{"polluted":true},"constructor":{"bad":1}}';

  const res = diffRawMessages(rawA, rawB);
  assert.equal(res.ok, true);
  assert.equal(({}).polluted, undefined);
});

test("enforces depth, array length, and 1MB payload caps cleanly", () => {
  let deepA = { leaf: 1 };
  let deepB = { leaf: 2 };
  for (let i = 0; i < MAX_DIFF_DEPTH + 5; i += 1) {
    deepA = { nested: deepA };
    deepB = { nested: deepB };
  }
  const deepRes = computeJsonDiff(deepA, deepB);
  assert.equal(deepRes.truncated, true);

  const bigArrA = Array.from({ length: MAX_ARRAY_ITEMS + 20 }, (_, i) => i);
  const bigArrB = [...bigArrA];
  const arrRes = computeJsonDiff(bigArrA, bigArrB);
  assert.equal(arrRes.truncated, true);

  const hugeStr = `{"big":"${"x".repeat(MAX_PAYLOAD_BYTES + 10)}"}`;
  const hugeRes = diffRawMessages("{}", hugeStr);
  assert.equal(hugeRes.ok, false);
  assert.equal(hugeRes.truncated, true);
});

test("findPreviousComparableMessage prefers previous message with same event type", () => {
  const msgs = [
    { messageId: "1", direction: "incoming", timestamp: 100, data: '{"type":"tick","price":10}' },
    { messageId: "2", direction: "incoming", timestamp: 200, data: '{"type":"chat","text":"hi"}' },
    { messageId: "3", direction: "incoming", timestamp: 300, data: '{"type":"tick","price":12}' },
  ];
  const prev = findPreviousComparableMessage(msgs, msgs[2]);
  assert.equal(prev.messageId, "1");
});
