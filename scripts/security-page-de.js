// Comprehensive 2000+ word German (DE) security audit & architecture dossier for /security

export const SECURITY_DE = `      <section class="sec-hero">
        <div class="eyebrow">
          <span class="eyebrow-dot"></span>
          <span>Unabhängig überprüfbarer Sicherheitsbericht · v2.9.0 · Manifest V3 · Open Source (MIT)</span>
        </div>
        <h1>Vollständiger Sicherheitsbericht, Bedrohungsmodell &amp; Härtungsdokumentation</h1>
        <p class="sec-hero-sub">
          Eine tiefgehende, transparente und eigenständig verifizierbare Analyse der Sicherheitsarchitektur, der
          Vertrauensgrenzen, der Manifest-V3-Berechtigungen, der Speicher- und Festplatten-Lebenszyklen, aller behobenen
          Schwachstellen, der Sicherheitsgarantien sämtlicher 21 Funktionen (<code>v1.0.0</code>–<code>v2.9.0</code>)
          sowie der ehrlichen Restrisiken beim Einsatz von <strong>WebSocket Værktøj</strong> in Entwicklungs- wie auch
          in abgeschotteten Hochsicherheitsumgebungen.
        </p>

        <div class="sec-meta-bar">
          <span><strong>Version:</strong> 2.9.0 (vollständig gehärtet)</span>
          <span><strong>Härtungsbasis:</strong> <code>afb6d3e</code> → <code>v2.9.0</code></span>
          <span><strong>Aktualisiert:</strong> Dezember 2026</span>
          <span><strong>Umfang:</strong> <code>src/</code>, <code>manifest.json</code>, alle 21 Funktionen &amp; Abhängigkeiten</span>
          <span><strong>Teststatus:</strong> 80 / 80 Tests bestanden (23 Testsuiten)</span>
        </div>

        <div class="sec-kpi-grid">
          <div class="sec-kpi">
            <span class="sec-kpi-val">0</span>
            <span class="sec-kpi-label">Externe Netzwerkaufrufe, Telemetrie, Tracking oder nachgeladene Skripte</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val">0</span>
            <span class="sec-kpi-label">Schwachstellen in Produktionsabhängigkeiten (<code>npm audit --omit=dev</code>)</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val accent">AUS</span>
            <span class="sec-kpi-label">Standardzustand (Fail-Closed) mit leerer Liste <strong>Erlaubte Seiten</strong></span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val">80/80</span>
            <span class="sec-kpi-label">Automatisierte Tests über 23 Suiten bestanden — inkl. Sicherheits- &amp; DoS-Tests</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val accent">0 XSS</span>
            <span class="sec-kpi-label">Kein <code>innerHTML</code>, <code>eval</code> oder <code>new Function</code> + strikte MV3-CSP</span>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>1. Zusammenfassung &amp; Sicherheitsphilosophie</h2>
        <p>
          Eine Browser-Erweiterung, die WebSocket-Frames inspizieren, filtern, erneut senden oder gezielt anhalten kann,
          arbeitet unmittelbar an der sensiblen Grenze zwischen nicht vertrauenswürdigen Webseiten und der lokalen
          DevTools-Umgebung des Entwicklers. Bei herkömmlichen Debugging-Erweiterungen entstehen kritische Risiken
          typischerweise an fünf Stellen: (1) bedingungslose Skript-Injektion auf allen besuchten Websites ab
          Installation, (2) Offenlegung abgefangener Nutzdaten oder Annahme unauthentifizierter Steuerbefehle über
          <code>window.postMessage</code>, (3) unbegrenzte Klartext-Speicherung im Service-Worker-RAM oder auf der
          Festplatte, (4) versteckte Telemetrie oder nachgeladene CDN-Ressourcen sowie (5) unbegrenzte Binär-Decoder
          oder Export-Funktionen, die Tabs einfrieren oder Zugangsdaten ungeschwärzt exportieren.
        </p>
        <p>
          <strong>WebSocket Værktøj</strong> wurde Zeile für Zeile auditiert und nach vier verbindlichen
          Architekturprinzipien aufgebaut: <strong>Fail-Closed im Auslieferungszustand</strong>,
          <strong>strikte Prozess- und Tab-Isolation</strong>, <strong>null externe Kommunikation</strong> sowie
          <strong>automatisierte Regressionsnachweise für jede einzelne Sicherheitsaussage</strong>. Auf jeder Website,
          die nicht ausdrücklich in Ihrer Allowlist steht — und immer dann, wenn der Hauptschalter auf AUS steht — wird
          der Seiten-Proxy überhaupt nicht injiziert und das native <code>window.WebSocket</code> des Browsers bleibt
          vollständig unberührt. Auf freigegebenen Entwicklungshosts arbeitet die Erweiterung strikt innerhalb derselben
          lokalen Vertrauensgrenze wie die eingebauten Chrome-/Edge-DevTools (F12 → Netzwerk → WS), schützt jedoch beim
          Export dank standardmäßiger Geheimnis-Schwärzung besser als reguläre HAR-Dateien.
        </p>
      </section>

      <section class="sec-section">
        <h2>2. Vertrauensgrenzen, Ausführungskontexte &amp; Datenfluss-Architektur</h2>
        <p>
          Um eine unabhängige Sicherheitsprüfung einfach und nachvollziehbar zu machen, trennt die Erweiterung ihre
          Aufgaben strikt über vier isolierte Ausführungskontexte ohne globale Steuerobjekte:
        </p>
        <div class="sec-arch-grid">
          <div class="sec-arch-card">
            <h3>A. Seiten-MAIN-Welt (<code>src/content/injected.js</code>)</h3>
            <p>
              Wird <strong>nur</strong> injiziert, wenn <code>websocket-proxy-enabled === true</code> <strong>und</strong>
              der Host in Ihrer expliziten <code>websocket-allowed-sites</code>-Liste steht. Kapselt das native
              <code>window.WebSocket</code> in einer geschlossenen IIFE ohne globale Debug-Hooks
              (<code>window.websocketProxyDebug</code> und <code>ws._proxyControl</code> existieren nicht). Erzwingt
              einen Circuit Breaker bei extremem Datenaufkommen sowie vierfache DoS-Budgets beim schemalosen
              Protobuf-Dekodieren.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>B. Isoliertes Content Script (<code>src/content/content.js</code>)</h3>
            <p>
              Läuft in der isolierten JavaScript-Welt von Chrome/Edge, sodass Seitenskripte niemals auf
              <code>chrome.runtime</code> zugreifen können. Liest die Konfiguration ab <code>document_start</code> aus
              <code>chrome.storage.local</code> und bricht sofort ohne DOM-Änderung ab, falls die Erweiterung AUS oder
              die Seite nicht freigegeben ist. Auf erlaubten Seiten wird per <code>crypto.getRandomValues</code> ein
              kryptografisches 128-Bit-Einmaltoken erzeugt.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>C. Privater 128-Bit-<code>MessageChannel</code></h3>
            <p>
              <code>injected.js</code> liest und löscht das Token-Attribut sofort aus dem Script-Element, erstellt einen
              privaten <code>MessageChannel</code> und überträgt <code>port2</code> genau einmal an die exakte
              <code>window.location.origin</code>. Danach laufen alle WebSocket-Frames und Steuerbefehle ausschließlich
              über diesen privaten <code>MessagePort</code> — niemals über <code>window.postMessage(..., "*")</code>.
              Im MessageChannel-Modus wird überhaupt kein <code>window.addEventListener("message")</code> registriert.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>D. Service Worker (<code>src/background/background.js</code>)</h3>
            <p>
              Dient als strikt Tab-isolierter RAM-Router. Jede Verbindung und Nachricht trägt ihre eindeutige
              <code>tabId</code>. Sowohl <code>forwardToDevTools</code> als auch <code>get-existing-data</code> filtern
              serverseitig strikt nach <code>tabId</code>. Privilegierte Befehle (Simulation, Blockierung, Breakpoints,
              Chaos, manuelle Sockets, Systemereignisse) werden sofort abgewiesen, sobald <code>sender.tab</code> gesetzt
              ist. Geschlossene Tabs werden per <code>chrome.tabs.onRemoved</code> augenblicklich aus dem RAM gelöscht;
              der Ringpuffer ist hart auf <code>10.000</code> Events begrenzt.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>E. DevTools-Panel &amp; Popup (<code>panel.jsx</code>, <code>popup.jsx</code>)</h3>
            <p>
              Laufen als isolierte Erweiterungsseiten unter strikter MV3-CSP (<code>script-src 'self'; object-src 'self'</code>).
              Alle Analysefunktionen (JSON-Baum, Diffing, Korrelation, Heartbeat-Folding, Protokoll-Decoder,
              Duplikat-Detektor, SVG-Sparkline, Schema-Inferenz und bereinigter Export) laufen rein lokal im React-RAM
              ohne Seiteneingriff. Beim Schließen von DevTools (<code>port.onDisconnect</code>) sendet die Erweiterung
              automatisch <code>reset-proxy-state</code> und setzt Blockierungen, Breakpoints und Chaos zurück.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>F. Fail-Closed-Allowlist-Engine (<code>src/utils/allowedSites.js</code>)</h3>
            <p>
              Normalisiert Benutzermuster sicher (z. B. <code>localhost:3000</code>, <code>api.example.com</code>,
              <code>*.dev.intern</code>) und lehnt Nicht-HTTP(S)-Schemata ab. Ports werden exakt geprüft, sodass
              <code>localhost:3000</code> niemals auf <code>localhost:8080</code> passt, und Wildcard-Subdomains
              erzwingen eine Punktgrenze, wodurch Präfix-Täuschungen wie <code>evil-example.com</code> abgelehnt werden.
            </p>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>3. Vollständige Prüfung der Manifest-V3-Berechtigungen &amp; CSP</h2>
        <p>
          Jeder Eintrag in <code>src/manifest.json</code> ist auf das technische Minimum reduziert, das zum Erfassen von
          WebSocket-Handshakes ab dem ersten Seitenaufruf nötig ist:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Manifest-Feld</th>
                <th>Deklarierter Wert</th>
                <th>Technischer Zweck &amp; Schutzmechanismus</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>permissions</code></td>
                <td><code>["activeTab", "storage"]</code></td>
                <td><code>activeTab</code> liest die aktuelle Tab-URL nur bei aktivem Öffnen des Popups für die 1-Klick-Allowlist. <code>storage</code> speichert lokal ausschließlich EIN/AUS und die Allowlist — niemals WebSocket-Nachrichten. Keine <code>cookies</code>-, <code>webRequest</code>-, <code>debugger</code>-, <code>tabs</code>- oder <code>clipboardWrite</code>-Rechte.</td>
              </tr>
              <tr>
                <td><code>host_permissions</code></td>
                <td><code>["http://*/*", "https://*/*"]</code></td>
                <td>Ermöglicht Debugging beliebiger lokaler Ports und Staging-Domains ohne Neu-Kompilierung. Im Code Fail-Closed durch <code>allowedSites.js</code> abgesichert und optional in eigenen Enterprise-Builds oder über <code>chrome://extensions</code> → Websitezugriff einschränkbar.</td>
              </tr>
              <tr>
                <td><code>content_scripts</code></td>
                <td><code>run_at: "document_start"</code>, <code>all_frames: true</code></td>
                <td>Erfasst frühe WebSocket-Handshakes (inkl. Iframes) auf <em>erlaubten</em> Seiten, bevor die Seitenlogik Sockets öffnet. Auf nicht erlaubten Seiten beendet sich <code>content.js</code> sofort ohne Injektion.</td>
              </tr>
              <tr>
                <td><code>web_accessible_resources</code></td>
                <td><code>injected.js</code>, <code>icons/**/*</code>, <code>i18n-key-mapping.json</code></td>
                <td>Von MV3 erforderlich, um den MAIN-World-Proxy auf erlaubten Seiten und das lokale Sprach-Mapping zu laden. Enthält rein statische Ressourcen ohne Benutzerdaten.</td>
              </tr>
              <tr>
                <td><code>content_security_policy</code></td>
                <td><code>script-src 'self'; object-src 'self'</code></td>
                <td>Browserseitig erzwungenes Verbot von Inline-Skripten, <code>eval()</code>, <code>new Function()</code>, <code>data:</code>-Skripten und externen Skriptquellen auf allen Erweiterungsseiten.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>4. Vollständiges Inventar von RAM &amp; lokaler Speicherung (Festplatte)</h2>
        <p>
          Für Umgebungen mit strengen Klassifizierungs- und Löschvorgaben dokumentiert diese Übersicht jeden Ort, an dem
          Daten flüchtig im Arbeitsspeicher oder lokal im Browserprofil abgelegt werden:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Speicherort / Schlüssel</th>
                <th>Medium</th>
                <th>Inhalt &amp; Sensitivität</th>
                <th>Schutz &amp; Löschzyklus</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>background.js</code> Event-Puffer</td>
                <td>Nur flüchtiger RAM</td>
                <td>Erfasste WebSocket-Events aktiv überwachter, freigegebener Tabs.</td>
                <td>Hartes Limit von <code>10.000</code> Events; pro <code>tabId</code> isoliert; sofortige Löschung bei <code>chrome.tabs.onRemoved</code> oder Leeren. Nie auf Festplatte geschrieben.</td>
              </tr>
              <tr>
                <td>DevTools React-Zustand</td>
                <td>Nur flüchtiger RAM</td>
                <td>Nachrichtenliste, Korrelationsindex, Diffs, Metriken, Schema-AST und Breakpoints.</td>
                <td>Existiert nur bei geöffnetem DevTools-Panel; verschwindet beim Schließen oder Leeren. Gruppierung nutzt eine <code>WeakMap</code> zur Vermeidung von Speicherlecks.</td>
              </tr>
              <tr>
                <td><code>chrome.storage.local</code>:<br /><code>websocket-proxy-enabled</code></td>
                <td>Lokales Profil (Disk)</td>
                <td>Boolescher Hauptschalter (standardmäßig <code>false</code>).</td>
                <td>Keine Nutzdaten. Kein Cloud-Sync (<code>local</code>, niemals <code>sync</code>).</td>
              </tr>
              <tr>
                <td><code>chrome.storage.local</code>:<br /><code>websocket-allowed-sites</code></td>
                <td>Lokales Profil (Disk)</td>
                <td>Vom Benutzer explizit hinzugefügte Host-/Port-Muster (standardmäßig <code>[]</code>).</td>
                <td>Per 1 Klick im Popup entfernbar. Enthält weder Nachrichten noch Tokens.</td>
              </tr>
              <tr>
                <td><code>localStorage</code>:<br /><code>websocket-connection-history</code></td>
                <td>Lokales Profil (Disk)</td>
                <td>Maximal 3 zuletzt genutzte manuelle <code>ws://</code>-/<code>wss://</code>-URLs.</td>
                <td><code>wsHistoryService.sanitizeUrlForStorage()</code> entfernt vor dem Speichern automatisch <code>user:pass@</code> sowie 20+ sensible Query-Parameter (<code>token</code>, <code>jwt</code>, <code>api_key</code>, <code>secret</code>, <code>password</code>, <code>sid</code> usw.).</td>
              </tr>
              <tr>
                <td><code>localStorage</code>:<br /><code>websocket-favorites</code></td>
                <td>Lokales Profil (Disk)</td>
                <td>Nur explizit per Stern markierte Nachrichten.</td>
                <td>100% manuelles Opt-In (kein Auto-Speichern); jederzeit einzeln löschbar. Keine Produktions-Geheimnisse als Favorit speichern.</td>
              </tr>
              <tr>
                <td><code>localStorage</code>:<br /><code>websocket-message-layout</code> &amp; Sprache</td>
                <td>Lokales Profil (Disk)</td>
                <td>Reine UI-Einstellungen (<code>"vertical"</code>/<code>"horizontal"</code> und 2-Zeichen-Sprachcode).</td>
                <td>Keine Payloads, Suchbegriffe oder Hostnamen enthalten.</td>
              </tr>
              <tr>
                <td>Benutzer-Exporte (JSON / MD)</td>
                <td>Lokale Datei (Downloads)</td>
                <td>Nur nach aktivem Klick auf Exportieren im Aufzeichnungsbereich.</td>
                <td>Automatische Geheimnis-Schwärzung (<code>sanitizer.js</code>) ist <strong>standardmäßig EIN</strong> und maskiert JWTs, Bearer-Header, API-Keys, sensible JSON-Schlüssel und URL-Tokens.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>5. Ursprüngliches v2.0.0-Sicherheitsaudit — Alle 8 Befunde &amp; Behebungen</h2>
        <p>
          Vor Veröffentlichung von <code>v2.0.0</code> identifizierte unser internes Audit 8 konkrete Schwachstellen in
          Seiteninjektion, Nachrichtenkanälen, Speicherverwaltung und URL-Historie. Alle 8 Befunde wurden in Commit
          <code>afb6d3e</code> dauerhaft behoben und durch automatisierte Regressionstests abgesichert:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>ID &amp; Schwere</th>
                <th>Befund (vor Härtung)</th>
                <th>Umgesetzte dauerhafte Behebung</th>
                <th>Status &amp; Testnachweis</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>CRIT-01</strong><br /><span class="sec-badge sec-badge-crit">Kritisch</span></td>
                <td>Unauthentifizierter <code>window.addEventListener("message")</code> in <code>injected.js</code> ohne Prüfung von <code>event.source</code> oder <code>event.origin</code>. Cross-Origin-Iframes konnten Traffic blockieren oder Sockets öffnen.</td>
                <td>Ersetzt durch privaten 128-Bit-<code>MessageChannel</code>; im MessageChannel-Modus wird kein <code>window</code>-Listener registriert. Fallback prüft strikt <code>event.source === window</code> und exakte <code>event.origin</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Behoben</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>CRIT-02</strong><br /><span class="sec-badge sec-badge-crit">Kritisch</span></td>
                <td>Alle abgefangenen WebSocket-Nachrichten wurden via <code>window.postMessage(..., "*")</code> gesendet, sodass Drittskripte derselben Seite mithören konnten.</td>
                <td>Alle Events und Batches laufen ausschließlich über den privaten <code>MessagePort</code>. Null WebSocket-Payloads erreichen <code>window.postMessage</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Behoben</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>CRIT-03</strong><br /><span class="sec-badge sec-badge-crit">Kritisch</span></td>
                <td>Globales <code>window.websocketProxyDebug</code> und <code>ws._proxyControl</code> gaben jedem Seitenskript Zugriff auf aktive Sockets und <code>originalSend</code>.</td>
                <td>Beide globalen Debug-Objekte wurden vollständig aus <code>injected.js</code> entfernt.</td>
                <td><span class="sec-badge sec-badge-fixed">Behoben</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>HIGH-01</strong><br /><span class="sec-badge sec-badge-high">Hoch</span></td>
                <td>Die Erweiterung war standardmäßig auf allen <code>http://*/*</code>- und <code>https://*/*</code>-Seiten aktiv — auch ohne offene DevTools.</td>
                <td>Standard auf <strong>AUS</strong> (Fail-Closed) umgestellt mit leerer <strong>Erlaubte Seiten</strong>-Liste und strikter Host-/Port-/Wildcard-Prüfung.</td>
                <td><span class="sec-badge sec-badge-fixed">Behoben</span><br /><code>allowedSites.test.js</code></td>
              </tr>
              <tr>
                <td><strong>HIGH-02</strong><br /><span class="sec-badge sec-badge-high">Hoch</span></td>
                <td>Unbegrenzter RAM im Service Worker, fehlende Bereinigung beim Schließen von Tabs und 15s-Keep-Alive-Ping.</td>
                <td>Sofortige Löschung per <code>chrome.tabs.onRemoved</code>, <code>10.000</code>-Events-Ringpuffer und Entfernung des 15s-Pings.</td>
                <td><span class="sec-badge sec-badge-fixed">Behoben</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>MED-01</strong><br /><span class="sec-badge sec-badge-med">Mittel</span></td>
                <td>Fehlende serverseitige <code>tabId</code>-Filterung in <code>get-existing-data</code> / <code>forwardToDevTools</code> und fehlende Content-Script-Sperre für Steuerbefehle.</td>
                <td>Strikte <code>tabId</code>-Filterung in <code>background.js</code> sowie Sperre privilegierter Befehle bei gesetztem <code>sender.tab</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Behoben</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>MED-02</strong><br /><span class="sec-badge sec-badge-med">Mittel</span></td>
                <td>Manuelle WebSocket-URLs (oft mit Query-Tokens) wurden unverändert im <code>localStorage</code> gespeichert.</td>
                <td><code>sanitizeUrlForStorage()</code> entfernt <code>user:pass@</code> und sensible Query-Parameter vor dem Speichern.</td>
                <td><span class="sec-badge sec-badge-fixed">Behoben</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>LOW-01</strong><br /><span class="sec-badge sec-badge-low">Niedrig</span></td>
                <td>Vollständige URLs inkl. Query-Parametern wurden bei SPA-Navigation via <code>console.log</code> ausgegeben.</td>
                <td><code>console.log</code>-Ausgaben von URL-Änderungen vollständig aus <code>injected.js</code> entfernt.</td>
                <td><span class="sec-badge sec-badge-fixed">Behoben</span><br /><code>injected.js</code></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>6. Sicherheitsgarantien aller 21 Funktionen (v1.0.0 – v2.9.0)</h2>
        <p>
          Jede der 11 Basisfunktionen aus <code>v1.0.0</code> sowie alle Erweiterungen bis <code>v2.9.0</code> besitzt
          ein eigenes Bedrohungsmodell, harte Schutzgrenzen und automatisierte Tests. Klicken Sie auf eine Funktion für
          ihren vollständigen Einzelnachweis:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Version &amp; Funktion</th>
                <th>Primäres theoretisches Risiko</th>
                <th>Erzwungene Schutzmaßnahme im Code</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/realtime-monitoring-connections">Echtzeit-Überwachung</a> &amp; <a href="/features/traffic-control-blocking">Blockierung</a></td>
                <td>Tab-übergreifende Lecks, RAM-Wachstum oder Cross-Origin-DoS-Blockierung.</td>
                <td>Privater <code>MessageChannel</code>, <code>tabId</code>-Isolation, 10.000-Limit, <code>chrome.tabs.onRemoved</code>, Circuit Breaker und Auto-Reset bei DevTools-Schließung.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/json-object-tree">JSON-Baum</a>, <a href="/features/message-filtering-search">Regex-Filter</a> &amp; <a href="/features/json-message-grouping">Gruppierung</a></td>
                <td>XSS bei der Anzeige, Stack-Overflow durch tiefes JSON, Regex-Absturz oder Cache-Lecks.</td>
                <td>Nur natives <code>JSON.parse()</code> (<code>depth &gt; 20</code> Stopp), kein <code>innerHTML</code>/<code>eval</code>, Regex-<code>try/catch</code> und <code>WeakMap</code>-Cache.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/favorites-quick-replay">Favoriten</a>, <a href="/features/floating-message-simulator">Simulator</a>, <a href="/features/manual-websocket-connect">Manuelles WS</a> &amp; <a href="/features/system-events-simulation">Systemereignisse</a></td>
                <td>Gefälschte Sende-/Schließbefehle von Webseiten, URL-Token-Lecks oder blockierte Close-Handshakes.</td>
                <td>Alle Befehle in <code>privilegedTypes</code> (für Content Scripts gesperrt), privater <code>MessagePort</code>, automatische URL-Bereinigung, <code>ws:/wss:</code>-Prüfung, isolierte Callback-Fehler und 5s-Failsafe.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/schemaless-protobuf-decoding">Schemaloses Protobuf</a> &amp; <a href="/features/multi-language-support">Lokale i18n</a></td>
                <td>CPU-Blockade durch beliebige Binärströme oder externe Sprach-CDNs.</td>
                <td>4-fach-Budget (<code>MAX_PROTOBUF_DEPTH=5</code>, <code>64 KB</code>/Feld, <code>20.000</code> Knoten, <code>20 ms</code>, <code>100 KB</code> Vorschau); 100% lokal gebündelte i18n via <code>textContent</code>.</td>
              </tr>
              <tr>
                <td><code>v2.0.0</code> · <a href="/features/allowed-sites-monitoring">Erlaubte Seiten &amp; Fail-Closed</a></td>
                <td>Ungewollte Aufzeichnung sensibler Portale bei breiten Host-Berechtigungen.</td>
                <td>Standardmäßig AUS + leere Allowlist + exakte Port- und Punktgrenzen-Wildcard-Prüfung in <code>allowedSites.js</code>.</td>
              </tr>
              <tr>
                <td><code>v2.1.0</code> · <a href="/features/request-response-correlation">Korrelation &amp; RTT</a></td>
                <td>Prototype Pollution über Pfade (<code>__proto__</code>), Timer-Lecks oder unbegrenzte Maps.</td>
                <td>Blockiert <code>__proto__</code>/<code>constructor</code>/<code>prototype</code>, erzwingt <code>MAX_PATH_DEPTH</code> &amp; <code>MAX_PARSE_BYTES</code>, null Timer (Lazy-Timeouts) und FIFO-Limits.</td>
              </tr>
              <tr>
                <td><code>v2.2.0</code> · <a href="/features/json-state-diffing">JSON State Diffing</a></td>
                <td>XSS bei Diff-Ausgabe oder unbeabsichtigte Änderung von Live-Frames.</td>
                <td>100% schreibgeschützt im DevTools-RAM, maskierte React-Textknoten und reiner RFC-6902-Patch-Export.</td>
              </tr>
              <tr>
                <td><code>v2.3.0</code> · <a href="/features/heartbeat-folding-close-codes">Heartbeat Folding &amp; Close-Codes</a></td>
                <td>Verstecken echter Anwendungsdaten oder externe RFC-Abfragen.</td>
                <td>Reine UI-Gruppierung in DevTools (verwirft nie echte Frames) plus statische lokale RFC-6455-Tabelle.</td>
              </tr>
              <tr>
                <td><code>v2.4.0</code> · <a href="/features/protocol-aware-decoders">Protokollbewusste Decoder</a></td>
                <td>MessagePack/CBOR-2^31-Allokationsangriffe, Gzip-Dekompressionsbomben oder Prototype Pollution.</td>
                <td>Prüft Container-Größen vor Allokation gegen Restbytes, bricht Gzip-Bomben am Byte-Limit ab und neutralisiert gefährliche Schlüssel (<code>decoders.test.js</code>).</td>
              </tr>
              <tr>
                <td><code>v2.5.0</code> · <a href="/features/live-breakpoints-rewrite-rules">Live-Breakpoints &amp; Rewrite-Regeln</a></td>
                <td>Dauerhaft eingefrorene Sockets, gefälschte Regeln oder vergessene Umschreibungen.</td>
                <td>Nur über privaten <code>MessageChannel</code> (gesperrt für Content Scripts), 30s Auto-Release-Failsafe und sofortiger Reset beim Schließen von DevTools.</td>
              </tr>
              <tr>
                <td><code>v2.6.0</code> · <a href="/features/chaos-fault-injection">WebSocket Chaos &amp; Fehlerinjektion</a></td>
                <td>Extreme Verzögerungs-/Timer-Stürme oder vergessene Fehlerprofile.</td>
                <td><code>clampChaosConfig()</code> begrenzt alle Parameter hart; <code>reset-proxy-state</code> deaktiviert Chaos und Zombie-Modus beim Schließen von DevTools (<code>chaosProfiles.test.js</code>).</td>
              </tr>
              <tr>
                <td><code>v2.7.0</code> · <a href="/features/duplicate-connection-metrics">Duplikat-Detektor &amp; Metriken</a></td>
                <td>XSS-/Supply-Chain-Risiko durch Chart-Bibliotheken oder unbegrenzte Messwerte.</td>
                <td>Festes gleitendes RAM-Zeitfenster und abhängigkeitsfreie reine SVG-Sparkline.</td>
              </tr>
              <tr>
                <td><code>v2.8.0</code> · <a href="/features/record-sanitize-offline-replay">Aufzeichnen, Bereinigen &amp; Offline-Replay</a></td>
                <td>Token-Lecks in geteilten Logs, manipulierte Importdateien oder unbeabsichtigte Schreibzugriffe beim Replay.</td>
                <td>Automatische Schwärzung von JWT/Bearer/API-Keys/URL-Tokens <strong>standardmäßig EIN</strong>; strenge Importprüfung; Offline-Replay spielt <strong>standardmäßig nur eingehende Frames</strong> ab.</td>
              </tr>
              <tr>
                <td><code>v2.9.0</code> · <a href="/features/schema-inference-drift-alerts">Schema-Inferenz &amp; Drift</a></td>
                <td>Preisgabe sensibler Werte in TypeScript-Typen oder Code-Injektion über JSON-Schlüssel.</td>
                <td>Gibt <strong>ausschließlich Strukturtypen</strong> aus (niemals Laufzeitwerte), maskiert unsichere Schlüsselnamen und blockiert Prototype Pollution (<code>schemaInference.test.js</code>).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>7. Browser-Parität: Warum die Sicherheitsgrenze Chrome &amp; Edge entspricht</h2>
        <p>
          Ein normaler Chrome- oder Edge-Browser mit eingebauten <strong>DevTools (F12 → Netzwerk → WS &amp; Konsole)</strong>
          erlaubt dem lokalen Benutzer bereits, entschlüsselte WebSocket-Nachrichten im RAM zu lesen, sie als HAR-Dateien
          auf der Festplatte zu sichern und JavaScript zum Senden, Blockieren oder Schließen von Sockets auszuführen.
          <strong>WebSocket Værktøj</strong> umgeht weder TLS noch Sandbox- oder Betriebssystemgrenzen: Die Erweiterung
          arbeitet innerhalb exakt derselben lokalen Grenze, bleibt auf nicht erlaubten Seiten vollständig inaktiv und
          schützt beim Export besser vor Token-Lecks als die eingebaute HAR-Funktion.
        </p>
        <p>
          Lesen Sie den vollständigen Vergleich Punkt für Punkt:
          <a href="/browser-parity"><strong>Browser-Parität: Warum WebSocket Værktøj genauso sicher ist wie ein normaler Browser →</strong></a>
        </p>
      </section>

      <section class="sec-section">
        <h2>8. Ehrliche Restrisiken &amp; Betriebsrichtlinie (SOP) für geheime / Air-Gap-Umgebungen</h2>
        <p>
          Ein seriöser Sicherheitsbericht verschweigt keine Restrisiken. Auch bei gehärtetem Code sollten
          Sicherheitsverantwortliche in privaten, Behörden-, Finanz- oder klassifizierten Umgebungen diese 6
          strukturellen Punkte berücksichtigen:
        </p>
        <ul class="sec-checklist">
          <li><strong>1. Breite Standard-Manifest-Berechtigungen:</strong> <code>src/manifest.json</code> deklariert <code>http://*/*</code> und <code>https://*/*</code> für beliebige Entwicklungs-Ports. Obwohl der Code Fail-Closed arbeitet (Standard AUS), sollten geschlossene Netze erwägen, einen internen Build mit eingeschränkten Domains zu kompilieren oder den Zugriff über <code>chrome://extensions</code> → <em>Websitezugriff</em> zu sperren.</li>
          <li><strong>2. Benutzerinitiierte lokale Speicherung:</strong> Live-Traffic bleibt im RAM, doch manuell markierte <em>Favoriten</em> werden unverschlüsselt im lokalen <code>localStorage</code> abgelegt und <em>Erlaubte Seiten</em> in <code>chrome.storage.local</code>. Speichern Sie keine geheimen Tokens als Favorit, und bedenken Sie, dass automatische Regex-Schwärzung beim Export keine firmenspezifischen Geheimnisse (Namen, Koordinaten, interne Kennungen) kennt — prüfen Sie Exporte stets manuell.</li>
          <li><strong>3. OS-Swap, Ruhezustand &amp; Crash-Dumps:</strong> Während aktiver Überwachung eines erlaubten Tabs liegen entschlüsselte Frames im Klartext im RAM (identisch zur Webseite und Chrome DevTools). Aktivieren Sie Festplattenverschlüsselung (BitLocker/LUKS) und deaktivieren Sie automatische Absturzberichte.</li>
          <li><strong>4. Extension-Fingerprinting über <code>web_accessible_resources</code>:</strong> Eine Webseite kann theoretisch prüfen, ob statische Dateien unter <code>chrome-extension://&lt;id&gt;/...</code> existieren, um die Installation zu erkennen (sie kann jedoch <em>niemals</em> Daten lesen oder Befehle auslösen). Eine Einschränkung von <code>matches</code> im Manifest beseitigt dies vollständig.</li>
          <li><strong>5. Lieferkette &amp; öffentliche Auto-Updates:</strong> Nutzen Sie auf klassifizierten Rechnern niemals ungeprüfte automatische Store-Updates. Auditieren Sie einen konkreten Git-Commit, führen Sie <code>npm test</code> und <code>npm audit --omit=dev</code> aus, bauen Sie offline aus dem Quellcode (<code>pnpm install --frozen-lockfile &amp;&amp; pnpm run build</code>) und pinnen Sie diesen Build intern.</li>
          <li><strong>6. Aktive Eingriffsfunktionen auf erlaubten Hosts:</strong> Simulator, Breakpoints, Rewrite-Regeln, Blockierung und Chaos verändern aktiv den Datenfluss. Entfernen Sie produktive Systeme sofort nach dem Debugging aus <em>Erlaubte Seiten</em> und schalten Sie den Hauptschalter AUS.</li>
        </ul>
      </section>

      <section class="sec-section">
        <h2>9. Automatisierter Testkatalog (23 Testsuiten · 80 / 80 bestanden)</h2>
        <p>
          Alle dokumentierten Sicherheitsgarantien werden kontinuierlich über den integrierten Node.js-Testrunner
          (<code>node --test</code>) überprüft:
        </p>
        <div class="sec-arch-grid">
          <div class="sec-arch-card">
            <h3>Kernsicherheit &amp; Isolation</h3>
            <p>
              <code>securityHardening.test.js</code>, <code>allowedSites.test.js</code>,
              <code>controlRouting.test.js</code>, <code>navigationLifecycle.test.js</code> und
              <code>manifestMetadata.test.js</code> testen MessageChannel-Handshake, Cross-Origin-Abwehr, entfernte
              globale Hooks, <code>tabId</code>-Isolation, RAM-Löschung und Fail-Closed-Allowlist.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Decoder-Sicherheit &amp; DoS-Grenzen</h3>
            <p>
              <code>protobufDecodeBounds.test.js</code>, <code>decoders.test.js</code>,
              <code>jsonObjectUtils.test.js</code>, <code>filterUtils.test.js</code> und
              <code>messageGrouping.test.js</code> belegen den Schutz vor Gzip-Bomben, 2^31-MessagePack-Allokationen,
              tiefer JSON-Rekursion und Protobuf-CPU-Überlastung.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Erweiterte v2.1–v2.9 Schutzmechanismen</h3>
            <p>
              <code>correlationEngine.test.js</code>, <code>jsonDiff.test.js</code>,
              <code>heartbeatAndCloseCodes.test.js</code>, <code>interceptRules.test.js</code>,
              <code>chaosProfiles.test.js</code>, <code>metricsTracker.test.js</code>,
              <code>sessionExportReplay.test.js</code> und <code>schemaInference.test.js</code> prüfen Schwärzung,
              Parameter-Clamping, Auto-Release, Prototype-Pollution-Abwehr und TypeScript-Schlüsselmaskierung.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Lebenszyklus, Stabilität &amp; Dokumentation</h3>
            <p>
              <code>closeConnection.test.js</code>, <code>injectedCallbackErrors.test.js</code>,
              <code>popupImports.test.js</code>, <code>websiteI18n.test.js</code> und <code>sitemap.test.js</code>
              verifizieren 5s-Close-Failsafe, isolierte Callback-Fehler, alle 4 Sprachen (DA/EN/DE/FR) und die XML-Sitemap.
            </p>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>10. Selbst überprüfen (Reproduzierbares Audit in unter 60 Sekunden)</h2>
        <p>
          Vertrauen Sie keinem Dokument blind: Das gesamte Repository ist Open Source (MIT), und jeder Prüfer kann alle
          Nachweise lokal reproduzieren:
        </p>
        <pre class="sec-code"># 1. Repository klonen und alle 80 automatisierten Tests ausführen (Sicherheit, Allowlist &amp; DoS)
git clone https://github.com/MathiasSchjoedt-Bavngaard/Websocket.git
cd Websocket
npm ci
npm test
# Erwartetes Ergebnis: 80 tests, 80 pass, 0 fail

# 2. Produktionsabhängigkeiten auf bekannte CVEs prüfen
npm audit --omit=dev
# Erwartetes Ergebnis: found 0 vulnerabilities

# 3. Gesamtes src/ auf gefährliche DOM-Sinks, dynamische Ausführung und externe Aufrufe scannen
grep -rnE "dangerouslySetInnerHTML|innerHTML|outerHTML|document\.write|\beval\(|new Function|fetch\(|XMLHttpRequest|sendBeacon|https?://|wss?://" src/
# Erwartetes Ergebnis: Nur SVG-Namespaces, lokales chrome.runtime.getURL()-i18n und statische Metadaten-URLs

# 4. Erweiterung sauber offline aus dem Quellcode bauen
npm run build</pre>

        <div class="sec-links-row">
          <a class="sec-link-pill" href="/browser-parity">Browser-Parität lesen →</a>
          <a class="sec-link-pill" href="/features">Alle 21 Funktions-Sicherheitsnachweise →</a>
          <a class="sec-link-pill" href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/commit/afb6d3e"
            target="_blank" rel="noopener noreferrer">Härtungs-Commit (afb6d3e) ↗</a>
          <a class="sec-link-pill"
            href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/blob/main/test/securityHardening.test.js"
            target="_blank" rel="noopener noreferrer">securityHardening.test.js ↗</a>
          <a class="sec-link-pill"
            href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/blob/main/src/manifest.json" target="_blank"
            rel="noopener noreferrer">manifest.json ↗</a>
        </div>
      </section>`;
