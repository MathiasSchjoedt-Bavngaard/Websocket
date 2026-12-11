# Future Features — WebSocket Værktøj

This directory contains the roadmap and detailed, security-first implementation plans for upcoming developer features in **WebSocket Værktøj** (Chrome & Microsoft Edge, Manifest V3).

Every feature is designed to solve real WebSocket debugging pain points that default browser DevTools (`Network → WS`) does not cover, while preserving our strict **100% local, zero-leak** guarantees.

---

## Global Security & Zero-Leak Baseline

All planned features MUST adhere to these non-negotiable rules:

1. **Zero Data Egress (No Privacy Leaks):** No telemetry, no analytics, no external `fetch`/`XMLHttpRequest`, and no remote code execution (`script-src 'self'`). All captured WebSocket frames stay strictly in local browser memory unless explicitly exported by the user.
2. **Page ↔ Extension Isolation:** `src/content/injected.js` runs in the untrusted page context (`MAIN` world). Extension state, breakpoints, rewrite rules, and captured data must never be exposed on `window`, must guard against prototype pollution (`__proto__`, `constructor`, `prototype`), and must validate message boundaries (`event.source === window`, structured types, and per-tab scoping).
3. **Bounded Memory & Cleanup (No Memory/Resource Leaks):** Every buffer, map, timer, and pending promise must have an explicit upper bound (ring buffers, TTLs, max payload size) and be cleaned up automatically on WebSocket `close`, page navigation, tab close, or DevTools panel disconnect.
4. **DoS & Untrusted Payload Hardening:** Binary decoders, decompressors, diff engines, and schema generators must enforce max byte limits, max nesting depth, and expansion ratio limits (e.g., against zip/decompression bombs and ReDoS).
5. **Storage Hygiene:** Only user settings/rules/favorites are stored in `chrome.storage.local`. Raw captured traffic is never silently written to disk.

---

## Feature Overview

| # | Feature | Short Description | Priority | Plan |
|---|---|---|---|---|
| 1 | **Request ↔ Response Correlation & RTT** | Automatically pairs async outbound requests with inbound responses (by `id`, `requestId`, `correlationId`, or ack ID), shows inline round-trip latency (ms), and highlights timed-out requests. | High | [01-request-response-correlation-and-rtt.md](./01-request-response-correlation-and-rtt.md) |
| 2 | **JSON State Diffing** | Compares any two WebSocket messages — or auto-diffs against the previous message of the same event type — to highlight only added, removed, and changed JSON fields. | High | [02-json-state-diffing.md](./02-json-state-diffing.md) |
| 3 | **Smart Heartbeat Folding & Close-Code Diagnostics** | Collapses repetitive `ping`/`pong` keep-alives into a compact live status pill, alerts on missed heartbeats (zombie connections), and translates WebSocket close codes (`1000`–`4999`) with a reconnect timeline. | High | [03-smart-heartbeat-folding-and-close-codes.md](./03-smart-heartbeat-folding-and-close-codes.md) |
| 4 | **Protocol-Aware Decoders** | Auto-detects and decodes Socket.IO, SignalR, GraphQL-WS, JSON-RPC, STOMP, MessagePack, CBOR, and gzip/deflate-compressed binary frames into readable structured views. | Medium | [04-protocol-aware-decoders.md](./04-protocol-aware-decoders.md) |
| 5 | **Live Breakpoints & Rewrite Rules** | Pauses matching WebSocket frames so developers can edit payloads live before resuming, or applies automated MITM rewrite rules on outgoing/incoming traffic. | Medium | [05-live-breakpoints-and-rewrite-rules.md](./05-live-breakpoints-and-rewrite-rules.md) |
| 6 | **Chaos & Network Fault Injection** | Simulates WebSocket-specific failure modes: per-direction latency/jitter, random packet drop, silent "zombie" stalls (no `onclose`), and forced reconnect storms. | Medium | [06-chaos-and-fault-injection.md](./06-chaos-and-fault-injection.md) |
| 7 | **Duplicate Connection Detector & Live Metrics** | Tracks live messages/sec, KB/sec, and top event types while automatically flagging duplicate WebSocket connections and redundant subscriptions (e.g., React `useEffect` leaks). | High | [07-duplicate-connection-and-metrics.md](./07-duplicate-connection-and-metrics.md) |
| 8 | **Record, Sanitize & Offline Replay** | Exports filtered WebSocket sessions (JSON/Markdown) with automatic PII/secret redaction (`token`, `jwt`, `password`) and replays recorded server streams locally with original timing. | Medium | [08-record-sanitize-and-offline-replay.md](./08-record-sanitize-and-offline-replay.md) |
| 9 | **Schema Inference & Drift Alerts** | Generates TypeScript interfaces and JSON Schemas from captured messages with 1-click copy, and flags live schema drift when a backend payload unexpectedly changes shape. | Low–Med | [09-schema-inference-and-drift-alerts.md](./09-schema-inference-and-drift-alerts.md) |

---

## Suggested Rollout Order

1. **Phase 1 (Fastest Developer Impact, Pure Panel-Side):**
   - #2 JSON State Diffing
   - #3 Smart Heartbeat Folding & Close-Code Diagnostics
   - #7 Duplicate Connection Detector & Live Metrics
2. **Phase 2 (Protocol Intelligence & Async Visibility):**
   - #1 Request ↔ Response Correlation & RTT
   - #4 Protocol-Aware Decoders
   - #9 Schema Inference & Drift Alerts
3. **Phase 3 (Active Interception, Chaos Testing & Session Workflows):**
   - #5 Live Breakpoints & Rewrite Rules
   - #6 Chaos & Network Fault Injection
   - #8 Record, Sanitize & Offline Replay
