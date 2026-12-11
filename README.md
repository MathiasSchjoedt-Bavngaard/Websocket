# WebSocket Værktøj (`v2.9.0`)

<p align="center">
  <a href="#dansk">🇩🇰 Dansk</a> ·
  <a href="#english">🇬🇧 English</a> ·
  <a href="#deutsch">🇩🇪 Deutsch</a> ·
  <a href="#français">🇫🇷 Français</a>
</p>

<p align="center">
  <a href="https://websocket.masb.dk/">Website</a> ·
  <a href="https://websocket.masb.dk/features">Features (21)</a> ·
  <a href="https://websocket.masb.dk/security">Security Audit</a> ·
  <a href="https://websocket.masb.dk/browser-parity">Browser Parity</a> ·
  <a href="https://websocket.masb.dk/privacy">Privacy</a> ·
  <a href="https://websocket.masb.dk/sitemap.xml">Sitemap XML</a>
</p>

---

## Dansk

**WebSocket Værktøj** er et 100% lokalt, sikkerhedshærdet WebSocket-fejlfindingsværktøj til **Google Chrome** og **Microsoft Edge** (Manifest V3). Udvidelsen er **slået FRA som standard** på alle websider og aktiveres kun på værter, du selv tilføjer i **Tilladte sider** — uden eksterne servere, uden sporing og uden telemetri.

### Oprindelige funktioner (før v2.0.0 · `v1.0.0`)

