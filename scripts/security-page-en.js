// Comprehensive 2000+ word English (EN) security audit & architecture dossier for /security

export const SECURITY_EN = `      <section class="sec-hero">
        <div class="eyebrow">
          <span class="eyebrow-dot"></span>
          <span>Independently Verifiable Security Dossier · v2.9.0 · Manifest V3 · Open Source (MIT)</span>
        </div>
        <h1>Complete Security Audit, Threat Model &amp; Hardening Documentation</h1>
        <p class="sec-hero-sub">
          An exhaustive, transparent, and independently verifiable walkthrough of the security architecture, trust
          boundaries, Manifest V3 permissions, memory and disk lifecycle, remediated vulnerabilities, feature-level
          guarantees across all 21 capabilities (<code>v1.0.0</code>–<code>v2.9.0</code>), and honest residual risks
          when operating <strong>WebSocket Værktøj</strong> in everyday development or classified, air-gapped environments.
        </p>

        <div class="sec-meta-bar">
          <span><strong>Version:</strong> 2.9.0 (fully hardened)</span>
          <span><strong>Hardening Baseline:</strong> <code>afb6d3e</code> → <code>v2.9.0</code></span>
          <span><strong>Updated:</strong> December 2026</span>
          <span><strong>Scope:</strong> <code>src/</code>, <code>manifest.json</code>, all 21 features &amp; dependencies</span>
          <span><strong>Test Status:</strong> 80 / 80 tests passing (23 test suites)</span>
        </div>

        <div class="sec-kpi-grid">
          <div class="sec-kpi">
            <span class="sec-kpi-val">0</span>
            <span class="sec-kpi-label">External network calls, telemetry beacons, tracking, or remote scripts</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val">0</span>
            <span class="sec-kpi-label">Production dependency vulnerabilities (<code>npm audit --omit=dev</code>)</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val accent">OFF</span>
            <span class="sec-kpi-label">Default state (fail-closed) with an empty <strong>Allowed Sites</strong> allowlist</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val">80/80</span>
            <span class="sec-kpi-label">Automated tests passing across 23 suites — including security &amp; DoS suites</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val accent">0 XSS</span>
            <span class="sec-kpi-label">Zero <code>innerHTML</code>, <code>eval</code>, or <code>new Function</code> + strict MV3 CSP</span>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>1. Executive Summary &amp; Security Philosophy</h2>
        <p>
          Any browser extension capable of inspecting, filtering, replaying, or intercepting WebSocket traffic operates
          directly across the boundary between untrusted web pages and the developer's local DevTools workspace. Across
          conventional debugging extensions, critical vulnerabilities consistently cluster in five areas: (1) unconditional
          injection into every visited website by default, (2) leaking captured payloads or accepting control commands
          over unauthenticated <code>window.postMessage</code>, (3) unbounded plaintext retention in background RAM or
          browser disk storage, (4) hidden telemetry or third-party CDN script loading, and (5) unbounded binary decoders
          or export pipelines that can freeze pages or silently leak authentication tokens.
        </p>
        <p>
          <strong>WebSocket Værktøj</strong> was audited line by line and re-architected around four non-negotiable
          engineering principles: <strong>fail-closed by default</strong>, <strong>strict process and tab isolation</strong>,
          <strong>zero external network communication</strong>, and <strong>automated regression proofs for every security
          claim</strong>. On every website you have not explicitly added to your Allowed Sites list — and whenever the
          master toggle is OFF — the page proxy is never injected and the browser's native <code>window.WebSocket</code>
          remains 100% untouched. When enabled on an allowlisted development host, the extension stays strictly within
          the same local trust boundary as Chrome and Edge's own built-in DevTools (F12 → Network → WS), while providing
          stronger default secret redaction on exports than standard HAR files.
        </p>
      </section>

      <section class="sec-section">
        <h2>2. Trust Boundaries, Execution Contexts &amp; Data-Flow Architecture</h2>
        <p>
          To make independent security review straightforward, the extension separates responsibilities across four
          strictly isolated execution contexts with explicit trust boundaries and zero global control surfaces:
        </p>
        <div class="sec-arch-grid">
          <div class="sec-arch-card">
            <h3>A. Page MAIN World (<code>src/content/injected.js</code>)</h3>
            <p>
              Injected <strong>only</strong> when <code>websocket-proxy-enabled === true</code> <strong>and</strong> the
              page host matches your explicit <code>websocket-allowed-sites</code> list. Wraps native
              <code>window.WebSocket</code> inside a closed IIFE with zero global debug hooks
              (<code>window.websocketProxyDebug</code> and <code>ws._proxyControl</code> do not exist). Enforces a
              high-traffic circuit breaker and quadruple DoS budgets on schemaless binary Protobuf decoding.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>B. Isolated-World Content Script (<code>src/content/content.js</code>)</h3>
            <p>
              Executes inside Chrome/Edge's isolated JavaScript world so web pages can never access
              <code>chrome.runtime</code> APIs. Reads settings from <code>chrome.storage.local</code> at
              <code>document_start</code> and exits immediately with zero DOM mutation if disabled or if the host is not
              allowlisted. When permitted, generates a 128-bit cryptographic one-time token via
              <code>crypto.getRandomValues</code> for the private channel handshake.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>C. Private 128-Bit <code>MessageChannel</code> Bridge</h3>
            <p>
              <code>injected.js</code> reads and immediately deletes the token attribute from its DOM script tag, creates
              a private <code>MessageChannel</code>, and transfers <code>port2</code> once to the exact
              <code>window.location.origin</code>. Every subsequent WebSocket frame and control command travels solely
              over that private <code>MessagePort</code> — never over <code>window.postMessage(..., "*")</code>. In
              MessageChannel mode, no <code>window.addEventListener("message")</code> listener is registered at all.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>D. Service Worker (<code>src/background/background.js</code>)</h3>
            <p>
              Acts as a strictly tab-scoped in-memory router. Every connection and frame is tagged with its originating
              <code>tabId</code>. Both <code>forwardToDevTools</code> and <code>get-existing-data</code> enforce
              server-side <code>tabId</code> filtering. Privileged control commands (simulation, blocking, breakpoints,
              chaos, manual sockets, system events) are rejected immediately whenever <code>sender.tab</code> is present.
              Closed tabs are wiped from RAM instantly via <code>chrome.tabs.onRemoved</code>, and the ring buffer is
              hard-capped at <code>10,000</code> events.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>E. DevTools Panel &amp; Popup (<code>panel.jsx</code>, <code>popup.jsx</code>)</h3>
            <p>
              Runs as isolated extension pages under strict Manifest V3 CSP (<code>script-src 'self'; object-src 'self'</code>).
              All analytical tools (JSON tree, diffing, correlation, heartbeat folding, protocol decoders, duplicate
              connection detector, SVG sparkline metrics, schema inference, and sanitized export) operate purely in local
              React RAM without altering page traffic. Closing DevTools (<code>port.onDisconnect</code>) automatically
              dispatches <code>reset-proxy-state</code> to clear blocking, breakpoints, and chaos fault injection.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>F. Fail-Closed Allowlist Engine (<code>src/utils/allowedSites.js</code>)</h3>
            <p>
              Canonicalizes user patterns safely (e.g. <code>localhost:3000</code>, <code>api.example.com</code>,
              <code>*.dev.internal</code>) and rejects non-HTTP(S) schemes. Ports match strictly so
              <code>localhost:3000</code> never matches <code>localhost:8080</code>, and wildcard subdomain matching
              enforces a dot boundary so <code>*.example.com</code> rejects prefix spoofing such as
              <code>evil-example.com</code>.
            </p>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>3. Complete Manifest V3 Permissions &amp; CSP Audit</h2>
        <p>
          Every declaration in <code>src/manifest.json</code> is scoped to the technical minimum required to inspect
          WebSocket handshakes from initial page load. Below is the complete justification for each entry:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Manifest Field</th>
                <th>Declared Value</th>
                <th>Technical Purpose &amp; Safeguard</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>permissions</code></td>
                <td><code>["activeTab", "storage"]</code></td>
                <td><code>activeTab</code> reads the current tab URL only when you explicitly open the toolbar popup for 1-click allowlisting. <code>storage</code> persists only your ON/OFF flag and Allowed Sites list locally — never WebSocket payloads. Zero <code>cookies</code>, <code>webRequest</code>, <code>debugger</code>, <code>tabs</code>, or <code>clipboardWrite</code> permissions.</td>
              </tr>
              <tr>
                <td><code>host_permissions</code></td>
                <td><code>["http://*/*", "https://*/*"]</code></td>
                <td>Allows developers to debug arbitrary local ports and custom staging domains without rebuilding the extension. Gated fail-closed in code by <code>allowedSites.js</code> and optionally narrowable in a private enterprise build or via <code>chrome://extensions</code> → Site Access.</td>
              </tr>
              <tr>
                <td><code>content_scripts</code></td>
                <td><code>run_at: "document_start"</code>, <code>all_frames: true</code></td>
                <td>Ensures early WebSocket handshakes (including iframes) are captured on <em>allowlisted</em> sites before page scripts open sockets. On non-allowlisted sites, <code>content.js</code> aborts immediately without injecting <code>injected.js</code>.</td>
              </tr>
              <tr>
                <td><code>web_accessible_resources</code></td>
                <td><code>injected.js</code>, <code>icons/**/*</code>, <code>i18n-key-mapping.json</code></td>
                <td>Required by MV3 to inject the MAIN-world proxy on allowlisted pages and load local bundled i18n key mappings. Contains strictly static code/assets — zero user secrets.</td>
              </tr>
              <tr>
                <td><code>content_security_policy</code></td>
                <td><code>script-src 'self'; object-src 'self'</code></td>
                <td>Browser-enforced policy forbidding inline script execution, <code>eval()</code>, <code>new Function()</code>, <code>data:</code> scripts, and remote script origins across all extension pages.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>4. Complete Memory (RAM) &amp; Disk Persistence Inventory</h2>
        <p>
          For environments with strict data-classification and zeroization policies, every location where data resides in
          RAM or local browser profile storage is accounted for below:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Storage Location / Key</th>
                <th>Medium</th>
                <th>Stored Contents &amp; Sensitivity</th>
                <th>Protection &amp; Purge Lifecycle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>background.js</code> event buffer</td>
                <td>Ephemeral RAM only</td>
                <td>Captured WebSocket events for actively monitored allowlisted tabs.</td>
                <td>Hard-capped at <code>10,000</code> events; isolated per <code>tabId</code>; wiped immediately on <code>chrome.tabs.onRemoved</code> or Clear. Never written to disk.</td>
              </tr>
              <tr>
                <td>DevTools React state</td>
                <td>Ephemeral RAM only</td>
                <td>Rendered frame list, correlation index, diffs, metrics, schema AST, and breakpoint state.</td>
                <td>Exists only while DevTools is open; discarded when DevTools closes or Clear is clicked. Grouping uses a <code>WeakMap</code> cache to prevent memory retention.</td>
              </tr>
              <tr>
                <td><code>chrome.storage.local</code>:<br /><code>websocket-proxy-enabled</code></td>
                <td>Local profile disk</td>
                <td>Boolean master toggle (<code>false</code> by default).</td>
                <td>Contains no user payloads. Zero cloud sync (uses <code>local</code>, never <code>sync</code>).</td>
              </tr>
              <tr>
                <td><code>chrome.storage.local</code>:<br /><code>websocket-allowed-sites</code></td>
                <td>Local profile disk</td>
                <td>List of host/port/wildcard patterns explicitly added by the user (<code>[]</code> by default).</td>
                <td>Removable in 1 click from the popup. Contains no WebSocket payloads or tokens.</td>
              </tr>
              <tr>
                <td><code>localStorage</code>:<br /><code>websocket-connection-history</code></td>
                <td>Local profile disk</td>
                <td>At most 3 recent manual <code>ws://</code>/<code>wss://</code> URLs.</td>
                <td><code>wsHistoryService.sanitizeUrlForStorage()</code> automatically strips <code>user:pass@</code> and 20+ sensitive query keys (<code>token</code>, <code>jwt</code>, <code>api_key</code>, <code>secret</code>, <code>password</code>, <code>sid</code>, etc.) prior to writing.</td>
              </tr>
              <tr>
                <td><code>localStorage</code>:<br /><code>websocket-favorites</code></td>
                <td>Local profile disk</td>
                <td>Only payloads the user explicitly stars as favorites.</td>
                <td>100% manual opt-in (nothing auto-saved); deletable individually at any time. Do not star production secrets.</td>
              </tr>
              <tr>
                <td><code>localStorage</code>:<br /><code>websocket-message-layout</code> &amp; locale</td>
                <td>Local profile disk</td>
                <td>UI preferences only (<code>"vertical"</code>/<code>"horizontal"</code> and 2-letter language code).</td>
                <td>Zero payloads, filter queries, or hostnames stored.</td>
              </tr>
              <tr>
                <td>User-initiated exports (JSON / MD)</td>
                <td>Local file (Downloads)</td>
                <td>Written only when the user clicks Export in Record &amp; Sanitize.</td>
                <td>Automatic secret redaction (<code>sanitizer.js</code>) is <strong>ON by default</strong>, redacting JWTs, Bearer headers, API keys, sensitive JSON fields, and URL tokens.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>5. Original v2.0.0 Security Audit — All 8 Findings &amp; Verified Fixes</h2>
        <p>
          Prior to releasing <code>v2.0.0</code>, a full code audit identified 8 concrete vulnerabilities across page
          injection, messaging channels, background memory management, and local URL storage. Every single finding was
          remediated permanently in commit <code>afb6d3e</code> and locked down with automated regression tests:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>ID &amp; Severity</th>
                <th>Pre-Hardening Finding</th>
                <th>Implemented Permanent Remediation</th>
                <th>Status &amp; Test Proof</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>CRIT-01</strong><br /><span class="sec-badge sec-badge-crit">Critical</span></td>
                <td>Unauthenticated <code>window.addEventListener("message")</code> in <code>injected.js</code> without checking <code>event.source</code> or <code>event.origin</code>. Cross-origin iframes could block traffic or open sockets.</td>
                <td>Replaced with a private 128-bit token-authenticated <code>MessageChannel</code>; no <code>window</code> listener is registered in MessageChannel mode. Fallback strictly verifies <code>event.source === window</code> and exact <code>event.origin</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Fixed</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>CRIT-02</strong><br /><span class="sec-badge sec-badge-crit">Critical</span></td>
                <td>Captured WebSocket frames were broadcast via <code>window.postMessage(..., "*")</code>, allowing third-party scripts on the same page to eavesdrop on frames.</td>
                <td>All captured frames and batches travel exclusively over the private <code>MessagePort</code>. Zero WebSocket payloads ever touch <code>window.postMessage</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Fixed</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>CRIT-03</strong><br /><span class="sec-badge sec-badge-crit">Critical</span></td>
                <td>Global <code>window.websocketProxyDebug</code> and <code>ws._proxyControl</code> exposed every active socket and its <code>originalSend</code> to any script on the page.</td>
                <td>Both global debug hooks were completely removed from <code>injected.js</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Fixed</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>HIGH-01</strong><br /><span class="sec-badge sec-badge-high">High</span></td>
                <td>Monitoring ran ON by default across all <code>http://*/*</code> and <code>https://*/*</code> sites even when DevTools was closed.</td>
                <td>Changed default to <strong>OFF</strong> (fail-closed) with an empty <strong>Allowed Sites</strong> list and strict host/port/wildcard matching.</td>
                <td><span class="sec-badge sec-badge-fixed">Fixed</span><br /><code>allowedSites.test.js</code></td>
              </tr>
              <tr>
                <td><strong>HIGH-02</strong><br /><span class="sec-badge sec-badge-high">High</span></td>
                <td>Unbounded RAM retention in <code>background.js</code>, missing cleanup on tab close, and a 15-second keep-alive ping keeping the service worker awake.</td>
                <td>Added <code>chrome.tabs.onRemoved</code> instant purge, <code>10,000</code>-event ring-buffer cap, and removed the idle 15-second page ping.</td>
                <td><span class="sec-badge sec-badge-fixed">Fixed</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>MED-01</strong><br /><span class="sec-badge sec-badge-med">Medium</span></td>
                <td><code>get-existing-data</code> and <code>forwardToDevTools</code> lacked server-side <code>tabId</code> filtering, and content scripts were not blocked from sending control commands.</td>
                <td>Enforced strict server-side <code>tabId</code> filtering in <code>background.js</code> and rejected privileged commands whenever <code>sender.tab</code> is set.</td>
                <td><span class="sec-badge sec-badge-fixed">Fixed</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>MED-02</strong><br /><span class="sec-badge sec-badge-med">Medium</span></td>
                <td>Manual WebSocket URLs (frequently carrying query tokens) were persisted verbatim to <code>localStorage</code>.</td>
                <td><code>sanitizeUrlForStorage()</code> strips <code>user:pass@</code> and sensitive query parameters before persistence.</td>
                <td><span class="sec-badge sec-badge-fixed">Fixed</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>LOW-01</strong><br /><span class="sec-badge sec-badge-low">Low</span></td>
                <td>Full page URLs including query parameters were printed via <code>console.log</code> during SPA navigation.</td>
                <td>Removed URL <code>console.log</code> statements completely from <code>injected.js</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Fixed</span><br /><code>injected.js</code></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>6. Feature-by-Feature Security Guarantees (All 21 Functions · v1.0.0 – v2.9.0)</h2>
        <p>
          Every capability from the original <code>v1.0.0</code> core through <code>v2.9.0</code> was built with its own
          explicit threat model, hard runtime bounds, and automated tests. Click any feature to inspect its dedicated
          safety proof:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Version &amp; Feature</th>
                <th>Primary Theoretical Risk</th>
                <th>Enforced Safeguard in Source Code</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/realtime-monitoring-connections">Live Monitoring</a> &amp; <a href="/features/traffic-control-blocking">Blocking</a></td>
                <td>Cross-tab leakage, unbounded RAM growth, or cross-origin DoS blocking.</td>
                <td>Private <code>MessageChannel</code>, <code>tabId</code> isolation, 10,000 cap, <code>chrome.tabs.onRemoved</code>, circuit breaker, and automatic unblock when DevTools closes.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/json-object-tree">JSON Tree</a>, <a href="/features/message-filtering-search">Regex Filter</a> &amp; <a href="/features/json-message-grouping">Grouping</a></td>
                <td>XSS on untrusted payloads, deep recursion stack overflow, malformed regex crash, or cache leaks.</td>
                <td>Native <code>JSON.parse()</code> only (<code>depth &gt; 20</code> cap), zero <code>innerHTML</code>/<code>eval</code>, crash-safe regex <code>try/catch</code>, and <code>WeakMap</code> grouping cache.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/favorites-quick-replay">Favorites</a>, <a href="/features/floating-message-simulator">Simulator</a>, <a href="/features/manual-websocket-connect">Manual WS</a> &amp; <a href="/features/system-events-simulation">System Events</a></td>
                <td>Spoofed page-originated send/close commands, URL token leaks, or stuck closing sockets.</td>
                <td>All commands gated in <code>privilegedTypes</code> (content-script rejected), private <code>MessagePort</code>, URL credential stripping, strict <code>ws:/wss:</code> validation, isolated callback errors, and 5s close failsafe.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/schemaless-protobuf-decoding">Schemaless Protobuf</a> &amp; <a href="/features/multi-language-support">Local i18n</a></td>
                <td>CPU freeze on arbitrary binary streams or remote translation CDN tracking.</td>
                <td>Quadruple budget (<code>MAX_PROTOBUF_DEPTH=5</code>, <code>64 KB</code>/field, <code>20,000</code> nodes, <code>20 ms</code>, <code>100 KB</code> preview); 100% locally bundled i18n via <code>textContent</code>.</td>
              </tr>
              <tr>
                <td><code>v2.0.0</code> · <a href="/features/allowed-sites-monitoring">Allowed Sites &amp; Fail-Closed</a></td>
                <td>Accidental capture on sensitive portals under broad host permissions.</td>
                <td>OFF by default + empty allowlist + exact port and dot-bounded wildcard checks in <code>allowedSites.js</code>.</td>
              </tr>
              <tr>
                <td><code>v2.1.0</code> · <a href="/features/request-response-correlation">Correlation &amp; RTT</a></td>
                <td>Prototype pollution via custom paths (<code>__proto__</code>), timer leaks, or unbounded maps.</td>
                <td>Blocks <code>__proto__</code>/<code>constructor</code>/<code>prototype</code>, enforces <code>MAX_PATH_DEPTH</code> &amp; <code>MAX_PARSE_BYTES</code>, uses zero timers (lazy timeouts), and enforces FIFO bounds.</td>
              </tr>
              <tr>
                <td><code>v2.2.0</code> · <a href="/features/json-state-diffing">JSON State Diffing</a></td>
                <td>XSS when rendering diff values or accidental mutation of captured frames.</td>
                <td>100% read-only in DevTools RAM, escaped React text nodes, and pure RFC 6902 JSON Patch export.</td>
              </tr>
              <tr>
                <td><code>v2.3.0</code> · <a href="/features/heartbeat-folding-close-codes">Heartbeat Folding &amp; Close Codes</a></td>
                <td>Silently hiding real application traffic or external RFC lookups.</td>
                <td>Pure UI folding in DevTools (never drops real frames) plus static local RFC 6455 lookup table.</td>
              </tr>
              <tr>
                <td><code>v2.4.0</code> · <a href="/features/protocol-aware-decoders">Protocol-Aware Decoders</a></td>
                <td>MessagePack/CBOR 2^31 allocation DoS, Gzip decompression bombs, or prototype pollution.</td>
                <td>Validates container counts against remaining bytes prior to allocation, aborts Gzip bombs at a hard byte limit, and neutralizes dangerous keys (<code>decoders.test.js</code>).</td>
              </tr>
              <tr>
                <td><code>v2.5.0</code> · <a href="/features/live-breakpoints-rewrite-rules">Live Breakpoints &amp; Rewrite Rules</a></td>
                <td>Indefinitely stalled sockets, spoofed rewrite rules from pages, or forgotten mutations.</td>
                <td>Private <code>MessageChannel</code> only (blocked for content scripts), hard 30-second auto-release failsafe, and automatic reset on DevTools disconnect.</td>
              </tr>
              <tr>
                <td><code>v2.6.0</code> · <a href="/features/chaos-fault-injection">WebSocket Chaos &amp; Fault Injection</a></td>
                <td>Extreme delay/timer storms or forgotten zombie/drop profiles on live tabs.</td>
                <td><code>clampChaosConfig()</code> clamps every parameter to safe ceilings; <code>reset-proxy-state</code> disables chaos and zombie mode automatically on DevTools close (<code>chaosProfiles.test.js</code>).</td>
              </tr>
              <tr>
                <td><code>v2.7.0</code> · <a href="/features/duplicate-connection-metrics">Duplicate Detector &amp; Metrics</a></td>
                <td>Third-party charting library XSS/supply-chain risk or unbounded sample history.</td>
                <td>Fixed rolling RAM window and a zero-dependency pure SVG sparkline renderer.</td>
              </tr>
              <tr>
                <td><code>v2.8.0</code> · <a href="/features/record-sanitize-offline-replay">Record, Sanitize &amp; Offline Replay</a></td>
                <td>Secret leakage in shared logs, malicious import files, or unintended writes to live backends during replay.</td>
                <td>Automatic redaction of JWTs/Bearer/API keys/URL tokens <strong>ON by default</strong>; strict import validation; offline replay defaults strictly to <strong>inbound-only frames</strong> (zero server writes unless explicitly enabled).</td>
              </tr>
              <tr>
                <td><code>v2.9.0</code> · <a href="/features/schema-inference-drift-alerts">Schema Inference &amp; Drift Alerts</a></td>
                <td>Leaking sensitive runtime values into generated TypeScript or TS code injection via crafted JSON keys.</td>
                <td>Emits <strong>structural types only</strong> (never raw runtime values), safely quotes/escapes unsafe property names, and blocks prototype pollution (<code>schemaInference.test.js</code>).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>7. Browser Parity: Why Its Trust Boundary Matches Standard Chrome &amp; Edge</h2>
        <p>
          A standard Chrome or Edge browser with built-in <strong>DevTools (F12 → Network → WS &amp; Console)</strong>
          already allows any local user to inspect decrypted WebSocket frames in plaintext RAM, export raw captures to
          HAR files on disk, and run arbitrary JavaScript to send, block, or close WebSockets.
          <strong>WebSocket Værktøj</strong> never weakens TLS, OS isolation, or the browser sandbox: it operates strictly
          within that same local DevTools boundary, remains completely dormant on non-allowlisted sites, and protects
          against accidental token leakage better than native HAR exports.
        </p>
        <p>
          Read our dedicated side-by-side analysis here:
          <a href="/browser-parity"><strong>Browser Parity: Why WebSocket Værktøj Is Just as Safe as a Normal Browser →</strong></a>
        </p>
      </section>

      <section class="sec-section">
        <h2>8. Honest Residual Risks &amp; SOP for Secret / Air-Gapped Workstations</h2>
        <p>
          A credible security audit never hides residual operational risks. Even with a hardened codebase, security
          officers evaluating deployment on private, defense, financial, or classified workstations should account for
          these 6 structural considerations:
        </p>
        <ul class="sec-checklist">
          <li><strong>1. Broad Default Manifest Permissions:</strong> <code>src/manifest.json</code> declares <code>http://*/*</code> and <code>https://*/*</code> so developers can target arbitrary local ports and custom hosts. While code fails closed (OFF by default), strict enterprise networks should consider building an internal variant with narrowed manifest domains — or locking access via <code>chrome://extensions</code> → <em>Site Access</em>.</li>
          <li><strong>2. User-Initiated Local Disk Storage:</strong> Live traffic stays in RAM, but manually starred <em>Favorites</em> write plaintext payloads to local profile <code>localStorage</code>, and <em>Allowed Sites</em> hostnames reside in <code>chrome.storage.local</code>. Never star classified tokens, and remember that automated regex redaction in exports cannot recognize proprietary domain-specific secrets (names, coordinates, internal IDs) — always review exported files before crossing security boundaries.</li>
          <li><strong>3. OS Swap, Hibernation &amp; Crash Dumps:</strong> While actively monitoring an allowlisted tab, decrypted frames live in plaintext RAM (identical to the page itself and Chrome DevTools). Enforce full-disk encryption (BitLocker/LUKS) and disable automatic browser crash-report uploads on sensitive hosts.</li>
          <li><strong>4. Extension Fingerprinting via <code>web_accessible_resources</code>:</strong> A visited web page can theoretically probe static paths under <code>chrome-extension://&lt;id&gt;/...</code> to detect installation presence (though it can <em>never</em> read traffic or invoke commands). Narrowing manifest <code>matches</code> removes this entirely.</li>
          <li><strong>5. Supply Chain &amp; Public Auto-Updates:</strong> Never rely on unreviewed public web-store auto-updates on a classified workstation. Audit an exact git commit, run <code>npm test</code> and <code>npm audit --omit=dev</code>, build offline from source (<code>pnpm install --frozen-lockfile &amp;&amp; pnpm run build</code>), and pin that verified build internally.</li>
          <li><strong>6. Active Debugging Mutations on Allowlisted Hosts:</strong> Simulation, breakpoints, rewrite rules, blocking, and chaos testing intentionally alter traffic on allowlisted tabs. Always remove operational systems from <em>Allowed Sites</em> and toggle the extension OFF immediately after debugging.</li>
        </ul>
      </section>

      <section class="sec-section">
        <h2>9. Automated Verification Catalog (23 Test Suites · 80 / 80 Passing)</h2>
        <p>
          Every security invariant documented on this page is enforced continuously using Node.js's built-in test runner
          (<code>node --test</code>):
        </p>
        <div class="sec-arch-grid">
          <div class="sec-arch-card">
            <h3>Core Security &amp; Isolation</h3>
            <p>
              <code>securityHardening.test.js</code>, <code>allowedSites.test.js</code>,
              <code>controlRouting.test.js</code>, <code>navigationLifecycle.test.js</code>, and
              <code>manifestMetadata.test.js</code> verify the MessageChannel handshake, cross-origin rejection, removed
              global hooks, <code>tabId</code> isolation, RAM purge, and fail-closed allowlist matching.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Decoder Safety &amp; DoS Bounds</h3>
            <p>
              <code>protobufDecodeBounds.test.js</code>, <code>decoders.test.js</code>,
              <code>jsonObjectUtils.test.js</code>, <code>filterUtils.test.js</code>, and
              <code>messageGrouping.test.js</code> prove resilience against Gzip bombs, 2^31 MessagePack allocation
              headers, deep JSON nesting, and schemaless Protobuf CPU exhaustion.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Advanced v2.1–v2.9 Guardrails</h3>
            <p>
              <code>correlationEngine.test.js</code>, <code>jsonDiff.test.js</code>,
              <code>heartbeatAndCloseCodes.test.js</code>, <code>interceptRules.test.js</code>,
              <code>chaosProfiles.test.js</code>, <code>metricsTracker.test.js</code>,
              <code>sessionExportReplay.test.js</code>, and <code>schemaInference.test.js</code> verify redaction,
              parameter clamping, auto-release, prototype-pollution defense, and TypeScript key sanitization.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Lifecycle, Reliability &amp; Docs</h3>
            <p>
              <code>closeConnection.test.js</code>, <code>injectedCallbackErrors.test.js</code>,
              <code>popupImports.test.js</code>, <code>websiteI18n.test.js</code>, and <code>sitemap.test.js</code>
              verify the 5s close failsafe, isolated callback errors, all 4 website languages (DA/EN/DE/FR), and XML
              sitemap integrity.
            </p>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>10. Verify It Yourself (Reproducible Audit in Under 60 Seconds)</h2>
        <p>
          Never take any security document on faith. The full repository is MIT open source, and any engineer or auditor
          can reproduce every verification step locally:
        </p>
        <pre class="sec-code"># 1. Clone the repository and run all 80 automated tests (security, allowlist &amp; DoS suites)
git clone https://github.com/MathiasSchjoedt-Bavngaard/Websocket.git
cd Websocket
npm ci
npm test
# Expected output: 80 tests, 80 pass, 0 fail

# 2. Audit production dependencies for known CVEs
npm audit --omit=dev
# Expected output: found 0 vulnerabilities

# 3. Scan all of src/ for dangerous DOM sinks, dynamic code execution, and external network calls
grep -rnE "dangerouslySetInnerHTML|innerHTML|outerHTML|document\.write|\beval\(|new Function|fetch\(|XMLHttpRequest|sendBeacon|https?://|wss?://" src/
# Expected output: Only SVG namespaces, local chrome.runtime.getURL() i18n, and static metadata URLs

# 4. Build the extension cleanly offline from source
npm run build</pre>

        <div class="sec-links-row">
          <a class="sec-link-pill" href="/browser-parity">Read Browser Parity →</a>
          <a class="sec-link-pill" href="/features">All 21 Feature Safety Proofs →</a>
          <a class="sec-link-pill" href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/commit/afb6d3e"
            target="_blank" rel="noopener noreferrer">Hardening commit (afb6d3e) ↗</a>
          <a class="sec-link-pill"
            href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/blob/main/test/securityHardening.test.js"
            target="_blank" rel="noopener noreferrer">securityHardening.test.js ↗</a>
          <a class="sec-link-pill"
            href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/blob/main/src/manifest.json" target="_blank"
            rel="noopener noreferrer">manifest.json ↗</a>
        </div>
      </section>`;
