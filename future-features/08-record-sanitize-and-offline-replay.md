# Feature 08: Record, Sanitize & Offline Replay (Shareable Bug Reports)

## 1. Problem & Developer Value
Reproducing a timing-sensitive real-time bug reported by a teammate or QA engineer is notoriously difficult—especially when it depends on a specific sequence of backend WebSocket events. Furthermore, developers who paste raw WebSocket logs into GitHub/Jira issues frequently leak JWTs, session cookies, API keys, or user PII by accident.

This feature lets developers:
1. **Export** a filtered WebSocket session as structured **JSON** (`.wsv.json`) or a clean **Markdown table** for bug reports—with **automatic secret & PII redaction ON by default**.
2. **Import & Replay** a recorded session's inbound (`Server → Client`) frames against their local frontend with original timing (or step-by-step), reproducing bugs completely offline without needing the backend.

---

## 2. Architecture & Integration Plan

### Files to Add / Update
- **New:** `src/utils/sanitizer.js` — recursive secret/PII redaction engine (enabled by default on all exports) covering sensitive keys, JWTs, Bearer tokens, API keys, emails, and URL query tokens.
- **New:** `src/utils/sessionSerializer.js` — export (`.wsv.json` + Markdown) and strict schema-validated import parser.
- **New:** `src/utils/replayEngine.js` — timing-aware offline replay controller (`1x`, `2x`, `0.5x`, `Step-by-step`, `Pause`, `Stop`) reusing the existing `Server → Client` simulation path in `background.js` → `content.js` → `injected.js`.
- **New:** `src/components/ExportImportModal.jsx` — export options (redaction checklist + live preview of redacted count), import dropzone, and replay transport controls.
- **Update:** `src/devtools/panel.jsx` — add Export / Replay toolbar buttons.
- **Update:** `src/assets/locales/{da,en-us,de,fr}.json` — localized export/redaction/replay strings.

---

## 3. Data Structures & Core Algorithm

### Export File Schema (`.wsv.json` v1)
```json
{
  "format": "websocket-vaerktoej-session",
  "version": 1,
  "exportedAt": "2026-12-11T20:00:00.000Z",
  "redacted": true,
  "connection": {
    "url": "wss://api.example.com/ws?token=[REDACTED]",
    "protocol": ""
  },
  "frames": [
    { "offsetMs": 0, "direction": "receive", "type": "text", "data": "{...}" },
    { "offsetMs": 420, "direction": "receive", "type": "text", "data": "{...}" }
  ]
}
```

### Default Redaction Rules (`sanitizer.js`)
- **Key-name matching (case-insensitive):** `password`, `passwd`, `secret`, `token`, `access_token`, `refresh_token`, `id_token`, `apikey`, `api_key`, `authorization`, `cookie`, `set-cookie`, `session`, `sessionid`, `csrf`, `xsrf`, `ssn`, `creditcard`, `cardnumber`, `cvv`.
- **Value-pattern matching:**
  - JWTs (`eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+`)
  - Bearer / Basic auth headers (`Bearer <token>`)
  - Common API key prefixes (`sk_live_`, `ghp_`, `AIza`, `xoxb-`)
  - Optional toggle for **Emails & IP addresses**.
- **URL query parameters:** Redact all values of sensitive query params (`token`, `auth`, `key`, `sig`, `session`, `jwt`).
- Show a clear summary before saving: `"Redacted 14 sensitive values before export"`.

### Safe Offline Replay Rules
- **Inbound (`receive`) ONLY by default:** Replaying dispatches synthetic `MessageEvent`s directly into the page's active WebSocket listener (`Server → Client`), so **nothing is ever sent to a real remote server** by accident.
- Outbound (`send`) frames in the recording are skipped during replay (shown as markers in the timeline) unless the user explicitly enables *"Also send outbound frames to live server"* behind a clear confirmation warning.

---

## 4. UI / UX Specification
- **Export Modal:**
  - Format: `Replayable JSON (.wsv.json)` or `Markdown Report (.md)`.
  - Scope: `Current connection` / `Filtered messages only` / `Selected range`.
  - Redaction toggle: **ON by default** with live count of redacted fields and a preview pane so the user can verify no secrets remain before downloading.
- **Replay Bar:**
  - Target socket selector + Play / Pause / Step / Stop + speed selector (`0.5x`, `1x`, `2x`, `Instant`) + progress bar (`Frame 12 / 48`).

---

## 5. Security & Zero-Leak Architecture

| Threat / Leak Vector | Mitigation |
|---|---|
| **Accidental Secret / PII Leak in Shared Reports** | Redaction is **ON by default** and runs on URLs, JSON keys, nested stringified JSON, and raw text values. Users must explicitly uncheck a warning box if they ever want an unredacted local export. |
| **Malicious Imported `.wsv.json` File (Prototype Pollution / DoS / Code Exec)** | Strictly parse with `JSON.parse` (zero `eval`), enforce `MAX_IMPORT_BYTES = 10 MB` and `MAX_FRAMES = 5_000`, validate every field's exact type (`direction ∈ ['send','receive']`, finite `offsetMs >= 0`, string `data`), and reject files containing `__proto__`/`constructor`/`prototype` keys. |
| **Accidental Writes to Production Backends on Replay** | Replay defaults strictly to **local `Server → Client` injection only**. Outbound `Client → Server` replay is disabled by default and requires explicit opt-in confirmation. |
| **Blob URL & Timer Memory Leaks** | Always call `URL.revokeObjectURL(url)` immediately after triggering file download. Clear all replay `setTimeout` timers on Stop, tab navigation, socket close, or DevTools unmount. |
| **Zero Cloud Upload** | Downloads use local `Blob` + `<a download>` and imports use local `<input type="file">`. Zero data is ever uploaded anywhere. |

---

## 6. Implementation Phases & Verification
1. **Phase 1:** Implement `src/utils/sanitizer.js` with comprehensive unit tests in `test/sanitizer.test.js` (nested JSON, JWTs, query params, false-positive checks).
2. **Phase 2:** Implement `src/utils/sessionSerializer.js` (JSON/Markdown export + strict import validator) with malformed-file tests in `test/sessionSerializer.test.js`.
3. **Phase 3:** Implement `src/utils/replayEngine.js` and `ExportImportModal.jsx`, integrating with existing simulation channels and i18n strings.
4. **Verification:** Export a session containing mock JWTs and `?token=secret` (verify 100% redacted), re-import the file, replay against a local test page, and verify zero outbound traffic is sent to any server.