- **[Realtidsovervågning & Forbindelsesoversigt](https://websocket.masb.dk/features/realtime-monitoring-connections?lang=da)** — Opfanger WebSocket-forbindelser fra `document_start` (inkl. iframes) med aktiv/lukket liste, millisekund-tidsstempler, 300 ms aktivitetsblink, høj-trafik-advarsel, 1-klik *Ignorér* pr. socket og indbygget circuit breaker.
- **[Interaktivt JSON-objekttræ & CodeMirror-visning](https://websocket.masb.dk/features/json-object-tree?lang=da)** — Foldbart JSON-objekttræ med automatisk udpakning af dobbelt-enkodede/indlejrede JSON-strenge, SignalR `\x1e`-rammer og Socket.IO-præfikser samt hurtigt skift til rå CodeMirror-visning (Ctrl+F, linjebrydning, 1-klik kopi).
- **[Live Beskedfiltrering, Regex-søgning & Split-layout](https://websocket.masb.dk/features/message-filtering-search?lang=da)** — Filtrér på retning (`Alle / Udgående / Indgående`), søg med fritekst eller `/regex/flags`, inverter match, skift tidsstempelsortering og vælg lodret eller vandret split-layout.
- **[Gruppering & Sortering på JSON-felter](https://websocket.masb.dk/features/json-message-grouping?lang=da)** — Gruppér beskeder efter vilkårlige JSON-felter (f.eks. `requestID` eller `meta.traceId`), filtrér på gruppeværdi, vælg brugerdefineret visningsfelt og fold grupper sammen.
- **[Ubegrænsede Favoritter & 1-Klik Genafspilning](https://websocket.masb.dk/features/favorites-quick-replay?lang=da)** — Stjernemarkér enhver besked fra listen, søg i dit lokale bibliotek, omdøb og redigér inline (*Gem & Send*), og genafspil udgående eller simuleret indgående med ét klik.
- **[Flydende Beskedsimulator (Klient ↔ Server)](https://websocket.masb.dk/features/floating-message-simulator?lang=da)** — Flytbart og skalerbart vindue med CodeMirror JSON-editor til at sende rigtige `Klient → Server`-rammer eller injicere lokale `Server → Klient`-beskeder uden at røre backend.
- **[Manuelle WebSocket-forbindelser & Renset Historik](https://websocket.masb.dk/features/manual-websocket-connect?lang=da)** — Åbn `ws://`- og `wss://`-testforbindelser direkte fra DevTools med protokolvalidering og 3-post-historik, der automatisk fjerner adgangskoder og følsomme query-tokens før lagring.
- **[Trafikstyring & Blokering i Realtid](https://websocket.masb.dk/features/traffic-control-blocking?lang=da)** — Blokér udgående og/eller indgående beskeder øjeblikkeligt fra DevTools eller værktøjslinjens popup (nulstilles automatisk når DevTools lukkes).
- **[Simulering af Systemhændelser (Lukkekoder & Fejl)](https://websocket.masb.dk/features/system-events-simulation?lang=da)** — Simulér `client-close` og `server-close` (RFC 6455-koder `1000–4999` + valgfri årsag) samt fejlhændelser (`ECONNREFUSED`, `ENETUNREACH`, `EPROTO`, `ETIMEDOUT`, `EUNEXPECTED`).
- **[Skemaløs Binær Protobuf-dekodning](https://websocket.masb.dk/features/schemaless-protobuf-decoding?lang=da)** — Genkender og dekoder binære `ArrayBuffer`/`Uint8Array`/Base64/Hex Protobuf-rammer uden `.proto`-filer, sikret med 4-dobbelt DoS-budget (`20 ms`, dybde 5, 20.000 noder, `100 KB` preview-loft) og rå hex-fallback.
- **[Dansk, Engelsk, Tysk & Fransk (Lokal i18n)](https://websocket.masb.dk/features/multi-language-support?lang=da)** — 100% lokalt bundlet oversættelse i både udvidelsen og hjemmesiden med automatisk genkendelse af browsersprog.

### Sikkerhedsarkitektur (`v2.0.0`)

- **[Tilladte Sider & Fail-Closed Sikkerhedshærdning](https://websocket.masb.dk/features/allowed-sites-monitoring?lang=da)** — Slået **FRA** som standard med tom allowlist, eksakt værts-/port-/wildcard-matching, privat 128-bit `MessageChannel` (nul `window.postMessage(..., "*")`), streng `tabId`-isolation, afvisning af privilegerede kommandoer fra content scripts og øjeblikkelig RAM-sletning ved fanelukning (`chrome.tabs.onRemoved`). Læs den fulde [sikkerhedsrapport](https://websocket.masb.dk/security?lang=da).

### Avancerede udviklerfunktioner (`v2.1.0` – `v2.9.0`)

- **`v2.1.0` · [Request ↔ Response Korrelation & RTT](https://websocket.masb.dk/features/request-response-correlation?lang=da)** — Parrer automatisk udgående forespørgsler med indgående svar (JSON-RPC, Socket.IO ack, `id`/`requestId`/`correlationId`) og måler round-trip-tid (ms) med filtre for ubesvarede og langsomme kald.
- **`v2.2.0` · [JSON State Diffing](https://websocket.masb.dk/features/json-state-diffing?lang=da)** — Sammenlign to vilkårlige JSON-rammer side-om-side eller mod forrige besked med RFC 6902 JSON Patch-eksport.
- **`v2.3.0` · [Smart Heartbeat Folding & Close-Code Diagnostik](https://websocket.masb.dk/features/heartbeat-folding-close-codes?lang=da)** — Folder gentagne `ping`/`pong`-rammer ind i én kompakt linje med intervalstatistik og forklarer RFC 6455-lukkekoder på menneskeligt sprog.
- **`v2.4.0` · [Protokol-bevidste Dekodere](https://websocket.masb.dk/features/protocol-aware-decoders?lang=da)** — Indbygget, sikker dekodning af Socket.IO, SignalR, GraphQL-WS, JSON-RPC 2.0, MessagePack, CBOR og Gzip (med beskyttelse mod dekompressionsbomber).
- **`v2.5.0` · [Live Breakpoints & Omskrivningsregler](https://websocket.masb.dk/features/live-breakpoints-rewrite-rules?lang=da)** — Sæt betingede breakpoints på live WebSocket-trafik, redigér rammer undervejs eller opsæt automatiske omskrivningsregler med 30s auto-frigivelse og nulstilling ved DevTools-lukning.
- **`v2.6.0` · [WebSocket Chaos & Netværksfejlinjektion](https://websocket.masb.dk/features/chaos-fault-injection?lang=da)** — Simulér latenstid, jitter, pakketab, duplikering, zombie-forbindelser og pludselige nedbrud med strenge sikkerhedslofter og automatisk deaktivering.
- **`v2.7.0` · [Duplikat-detektor & Live Metrikker](https://websocket.masb.dk/features/duplicate-connection-metrics?lang=da)** — Opdag utilsigtet dobbelt-åbnede sockets (f.eks. React StrictMode / useEffect-lækager) og følg realtids-gennemstrømning (msg/s, bytes/s) med ren SVG-sparkline.
- **`v2.8.0` · [Optag, Rens & Offline Afspilning](https://websocket.masb.dk/features/record-sanitize-offline-replay?lang=da)** — Eksportér sessioner som JSON eller Markdown med **automatisk redaktion af hemmeligheder som standard** (JWT, Bearer, API-nøgler, URL-tokens) og afspil optagelser offline (kun indgående som standard).
- **`v2.9.0` · [TypeScript / JSON Schema-inferens & Drift-advarsler](https://websocket.masb.dk/features/schema-inference-drift-alerts?lang=da)** — Generér rene TypeScript-interfaces og JSON Schema direkte fra live beskeder (uden at medtage rå dataværdier) og få advarsler ved skema-afvigelser (drift).

### Udvikling og bygning

```bash
pnpm install
pnpm run test
pnpm run build
pnpm run zip
```

Den færdige udvidelse bygges til `dist/`, som kan indlæses i `chrome://extensions` og `edge://extensions` via **Indlæs upakket** (*Load unpacked*).

### Privatliv & Licens

Al data forbliver lokalt i din browser. Ingen sporing, telemetri eller eksterne servere — se [PRIVACY.md](./PRIVACY.md). Licenseret under [MIT License](./LICENSE).

---

## English

**WebSocket Værktøj** is a 100% local, security-hardened WebSocket debugging extension for **Google Chrome** and **Microsoft Edge** (Manifest V3). It is **OFF by default** on every website and activates exclusively on hosts you explicitly add to **Allowed Sites** — with zero external servers, zero tracking, and zero telemetry.

### Original Functions (Before v2.0.0 · `v1.0.0`)

- **[Real-Time Monitoring & Connection Inspector](https://websocket.masb.dk/features/realtime-monitoring-connections?lang=en)** — Captures WebSocket connections from `document_start` (including iframes) with active/closed grouping, millisecond timestamps, 300ms activity flash, high-traffic alerts, 1-click per-socket *Ignore*, and a built-in circuit breaker.
- **[Interactive JSON Object Tree & CodeMirror Viewer](https://websocket.masb.dk/features/json-object-tree?lang=en)** — Collapsible JSON object tree with automatic unwrapping of double-encoded and nested stringified JSON, SignalR `\x1e` frames, and Socket.IO prefixes, plus instant toggle to raw CodeMirror view (Ctrl+F, line wrap, 1-click copy).
- **[Live Message Filtering, Regex Search & Split Layouts](https://websocket.masb.dk/features/message-filtering-search?lang=en)** — Filter by direction (`All / Outgoing / Incoming`), search with plain text or `/regex/flags`, invert matches, switch timestamp sort order, and choose vertical or horizontal resizable split panes.
- **[JSON Field Message Grouping & Sorting](https://websocket.masb.dk/features/json-message-grouping?lang=en)** — Group related messages by any JSON path (e.g. `requestID` or `meta.traceId`), filter by value, pick a custom display field for group headers, and collapse groups cleanly.
- **[Unlimited Favorites & One-Click Replay](https://websocket.masb.dk/features/favorites-quick-replay?lang=en)** — Star any captured frame, search your local library, rename and edit inline (*Save & Send*), and replay outgoing or simulated incoming frames in one click.
- **[Floating Message Simulator (Client ↔ Server)](https://websocket.masb.dk/features/floating-message-simulator?lang=en)** — Draggable, resizable floating CodeMirror JSON editor to dispatch real `Client → Server` frames or inject local simulated `Server → Client` events without touching your backend.
- **[Manual WebSocket Connections & Sanitized History](https://websocket.masb.dk/features/manual-websocket-connect?lang=en)** — Open custom `ws://` and `wss://` test sockets directly from DevTools with strict protocol validation and a 3-item recent history automatically stripped of credentials and query tokens.
- **[Real-Time Traffic Control & Blocking](https://websocket.masb.dk/features/traffic-control-blocking?lang=en)** — Block outgoing and/or incoming WebSocket frames live from DevTools or the toolbar popup (auto-resets when DevTools closes).
- **[System Events Simulation (Close Codes & Errors)](https://websocket.masb.dk/features/system-events-simulation?lang=en)** — Simulate `client-close` and `server-close` (RFC 6455 codes `1000–4999` + custom reason) and error scenarios (`ECONNREFUSED`, `ENETUNREACH`, `EPROTO`, `ETIMEDOUT`, `EUNEXPECTED`).
- **[Schemaless Binary Protobuf Decoding](https://websocket.masb.dk/features/schemaless-protobuf-decoding?lang=en)** — Automatically detects and decodes binary `ArrayBuffer`/`Uint8Array`/Base64/Hex Protocol Buffers frames without `.proto` files, protected by a 4-layer DoS budget (`20 ms`, depth 5, 20,000 nodes, `100 KB` preview cap) and hex fallback.
- **[Danish, English, German & French (Local i18n)](https://websocket.masb.dk/features/multi-language-support?lang=en)** — 100% locally bundled translations across both the extension and website with automatic browser language detection.

### Security Architecture (`v2.0.0`)

- **[Allowed Sites & Fail-Closed Security Hardening](https://websocket.masb.dk/features/allowed-sites-monitoring?lang=en)** — **OFF by default** with an empty allowlist, exact host/port/wildcard matching, private 128-bit `MessageChannel` (zero `window.postMessage(..., "*")`), strict `tabId` isolation, rejection of privileged commands from content scripts, and immediate RAM purge on tab close (`chrome.tabs.onRemoved`). Read the full [Security Audit](https://websocket.masb.dk/security?lang=en).

### Advanced Developer Functions (`v2.1.0` – `v2.9.0`)

- **`v2.1.0` · [Request ↔ Response Correlation & RTT](https://websocket.masb.dk/features/request-response-correlation?lang=en)** — Automatically pairs outgoing requests with incoming responses (JSON-RPC, Socket.IO ack, `id`/`requestId`/`correlationId`) and computes round-trip time (ms) with unanswered and slow-call filters.
- **`v2.2.0` · [JSON State Diffing](https://websocket.masb.dk/features/json-state-diffing?lang=en)** — Compare any two JSON frames side-by-side or against the previous frame with RFC 6902 JSON Patch export.
- **`v2.3.0` · [Smart Heartbeat Folding & Close-Code Diagnostics](https://websocket.masb.dk/features/heartbeat-folding-close-codes?lang=en)** — Collapses repetitive `ping`/`pong` heartbeats into a single compact row with interval stats and explains RFC 6455 close codes in plain language.
- **`v2.4.0` · [Protocol-Aware Decoders](https://websocket.masb.dk/features/protocol-aware-decoders?lang=en)** — Built-in, bounded decoding for Socket.IO, SignalR, GraphQL-WS, JSON-RPC 2.0, MessagePack, CBOR, and Gzip (with decompression-bomb protection).
- **`v2.5.0` · [Live Breakpoints & Rewrite Rules](https://websocket.masb.dk/features/live-breakpoints-rewrite-rules?lang=en)** — Pause live frames on conditional breakpoints, inspect/edit in flight, or apply automated rewrite rules with a 30s auto-release failsafe and auto-reset when DevTools closes.
- **`v2.6.0` · [WebSocket Chaos & Network Fault Injection](https://websocket.masb.dk/features/chaos-fault-injection?lang=en)** — Inject latency, jitter, packet drop, duplication, zombie sockets, and abrupt disconnects with strict safety clamps and automatic cleanup.
- **`v2.7.0` · [Duplicate Connection Detector & Live Metrics](https://websocket.masb.dk/features/duplicate-connection-metrics?lang=en)** — Detect accidental duplicate WebSocket connections (e.g. React StrictMode / `useEffect` leaks) and monitor live throughput (msg/s, bytes/s) with a pure SVG sparkline.
- **`v2.8.0` · [Record, Sanitize & Offline Replay](https://websocket.masb.dk/features/record-sanitize-offline-replay?lang=en)** — Export sessions as JSON or Markdown with **automatic secret redaction ON by default** (JWTs, Bearer tokens, API keys, URL credentials) and replay recordings offline (inbound-only by default).
- **`v2.9.0` · [TypeScript / JSON Schema Inference & Drift Alerts](https://websocket.masb.dk/features/schema-inference-drift-alerts?lang=en)** — Infer clean TypeScript interfaces and JSON Schema from live traffic (never including raw runtime values) and detect breaking or additive schema drift in real time.

### Development & Building

```bash
pnpm install
pnpm run test
pnpm run build
pnpm run zip
```

The built extension is output to `dist/` and can be loaded in `chrome://extensions` or `edge://extensions` via **Load unpacked**.

### Privacy & License

All data stays strictly inside your local browser. Zero tracking, telemetry, or external servers — see [PRIVACY.md](./PRIVACY.md). Licensed under the [MIT License](./LICENSE).

---

## Deutsch

**WebSocket Værktøj** ist ein 100% lokales, sicherheitsgehärtetes WebSocket-Debugging-Werkzeug für **Google Chrome** und **Microsoft Edge** (Manifest V3). Die Erweiterung ist standardmäßig auf allen Websites **AUS** und wird ausschließlich auf Hosts aktiv, die Sie explizit unter **Erlaubte Seiten** freigeben — ohne externe Server, ohne Tracking und ohne Telemetrie.

### Ursprüngliche Funktionen (vor v2.0.0 · `v1.0.0`)

- **[Echtzeit-Überwachung & Verbindungsliste](https://websocket.masb.dk/features/realtime-monitoring-connections?lang=de)** — Erfasst WebSockets ab `document_start` (inkl. Iframes) mit Aktiv/Geschlossen-Ansicht, Millisekunden-Zeitstempeln, 300-ms-Aktivitätsblinken, High-Traffic-Warnungen, 1-Klick-*Ignorieren* pro Socket und integriertem Circuit Breaker.
- **[Interaktiver JSON-Objektbaum & CodeMirror-Ansicht](https://websocket.masb.dk/features/json-object-tree?lang=de)** — Aufklappbarer JSON-Baum mit automatischem Entpacken doppelt kodierter und verschachtelter JSON-Strings, SignalR-`\x1e`-Frames und Socket.IO-Präfixen sowie sofortigem Wechsel zur CodeMirror-Rohansicht (Strg+F, Zeilenumbruch, 1-Klick-Kopie).
- **[Live-Nachrichtenfilter, Regex-Suche & Split-Layout](https://websocket.masb.dk/features/message-filtering-search?lang=de)** — Filtern nach Richtung (`Alle / Ausgehend / Eingehend`), Text- oder `/regex/flags`-Suche, Treffer-Invertierung, Zeitstempel-Sortierung und vertikalem/horizontalem Split-Layout.
- **[JSON-Feld-Gruppierung & Sortierung](https://websocket.masb.dk/features/json-message-grouping?lang=de)** — Gruppieren Sie Nachrichten nach beliebigen JSON-Pfaden (z. B. `requestID` oder `meta.traceId`), filtern Sie nach Gruppenwerten, wählen Sie benutzerdefinierte Überschriften und klappen Sie Gruppen ein.
- **[Unbegrenzte Favoriten & 1-Klick-Wiedergabe](https://websocket.masb.dk/features/favorites-quick-replay?lang=de)** — Markieren Sie Nachrichten als Favoriten, durchsuchen und bearbeiten Sie Payloads inline (*Speichern & Senden*) und senden oder simulieren Sie sie mit einem Klick erneut.
- **[Schwebender Nachrichten-Simulator (Client ↔ Server)](https://websocket.masb.dk/features/floating-message-simulator?lang=de)** — Verschiebbares, skalierbares CodeMirror-Fenster zum Senden echter `Client → Server`-Frames oder zur lokalen `Server → Client`-Simulation ohne Backend-Eingriff.
- **[Manuelle WebSocket-Verbindungen & Bereinigte Historie](https://websocket.masb.dk/features/manual-websocket-connect?lang=de)** — Öffnen Sie `ws://`- und `wss://`-Testverbindungen direkt aus DevTools mit strikter Protokollprüfung und einer 3-Einträge-Historie, aus der Tokens und Passwörter automatisch entfernt werden.
- **[Echtzeit-Traffic-Steuerung & Blockierung](https://websocket.masb.dk/features/traffic-control-blocking?lang=de)** — Blockieren Sie ausgehende und/oder eingehende Frames live aus DevTools oder dem Popup (automatischer Reset beim Schließen von DevTools).
- **[Systemereignis-Simulation (Schließcodes & Fehler)](https://websocket.masb.dk/features/system-events-simulation?lang=de)** — Simulieren Sie `client-close` und `server-close` (RFC-6455-Codes `1000–4999` + eigener Grund) sowie Fehlerereignisse (`ECONNREFUSED`, `ENETUNREACH`, `EPROTO`, `ETIMEDOUT`, `EUNEXPECTED`).
- **[Schemalose binäre Protobuf-Dekodierung](https://websocket.masb.dk/features/schemaless-protobuf-decoding?lang=de)** — Erkennt und dekodiert binäre `ArrayBuffer`/`Uint8Array`/Base64/Hex-Protobuf-Frames ohne `.proto`-Dateien, geschützt durch ein 4-faches DoS-Budget (`20 ms`, Tiefe 5, 20.000 Knoten, `100 KB`-Vorschau) und Hex-Fallback.
- **[Dänisch, Englisch, Deutsch & Französisch (Lokale i18n)](https://websocket.masb.dk/features/multi-language-support?lang=de)** — 100% lokal gebündelte Sprachpakete in Erweiterung und Website mit automatischer Browserspracherkennung.

### Sicherheitsarchitektur (`v2.0.0`)

- **[Erlaubte Seiten & Fail-Closed-Sicherheitshärtung](https://websocket.masb.dk/features/allowed-sites-monitoring?lang=de)** — Standardmäßig **AUS** mit leerer Allowlist, exakter Host-/Port-/Wildcard-Prüfung, privatem 128-Bit-`MessageChannel` (kein `window.postMessage(..., "*")`), strikter `tabId`-Isolation, Sperre privilegierter Befehle für Content Scripts und sofortiger RAM-Löschung beim Schließen eines Tabs (`chrome.tabs.onRemoved`). Zum vollständigen [Sicherheitsbericht](https://websocket.masb.dk/security?lang=de).

### Erweiterte Entwicklerfunktionen (`v2.1.0` – `v2.9.0`)

- **`v2.1.0` · [Request ↔ Response Korrelation & RTT](https://websocket.masb.dk/features/request-response-correlation?lang=de)** — Ordnet ausgehende Anfragen automatisch den passenden Antworten zu (JSON-RPC, Socket.IO Ack, `id`/`requestId`/`correlationId`) und misst die Round-Trip-Zeit (ms) inkl. Filter für unbeantwortete und langsame Aufrufe.
- **`v2.2.0` · [JSON State Diffing](https://websocket.masb.dk/features/json-state-diffing?lang=de)** — Vergleicht beliebige JSON-Frames nebeneinander oder mit der vorherigen Nachricht inklusive RFC-6902-JSON-Patch-Export.
- **`v2.3.0` · [Smart Heartbeat Folding & Close-Code-Diagnose](https://websocket.masb.dk/features/heartbeat-folding-close-codes?lang=de)** — Fasst wiederkehrende `ping`/`pong`-Frames in einer kompakten Zeile mit Intervallstatistik zusammen und erklärt RFC-6455-Schließcodes verständlich.
- **`v2.4.0` · [Protokollbewusste Decoder](https://websocket.masb.dk/features/protocol-aware-decoders?lang=de)** — Integrierte, abgesicherte Dekodierung für Socket.IO, SignalR, GraphQL-WS, JSON-RPC 2.0, MessagePack, CBOR und Gzip (mit Schutz vor Dekompressionsbomben).
- **`v2.5.0` · [Live-Breakpoints & Rewrite-Regeln](https://websocket.masb.dk/features/live-breakpoints-rewrite-rules?lang=de)** — Pausiert Live-Frames an bedingten Breakpoints zum Bearbeiten oder wendet automatische Rewrite-Regeln an — mit 30-Sekunden-Auto-Release und Reset beim Schließen von DevTools.
- **`v2.6.0` · [WebSocket Chaos & Netzwerk-Fehlerinjektion](https://websocket.masb.dk/features/chaos-fault-injection?lang=de)** — Simuliert Latenz, Jitter, Paketverlust, Duplikate, Zombie-Verbindungen und plötzliche Abbrüche mit festen Sicherheitsgrenzen und automatischer Rücksetzung.
- **`v2.7.0` · [Duplikat-Detektor & Live-Metriken](https://websocket.masb.dk/features/duplicate-connection-metrics?lang=de)** — Erkennt unbeabsichtigt doppelt geöffnete Sockets (z. B. React StrictMode / `useEffect`-Lecks) und zeigt Live-Durchsatz (Msg/s, Bytes/s) als reine SVG-Sparkline.
- **`v2.8.0` · [Aufzeichnen, Bereinigen & Offline-Replay](https://websocket.masb.dk/features/record-sanitize-offline-replay?lang=de)** — Exportiert Sitzungen als JSON oder Markdown mit **standardmäßig aktiver Geheimnis-Schwärzung** (JWT, Bearer, API-Keys, URL-Tokens) und spielt Aufzeichnungen offline ab (standardmäßig nur eingehend).
- **`v2.9.0` · [TypeScript- / JSON-Schema-Inferenz & Drift-Warnungen](https://websocket.masb.dk/features/schema-inference-drift-alerts?lang=de)** — Leitet TypeScript-Interfaces und JSON-Schemas direkt aus Live-Nachrichten ab (ohne rohe Datenwerte zu übernehmen) und warnt sofort bei Schema-Änderungen (Drift).

### Entwicklung & Build

```bash
pnpm install
pnpm run test
pnpm run build
pnpm run zip
```

Die gebaute Erweiterung befindet sich in `dist/` und lässt sich unter `chrome://extensions` sowie `edge://extensions` über **Entpackte Erweiterung laden** einbinden.

### Datenschutz & Lizenz

Alle Daten bleiben lokal im Browser. Kein Tracking, keine Telemetrie, keine externen Server — siehe [PRIVACY.md](./PRIVACY.md). Veröffentlicht unter der [MIT-Lizenz](./LICENSE).

---

## Français

**WebSocket Værktøj** est un outil de débogage WebSocket 100% local et durci pour la sécurité, conçu pour **Google Chrome** et **Microsoft Edge** (Manifest V3). L'extension est **DÉSACTIVÉE par défaut** sur tous les sites et ne s'active que sur les hôtes ajoutés explicitement dans **Sites autorisés** — sans serveur externe, sans suivi et sans télémétrie.

### Fonctions d'origine (avant v2.0.0 · `v1.0.0`)

- **[Surveillance Temps Réel & Inspecteur de Connexions](https://websocket.masb.dk/features/realtime-monitoring-connections?lang=fr)** — Capture les connexions WebSocket dès `document_start` (iframes incluses) avec liste active/fermée, horodatages à la milliseconde, flash d'activité 300 ms, alertes de fort trafic, bouton *Ignorer* par socket et disjoncteur intégré.
- **[Arbre d'objets JSON interactif & Vue CodeMirror](https://websocket.masb.dk/features/json-object-tree?lang=fr)** — Arbre JSON pliable avec dépliage automatique du JSON doublement encodé ou imbriqué, des trames SignalR `\x1e` et des préfixes Socket.IO, plus bascule instantanée vers CodeMirror (Ctrl+F, retour à la ligne, copie en 1 clic).
- **[Filtrage en Direct, Recherche Regex & Disposition Divisée](https://websocket.masb.dk/features/message-filtering-search?lang=fr)** — Filtrez par direction (`Tout / Sortant / Entrant`), recherchez en texte ou `/regex/flags`, inversez les résultats, inversez l'ordre chronologique et choisissez un affichage divisé vertical ou horizontal.
- **[Groupement & Tri par Champ JSON](https://websocket.masb.dk/features/json-message-grouping?lang=fr)** — Regroupez les trames selon n'importe quel chemin JSON (ex. `requestID` ou `meta.traceId`), filtrez par valeur, personnalisez le titre de groupe et pliez chaque section.
- **[Favoris Illimités & Rejeu en 1 Clic](https://websocket.masb.dk/features/favorites-quick-replay?lang=fr)** — Ajoutez tout message aux favoris en 1 clic, recherchez, renommez et éditez en ligne (*Enregistrer & Envoyer*), puis rejouez en émission ou en réception simulée.
- **[Simulateur de Messages Flottant (Client ↔ Serveur)](https://websocket.masb.dk/features/floating-message-simulator?lang=fr)** — Fenêtre flottante redimensionnable avec éditeur JSON CodeMirror pour envoyer de vraies trames `Client → Serveur` ou injecter localement des événements `Serveur → Client` sans toucher au backend.
- **[Connexions WebSocket Manuelles & Historique Nettoyé](https://websocket.masb.dk/features/manual-websocket-connect?lang=fr)** — Ouvrez des sockets `ws://` et `wss://` depuis DevTools avec validation stricte du protocole et historique local de 3 entrées automatiquement purgé des jetons et mots de passe.
- **[Contrôle & Blocage du Trafic en Temps Réel](https://websocket.masb.dk/features/traffic-control-blocking?lang=fr)** — Bloquez instantanément les trames sortantes et/ou entrantes depuis DevTools ou la popup d'extension (réinitialisation automatique à la fermeture de DevTools).
- **[Simulation d'Événements Système (Codes de Fermeture & Erreurs)](https://websocket.masb.dk/features/system-events-simulation?lang=fr)** — Simulez `client-close` et `server-close` (codes RFC 6455 `1000–4999` + motif libre) ainsi que les erreurs (`ECONNREFUSED`, `ENETUNREACH`, `EPROTO`, `ETIMEDOUT`, `EUNEXPECTED`).
- **[Décodage Protobuf Binaire sans Schéma](https://websocket.masb.dk/features/schemaless-protobuf-decoding?lang=fr)** — Détecte et décode automatiquement les trames Protocol Buffers binaires (`ArrayBuffer`/`Uint8Array`/Base64/Hex) sans fichier `.proto`, protégé par un quadruple budget DoS (`20 ms`, profondeur 5, 20 000 nœuds, aperçu `100 Ko`) avec repli hexadécimal.
- **[Danois, Anglais, Allemand & Français (i18n locale)](https://websocket.masb.dk/features/multi-language-support?lang=fr)** — Traductions 100% embarquées localement dans l'extension et le site avec détection automatique de la langue du navigateur.

### Architecture Sécurité (`v2.0.0`)

- **[Sites Autorisés & Durcissement Fail-Closed](https://websocket.masb.dk/features/allowed-sites-monitoring?lang=fr)** — **DÉSACTIVÉ par défaut** avec liste blanche vide, correspondance exacte hôte/port/joker, `MessageChannel` privé 128 bits (zéro `window.postMessage(..., "*")`), isolation stricte par `tabId`, refus des commandes privilégiées depuis les content scripts et purge RAM immédiate à la fermeture d'onglet (`chrome.tabs.onRemoved`). Consulter le [rapport de sécurité complet](https://websocket.masb.dk/security?lang=fr).

### Fonctions développeur avancées (`v2.1.0` – `v2.9.0`)

- **`v2.1.0` · [Corrélation Requête ↔ Réponse & RTT](https://websocket.masb.dk/features/request-response-correlation?lang=fr)** — Associe automatiquement les requêtes sortantes aux réponses entrantes (JSON-RPC, ack Socket.IO, `id`/`requestId`/`correlationId`) et calcule le temps aller-retour (ms) avec filtres sans réponse et appels lents.
- **`v2.2.0` · [Diff d'état JSON](https://websocket.masb.dk/features/json-state-diffing?lang=fr)** — Compare deux trames JSON côte à côte ou par rapport à la trame précédente avec export RFC 6902 JSON Patch.
- **`v2.3.0` · [Repli intelligent des Heartbeats & Codes de fermeture](https://websocket.masb.dk/features/heartbeat-folding-close-codes?lang=fr)** — Regroupe les trames `ping`/`pong` répétitives sur une seule ligne avec statistiques d'intervalle et explique les codes de fermeture RFC 6455 en langage clair.
- **`v2.4.0` · [Décodeurs conscients des protocoles](https://websocket.masb.dk/features/protocol-aware-decoders?lang=fr)** — Décodage intégré et borné pour Socket.IO, SignalR, GraphQL-WS, JSON-RPC 2.0, MessagePack, CBOR et Gzip (avec protection contre les bombes de décompression).
- **`v2.5.0` · [Points d'arrêt Live & Règles de réécriture](https://websocket.masb.dk/features/live-breakpoints-rewrite-rules?lang=fr)** — Mettez en pause les trames en direct sur conditions, modifiez-les à la volée ou appliquez des règles de réécriture automatiques avec libération de sécurité à 30 s et réinitialisation à la fermeture de DevTools.
- **`v2.6.0` · [Chaos WebSocket & Injection de Pannes Réseau](https://websocket.masb.dk/features/chaos-fault-injection?lang=fr)** — Injectez latence, gigue, perte de paquets, duplication, sockets zombies et coupures brutales avec bornes strictes et désactivation automatique.
- **`v2.7.0` · [Détecteur de doublons & Métriques en direct](https://websocket.masb.dk/features/duplicate-connection-metrics?lang=fr)** — Détectez les sockets ouverts en double par erreur (ex. React StrictMode / fuites `useEffect`) et suivez le débit en direct (msg/s, octets/s) via une sparkline SVG pure.
- **`v2.8.0` · [Enregistrer, Nettoyer & Relecture Hors Ligne](https://websocket.masb.dk/features/record-sanitize-offline-replay?lang=fr)** — Exportez vos sessions en JSON ou Markdown avec **masquage automatique des secrets activé par défaut** (JWT, Bearer, clés API, jetons d'URL) et rejouez-les hors ligne (mode entrant uniquement par défaut).
- **`v2.9.0` · [Inférence de Schéma TypeScript / JSON & Alertes de Dérive](https://websocket.masb.dk/features/schema-inference-drift-alerts?lang=fr)** — Générez des interfaces TypeScript et schémas JSON propres depuis le trafic en direct (sans jamais inclure de valeurs brutes) et recevez des alertes en cas de dérive du schéma.

### Développement & Compilation

```bash
pnpm install
pnpm run test
pnpm run build
pnpm run zip
```

L'extension compilée est générée dans `dist/` et peut être chargée dans `chrome://extensions` ou `edge://extensions` via **Charger l'extension non empaquetée**.

### Confidentialité & Licence

Toutes les données restent strictement dans votre navigateur local. Zéro suivi, zéro télémétrie, zéro serveur externe — voir [PRIVACY.md](./PRIVACY.md). Distribué sous licence [MIT](./LICENSE).
