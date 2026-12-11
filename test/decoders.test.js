import assert from "node:assert/strict";
import test from "node:test";
import { gzipSync } from "node:zlib";
import { decodeBinaryAsync, decodeMessage } from "../src/utils/decoders/index.js";
import { decodeCbor, decodeMessagePack, safeDecompress } from "../src/utils/decoders/binaryDecoder.js";

test("decodes Socket.IO events with namespace and ack ID", () => {
  const res = decodeMessage({ data: '42/admin,17["chat:msg",{"text":"hej"}]' });
  assert.equal(res.protocol, "socketio");
  assert.equal(res.meta.namespace, "/admin");
  assert.equal(res.meta.ackId, 17);
  assert.equal(res.meta.event, "chat:msg");
});

test("decodes batched SignalR record-separator frames", () => {
  const raw = '{"type":1,"target":"Send","arguments":["hi"]}\x1e{"type":6}\x1e';
  const res = decodeMessage({ data: raw });
  assert.equal(res.protocol, "signalr");
  assert.equal(res.meta.frameCount, 2);
  assert.equal(res.meta.target, "Send");
});

test("decodes GraphQL-WS and JSON-RPC 2.0 envelopes", () => {
  const gql = decodeMessage({
    data: JSON.stringify({ id: "1", type: "subscribe", payload: { operationName: "OnOrder", query: "subscription { id }" } }),
  });
  assert.equal(gql.protocol, "graphql-ws");
  assert.equal(gql.meta.operationName, "OnOrder");

  const rpc = decodeMessage({
    data: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "getBalance" }),
  });
  assert.equal(rpc.protocol, "jsonrpc");
  assert.equal(rpc.meta.method, "getBalance");
});

test("decodes valid MessagePack & CBOR and neutralizes prototype pollution keys", () => {
  // MessagePack: fixmap(1) { "__proto__": 1 }
  // 0x81 = map(1), 0xa9 = str(9) "__proto__", 0x01 = int 1
  const mpBytes = new Uint8Array([
    0x81, 0xa9, ...Buffer.from("__proto__"), 0x01,
  ]);
  const mp = decodeMessagePack(mpBytes);
  assert.equal(mp.ok, true);
  assert.equal(mp.value["[sanitized:__proto__]"], 1);
  assert.equal(({}).polluted, undefined);

  // CBOR: map(1) { "ok": true } -> 0xa1 0x62 "ok" 0xf5
  const cborBytes = new Uint8Array([0xa1, 0x62, 0x6f, 0x6b, 0xf5]);
  const cb = decodeCbor(cborBytes);
  assert.equal(cb.ok, true);
  assert.deepEqual(cb.value, { ok: true });
});

test("rejects malformed MessagePack header claiming 2^31 array elements without allocating", () => {
  // 0xdd = array32, 0x7fffffff = 2,147,483,647 items, with 0 bytes following
  const malicious = new Uint8Array([0xdd, 0x7f, 0xff, 0xff, 0xff]);
  const res = decodeMessagePack(malicious);
  assert.equal(res.ok, false);
});

test("aborts gzip decompression bombs cleanly at safety limit", async () => {
  // 4 MB of zeroes compresses to ~4 KB gzip bomb (>1000x ratio, >2 MB limit)
  const bomb = new Uint8Array(gzipSync(Buffer.alloc(4 * 1024 * 1024)));
  assert.ok(bomb.length < 10_000, "crafted bomb should be tiny when compressed");

  const res = await safeDecompress(bomb, "gzip");
  assert.equal(res.ok, false);
  assert.equal(res.bombDetected, true);

  // Legitimate small gzipped JSON succeeds
  const valid = new Uint8Array(gzipSync(Buffer.from('{"hello":"world"}')));
  const decoded = await decodeBinaryAsync(valid);
  assert.equal(decoded.protocol, "json");
  assert.deepEqual(decoded.payload, { hello: "world" });
});
