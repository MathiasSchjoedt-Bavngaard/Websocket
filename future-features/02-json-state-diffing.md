# Feature 02: JSON State Diffing (Compare Frames)

## 1. Problem & Developer Value
In real-time dashboards, multiplayer games, and collaborative apps, servers routinely send 100–500 line JSON state snapshots every second where only one or two fields changed. Default Chrome/Edge DevTools only shows one frame at a time, forcing developers to click back and forth and compare raw JSON visually.

**JSON State Diffing** lets developers compare any two captured messages side-by-side or inline, or **auto-diff** a selected message against the previous message of the same event type/group—highlighting only what was added, removed, or changed.

---

## 2. Architecture & Integration Plan

Runs **100% in the DevTools panel** using existing captured JSON payloads. Zero changes to `injected.js`, `content.js`, or `background.js`.

### Files to Add / Update
- **New:** `src/utils/jsonDiff.js` — pure recursive JSON diff engine with depth/node budgets and array diff support.
- **New:** `src/components/JsonDiffViewer.jsx` — collapsible diff tree (showing only changed branches by default, with a toggle for full context) + summary pill (`+2 added · ~3 changed · -1 removed`).
- **Update:** `src/components/MessageDetails.jsx` — add a **Diff** tab alongside the existing JSON Object Tree and Raw views, plus **"Pin as Base (A)"** and **"Diff vs Previous"** actions.
- **Update:** `src/components/WebSocketList.jsx` — subtle badge on the currently pinned base message (`A`) so users can click any second message (`B`) to inspect the diff immediately.
- **Update:** `src/styles/JsonTreeViewer.css` (or new `src/styles/JsonDiffViewer.css`) — accessible color-blind-friendly diff indicators (`+`, `-`, `~` prefixes in addition to green/red/amber tints).
- **Update:** `src/assets/locales/{da,en-us,de,fr}.json` — translations for diff controls and states.

---

## 3. Data Structures & Core Algorithm

### Diff Operation Schema
```js
// Each diff node:
{
  path: ['state', 'players', '0', 'hp'],
  type: 'added' | 'removed' | 'changed' | 'unchanged',
  before: 100, // omitted if added
  after: 85,   // omitted if removed
  children?: DiffNode[], // for nested objects/arrays
}
```

### Algorithm Safeguards
- **Nested JSON strings:** Reuse `src/utils/jsonObjectUtils.js` so stringified JSON fields (common in Socket.IO / AWS API Gateway) are normalized before diffing.
- **Array comparison:**
  - If array items are objects sharing a stable key (`id`, `key`, `uuid`), match by key instead of raw index to avoid noisy index-shift diffs.
  - Otherwise compare by index up to `MAX_ARRAY_ITEMS = 500`.
- **"Diff vs Previous" resolution:**
  - Look backward in the same `connectionId` and same `direction` (`send`/`receive`).
  - If grouping key is active (from `src/utils/messageGrouping.js`) or messages share a `type`/`event`/`action` field, pick the most recent message with the same event type; otherwise pick the immediately preceding JSON message.

---

## 4. UI / UX Specification
- **Two workflows:**
  1. **1-Click Auto-Diff:** Open any JSON message → click **Diff vs Previous** tab → immediately see what changed since the last frame of that type.
  2. **Manual A/B Compare:** Click **"Set as Base (A)"** on any message, then click any other message to view `A → B` diff.
- **View Controls:**
  - Toggle: `Changes only` (default) vs `Full object with changes`.
  - Summary header: `+N`, `~N`, `-N` counts and timestamp delta (`Δ +1.42s`).
  - Copy diff summary as JSON patch (RFC 6902 format) for bug reports.

---

## 5. Security & Zero-Leak Architecture

| Threat / Leak Vector | Mitigation |
|---|---|
| **CPU / Stack Overflow DoS (Deep or Massive JSON)** | Enforce hard caps in `jsonDiff.js`: `MAX_DEPTH = 20`, `MAX_NODES = 10_000`, `MAX_PAYLOAD_BYTES = 1 MB`. If exceeded, gracefully stop traversal and display a `"Payload too large for full diff (truncated)"` banner instead of freezing DevTools. |
| **Prototype Pollution** | Use `Object.keys()` (own enumerable properties only) and store lookup maps via `Object.create(null)` or `Map`—never plain `{}` keyed by untrusted JSON property names like `__proto__` or `constructor`. |
| **XSS via Diff Rendering** | Render all keys and values strictly through React text nodes (no `dangerouslySetInnerHTML`), escaping control characters and truncating extremely long strings in the DOM with a "Show more" expander. |
| **Memory Leak (Pinned References)** | Store only `baseMessageId` (a string ID) rather than cloning full message objects into state. If the referenced message is cleared or evicted from the connection log, automatically reset `baseMessageId = null`. |
| **Data / Privacy Leak** | All diff computation is 100% local in DevTools panel memory. Zero data leaves the browser, and no diff snapshots are written to `chrome.storage.local`. |

---

## 6. Implementation Phases & Verification
1. **Phase 1:** Build `src/utils/jsonDiff.js` with depth/node caps, `Map`-based keyed array diffing, and RFC 6902 patch export.
2. **Phase 2:** Add unit tests in `test/jsonDiff.test.js` covering nested objects, keyed arrays, circular/deep payloads, prototype-pollution keys (`{"__proto__": {"polluted": true}}`), and truncation limits.
3. **Phase 3:** Build `src/components/JsonDiffViewer.jsx` and wire it into `MessageDetails.jsx` and `WebSocketList.jsx`.
4. **Verification:** Test on `test-high-traffic.html` with large state payloads; verify UI remains responsive (<50ms render) and clearing messages drops all diff references.
