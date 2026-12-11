# Feature 07: Duplicate Connection Detector & Live Metrics

## 1. Problem & Developer Value
Two of the stealthiest bugs in real-time web apps are:
1. **Leaked / Duplicate WebSockets:** A missing cleanup in React `useEffect`, Vue `onUnmounted`, or SPA route transitions leaves 2–5 simultaneous connections open to the same endpoint. Every server broadcast arrives multiple times, silently multiplying CPU, memory, and backend load.
2. **Unnoticed Traffic Floods:** High-frequency telemetry or chatrooms accidentally push hundreds of frames/sec or multi-megabyte payloads, causing browser jank.

Default Chrome/Edge DevTools provides zero aggregated throughput metrics and never warns about duplicate sockets or redundant subscription frames.

---

## 2. Architecture & Integration Plan

Runs **100% inside the DevTools panel** by aggregating existing connection lifecycle and message events.

### Files to Add / Update
- **New:** `src/utils/metricsTracker.js` — fixed-size sliding-window metrics engine (60-second ring buffer) + duplicate connection and duplicate outbound subscription detector.
- **New:** `src/components/MetricsBar.jsx` — compact top analytics strip with inline SVG sparkline (`msgs/s`, `KB/s`, total bytes, active sockets) + expandable breakdown of top event types by count and byte volume.
- **New:** `src/components/LeakWarningBanner.jsx` — non-intrusive warning badge (`⚠ 3 active sockets to wss://api.example.com/ws`) with 1-click highlight of the duplicate connections.
- **Update:** `src/devtools/panel.jsx` — feed incoming/outgoing frame metadata (`connectionId`, `direction`, `byteLength`, `timestamp`, `eventType`) into `metricsTracker` with throttled UI snapshots (`500ms`–`1000ms`) so high-traffic streams never stall React.
- **Update:** `src/assets/locales/{da,en-us,de,fr}.json` — localized metric labels and leak warning text.

---

## 3. Data Structures & Core Algorithm

### Sliding-Window Ring Buffer (O(1) Memory)
```js
// Fixed 60 buckets (1 per second) — zero array growth over time
const ring = Array.from({ length: 60 }, () => ({
  sec: 0,
  inCount: 0,
  outCount: 0,
  inBytes: 0,
  outBytes: 0,
}));
```
- On each frame, index `bucket = ring[Math.floor(ts / 1000) % 60]`. If `bucket.sec !== currentSec`, reset it first.
- **Top Event Types:** Bounded `Map<eventType, { count, bytes }>` capped at `MAX_EVENT_TYPES = 200` (excess grouped under `"__other__"`).

### Duplicate Detection Heuristics
1. **Duplicate Active Connections:** Normalize URL (`origin + pathname`, stripping query parameters) and count connections with `readyState === OPEN`. If `count >= 2`, emit a warning listing the matching `connectionId`s and their creation timestamps.
2. **Duplicate Subscriptions:** Hash (non-cryptographic FNV-1a) outbound frames whose payload looks like a subscribe action (`subscribe`, `join`, `watch`, or identical outbound JSON sent `>= 2` times on the same socket within `5s`). Store only the 32-bit hash + count in a bounded `Map` (`MAX_HASHES = 200`).

---

## 4. UI / UX Specification
- **Compact Metrics Strip:** `↑ 4 msg/s (1.2 KB/s) · ↓ 28 msg/s (14.8 KB/s) · Total: 412 KB · [sparkline]`
- **Leak Warning Pill:** Amber badge `⚠ 2 duplicate sockets` — clicking opens a popover showing the URL (with query params masked), open timestamps, and quick links to jump to each connection.
- **Top Events Drawer:** Sortable mini-table showing which event types consume the most bandwidth or frame count.

---

## 5. Security & Zero-Leak Architecture

| Threat / Leak Vector | Mitigation |
|---|---|
| **Token Leak in URL Grouping / Warnings** | WebSocket URLs frequently carry auth tokens in query strings (`wss://api.example.com/ws?token=eyJ...`). Normalize and group by `origin + pathname` only, and **redact query parameter values** when displaying URLs in warnings or copied summaries. |
| **Memory Leak Under High Traffic** | Use a fixed 60-element ring buffer for throughput and cap `eventTypes` and `subscriptionHashes` maps at `200` entries. Never store full message payloads inside `metricsTracker`—only scalar counts, byte lengths, and 32-bit hashes. |
| **UI Freeze / Render Storm** | Decouple metric ingestion (O(1) synchronous mutation) from React state updates via a single `500ms` interval (cleaned up on unmount). |
| **Prototype Pollution** | Use `Map` (never plain `{}`) for all URL and event-type aggregations. |
| **Data / Privacy Leak** | All metrics live strictly in panel RAM, are reset on Clear / Navigation, and are never transmitted or persisted to storage. |

---

## 6. Implementation Phases & Verification
1. **Phase 1:** Implement `src/utils/metricsTracker.js` (ring buffer, URL normalizer/redactor, duplicate socket & subscription detectors).
2. **Phase 2:** Add unit tests in `test/metricsTracker.test.js` covering bucket wrap-around, 200-entry caps, query-token stripping, and duplicate detection.
3. **Phase 3:** Build `MetricsBar.jsx` and `LeakWarningBanner.jsx` (pure inline SVG sparkline, zero extra chart dependencies) and integrate into `panel.jsx`.
4. **Verification:** Test on `test-high-traffic.html` (100+ msgs/sec) and open 2 simultaneous sockets to the same URL; verify warning fires immediately and memory usage stays flat over 5 minutes.
