# Feature 04: Protocol-Aware Decoders (Socket.IO, SignalR, GraphQL-WS, MessagePack, CBOR, Gzip)

## 1. Problem & Developer Value
Most production WebSocket apps do not send bare JSON—they run higher-level subprotocols or compact binary formats on top of WebSockets:
- **Socket.IO / Engine.IO:** `42/admin,17["user:update",{"id":1}]`
- **SignalR:** Record-separator (`\x1e`) delimited JSON frames (`{"type":1,"target":"SendMessage","arguments":[...]}\x1e`)
- **GraphQL-WS / Apollo:** `subscribe`, `next`, `complete`, `connection_init`
- **STOMP / Phoenix Channels / JSON-RPC**
- **Binary encodings:** **MessagePack**, **CBOR**, and **gzip / deflate** compressed payloads (in addition to existing schema-less Protobuf in `src/utils/protobufUtils.js`).

Default Chrome/Edge DevTools renders these as opaque strings or raw hex dumps. Protocol-aware decoders automatically detect the framing format and present structured headers (event name, namespace, ack ID, protocol badge) plus a decoded JSON object tree.

---

## 2. Architecture & Integration Plan

All decoding happens **exclusively inside the DevTools panel** (never inside the untrusted page context `injected.js`). `injected.js` already captures raw text and binary frames; we only ensure binary payloads are capped and safely transferred.

### Files to Add / Update
- **New:** `src/utils/decoders/index.js` — decoder registry with ordered auto-detection and manual override per connection.
- **New:** `src/utils/decoders/socketIoDecoder.js` — Engine.IO + Socket.IO v3/v4 parser (packet type, namespace, ack ID, event name, args).
- **New:** `src/utils/decoders/signalRDecoder.js` — `\x1e`-delimited SignalR JSON hub protocol parser (handles batched frames in a single WS message).
- **New:** `src/utils/decoders/graphqlWsDecoder.js` — `graphql-ws` & legacy `subscriptions-transport-ws` parser (highlights operation name, query, variables, data/errors).
- **New:** `src/utils/decoders/binaryDecoder.js` — lightweight, zero-eval **MessagePack** and **CBOR** decoders + safe **DecompressionStream** (`gzip`/`deflate`) wrapper using the browser's native Web Streams API (no external bloat).
- **Update:** `src/components/MessageDetails.jsx` — protocol badge (e.g., `Socket.IO · event: chat:msg`), decoded metadata header, and format selector (`Auto`, `JSON`, `Socket.IO`, `SignalR`, `GraphQL-WS`, `MessagePack`, `CBOR`, `Protobuf`, `Raw/Hex`).
- **Update:** `src/assets/locales/{da,en-us,de,fr}.json` — localized decoder labels and truncation warnings.

---

## 3. Data Structures & Core Algorithm

### Unified Decoded Envelope
```js
{
  protocol: 'socketio' | 'signalr' | 'graphql-ws' | 'jsonrpc' | 'msgpack' | 'cbor' | 'gzip' | 'protobuf' | 'json' | 'raw',
  summary: 'chat:msg (ns: /admin, ack: #17)', // shown in message list row
  meta: { packetType: 'EVENT', namespace: '/admin', ackId: 17, event: 'chat:msg' },
  payload: /* decoded JS object/array/string for JsonTreeViewer */,
  truncated: false,
}
```

### Auto-Detection Order (Fast-Path First)
1. Check WebSocket `protocol` handshake header if present (e.g. `graphql-transport-ws`, `v10.stomp`).
2. **Text frames:**
   - Ends with `\x1e` → SignalR
   - Matches Engine.IO/Socket.IO prefix (`/^[0-6]/`) + valid packet grammar → Socket.IO
   - Valid JSON with `jsonrpc === "2.0"` → JSON-RPC; `type` in GraphQL-WS set → GraphQL-WS
   - Fallback → JSON / Raw text
3. **Binary frames (`Uint8Array`):**
   - Magic bytes `0x1f 0x8b` (gzip) or `0x78 0x9c`/`0x78 0xda` (zlib/deflate) → Decompress safely, then re-run decoder once (`MAX_UNWRAP_PASSES = 2`).
   - Try MessagePack → CBOR → existing Protobuf (`protobufUtils.js`) → Hex view.

---

## 4. UI / UX Specification
- **Connection Header:** Auto-detected protocol badge (e.g. `Socket.IO`) with a dropdown to pin/override a decoder for that connection.
- **Message List:** Uses `decoded.summary` so developers see `→ chat:msg` instead of `42["chat:msg",{"text":"..."}]`.
- **Message Details:** Displays a compact metadata strip (Namespace, Event, Ack ID, Compression ratio) above the existing `JsonTreeViewer`.

---

## 5. Security & Zero-Leak Architecture

| Threat / Leak Vector | Mitigation |
|---|---|
| **Decompression Bomb (Zip / Gzip Bomb DoS)** | When using `DecompressionStream`, read chunks incrementally with a strict `MAX_DECOMPRESSED_BYTES = 2 MB` and `MAX_EXPANSION_RATIO = 50x` guard. Abort the stream reader immediately (`reader.cancel()`) the moment either limit is exceeded, and display a safe warning badge. |
| **Malformed Binary Crash / Infinite Loop (MsgPack / CBOR)** | Hand-write or audit minimal pure-JS decoders with strict bounds checking (`offset <= bytes.length`), `MAX_DEPTH = 16`, `MAX_COLLECTION_ITEMS = 5_000`, and `MAX_INPUT_BYTES = 1 MB`. Never allocate arrays directly from an untrusted length header before verifying remaining bytes. |
| **Prototype Pollution from Binary/Text Decoders** | When decoding MessagePack/CBOR/JSON maps into objects, reject or neutralize `__proto__`, `constructor`, and `prototype` keys using `Object.defineProperty` or `Object.create(null)`. |
| **No `eval` / Dynamic Code (CSP Compliance)** | Strict adherence to `script-src 'self'`. Zero `eval`, `new Function`, or remote schema fetching. |
| **Memory Leak (Decoded Cache)** | Decode lazily when a message is rendered or inspected, or cache decoded results in a `WeakMap` keyed by message object so garbage collection frees them automatically when messages are cleared or evicted. |
| **Data / Privacy Leak** | All decoding and decompression happens 100% offline inside the browser's DevTools process. |

---

## 6. Implementation Phases & Verification
1. **Phase 1:** Implement `socketIoDecoder.js`, `signalRDecoder.js`, and `graphqlWsDecoder.js` with comprehensive unit tests.
2. **Phase 2:** Implement `binaryDecoder.js` (bounded MessagePack, CBOR, and streaming gzip/deflate with bomb protection) + fuzz/malformed-input unit tests in `test/decoders.test.js`.
3. **Phase 3:** Integrate `decoders/index.js` into `WebSocketList.jsx` and `MessageDetails.jsx` with manual override dropdown and i18n keys.
4. **Verification:** Test against a crafted 10 KB gzip bomb (must abort cleanly at 2 MB without freezing), malformed MsgPack headers claiming 2^31 items, and real Socket.IO / SignalR / GraphQL-WS payloads.
