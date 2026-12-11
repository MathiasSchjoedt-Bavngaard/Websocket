# Feature 09: Auto TypeScript Interface / JSON Schema Generator & Drift Alerts

## 1. Problem & Developer Value
Unlike REST (OpenAPI/Swagger) or GraphQL, WebSocket APIs rarely ship with machine-readable contracts. Developers constantly stare at live DevTools JSON frames to hand-write TypeScript interfaces—and when a backend deploy silently changes a field from `number` to `string` or makes a required property `null`, frontend bugs appear with no obvious warning.

This feature automatically **infers TypeScript interfaces and JSON Schemas** from captured WebSocket messages grouped by event type (1-click copy), and optionally flags **live schema drift** whenever a newer frame breaks the established shape.

---

## 2. Architecture & Integration Plan

Runs **100% inside the DevTools panel** on top of captured JSON payloads.

### Files to Add / Update
- **New:** `src/utils/schemaInference.js` — incremental, bounded JSON type merger that produces both a canonical internal type AST, a **JSON Schema (Draft 2020-12)**, and a formatted **TypeScript `interface` / `type`** string.
- **New:** `src/utils/schemaDrift.js` — compares new frames against a locked baseline schema for a given event type and produces human-readable drift diagnostics (`expected number, got null at payload.price`).
- **New:** `src/components/SchemaPanel.jsx` — modal/tab showing detected event types, generated TypeScript & JSON Schema with 1-click Copy, a **"Lock Baseline for Drift Alerts"** toggle, and a list of detected drift warnings.
- **Update:** `src/components/MessageDetails.jsx` — add quick **"Copy TS Type"** button on any JSON message + inline drift warning badge if the frame violates a locked baseline.
- **Update:** `src/assets/locales/{da,en-us,de,fr}.json` — localized UI labels and drift descriptions.

---

## 3. Data Structures & Core Algorithm

### Internal Type AST (Incremental Merge)
```js
// Supports merging multiple samples of the same event type:
// Sample 1: { id: 1, tag: "a" }
// Sample 2: { id: 2, tag: null, extra: true }
// Merged AST:
// {
//   kind: 'object',
//   sampleCount: 2,
//   properties: Map {
//     'id'    => { optional: false, types: Set(['number']) },
//     'tag'   => { optional: false, types: Set(['string', 'null']) },
//     'extra' => { optional: true,  types: Set(['boolean']) },
//   }
// }
```
- **Event Type Bucketing:** Groups messages by active grouping key (`messageGrouping.js`) or common discriminator (`type`, `event`, `action`, `cmd`), capped at `MAX_BUCKETS = 100`.
- **Safe TypeScript Emission:**
  - Valid JS identifiers emit as `fieldName?: string | null;`
  - Keys with special characters emit safely JSON-quoted: `"user-id": string;`
  - Interface names are sanitized to strict PascalCase ASCII (`/^[A-Za-z_][A-Za-z0-9_]*$/`, fallback `WsPayload`).

### Drift Detection (Opt-In Baseline Lock)
- Once a developer clicks **"Lock Baseline"** on an event type, subsequent frames of that event type are checked against the locked AST:
  - **Breaking:** Missing required field, type mismatch (e.g. `number` → `string`), unexpected `null`.
  - **Additive (info):** New previously unseen field appeared.

---

## 4. UI / UX Specification
- **Message Details Quick Action:** `TS` button (`Copy TypeScript Interface`) copies the inferred interface for that single frame or the merged schema across all frames of that event type.
- **Schema Tab:**
  - Left list: detected event types with sample count (`order_update (24 samples)`).
  - Right pane: toggle between **TypeScript** and **JSON Schema** output + **Lock Baseline** switch.
- **Drift Badge on Message Row:** Subtle red/amber `⚡ Schema Drift` tag with tooltip explaining the exact mismatched path.

---

## 5. Security & Zero-Leak Architecture

| Threat / Leak Vector | Mitigation |
|---|---|
| **Code Injection in Generated TypeScript Output** | Never interpolate raw untrusted JSON keys directly into TS syntax without escaping. Sanitize interface names to `[A-Za-z0-9_]` and always `JSON.stringify(key)` for any property name that is not a strict simple identifier (`/^[A-Za-z_$][A-Za-z0-9_$]*$/`). Never include raw payload *values* (which could contain secrets/PII) in generated TypeScript or JSON Schema output—only structural types! |
| **Memory Leak (Unbounded Schema ASTs)** | Enforce hard caps: `MAX_BUCKETS = 100` event types, `MAX_DEPTH = 12`, `MAX_PROPERTIES_PER_OBJECT = 200`, `MAX_UNION_VARIANTS = 8` (collapse beyond 8 to `unknown`). Clear all inferred schemas on Clear / Tab Navigation. |
| **Prototype Pollution** | Store object properties exclusively in ES `Map` instances inside the AST—never plain objects `{}` keyed by untrusted JSON field names. |
| **CPU DoS on Huge Arrays** | When inferring array element types, sample at most the first `20` items of an array rather than scanning 50,000 items. |
| **Data / Privacy Leak** | Generated schemas contain **zero** actual data values (only types like `string`, `number`, `boolean`), so copying a generated TypeScript interface into source code or PRs cannot leak user PII or tokens. All inference runs 100% locally in panel RAM. |

---

## 6. Implementation Phases & Verification
1. **Phase 1:** Implement `src/utils/schemaInference.js` (incremental AST merger, TS emitter, JSON Schema emitter) with strict bounds and safe identifier escaping.
2. **Phase 2:** Implement `src/utils/schemaDrift.js` and unit tests in `test/schemaInference.test.js` covering optional fields, nullable unions, malicious keys (`"a; alert(1)//"`), prototype-pollution keys (`__proto__`), and depth/property limits.
3. **Phase 3:** Build `src/components/SchemaPanel.jsx`, add the quick `Copy TS` button to `MessageDetails.jsx`, and add i18n strings.
4. **Verification:** Feed 50 varied frames of a mock API into the panel, lock baseline, send a mutated frame via Simulate (`Server → Client`), and verify the drift alert pinpoints the exact path while the copied TS compiles cleanly with `tsc`.
