# WebSocket Værktøj — Store Listing (English / EN)

> Ready for **Chrome Web Store** and **Microsoft Edge Add-ons** (English · `en`).  
> Includes both the **Short Description** (≤ 132 chars) and the **Long Description** (complete v2.9.0 product, architecture, feature, and privacy overview).

## Basic Metadata
- **Name:** `WebSocket Værktøj`
- **Version:** `2.9.0`
- **Category:** `Developer Tools`
- **Homepage:** `https://websocket.masb.dk/?lang=en`
- **Features:** `https://websocket.masb.dk/features?lang=en`
- **Security Report:** `https://websocket.masb.dk/security?lang=en`
- **Privacy Policy:** `https://websocket.masb.dk/privacy?lang=en`

---

## Short Description (126 / 132 chars)
```text
Monitor WebSockets in DevTools with JSON trees, RTT tracking, state diffs, live breakpoints, chaos testing & schema inference.
```

---

## Long Description (Chrome Web Store & Microsoft Edge Add-ons)
```text
WebSocket Værktøj is a specialized, security-hardened browser extension for monitoring, inspecting, simulating, and debugging WebSocket activity directly inside Google Chrome and Microsoft Edge. Built for developers, QA engineers, and technical teams, it provides complete visibility into how WebSocket connections are established, how real-time frames and application state evolve, and how client applications behave under network latency, packet loss, schema changes, or custom payloads. The extension unites every part of the workflow in one cohesive setup: a toolbar popup for quick controls and site allowlisting, a dedicated DevTools panel for deep inspection and fault testing, a background service worker for tab-isolated coordination, and page-context proxying close to the browser's native WebSocket API.

The extension works across both HTTP and HTTPS pages — covering the top-level document as well as all iframes — and captures connections from document_start so early handshakes and authentication frames are never missed even before DevTools is opened. On every page load, the extension enforces a strict fail-closed security model: monitoring is OFF by default on all websites and only injects the WebSocket proxy on hosts, ports, or wildcards (such as localhost:3000 or *.staging.app) explicitly added to your Allowed Sites list in the popup. All control traffic between the page context and the extension travels over a private MessageChannel isolated from page scripts, and every event carries frame context (source URL and iframe badge) so complex apps with embedded widgets or multiple concurrent sockets stay crystal clear.

Effortless payload inspection sits at the heart of the panel. WebSocket Værktøj renders WebSocket messages as an interactive, collapsible JSON object tree with automatic unwrapping of nested and double-encoded JSON strings, and lets you switch instantly to a full CodeMirror raw view with search (Ctrl/Cmd+F), line wrap, and one-click copy. Beyond standard JSON, built-in protocol-aware decoders automatically recognize and parse Socket.IO, SignalR, GraphQL-WS, JSON-RPC, MessagePack, CBOR, and gzip/deflate streams (protected against streaming decompression bombs), alongside schemaless binary Protobuf decoding (ArrayBuffer, Uint8Array, Base64, and Hex) with no .proto files required and a 4-layer DoS time/size budget. Live message streams can be filtered by direction (Incoming/Outgoing), searched with plain text or /regex/flags, inverted, sorted by timestamp, and grouped by any JSON field path (such as requestId or orderId) in either vertical or horizontal split layouts.

For deeper real-time diagnostics, the extension automatically pairs outbound requests with inbound responses (via id, requestId, correlationId, or Socket.IO acks) to display live round-trip time (RTT) in milliseconds and highlight unanswered timeouts. JSON State Diffing compares any two JSON frames — or auto-diffs against the previous frame of the same event type — highlighting added, modified, and removed fields with one-click RFC 6902 JSON Patch export. Smart Heartbeat Folding collapses repetitive ping/pong keep-alives into a compact connection health bar, alerts on silent overdue zombie sockets, and translates every RFC 6455 close code (1000–4999) into plain explanations. At the same time, live metrics track msg/s, KB/s, a 60-second SVG sparkline, and top event types in bounded O(1) memory while the duplicate connection detector immediately flags leaked sockets or redundant subscriptions.

When testing edge cases and resilience without modifying or restarting your backend, WebSocket Værktøj offers comprehensive active traffic control and simulation. Pause matching frames with Live Breakpoints to edit JSON payloads before resuming or dropping them, or run tab-scoped rewrite rules safeguarded by a 60-second TTL and automatic release. Use the draggable Floating Message Simulator (Client ↔ Server) with its CodeMirror editor to send real outgoing frames or inject local simulated Server → Client messages, and save unlimited favorites for instant one-click replay. From either DevTools or the popup, you can block outgoing and/or incoming frames in real time, open manual ws:// or wss:// test connections with credential-stripped recent history, and trigger client/server close codes (1000–4999) or error events. Built-in WebSocket Chaos lets you inject per-direction latency, jitter, packet drops, silent zombie stalls, and 1006 reconnect storms scoped strictly to the active tab with automatic reset on close.

Finally, v2.9.0 streamlines team handoffs and contract validation. Generate clean TypeScript interfaces and JSON Schemas (Draft 2020-12) directly from live traffic in one click and receive instant schema drift alerts when payloads change shape — strictly emitting types only, never raw payload values. Record and export sessions as .wsv.json or Markdown with automatic JWT, Bearer token, API key, and password redaction enabled by default, then replay inbound server streams locally offline with original timing. A high-traffic circuit breaker automatically safeguards browser responsiveness during extreme message bursts, and the entire interface is locally bundled in Danish, English, German, and French.

Key Features:
- Dedicated DevTools panel and toolbar popup for real-time WebSocket inspection across HTTP and HTTPS pages, including iframes.
- Fail-closed Allowed Sites security model (OFF by default) with a private MessageChannel isolated from page scripts.
- Interactive JSON object tree & CodeMirror viewer with automatic unwrapping of nested and double-encoded JSON strings.
- Protocol-aware decoders for Socket.IO, SignalR, GraphQL-WS, JSON-RPC, MessagePack, CBOR, gzip/deflate, plus schemaless binary Protobuf decoding.
- Live filtering, /regex/flags search, match inversion, JSON field grouping, and vertical/horizontal split layouts.
- Request ↔ Response correlation with live RTT (ms), JSON State Diffing (with RFC 6902 Patch export), and Smart Heartbeat Folding with RFC 6455 close-code diagnostics.
- Duplicate connection detector and live metrics (msg/s, KB/s, 60s SVG sparkline, top events) in O(1) memory, plus a high-traffic circuit breaker.
- Live Breakpoints & rewrite rules (60s TTL & auto-release), floating Client ↔ Server message simulator, unlimited favorites, and one-click replay.
- Real-time traffic blocking (outgoing/incoming), manual ws:// and wss:// connections, system events simulation (close codes 1000–4999 & errors), and per-tab WebSocket Chaos fault injection.
- One-click TypeScript / JSON Schema inference with drift alerts, plus auto-sanitized session export (.wsv.json / Markdown) and offline replay.
- Locally bundled 4-language UI: Danish, English, German, and French.

How It Works:
1. After installation, the extension stays OFF by default on all websites (fail-closed) to protect sensitive sessions.
2. Click the toolbar icon, enable the extension, and add your development or staging hosts (e.g., localhost:3000 or *.staging.app) to "Allowed Sites".
3. Reload the tab: the content script verifies the allowlist at document_start and establishes a private MessageChannel with the page-context WebSocket proxy.
4. Open DevTools (F12) and select the "WebSocket Værktøj" tab to inspect all active, closed, and iframe connections along with buffered early messages.
5. Explore frames in the JSON object tree or CodeMirror, track live RTT, diff JSON state transitions, and monitor connection health, sparkline metrics, and leak warnings.
6. Use Live Breakpoints, rewrite rules, the floating simulator, favorites, traffic blocking, system events, or Chaos profiles to test client error handling locally.
7. Export auto-redacted sessions (.wsv.json / Markdown) or infer TypeScript interfaces and JSON Schemas in one click; closing DevTools automatically resets breakpoints, chaos, and traffic blocks.

Privacy & Security:
WebSocket Værktøj is 100% local and open source (MIT). It uses zero external servers, zero tracking, zero ads, and zero telemetry — your WebSocket data never leaves your browser. Page access activates exclusively on hosts you explicitly approve in Allowed Sites, and only settings, saved favorites, and credential-sanitized host history are stored locally in browser storage. Full privacy policy and per-feature security proofs for all 21 features are published at https://websocket.masb.dk/privacy?lang=en and https://websocket.masb.dk/security?lang=en.
```
