# Feature 01: Request ↔ Response Correlation & Round-Trip Latency (RTT)

## 1. Problem & Developer Value
Unlike HTTP, WebSockets are full-duplex and asynchronous. In JSON-RPC, GraphQL-WS, Socket.IO acknowledgements, SignalR invocations, and custom RPC-over-WS APIs, a client sends a request and the matching response may arrive 10–50 frames later interleaved with unrelated server broadcasts.

Default Chrome/Edge DevTools displays a flat chronological list, forcing developers to manually copy IDs, search, and subtract timestamps. This feature automatically links requests to their responses, displays inline **RTT (ms)**, and flags **pending or timed-out** requests.

---

## 2. Architecture & Integration Plan

This feature runs **100% inside the DevTools panel** (no extra permissions and no changes to `injected.js` required beyond ensuring monotonic timestamps are attached to frames).

### Files to Add / Update
- **New:** `src/utils/correlationEngine.js` — pure, deterministic correlation matcher and RTT calculator.
- **New:** `src/components/CorrelationBadge.jsx` — inline RTT pill (`14ms`, `Pending…`, `Timed out`) + click-to-jump button between paired frames.
- **Update:** `src/devtools/panel.jsx` — maintain a per-connection correlation index derived from captured messages, and expose correlation key settings.
- **Update:** `src/components/MessageDetails.jsx` — show a "Paired Request / Response" card with latency breakdown and 1-click navigation to the paired frame.
- **Update:** `src/assets/locales/{da,en-us,de,fr}.json` — localized labels for RTT, Pending, Timed out, and correlation key configuration.

---

## 3. Data Structures & Core Algorithm

### Correlation Key Detection Order
1. **User-configured key path** (e.g., `meta.correlationId`, dot-separated safe path).
2. **Built-in heuristics** (checked in order):
   - JSON-RPC / GraphQL-WS: top-level `id`
   - Common conventions: `requestId`, `request_id`, `correlationId`, `correlation_id`, `msgId`, `seq`, `invocationId` (SignalR)
   - Socket.IO acknowledgement ID: numeric prefix before JSON array (e.g., `4217["event",...]` ↔ `4317[...]`)

### State Model (per `connectionId`)
```js
// Stored in panel memory only (never persisted to storage)
const correlationState = {
  // Map<correlationKeyString, { requestMsgId, sentAt, responseMsgId?, receivedAt?, rttMs?, status }>
  pending: new Map(),      // Bounded to MAX_PENDING = 500
  pairsByMsgId: new Map(), // Bounded to MAX_PAIRS = 2000 (FIFO eviction)
};
```

### Matching Rules
- **Outbound (`send`)** with extracted `key`:
  - Record `{ requestMsgId, sentAt: msg.timestamp, status: 'pending' }` in `pending` under `connectionId + ':' + key`.
  - If `pending.size >= MAX_PENDING`, evict the oldest entry.
- **Inbound (`receive`)** with matching `key` present in `pending`:
  - Compute `rttMs = Math.max(0, msg.timestamp - entry.sentAt)`.
  - Mark `status: 'matched'`, link `requestMsgId ↔ responseMsgId` in `pairsByMsgId`, and remove from `pending`.
- **Timeout Detection:**
  - Evaluated lazily on render / 1-second tick (no per-request `setTimeout` timers!) against a configurable threshold (default `10_000 ms`).

---

## 4. UI / UX Specification
- **Message Row:** Compact badge right-aligned next to timestamp:
  - Matched request/response: `⇄ 24ms` (green `<100ms`, amber `100–500ms`, red `>500ms`). Clicking jumps to and highlights the paired message.
  - Pending request: `⏳ …`
  - Unanswered past threshold: `⚠ >10s`
- **Filter Toggle:** Quick filter chips in `ControlPanel.jsx`: `Unanswered only` and `Slow (>500ms)`.
- **Settings Popover:** Input for custom dot-path correlation key (saved in `chrome.storage.local` as a setting only) + timeout threshold in seconds.

---

## 5. Security & Zero-Leak Architecture

| Threat / Leak Vector | Mitigation |
|---|---|
| **Memory Leak (Unbounded Maps)** | Hard cap `MAX_PENDING = 500` and `MAX_PAIRS = 2000` per connection using FIFO eviction. Clear all maps immediately when a connection is cleared, closed & pruned, or the tab navigates. |
| **Timer Leak** | Zero per-message `setTimeout` calls. Use a single shared UI tick (cleaned up on unmount) or compute timeout status lazily during render. |
| **Prototype Pollution via Custom Key Path** | Use a safe path traversal helper that explicitly rejects `__proto__`, `constructor`, and `prototype` segments, and uses `Object.prototype.hasOwnProperty.call(obj, seg)` at every step. |
| **Cross-Connection / Cross-Origin Data Bleed** | Always namespace correlation keys by `connectionId` (which is bound to a single `tabId` and WebSocket instance). Two tabs or two sockets with `id: 1` can never cross-link. |
| **Data / Privacy Leak** | Correlation indices live strictly in ephemeral DevTools panel RAM. Only the *name* of the user's preferred key path (e.g., `"requestId"`) is stored in `chrome.storage.local`—never message IDs or payloads. |
| **DoS from Deeply Nested Payloads** | Limit key path depth to `MAX_PATH_DEPTH = 6` and skip parsing payloads exceeding `MAX_PARSE_BYTES = 512 KB`. |

---

## 6. Implementation Phases & Verification
1. **Phase 1:** Implement `src/utils/correlationEngine.js` with safe path lookup, built-in extractors, and bounded maps.
2. **Phase 2:** Write unit tests in `test/correlationEngine.test.js` covering JSON-RPC, Socket.IO acks, out-of-order responses, FIFO eviction, prototype pollution attempts (`__proto__.x`), and cross-connection isolation.
3. **Phase 3:** Integrate into `src/devtools/panel.jsx`, `MessageDetails.jsx`, and `ControlPanel.jsx` with jump-to-message scrolling and i18n keys.
4. **Verification:** Test against a local echo/RPC WebSocket server with 1,000+ rapid messages and verify heap usage stays flat after clearing logs.
