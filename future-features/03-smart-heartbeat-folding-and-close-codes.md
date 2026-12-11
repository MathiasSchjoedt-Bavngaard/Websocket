# Feature 03: Smart Heartbeat Folding & Close-Code Diagnostics

## 1. Problem & Developer Value
Almost every production WebSocket application sends periodic keep-alive frames (`"ping"`/`"pong"`, Socket.IO `2`/`3`, SignalR `{"type":6}`, GraphQL-WS `{"type":"ka"}`, STOMP `\n`) every 5–30 seconds. In a 10-minute debugging session, heartbeats bury real business events under hundreds of noisy rows.

At the same time, **when a heartbeat stops arriving** or a connection closes with code `1006` vs `1008` vs `1011`, that signal is the fastest way to diagnose silent ("zombie") connections, proxy idle timeouts, or auth expiration. Default Chrome/Edge DevTools dumps every heartbeat into the list and offers zero interpretation of close codes or reconnect cycles.

---

## 2. Architecture & Integration Plan

### Files to Add / Update
- **New:** `src/utils/heartbeatDetector.js` — built-in + custom heartbeat classifiers and interval/missed-beat tracker.
- **New:** `src/utils/wsCloseCodes.js` — complete RFC 6455 close code dictionary (`1000`–`4999`) with human-readable titles, probable causes, and debugging hints (localized).
- **New:** `src/components/ConnectionHealthBar.jsx` — compact header bar per connection showing live heartbeat pill (`♥ 32 · every 15s · last 4s ago`), missed-beat warning, and a mini reconnect/close timeline.
- **Update:** `src/content/injected.js` — ensure `close` events forward `event.code`, `event.reason`, and `event.wasClean` (bounded/sanitized) to `content.js` → `background.js` → DevTools panel.
- **Update:** `src/devtools/panel.jsx` & `src/utils/filterUtils.js` — add `Fold heartbeats` toggle (enabled by default, non-destructive: folded frames can be expanded inline or toggled back on).
- **Update:** `src/assets/locales/{da,en-us,de,fr}.json` — localized close-code descriptions and heartbeat status labels.

---

## 3. Data Structures & Core Algorithm

### Built-in Heartbeat Classifiers
```js
const BUILTIN_HEARTBEATS = [
  // Plain text
  (msg) => /^(ping|pong|hb|heartbeat|\n|\r\n)$/i.test(msg.rawText?.trim() ?? ''),
  // Socket.IO / Engine.IO
  (msg) => msg.rawText === '2' || msg.rawText === '3',
  // SignalR
  (msg) => msg.parsedJson?.type === 6 && Object.keys(msg.parsedJson).length === 1,
  // GraphQL-WS / subscriptions-transport-ws
  (msg) => ['ka', 'ping', 'pong'].includes(msg.parsedJson?.type) && Object.keys(msg.parsedJson).length <= 2,
];
```
- Users can also add custom exact-match or JSON-field rules (e.g., `type === "heartbeat"`).

### Missed-Heartbeat Heuristic
- Track rolling median of the last `N = 10` intervals between heartbeats per `connectionId` (`expectedIntervalMs`).
- If `now - lastHeartbeatAt > Math.max(expectedIntervalMs * 2.5, 10_000)` while `readyState === OPEN`, switch the pill to amber: `⚠ Heartbeat overdue (expected ~15s, silent for 42s)`.

### Close-Code Dictionary (`wsCloseCodes.js`)
- Standard RFC 6455 codes: `1000` (Normal Closure), `1001` (Going Away / navigation), `1002` (Protocol Error), `1003` (Unsupported Data), `1006` (Abnormal Closure — network drop, proxy timeout, or CORS/TLS rejection), `1008` (Policy Violation — often auth/token failure), `1009` (Message Too Big), `1011` (Server Internal Error), `1012`/`1013` (Service Restart / Try Again Later).
- Application range `4000`–`4999`: labeled as *Application-defined close code* alongside the server's `reason` string.

---

## 4. UI / UX Specification
- **Connection Header Bar:**
  - `♥ 42` pill (hover shows interval + last beat time; click toggles showing/hiding folded heartbeats).
  - If a socket closes and reconnects to the same URL, display a **Reconnect Timeline** chip (`↻ 3 reconnects · last: 1006 Abnormal Closure`).
- **Inline Folded Row (Optional Mode):** Consecutive heartbeats collapse into a single muted row: `♥ 6 heartbeats folded (14:02:10 – 14:03:40)` with a click-to-expand chevron.
- **Close Event Detail:** Clicking a close event shows the decoded RFC 6455 explanation, `wasClean`, `reason`, and connection uptime duration.

---

## 5. Security & Zero-Leak Architecture

| Threat / Leak Vector | Mitigation |
|---|---|
| **ReDoS from Custom Heartbeat Patterns** | Do **not** compile arbitrary user-supplied regular expressions in the hot path. Support safe literal substring, exact match, or JSON `key === value` matchers; if regex is ever added, enforce strict length/complexity validation and execute only on truncated strings (`<= 256` chars). |
| **Untrusted `close.reason` Injection** | RFC 6455 limits close reasons to 123 bytes, but malicious servers or spoofed events could send longer/weird strings. Truncate `reason` to `256` chars in `injected.js` and render strictly as React text nodes. |
| **Memory Leak (Heartbeat History & Timers)** | Store only a fixed ring buffer of the last `10` heartbeat timestamps per `connectionId` (no unbounded array of all heartbeat times). Use a single panel-level 1s interval (cleaned up on unmount) for overdue checks; delete per-connection entries on tab clear/close. |
| **Page Context Isolation** | `injected.js` only reads standard `CloseEvent` properties (`code`, `reason`, `wasClean`) inside its private closure—never mutates `CloseEvent.prototype` or exposes tracking state on `window`. |
| **Data / Privacy Leak** | Zero external calls. Only the user's custom heartbeat matcher definitions and fold toggle boolean are stored in `chrome.storage.local`. |

---

## 6. Implementation Phases & Verification
1. **Phase 1:** Implement `src/utils/wsCloseCodes.js` and `src/utils/heartbeatDetector.js`.
2. **Phase 2:** Add unit tests in `test/heartbeatDetector.test.js` and `test/wsCloseCodes.test.js` covering Engine.IO, SignalR, GraphQL-WS, missed-beat calculation, and ring buffer bounds.
3. **Phase 3:** Verify `close` event metadata (`code`, `reason`, `wasClean`) flows cleanly from `src/content/injected.js` to `panel.jsx`.
4. **Phase 4:** Build `src/components/ConnectionHealthBar.jsx`, wire folding into `filterUtils.js` and `WebSocketList.jsx`, and add i18n strings.
5. **Verification:** Test against a server sending pings every 2s and closing with `1006` and `4001`; verify folding collapses rows, overdue alert fires when server stops pinging, and close code explanation renders accurately.
