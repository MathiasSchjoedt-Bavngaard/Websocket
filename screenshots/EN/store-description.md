# WebSocket Værktøj — Store Listing (English / EN)

> **Chrome Web Store (Yellow Argon–safe)** & **Microsoft Edge Add-ons** (English · `en`).  
> Written in natural prose with zero dense keyword chains or repeated protocol lists.

## Basic Metadata
- **Name:** `WebSocket Værktøj`
- **Version:** `2.9.0`
- **Category:** `Developer Tools`
- **Homepage:** `https://websocket.masb.dk/?lang=en`
- **Features:** `https://websocket.masb.dk/features?lang=en`
- **Security Report:** `https://websocket.masb.dk/security?lang=en`
- **Privacy Policy:** `https://websocket.masb.dk/privacy?lang=en`

---

## Short Description (128 / 132 chars)
```text
Inspect, simulate, and debug live WebSocket connections right inside DevTools with an interactive JSON viewer and local privacy.
```

---

## Long Description (Chrome Web Store & Microsoft Edge Add-ons)
```text
WebSocket Værktøj is a browser extension for monitoring, inspecting, and debugging WebSocket activity directly inside Google Chrome and Microsoft Edge. Designed for developers and QA engineers, it provides clear visibility into how real-time connections are opened, how messages flow in both directions, and how web applications behave under custom payloads or adverse network conditions. Everything fits into one streamlined workflow combining a quick-access toolbar popup with a dedicated DevTools panel.

The extension works across both HTTP and HTTPS pages, including embedded iframes, and begins observing connections as soon as the page loads so early handshakes are never missed before DevTools is opened. For security, monitoring stays completely off by default on every website. You explicitly approve which development or staging hosts to allow inside the popup, and the page-level observer activates only on those approved hosts using a private, isolated communication channel.

Inside the DevTools panel, incoming and outgoing traffic is organized clearly alongside frame context so you always know which page or iframe opened each connection. Structured payloads open in an interactive, collapsible JSON object tree that automatically expands nested JSON strings, with one-click switching to a formatted text editor view featuring search and quick copy. The inspector also decodes popular real-time messaging protocols, compressed frames, and schemaless binary payloads into readable previews while applying strict size and time limits to keep the browser responsive.

To speed up everyday debugging, you can filter and group message streams by direction, regular expressions, or specific message fields. The panel automatically matches outgoing requests with incoming responses to display live round-trip times and flag timeouts. A built-in visual diff view lets you compare two messages side by side to see exactly which fields were added, updated, or removed. Repetitive heartbeat frames are neatly folded into a compact connection health bar, standard close codes are translated into plain explanations, and live throughput metrics alert you immediately if a page accidentally opens duplicate sockets.

When you need to test edge cases without modifying or restarting your backend, WebSocket Værktøj provides safe, tab-scoped simulation tools. Pause matching frames on the fly to edit payloads before letting them continue, apply temporary rewrite rules, or send and simulate messages from the floating console. Frequently used messages can be saved as favorites for instant replay. You can also block outgoing or incoming traffic, open manual test connections from the panel, and simulate server closes, added latency, or unstable connections strictly within the active tab.

Finally, the extension makes team handoffs and schema validation straightforward. Infer TypeScript interfaces and JSON schemas directly from observed traffic — emitting only type definitions without raw data — and receive warnings whenever a payload structure drifts. Recorded sessions can be exported with sensitive credentials and authentication tokens automatically redacted, then replayed offline using the original timing. During extreme traffic spikes, a built-in circuit breaker automatically protects browser performance.

Key Features:
- Dedicated DevTools panel and toolbar popup for live WebSocket inspection across HTTP/HTTPS pages and iframes.
- Disabled by default with an explicit Allowed Sites list and an isolated private control channel.
- Interactive JSON object tree, formatted code viewer, and readable decoding for structured, compressed, and binary payloads.
- Live filtering, regular-expression search, field-based message grouping, and flexible split layouts.
- Automatic request-response pairing with latency tracking plus visual state diffing between messages.
- Compact heartbeat folding, readable close-code explanations, live throughput charts, and duplicate connection warnings.
- Live message breakpoints, temporary rewrite rules, floating message simulator, saved favorites, traffic blocking, and tab-scoped network fault simulation.
- One-click schema and type generation with drift alerts, plus automatically redacted session exports for offline replay.

How It Works:
1. After installation, the extension stays inactive on all websites until you turn it on.
2. Open the toolbar popup, enable the extension, and add the development or staging host you want to inspect (for example, localhost:3000).
3. Reload the tab so observation begins from the start of the page load.
4. Open DevTools (F12) and select the "WebSocket Værktøj" tab to view active and closed connections along with their captured messages.
5. Inspect, filter, diff, or simulate messages and network faults inside the panel; closing DevTools automatically resets active breakpoints, blocks, and fault profiles.

Privacy & Security:
WebSocket Værktøj runs 100% locally in your browser and is open source under the MIT license. It uses no external servers, no tracking, and no telemetry — your WebSocket traffic never leaves your machine. Page access runs exclusively on hosts you explicitly approve in Allowed Sites, and only local preferences, saved favorites, and sanitized host history are kept in browser storage. Full privacy policy and security documentation are available at https://websocket.masb.dk/privacy?lang=en and https://websocket.masb.dk/security?lang=en.
```
