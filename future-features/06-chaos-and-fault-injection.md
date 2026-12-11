# Feature 06: WebSocket Chaos & Network Fault Injection

## 1. Problem & Developer Value
Most WebSocket bugs in production do not happen on fast localhost connections—they happen when real networks misbehave:
- **Optimistic UI race conditions** caused by variable latency or out-of-order responses.
- **Silent / "zombie" connections** (common on mobile, VPNs, and corporate proxies) where TCP stalls and frames stop arriving *without* firing `onclose` or `onerror`.
- **Reconnect storms** where a backend restart causes `1006` disconnects and clients fail to back off or forget to re-subscribe to channels.

Default Chrome/Edge DevTools network throttling is global (affecting HTTP assets too) and cannot simulate silent WebSocket stalls, per-direction jitter, or selective frame drops.

---

## 2. Architecture & Integration Plan

Chaos profiles are configured per-tab in the DevTools panel and enforced inside `injected.js`'s `WebSocket` wrapper—strictly scoped to the inspected tab and automatically disabled when DevTools closes.

### Files to Add / Update
- **New:** `src/utils/chaosProfiles.js` — preset profiles (`Flaky Mobile`, `High Latency`, `Silent Zombie`, `Reconnect Storm`) + validation/clamping helpers.
- **New:** `src/components/ChaosPanel.jsx` — compact control drawer with preset selector, sliders/inputs for delay, jitter, drop rate, zombie toggle, and reconnect storm interval, plus a bright active-status indicator.
- **Update:** `src/content/injected.js` — apply chaos transforms to wrapped WebSockets:
  - Per-direction delay + jitter using bounded scheduled delivery (preserving or optionally reordering frames).
  - Probabilistic drop (`Math.random() < dropRate`) logged to DevTools as `⊘ Dropped by Chaos`.
  - **Zombie mode:** swallow all outgoing `send()` calls and inbound `message` events silently without calling `close()`.
  - **Reconnect storm:** periodically synthesize an abnormal close (`code: 1006, wasClean: false`) on active sockets.
- **Update:** `src/background/background.js` & `src/content/content.js` — forward tab-scoped chaos config and **auto-disable chaos on `port.onDisconnect`**.
- **Update:** `src/assets/locales/{da,en-us,de,fr}.json` — localized preset names, warnings, and labels.

---

## 3. Data Structures & Core Algorithm

### Chaos Config (Tab-Scoped, Ephemeral)
```js
{
  enabled: false,
  urlFilter: '',              // optional substring so chaos only hits target WS
  outgoing: {
    delayMs: 0,               // clamped [0, 30000]
    jitterMs: 0,              // clamped [0, 10000]
    dropPercent: 0,           // clamped [0, 100]
  },
  incoming: {
    delayMs: 0,
    jitterMs: 0,
    dropPercent: 0,
  },
  zombieMode: false,          // silently swallows all frames, no close event
  reconnectStormSec: 0,       // 0 = off; otherwise [5, 300] seconds
}
```

### Safe Delivery Queue
- Track all active `setTimeout` IDs in a per-socket `Set` inside a `WeakMap<WebSocket, ChaosState>`.
- When a frame is delayed, verify `ws.readyState === WebSocket.OPEN` before actually invoking `origSend()` or dispatching the `MessageEvent`—preventing `InvalidStateError` exceptions after a socket closes.
- Every dropped or delayed frame emits a lightweight diagnostic event to DevTools (`chaosAction: 'delayed' | 'dropped' | 'zombie_swallowed' | 'forced_close'`) so the developer can see exactly why a frame vanished.

---

## 4. UI / UX Specification
- **One-Click Presets:**
  - `Slow 3G WS` (+400ms ± 150ms)
  - `Packet Loss (15%)`
  - `Silent Zombie` (0 frames in/out, no `onclose`)
  - `Reconnect Storm` (drop with `1006` every 15s)
- **Safety Banner:** Whenever chaos is active, show a persistent orange banner in DevTools (`⚡ Chaos active on this tab — Disable`) so developers never mistake injected faults for real backend outages.

---

## 5. Security & Zero-Leak Architecture

| Threat / Leak Vector | Mitigation |
|---|---|
| **Timer & Memory Leak (Delayed Frames)** | Cap pending delayed frames at `MAX_DELAYED_PER_SOCKET = 200` (if exceeded, drop or flush immediately). Track every `setTimeout` / `setInterval` ID in a per-socket `Set` and call `clearTimeout`/`clearInterval` on `ws.close()`, chaos disable, page `pagehide`, or DevTools disconnect. |
| **Forgotten Chaos Breaking Normal Browsing** | Chaos config is **never** persisted as active across sessions or applied globally across tabs. It is strictly scoped to the inspected `tabId`, defaults to `enabled: false`, and **automatically resets to `false`** when the DevTools panel closes (`port.onDisconnect`). |
| **Page Context Spoofing / Detection** | Use the private `MessageChannel` (from Feature 05) between `content.js` and `injected.js` so untrusted page scripts cannot toggle chaos or read its state. Keep all `ChaosState` in a private `WeakMap` inside `injected.js`. |
| **Parameter Abuse / Overflow** | Clamp all numeric config values strictly in both `panel.jsx` and `injected.js` (`delayMs <= 30_000`, `jitterMs <= 10_000`, `dropPercent ∈ [0, 100]`, `reconnectStormSec === 0 || >= 5`). |
| **Data / Privacy Leak** | 100% local simulation. No network requests, no telemetry, and no payload data stored on disk. |

---

## 6. Implementation Phases & Verification
1. **Phase 1:** Implement `src/utils/chaosProfiles.js` with clamping/validation and unit tests in `test/chaosProfiles.test.js`.
2. **Phase 2:** Implement per-socket chaos engine + timer cleanup in `src/content/injected.js` and `port.onDisconnect` auto-reset in `src/background/background.js`.
3. **Phase 3:** Build `src/components/ChaosPanel.jsx`, wire active banner into `panel.jsx`, and add i18n strings.
4. **Verification:** Run against `test-high-traffic.html` with 200ms delay + 20% drop, close socket mid-flight (verify zero uncaught errors and zero remaining timers), and close DevTools while Zombie Mode is on (verify traffic immediately resumes).
