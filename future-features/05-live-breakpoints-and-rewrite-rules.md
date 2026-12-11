# Feature 05: Live Breakpoints & Intercept-and-Modify (MITM Rewrite Rules)

## 1. Problem & Developer Value
Currently, developers can block traffic or manually inject simulated messages, while default Chrome/Edge DevTools is completely read-only for WebSocket frames.

Often, developers need to **modify real in-flight messages** without touching backend code:
- **Conditional Breakpoints:** Pause a specific outgoing or incoming message (e.g. `direction === "receive" && payload.type === "checkout_result"`), edit a field in the DevTools editor, and click **Resume** (or **Drop**).
- **Automated Rewrite Rules:** Automatically rewrite matching payloads on the fly (e.g. set `user.role = "admin"` or replace a URL/flag) across repeated test runs.

---

## 2. Architecture & Integration Plan

Because interception must hold or mutate a frame *before* `origSend()` executes or *before* the page's `onmessage` listener fires, this spans `injected.js` ↔ `content.js` ↔ `background.js` ↔ `devtools/panel.jsx`.

### Files to Add / Update
- **New:** `src/utils/interceptRules.js` — pure rule matcher & safe JSON patcher (shared between panel preview and rule validation).
- **New:** `src/components/InterceptRulesModal.jsx` — manage Rewrite Rules and Breakpoint Rules (enable/disable, direction, URL filter, field matcher, JSON patch action).
- **New:** `src/components/BreakpointBar.jsx` — prominent paused-frame banner + inline editor (`Resume`, `Resume with edits`, `Drop frame`, `Resume all`).
- **Update:** `src/content/injected.js` — add an asynchronous interception queue in the `WebSocket` wrapper for outgoing `send()` and incoming `message` events when rules/breakpoints are active, with a mandatory **safety timeout** and **auto-release on disconnect**.
- **Update:** `src/content/content.js` & `src/background/background.js` — relay rule updates (tab-scoped!) and breakpoint pause/resume commands between DevTools and `injected.js`.
- **Update:** `src/assets/locales/{da,en-us,de,fr}.json` — localized UI strings.

---

## 3. Data Structures & Core Algorithm

### Rule Schema
```js
{
  id: 'rule-uuid',
  enabled: true,
  mode: 'breakpoint' | 'rewrite',
  direction: 'send' | 'receive' | 'both',
  urlContains: '/ws/chat',       // optional substring filter
  match: {
    kind: 'contains' | 'jsonPathEquals',
    path: 'type',                // safe dot-path
    value: 'order_update',
  },
  // Used only when mode === 'rewrite'
  rewrite: {
    kind: 'setJsonPath' | 'replaceSubstring',
    path: 'status',
    value: 'failed',
  },
}
```

### Safe Interception Flow (Zero Deadlock Design)
1. **Zero overhead when off:** If no active rules exist for the current tab, `injected.js` takes the synchronous fast path (identical to today).
2. **Rewrite rules:** Executed synchronously inside `injected.js` (pure safe JSON transform, no round-trip needed) and logged to DevTools with a `✎ Rewritten` badge + original vs modified diff.
3. **Breakpoint rules:**
   - Outgoing `ws.send(data)`: Queue the frame in a per-socket FIFO queue so frame ordering is preserved, send a `ws-breakpoint-hit` event to DevTools with a unique `pauseId`.
   - Incoming `onmessage`: Buffer the `MessageEvent` in a per-socket inbound FIFO queue and emit `ws-breakpoint-hit`.
   - DevTools responds with `ws-breakpoint-resolve { pauseId, action: 'resume' | 'modify' | 'drop', newPayload? }`.
   - **Mandatory Auto-Release Failsafe:** Every paused frame has a configurable TTL (default `60s`, extendable by user) AND is **immediately auto-resumed** if the DevTools panel closes (`port.onDisconnect` in `background.js` → sends `ws-release-all-breakpoints` to `content.js` → `injected.js`).

---

## 4. UI / UX Specification
- **Control Bar:** `Breakpoints (N)` toggle button + `Rewrite Rules (N)` indicator pill (glows amber when active so developers never forget a rule is mutating traffic!).
- **When a Breakpoint Hits:**
  - Highlighted banner at top of panel: `⏸ Paused outgoing frame on wss://… (1 queued)`.
  - Embedded CodeMirror JSON editor pre-filled with the frame payload.
  - Action buttons: **Resume**, **Drop**, **Resume All**.
- **Message List:** Rewritten/modified frames show an `✎ Modified` badge and store both original and modified payloads in memory for inspection.

---

## 5. Security & Zero-Leak Architecture

| Threat / Leak Vector | Mitigation |
|---|---|
| **Untrusted Page Spoofing `window.postMessage` (Privilege Escalation / Bypass)** | `injected.js` and `content.js` communicate over `window.postMessage`, which page JS can observe or forge. Generate a **per-page cryptographic random channel token** (`crypto.getRandomValues`) passed once at injection via a `CustomEvent` / private handshake or `MessageChannel` port (`window.postMessage(..., [port2])`) so **page scripts cannot read rules, inject fake `ws-breakpoint-resolve` commands, or eavesdrop on intercepted payloads**. |
| **Leaking Rewrite Rules / Sensitive Test Data to Page JS** | Never attach rules, paused queues, or original payloads to `window` or the `WebSocket` instance properties. Keep all state strictly inside `injected.js`'s IIFE closure and a private `WeakMap<WebSocket, SocketQueue>`. |
| **Tab-to-Tab Data / Rule Leakage** | Breakpoint pause/resume commands and active rules are strictly scoped by `tabId` in `background.js`. A breakpoint in Tab A can never receive payloads from or affect Tab B. |
| **Memory & Resource Leak (Stuck Queues / Hung Pages)** | Cap each socket's paused queue at `MAX_PAUSED_PER_SOCKET = 50` (auto-resuming oldest if exceeded). On `port.onDisconnect` (DevTools closed), tab navigation, or `ws.close()`, immediately release all pending frames, clear all TTL timers, and delete the `WeakMap` entry. |
| **Prototype Pollution in Rewrite Engine** | `setJsonPath` rejects `__proto__`, `constructor`, and `prototype` segments and operates only on parsed JSON clones (`JSON.parse` → mutate → `JSON.stringify`), never on live page objects. |
| **Storage Hygiene** | Rules stored in `chrome.storage.local` are user-authored rule definitions only; paused message payloads are **never** written to storage. |

---

## 6. Implementation Phases & Verification
1. **Phase 1:** Establish a private `MessageChannel` bridge between `content.js` and `injected.js` (eliminating `window.postMessage` spoofing surface).
2. **Phase 2:** Implement `src/utils/interceptRules.js` (safe matcher + safe JSON path mutator) with unit tests in `test/interceptRules.test.js`.
3. **Phase 3:** Add per-socket FIFO queue, rewrite hook, breakpoint hook, TTL failsafe, and `port.onDisconnect` auto-release in `injected.js` / `background.js`.
4. **Phase 4:** Build `InterceptRulesModal.jsx` and `BreakpointBar.jsx` and wire i18n strings.
5. **Verification:** Test pausing 5 rapid frames (verify strict FIFO order on resume), closing DevTools mid-breakpoint (verify page immediately unblocks without hanging), and attempting to spoof `window.postMessage` from the page console (must be ignored).
