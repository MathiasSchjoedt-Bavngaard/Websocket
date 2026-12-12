# WebSocket Værktøj — Store-Beschreibung (Deutsch / GE)

> Direkt für den **Chrome Web Store** und **Microsoft Edge Add-ons** (Deutsch · `de`).  
> Enthält sowohl die **Kurzbeschreibung** (≤ 132 Zeichen) als auch die **Langbeschreibung** (vollständige Produkt-, Architektur-, Funktions- und Datenschutzbeschreibung für v2.9.0).

## Basisdaten
- **Name:** `WebSocket Værktøj`
- **Version:** `2.9.0`
- **Kategorie:** `Developer Tools` (Entwicklertools)
- **Website:** `https://websocket.masb.dk/?lang=de`
- **Funktionen:** `https://websocket.masb.dk/features?lang=de`
- **Sicherheitsbericht:** `https://websocket.masb.dk/security?lang=de`
- **Datenschutzerklärung:** `https://websocket.masb.dk/privacy?lang=de`

---

## Kurzbeschreibung (118 / 132 Zeichen)
```text
WebSockets in DevTools debuggen: JSON-Baum, RTT, State-Diff, Live-Breakpoints, Chaos-Tests & TS-Schemas — 100 % lokal.
```

---

## Langbeschreibung (Chrome Web Store & Microsoft Edge Add-ons)
```text
WebSocket Værktøj ist eine spezialisierte, sicherheitsgehärtete Browser-Erweiterung zur Überwachung, Inspektion, Simulation und Fehlerdiagnose von WebSocket-Aktivitäten direkt in Google Chrome und Microsoft Edge. Entwickelt für Softwareentwickler, QA-Tester und technische Teams bietet sie volle Transparenz darüber, wie WebSocket-Verbindungen aufgebaut werden, wie sich Echtzeit-Nachrichten und Zustände verändern und wie Client-Anwendungen auf Latenz, Paketverlust, Schemaänderungen oder benutzerdefinierte Payloads reagieren. Die Erweiterung vereint den gesamten Workflow in einem durchgängigen Setup: ein kompaktes Popup für Schnellaktionen und die Liste erlaubter Seiten, ein dediziertes DevTools-Panel für tiefgehende Analyse und Fehlerinjektion, einen Background Service Worker für Tab-isolierte Koordination sowie eine Seiteninjektion direkt am nativen WebSocket-API des Browsers.

Die Erweiterung unterstützt sowohl HTTP- als auch HTTPS-Seiten — inklusive Hauptdokument und aller Iframes — und erfasst Verbindungen ab document_start, sodass frühe Handshakes und Authentifizierungs-Frames selbst vor dem Öffnen der DevTools nicht verloren gehen. Bei jedem Seitenaufruf gilt strikt ein Fail-Closed-Sicherheitsmodell: Die Überwachung ist standardmäßig auf allen Websites AUS und injiziert den WebSocket-Proxy ausschließlich auf Hosts, Ports oder Wildcards (z. B. localhost:3000 oder *.staging.de), die Sie ausdrücklich unter „Erlaubte Seiten“ im Popup freigeben. Die gesamte Steuerkommunikation zwischen Seitenkontext und Erweiterung läuft über einen privaten MessageChannel isoliert von Seitenskripten, und jedes Ereignis enthält Frame-Kontextdaten (Quell-URL und Iframe-Kennzeichnung), damit komplexe Anwendungen mit eingebetteten Widgets oder mehreren parallelen Sockets übersichtlich bleiben.

Im Mittelpunkt steht die schnelle, gut lesbare Payload-Inspektion. WebSocket Værktøj stellt WebSocket-Nachrichten als interaktiven, aufklappbaren JSON-Objektbaum dar — inklusive automatischem Entpacken verschachtelter und doppelt kodierter JSON-Strings — und ermöglicht den sofortigen Wechsel in eine vollständige CodeMirror-Ansicht mit Suche (Strg/Cmd+F), Zeilenumbruch und 1-Klick-Kopie. Über reines JSON hinaus erkennen und dekodieren integrierte protokollbewusste Decoder automatisch Socket.IO, SignalR, GraphQL-WS, JSON-RPC, MessagePack, CBOR sowie Gzip/Deflate-Streams (mit Schutz vor Dekompressionsbomben) ebenso wie schemalose binäre Protobuf-Frames (ArrayBuffer, Uint8Array, Base64 und Hex) ganz ohne .proto-Dateien und geschützt durch ein 4-faches DoS-Budget. Nachrichtenströme lassen sich live nach Richtung (Eingehend/Ausgehend) filtern, per Klartext oder /regex/flags durchsuchen, invertieren, nach Zeitstempel sortieren und nach jedem beliebigen JSON-Feldpfad (z. B. requestId oder orderId) im vertikalen oder horizontalen Split-Layout gruppieren.

Für eine tiefere Echtzeit-Diagnose verknüpft die Erweiterung ausgehende Anfragen automatisch mit eingehenden Antworten (über id, requestId, correlationId oder Socket.IO-Acks), zeigt die Live-Round-Trip-Time (RTT) in Millisekunden an und hebt unbeantwortete Timeouts hervor. Mit JSON State Diffing vergleichen Sie zwei beliebige JSON-Frames — oder nutzen Auto-Diff gegen die vorherige Nachricht desselben Event-Typs — mit farbiger Hervorhebung hinzugefügter, geänderter und entfernter Felder sowie 1-Klick-Export als RFC-6902-JSON-Patch. Smart Heartbeat Folding faltet wiederkehrende Ping/Pong-Keep-Alives in einer kompakten Verbindungs-Statusleiste zusammen, warnt vor stillen Zombie-Verbindungen und erklärt alle RFC-6455-Schließcodes (1000–4999) verständlich. Gleichzeitig erfassen Live-Metriken Msg/s, KB/s, eine 60-Sekunden-SVG-Sparkline und Top-Events in konstantem O(1)-Speicher, während der Duplikat-Detektor sofort auf versehentlich doppelt geöffnete Sockets oder redundante Abonnements hinweist.

Wenn Sie Randfälle und Fehlertoleranz testen möchten, ohne Ihr Backend anzupassen oder neu zu starten, bietet WebSocket Værktøj umfassende aktive Verkehrssteuerung und Simulation. Pausieren Sie passende Frames mit Live-Breakpoints zur direkten Bearbeitung vor dem Weiterleiten oder Verwerfen, oder nutzen Sie Tab-isolierte Rewrite-Regeln mit 60-Sekunden-TTL und automatischer Freigabe. Mit dem verschiebbaren, schwebenden Nachrichten-Simulator (Client ↔ Server) inklusive CodeMirror-Editor senden Sie echte ausgehende Frames oder injizieren lokal simulierte Server → Client-Nachrichten, und speichern unbegrenzt viele Favoriten für sofortiges 1-Klick-Replay. Sowohl aus DevTools als auch aus dem Popup können Sie ausgehenden und/oder eingehenden Traffic live blockieren, manuelle ws://- oder wss://-Testverbindungen mit zugangsdatenbereinigter Historie öffnen sowie Client-/Server-Schließcodes (1000–4999) und Fehlerereignisse auslösen. Mit WebSocket Chaos injizieren Sie Latenz, Jitter, Paketverlust, stille Zombie-Hänger und 1006-Reconnect-Stürme strikt isoliert für den aktiven Tab mit automatischem Reset beim Schließen.

Abgerundet wird v2.9.0 durch Werkzeuge für Team-Zusammenarbeit und Schnittstellenprüfung. Generieren Sie mit einem Klick saubere TypeScript-Interfaces und JSON-Schemas (Draft 2020-12) direkt aus dem Live-Traffic und erhalten Sie sofortige Schema-Drift-Warnungen bei Strukturänderungen — strikt nur Typinformationen, niemals Rohdatenwerte. Zeichnen Sie Sitzungen auf und exportieren Sie sie als .wsv.json oder Markdown mit standardmäßig aktivierter Schwärzung von JWTs, Bearer-Tokens, API-Keys und Passwörtern, und spielen Sie eingehende Server-Streams anschließend lokal offline im Original-Timing ab. Ein integrierter Circuit Breaker schützt die Browser-Performance bei extremen Lastspitzen, und die gesamte Oberfläche ist lokal auf Dänisch, Englisch, Deutsch und Französisch enthalten.

Hauptfunktionen:
- Dediziertes DevTools-Panel und Popup für Echtzeit-WebSocket-Inspektion auf HTTP- und HTTPS-Seiten inklusive Iframes.
- Fail-Closed-Sicherheitsmodell „Erlaubte Seiten“ (standardmäßig AUS) mit privatem MessageChannel isoliert von Seitenskripten.
- Interaktiver JSON-Objektbaum & CodeMirror-Ansicht mit automatischem Entpacken verschachtelter und doppelt kodierter JSON-Strings.
- Protokollbewusste Decoder für Socket.IO, SignalR, GraphQL-WS, JSON-RPC, MessagePack, CBOR, Gzip/Deflate sowie schemaloses binäres Protobuf.
- Live-Filterung, /regex/flags-Suche, Invertierung, JSON-Feld-Gruppierung und vertikales/horizontales Split-Layout.
- Request ↔ Response Korrelation mit Live-RTT (ms), JSON State Diffing (inkl. RFC-6902-Patch-Export) und Smart Heartbeat Folding mit RFC-6455-Close-Code-Diagnose.
- Duplikat-Verbindungsdetektor, Live-Metriken (Msg/s, KB/s, 60s-SVG-Sparkline, Top-Events) in O(1)-Speicher sowie Hochlast-Circuit-Breaker.
- Live-Breakpoints & Rewrite-Regeln (60s TTL & Auto-Release), schwebender Client ↔ Server-Simulator, unbegrenzte Favoriten und 1-Klick-Replay.
- Echtzeit-Traffic-Blockierung (ausgehend/eingehend), manuelle ws://- & wss://-Verbindungen, Systemereignis-Simulation (1000–4999 & Fehler) und Tab-isolierte WebSocket-Chaos-Fehlerinjektion.
- 1-Klick TypeScript- / JSON-Schema-Inferenz mit Drift-Warnungen sowie automatisch bereinigter Sitzungsexport (.wsv.json / Markdown) und Offline-Replay.
- Lokal gebündelte Oberfläche in 4 Sprachen: Dänisch, Englisch, Deutsch und Französisch.

So funktioniert es:
1. Nach der Installation bleibt die Erweiterung standardmäßig auf allen Websites AUS (Fail-Closed), um sensible Sitzungen zu schützen.
2. Klicken Sie auf das Erweiterungssymbol, aktivieren Sie die Erweiterung und fügen Sie Ihre Entwicklungs- oder Staging-Hosts (z. B. localhost:3000 oder *.staging.de) unter „Erlaubte Seiten“ hinzu.
3. Laden Sie den Tab neu: Das Content Script prüft die Allowlist bei document_start und baut einen privaten MessageChannel zum WebSocket-Proxy im Seitenkontext auf.
4. Öffnen Sie die DevTools (F12) und wechseln Sie zum Tab „WebSocket Værktøj“, um alle aktiven, geschlossenen und Iframe-Verbindungen samt bereits erfassten Nachrichten anzuzeigen.
5. Prüfen Sie Frames im JSON-Objektbaum oder in CodeMirror, verfolgen Sie Live-RTT, vergleichen Sie Zustände per JSON-Diff und überwachen Sie Gesundheit, Sparkline-Metriken und Leak-Warnungen.
6. Nutzen Sie Live-Breakpoints, Rewrite-Regeln, den schwebenden Simulator, Favoriten, Traffic-Blockierung, Systemereignisse oder Chaos-Profile, um die Fehlerbehandlung Ihrer App lokal zu testen.
7. Exportieren Sie automatisch bereinigte Sitzungen (.wsv.json / Markdown) oder leiten Sie TypeScript-Interfaces und JSON-Schemas mit einem Klick ab; beim Schließen der DevTools werden Breakpoints, Chaos und Blockierungen automatisch zurückgesetzt.

Datenschutz & Sicherheit:
WebSocket Værktøj arbeitet 100 % lokal und ist Open Source (MIT). Es gibt keine externen Server, kein Tracking, keine Werbung und keine Telemetrie — Ihre WebSocket-Daten verlassen niemals Ihren Browser. Seitenzugriff erfolgt ausschließlich auf explizit in „Erlaubte Seiten“ freigegebenen Hosts; lediglich Einstellungen, gespeicherte Favoriten und um Zugangsdaten bereinigte Host-Historien werden lokal im Browser gespeichert. Die vollständige Datenschutzerklärung sowie Sicherheitsnachweise für alle 21 Funktionen finden Sie unter https://websocket.masb.dk/privacy?lang=de und https://websocket.masb.dk/security?lang=de.
```
