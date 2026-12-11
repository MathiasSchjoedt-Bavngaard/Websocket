// Comprehensive 2000+ word Danish (DA) security audit & architecture dossier for /security

export const SECURITY_DA = `      <section class="sec-hero">
        <div class="eyebrow">
          <span class="eyebrow-dot"></span>
          <span>Uafhængigt verificerbar sikkerhedsrapport · v2.9.0 · Manifest V3 · Open Source (MIT)</span>
        </div>
        <h1>Komplet Sikkerhedsrapport, Trusselsmodel &amp; Hærdningsdokumentation</h1>
        <p class="sec-hero-sub">
          En dybdegående, gennemsigtig og fuldt verificerbar gennemgang af sikkerhedsarkitekturen, tillidsgrænserne,
          manifest-rettighederne, datastrømmene, tidligere sårbarheder, sikkerhedsgarantierne for alle 21 funktioner
          (<code>v1.0.0</code>–<code>v2.9.0</code>) samt ærlige restrisici ved brug af <strong>WebSocket Værktøj</strong>
          i både almindelige udviklingsmiljøer og lukkede, følsomme eller klassificerede arbejdsstationer.
        </p>

        <div class="sec-meta-bar">
          <span><strong>Version:</strong> 2.9.0 (fuldt hærdet)</span>
          <span><strong>Hærdningsbase:</strong> <code>afb6d3e</code> → <code>v2.9.0</code></span>
          <span><strong>Opdateret:</strong> December 2026</span>
          <span><strong>Omfang:</strong> <code>src/</code>, <code>manifest.json</code>, alle 21 funktioner &amp; afhængigheder</span>
          <span><strong>Teststatus:</strong> 80 / 80 tests bestået (23 testsuiter)</span>
        </div>

        <div class="sec-kpi-grid">
          <div class="sec-kpi">
            <span class="sec-kpi-val">0</span>
            <span class="sec-kpi-label">Eksterne netværkskald, telemetri, sporing eller fjernscripts i hele kildekoden</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val">0</span>
            <span class="sec-kpi-label">Sårbarheder i produktionsafhængigheder (<code>npm audit --omit=dev</code>)</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val accent">FRA</span>
            <span class="sec-kpi-label">Standardtilstand (fail-closed) med tom <strong>Tilladte sider</strong>-liste</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val">80/80</span>
            <span class="sec-kpi-label">Automatiserede tests bestået på tværs af 23 suiter — inkl. sikkerheds- og DoS-tests</span>
          </div>
          <div class="sec-kpi">
            <span class="sec-kpi-val accent">0 XSS</span>
            <span class="sec-kpi-label">Ingen <code>innerHTML</code>, <code>eval</code> eller <code>new Function</code> + streng MV3 CSP</span>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>1. Ledelsesresumé &amp; Sikkerhedsfilosofi</h2>
        <p>
          En browserudvidelse, der kan inspicere, filtrere, gensende eller midlertidigt tilbageholde WebSocket-rammer,
          opererer i en følsom grænseflade mellem websider og udviklerens lokale browser-DevTools. I traditionelle
          fejlfindingsudvidelser opstår de mest alvorlige risici typisk fem steder: (1) ubetinget injektion på alle
          websider som standard, (2) eksponering af fangede data eller kontrolkommandoer over åben
          <code>window.postMessage</code>, (3) ubegrænset ophobning af klartekst-trafik i baggrunds-RAM eller på disken,
          (4) skjult telemetri eller eksterne CDN-afhængigheder, og (5) ubegrænsede binære parsere eller eksportværktøjer,
          der kan fryse faner eller lække autentificeringstokens.
        </p>
        <p>
          <strong>WebSocket Værktøj</strong> er gennemrevideret og arkitektonisk bygget efter fire ufravigelige principper:
          <strong>fail-closed som standard</strong>, <strong>streng proces- og faneisolation</strong>,
          <strong>nul ekstern kommunikation</strong> og <strong>beviselig beskyttelse via automatiserede regressionstests</strong>.
          På enhver webside, du ikke eksplicit har tilføjet til din tilladelsesliste — og når som helst hovedafbryderen
          er slået FRA — injiceres udvidelsens side-proxy slet ikke, og browserens indbyggede <code>window.WebSocket</code>
          forbliver 100% urørt. Når udvidelsen er aktiv på en tilladt udviklingsvært, opererer den strengt inden for den
          samme lokale tillidsgrænse som browserens egen indbyggede DevTools (F12 → Netværk → WS), men med strengere
          automatisk redaktion af hemmeligheder ved eksport end Chrome og Edges standard HAR-eksport.
        </p>
      </section>

      <section class="sec-section">
        <h2>2. Tillidsgrænser, Eksekveringskontekster &amp; Datastrøm</h2>
        <p>
          For at en sikkerhedsrevisor let kan gennemgå angrebsfladen, er udvidelsen opdelt i fire skarpt adskilte
          eksekveringskontekster med præcise tillidsgrænser og nul delte globale kontrolobjekter:
        </p>
        <div class="sec-arch-grid">
          <div class="sec-arch-card">
            <h3>A. Sidens MAIN-verden (<code>src/content/injected.js</code>)</h3>
            <p>
              Injiceres <strong>kun</strong> når <code>websocket-proxy-enabled === true</code> <strong>og</strong> sidens
              vært matcher din eksplicitte <code>websocket-allowed-sites</code>-liste. Indpakker native
              <code>window.WebSocket</code> lokalt i en lukket IIFE uden globale debug-hooks
              (<code>window.websocketProxyDebug</code> og <code>ws._proxyControl</code> eksisterer ikke). Håndhæver
              circuit breaker ved ekstrem trafik samt hårde DoS-budgetter på skemaløs Protobuf-dekodning.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>B. Content Script i isoleret verden (<code>src/content/content.js</code>)</h3>
            <p>
              Kører i Chrome/Edges isolerede JavaScript-verden, så websidens scripts aldrig kan tilgå
              <code>chrome.runtime</code>-API'et. Indlæser indstillinger fra <code>chrome.storage.local</code> ved
              <code>document_start</code> og stopper øjeblikkeligt uden DOM-injektion, hvis udvidelsen er FRA eller
              vært ikke er tilladt. Ved tilladt side genereres et 128-bit kryptografisk engangstoken med
              <code>crypto.getRandomValues</code> til håndtrykket.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>C. Privat 128-bit <code>MessageChannel</code>-bro</h3>
            <p>
              <code>injected.js</code> aflæser og sletter øjeblikkeligt token-attributten fra DOM-script-tagget,
              opretter en privat <code>MessageChannel</code> og sender <code>port2</code> én enkelt gang til den eksakte
              <code>window.location.origin</code>. Derefter flyder samtlige opsnappede rammer og kontrolkommandoer
              udelukkende gennem den private <code>MessagePort</code> — aldrig via <code>window.postMessage(..., "*")</code>.
              I MessageChannel-tilstand registreres der slet ikke nogen <code>window.addEventListener("message")</code>-lytter.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>D. Service Worker (<code>src/background/background.js</code>)</h3>
            <p>
              Fungerer som fane-isoleret router i RAM. Hver forbindelse og besked tilknyttes sin eksakte
              <code>tabId</code>. <code>forwardToDevTools</code> og <code>get-existing-data</code> filtrerer strengt på
              serversiden pr. <code>tabId</code>. Privilegerede kontrolkommandoer (simulering, blokering, breakpoints,
              chaos, manuel forbindelse, systemhændelser) afvises øjeblikkeligt, hvis <code>sender.tab</code> er sat.
              Lukkede faner slettes straks fra RAM via <code>chrome.tabs.onRemoved</code>, og ringbufferen har et hårdt
              loft på <code>10.000</code> hændelser.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>E. DevTools-panel &amp; Popup (<code>panel.jsx</code>, <code>popup.jsx</code>)</h3>
            <p>
              Kører som isolerede udvidelsessider under streng Manifest V3 CSP (<code>script-src 'self'; object-src 'self'</code>).
              Al analyse (JSON-træ, diffing, korrelation, heartbeat-folding, protokoldekodning, duplikat-detektor,
              metrik-sparkline, skema-inferens og saniteret eksport) kører 100% lokalt i React-tilstand uden at mutere
              sidens trafik. Når DevTools-porten lukker (<code>port.onDisconnect</code>), sendes <code>reset-proxy-state</code>
              automatisk for at nulstille blokering, breakpoints og chaos-injektion.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>F. Fail-Closed Allowlist-motor (<code>src/utils/allowedSites.js</code>)</h3>
            <p>
              Normaliserer brugerens mønstre sikkert (f.eks. <code>localhost:3000</code>, <code>api.eksempel.dk</code>,
              <code>*.dev.intern</code>) og afviser ugyldige skemaer (kun <code>http:</code> og <code>https:</code>).
              Portnumre matches eksakt, så <code>localhost:3000</code> aldrig matcher <code>localhost:8080</code>, og
              wildcard-matching kræver punktum-grænse, så <code>*.eksempel.dk</code> afviser falske præfikser som
              <code>evil-eksempel.dk</code>.
            </p>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>3. Gennemgang af Manifest V3-tilladelser &amp; CSP</h2>
        <p>
          Enhver rettighed i <code>src/manifest.json</code> er begrænset til det tekniske minimum, der kræves for at
          fejlfinde WebSockets fra første sideindlæsning. Nedenfor ses den fulde begrundelse for hvert felt:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Manifest-felt</th>
                <th>Konfigureret værdi</th>
                <th>Teknisk formål &amp; begrænsning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>permissions</code></td>
                <td><code>["activeTab", "storage"]</code></td>
                <td><code>activeTab</code> læser kun den aktive fanes URL når du selv åbner popup'en for 1-klik allowlist. <code>storage</code> gemmer udelukkende TIL/FRA-status og din tilladelsesliste lokalt — aldrig WebSocket-beskeder. Ingen <code>cookies</code>, <code>webRequest</code>, <code>debugger</code>, <code>tabs</code> eller <code>clipboardWrite</code>-tilladelser.</td>
              </tr>
              <tr>
                <td><code>host_permissions</code></td>
                <td><code>["http://*/*", "https://*/*"]</code></td>
                <td>Nødvendig for at udviklere kan fejlfinde vilkårlige lokale porte og interne staging-domæner uden at geninstallere udvidelsen. Håndhæves fail-closed i kode af <code>allowedSites.js</code> og kan yderligere indsnævres i eget enterprise-build eller i <code>chrome://extensions</code> → Webstedsadgang.</td>
              </tr>
              <tr>
                <td><code>content_scripts</code></td>
                <td><code>run_at: "document_start"</code>, <code>all_frames: true</code></td>
                <td>Gør det muligt at fange tidlige WebSocket-handshakes (inkl. iframes) på <em>tilladte</em> sider, før applikationens egen kode opretter socket-forbindelsen. På ikke-tilladte sider afslutter <code>content.js</code> straks uden at injicere <code>injected.js</code>.</td>
              </tr>
              <tr>
                <td><code>web_accessible_resources</code></td>
                <td><code>injected.js</code>, <code>icons/**/*</code>, <code>i18n-key-mapping.json</code></td>
                <td>Kræves af Chrome/Edge MV3 for at indlæse side-proxyen i MAIN-verdenen på tilladte sider samt lokal i18n-nøglemapping. Ingen brugerdata eller følsomme nøgler findes i disse statiske filer.</td>
              </tr>
              <tr>
                <td><code>content_security_policy</code></td>
                <td><code>script-src 'self'; object-src 'self'</code></td>
                <td>Forbyder på browsermotorniveau enhver inline-script-eksekvering, <code>eval()</code>, <code>new Function()</code>, <code>data:</code>-scripts og eksterne script-domæner på alle udvidelsessider.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>4. Komplet oversigt over hukommelse (RAM) &amp; lokal lagring (Disk)</h2>
        <p>
          For miljøer med strenge krav til dataklassifikation og oprydning dokumenterer vi her samtlige steder, hvor
          data opholder sig midlertidigt i RAM eller gemmes lokalt i brugerens browserprofil:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Lagringssted / Nøgle</th>
                <th>Medie</th>
                <th>Indhold &amp; dataklassifikation</th>
                <th>Beskyttelse &amp; sletning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>background.js</code> event-buffer</td>
                <td>Kun flygtig RAM</td>
                <td>Opsnappede WebSocket-hændelser for aktivt overvågede, tilladte faner.</td>
                <td>Hårdt loft på <code>10.000</code> hændelser; isoleret pr. <code>tabId</code>; slettes øjeblikkeligt ved <code>chrome.tabs.onRemoved</code> eller ved klik på Ryd. Skrives aldrig til disk.</td>
              </tr>
              <tr>
                <td>DevTools React-tilstand</td>
                <td>Kun flygtig RAM</td>
                <td>Visning af beskeder, korrelationsindeks, diffs, metrikker, skema-AST og breakpoints.</td>
                <td>Lever udelukkende mens DevTools-panelet er åbent; nulstilles ved lukning af panelet eller klik på Ryd. <code>WeakMap</code>-cache i gruppering forhindrer hukommelseslækager.</td>
              </tr>
              <tr>
                <td><code>chrome.storage.local</code>:<br /><code>websocket-proxy-enabled</code></td>
                <td>Lokal disk (profil)</td>
                <td>Boolean (<code>false</code> som standard).</td>
                <td>Indeholder ingen brugerdata. Nul cloud-synkronisering (bruger <code>local</code>, ikke <code>sync</code>).</td>
              </tr>
              <tr>
                <td><code>chrome.storage.local</code>:<br /><code>websocket-allowed-sites</code></td>
                <td>Lokal disk (profil)</td>
                <td>Liste af værts-/portmønstre du selv har tilladt (<code>[]</code> som standard).</td>
                <td>Kan fjernes enkeltvis med 1 klik i popup'en. Indeholder ingen beskedindhold eller tokens.</td>
              </tr>
              <tr>
                <td><code>localStorage</code>:<br /><code>websocket-connection-history</code></td>
                <td>Lokal disk (profil)</td>
                <td>Op til 3 seneste manuelle <code>ws://</code>/<code>wss://</code>-URL'er.</td>
                <td><code>wsHistoryService.sanitizeUrlForStorage()</code> fjerner automatisk <code>user:pass@</code> samt 20+ følsomme query-parametre (<code>token</code>, <code>jwt</code>, <code>api_key</code>, <code>secret</code>, <code>password</code>, <code>sid</code> m.fl.) før skrivning.</td>
              </tr>
              <tr>
                <td><code>localStorage</code>:<br /><code>websocket-favorites</code></td>
                <td>Lokal disk (profil)</td>
                <td>Kun beskeder du eksplicit stjernemarkerer som favoritter.</td>
                <td>100% opt-in (intet gemmes automatisk); kan slettes øjeblikkeligt enkeltvis. Stjernemarkér ikke hemmelige produktions-tokens.</td>
              </tr>
              <tr>
                <td><code>localStorage</code>:<br /><code>websocket-message-layout</code> &amp; sprog</td>
                <td>Lokal disk (profil)</td>
                <td>Kun UI-strenge (<code>"vertical"</code>/<code>"horizontal"</code> og 2-bogstavs sprogkode).</td>
                <td>Ingen trafik, ingen søgeord og ingen URL'er gemmes her.</td>
              </tr>
              <tr>
                <td>Brugerinitieret eksport (JSON / MD)</td>
                <td>Lokal fil (Downloads)</td>
                <td>Kun når brugeren aktivt klikker Eksportér i optage-/eksportpanelet.</td>
                <td>Automatisk redaktion (<code>sanitizer.js</code>) er <strong>TIL som standard</strong> og maskerer JWT'er, Bearer-headere, API-nøgler, følsomme JSON-nøgler og URL-tokens.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>5. Den oprindelige v2.0.0-sikkerhedsaudit — Alle 8 fund &amp; rettelser</h2>
        <p>
          Før udgivelsen af <code>v2.0.0</code> gennemførte vi en fuld linje-for-linje sikkerhedsgennemgang af den
          oprindelige kodebase og identificerede 8 konkrete svagheder på tværs af sideinjektion, meddelelseskanaler,
          hukommelsesstyring og URL-lagring. Samtlige 8 fund er rettet permanent i commit <code>afb6d3e</code> og låst
          fast med automatiserede regressionstests:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>ID &amp; Alvor</th>
                <th>Fund (før v2.0.0 hærdning)</th>
                <th>Implementeret permanent rettelse</th>
                <th>Status &amp; Testbevis</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>CRIT-01</strong><br /><span class="sec-badge sec-badge-crit">Kritisk</span></td>
                <td>Uautentificeret <code>window.addEventListener("message")</code> i <code>injected.js</code> uden kontrol af <code>event.source</code> eller <code>event.origin</code>. En cross-origin iframe kunne blokere trafik eller oprette sockets.</td>
                <td>Erstattet med privat 128-bit token-autentificeret <code>MessageChannel</code>; <code>window</code>-lytter registreres slet ikke i MessageChannel-tilstand. Fallback kræver <code>event.source === window</code> og eksakt <code>event.origin</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Rettet</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>CRIT-02</strong><br /><span class="sec-badge sec-badge-crit">Kritisk</span></td>
                <td>Alle opsnappede WebSocket-beskeder blev sendt via <code>window.postMessage(..., "*")</code>, så tredjepartsscripts på samme side kunne aflytte trafikken.</td>
                <td>Samtlige events og batches transporteres udelukkende over den private <code>MessagePort</code>. Nul WebSocket-payloads berører <code>window.postMessage</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Rettet</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>CRIT-03</strong><br /><span class="sec-badge sec-badge-crit">Kritisk</span></td>
                <td>Globale <code>window.websocketProxyDebug</code> og <code>ws._proxyControl</code> gav ethvert script på siden adgang til aktive sockets og deres <code>originalSend</code>.</td>
                <td>Begge globale debug-objekter er fjernet fuldstændigt fra <code>injected.js</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Rettet</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>HIGH-01</strong><br /><span class="sec-badge sec-badge-high">Høj</span></td>
                <td>Udvidelsen var slået TIL som standard på alle <code>http://*/*</code> og <code>https://*/*</code> sider — også uden åben DevTools.</td>
                <td>Standardtilstand ændret til <strong>FRA</strong> (fail-closed) med tom <strong>Tilladte sider</strong>-liste og streng værts-/port-/wildcard-matching.</td>
                <td><span class="sec-badge sec-badge-fixed">Rettet</span><br /><code>allowedSites.test.js</code></td>
              </tr>
              <tr>
                <td><strong>HIGH-02</strong><br /><span class="sec-badge sec-badge-high">Høj</span></td>
                <td>Ubegrænset RAM-lagring i <code>background.js</code>, manglende sletning ved lukning af faner og et 15s keep-alive ping, der holdt service workeren vågen.</td>
                <td>Tilføjet <code>chrome.tabs.onRemoved</code>-oprydning, loft på <code>10.000</code> events (ringbuffer) og fjernet det ubetingede 15s side-ping.</td>
                <td><span class="sec-badge sec-badge-fixed">Rettet</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>MED-01</strong><br /><span class="sec-badge sec-badge-med">Mellem</span></td>
                <td><code>get-existing-data</code> og <code>forwardToDevTools</code> filtrerede ikke på <code>tabId</code> på serversiden, og content scripts blev ikke blokeret fra kontrolkommandoer.</td>
                <td>Streng <code>tabId</code>-filtrering i <code>background.js</code> samt eksplicit afvisning af privilegerede kommandoer når <code>sender.tab</code> er sat.</td>
                <td><span class="sec-badge sec-badge-fixed">Rettet</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>MED-02</strong><br /><span class="sec-badge sec-badge-med">Mellem</span></td>
                <td>Manuelle WebSocket-URL'er (ofte med query-tokens) blev gemt ufiltreret i <code>localStorage</code>.</td>
                <td><code>sanitizeUrlForStorage()</code> fjerner <code>user:pass@</code> og følsomme query-parametre før lagring.</td>
                <td><span class="sec-badge sec-badge-fixed">Rettet</span><br /><code>securityHardening.test.js</code></td>
              </tr>
              <tr>
                <td><strong>LOW-01</strong><br /><span class="sec-badge sec-badge-low">Lav</span></td>
                <td>Fuld URL inkl. query-parametre blev udskrevet via <code>console.log</code> ved SPA-navigation.</td>
                <td><code>console.log</code> af URL-ændringer er fjernet fuldstændigt fra <code>injected.js</code>.</td>
                <td><span class="sec-badge sec-badge-fixed">Rettet</span><br /><code>injected.js</code></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>6. Sikkerhedsgarantier på tværs af alle 21 funktioner (v1.0.0 – v2.9.0)</h2>
        <p>
          Hver eneste ny funktion fra <code>v2.1.0</code> til <code>v2.9.0</code> samt alle 11 oprindelige
          <code>v1.0.0</code>-funktioner er designet med sin egen trusselsmodel, sikkerhedsgrænse og automatiserede
          testpakke. Klik på en funktion for at læse dens fulde risikovurdering og sikkerhedsbevis:
        </p>
        <div class="sec-table-wrap">
          <table class="sec-table">
            <thead>
              <tr>
                <th>Version &amp; Funktion</th>
                <th>Primær teoretisk risiko</th>
                <th>Dokumenteret sikkerhedsgaranti i koden</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/realtime-monitoring-connections">Realtidsovervågning</a> &amp; <a href="/features/traffic-control-blocking">Blokering</a></td>
                <td>Cross-tab lækage, RAM-vækst eller forfalsket blokering fra fremmede iframes.</td>
                <td>Privat <code>MessageChannel</code>, <code>tabId</code>-isolation, 10.000-loft, <code>chrome.tabs.onRemoved</code>, circuit breaker og auto-nulstilling ved DevTools-lukning.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/json-object-tree">JSON-træ</a>, <a href="/features/message-filtering-search">Regex-filter</a> &amp; <a href="/features/json-message-grouping">Gruppering</a></td>
                <td>XSS ved visning, stack overflow på dybt JSON, regex-crash eller hukommelseslækage.</td>
                <td>Kun native <code>JSON.parse()</code> (<code>depth &gt; 20</code> stop), nul <code>innerHTML</code>/<code>eval</code>, fejlsikker regex <code>try/catch</code> og <code>WeakMap</code>-cache.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/favorites-quick-replay">Favoritter</a>, <a href="/features/floating-message-simulator">Simulator</a>, <a href="/features/manual-websocket-connect">Manuel WS</a> &amp; <a href="/features/system-events-simulation">Systemhændelser</a></td>
                <td>Forfalskede send/luk-kommandoer fra websider, URL-token-lækage eller hængende lukninger.</td>
                <td>Alle kontrolkommandoer i <code>privilegedTypes</code> (blokeret for content scripts), privat <code>MessagePort</code>, automatisk URL-rensning, streng <code>ws:/wss:</code>-tjek, isoleret callback-fejlhåndtering og 5s failsafe.</td>
              </tr>
              <tr>
                <td><code>v1.0.0</code> · <a href="/features/schemaless-protobuf-decoding">Skemaløs Protobuf</a> &amp; <a href="/features/multi-language-support">Lokal i18n</a></td>
                <td>CPU-frys på vilkårlig binær trafik eller eksterne oversættelses-CDN'er.</td>
                <td>4-dobbelt budget (<code>MAX_PROTOBUF_DEPTH=5</code>, <code>64 KB</code>/felt, <code>20.000</code> noder, <code>20 ms</code>, <code>100 KB</code> preview); 100% lokalt bundlet i18n via <code>textContent</code>.</td>
              </tr>
              <tr>
                <td><code>v2.0.0</code> · <a href="/features/allowed-sites-monitoring">Tilladte Sider &amp; Fail-Closed</a></td>
                <td>Utilsigtet overvågning af følsomme sider ved brede host-tilladelser.</td>
                <td>Slået FRA som standard + tom allowlist + eksakt port- og wildcard-validering i <code>allowedSites.js</code>.</td>
              </tr>
              <tr>
                <td><code>v2.1.0</code> · <a href="/features/request-response-correlation">Korrelation &amp; RTT</a></td>
                <td>Prototype-forurening via sti-udtryk (<code>__proto__</code>), timer-lækager eller ubegrænset RAM.</td>
                <td>Blokerer <code>__proto__</code>/<code>constructor</code>/<code>prototype</code>, håndhæver <code>MAX_PATH_DEPTH</code> &amp; <code>MAX_PARSE_BYTES</code>, nul timere (doven timeout-beregning) og FIFO-loft.</td>
              </tr>
              <tr>
                <td><code>v2.2.0</code> · <a href="/features/json-state-diffing">JSON State Diffing</a></td>
                <td>XSS ved visning af diff-værdier eller mutation af live beskeder.</td>
                <td>100% skrivebeskyttet i DevTools-RAM, escapede React-tekstnoder, ren RFC 6902 Patch-eksport uden side-påvirkning.</td>
              </tr>
              <tr>
                <td><code>v2.3.0</code> · <a href="/features/heartbeat-folding-close-codes">Heartbeat Folding &amp; Close-Codes</a></td>
                <td>Utilsigtet bortfiltrering af rigtige beskeder eller CPU-overhead.</td>
                <td>Ren UI-gruppering i DevTools (rører aldrig trafikken) + statisk RFC 6455 opslagstabel uden eksterne opslag.</td>
              </tr>
              <tr>
                <td><code>v2.4.0</code> · <a href="/features/protocol-aware-decoders">Protokol-bevidste Dekodere</a></td>
                <td>MessagePack/CBOR 2^31-allokeringsangreb, Gzip-dekompressionsbomber eller prototype-forurening.</td>
                <td>Validerer array-/map-længder mod resterende bytes før allokering, afbryder Gzip-bomber ved fast byte-loft og neutraliserer farlige objektnøgler (<code>decoders.test.js</code>).</td>
              </tr>
              <tr>
                <td><code>v2.5.0</code> · <a href="/features/live-breakpoints-rewrite-rules">Live Breakpoints &amp; Omskrivning</a></td>
                <td>Fastlåste sockets, forfalskede regler fra websider eller glemte omskrivninger.</td>
                <td>Regler leveres kun over privat <code>MessageChannel</code> (blokeret for content scripts), hård 30-sekunders auto-release failsafe og øjeblikkelig nulstilling ved DevTools-lukning.</td>
              </tr>
              <tr>
                <td><code>v2.6.0</code> · <a href="/features/chaos-fault-injection">WebSocket Chaos &amp; Fejlinjektion</a></td>
                <td>Ukontrollerede forsinkelser/timer-storme eller glemt fejl-tilstand på aktiv fane.</td>
                <td><code>clampChaosConfig()</code> låser alle parametre til sikre intervaller; <code>reset-proxy-state</code> deaktiverer chaos og zombie-mode automatisk ved DevTools-lukning (<code>chaosProfiles.test.js</code>).</td>
              </tr>
              <tr>
                <td><code>v2.7.0</code> · <a href="/features/duplicate-connection-metrics">Duplikat-detektor &amp; Metrikker</a></td>
                <td>Tredjeparts graf-biblioteker med XSS/supply-chain risiko eller RAM-vækst.</td>
                <td>Fast rullende tidsvindue i RAM og 100% ren, afhængighedsfri SVG-sparkline uden eksterne chart-pakker.</td>
              </tr>
              <tr>
                <td><code>v2.8.0</code> · <a href="/features/record-sanitize-offline-replay">Optag, Rens &amp; Offline Afspilning</a></td>
                <td>Lækage af tokens i delte logfiler, ondsindede importfiler eller utilsigtede server-skrivninger ved replay.</td>
                <td>Automatisk redaktion af JWT/Bearer/API-nøgler/URL-tokens <strong>TIL som standard</strong>; streng import-validering; offline replay afspiller <strong>kun indgående rammer som standard</strong> (nul server-skrivning uden eksplicit valg).</td>
              </tr>
              <tr>
                <td><code>v2.9.0</code> · <a href="/features/schema-inference-drift-alerts">Skema-inferens &amp; Drift</a></td>
                <td>Lækage af følsomme værdier i genereret TypeScript eller kodeinjektion via ondsindede JSON-nøgler.</td>
                <td>Ekstraherer <strong>udelukkende strukturelle typer</strong> (aldrig rå runtime-værdier), escap'er/citerer farlige TS-nøgler sikkert og blokerer prototype-forurening (<code>schemaInference.test.js</code>).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="sec-section">
        <h2>7. Browser-paritet: Hvorfor sikkerhedsgrænsen svarer til Chrome &amp; Edge</h2>
        <p>
          En almindelig Chrome- eller Edge-browser med indbygget <strong>DevTools (F12 → Netværk → WS &amp; Console)</strong>
          giver allerede den lokale bruger adgang til at læse alle dekrypterede WebSocket-beskeder i RAM, gemme dem som
          HAR-filer på disken og køre JavaScript, der sender, blokerer eller lukker sidens WebSockets.
          <strong>WebSocket Værktøj</strong> omgår hverken TLS, browserens sandbox eller operativsystemets sikkerhed:
          den opererer inden for den eksakt samme lokale grænse, forbliver helt inaktiv på ikke-tilladte sider og
          beskytter bedre mod utilsigtet token-lækage ved eksport end indbygget HAR-eksport.
        </p>
        <p>
          Læs vores dedikerede side med fuld punkt-for-punkt sammenligning her:
          <a href="/browser-parity"><strong>Browser-paritet: Hvorfor WebSocket Værktøj er lige så sikker som en almindelig browser →</strong></a>
        </p>
      </section>

      <section class="sec-section">
        <h2>8. Ærlige restrisici &amp; Driftsprocedure (SOP) for hemmelige / air-gapped miljøer</h2>
        <p>
          En troværdig sikkerhedsrapport skjuler ikke restrisici. Selvom kodebasen er hærdet, bør sikkerhedsansvarlige i
          private, forsvars-, finans- eller klassificerede miljøer være opmærksomme på følgende 6 strukturelle forhold:
        </p>
        <ul class="sec-checklist">
          <li><strong>1. Brede manifest-tilladelser som standard:</strong> <code>src/manifest.json</code> deklarerer <code>http://*/*</code> og <code>https://*/*</code> for at understøtte vilkårlige lokale porte og udviklingsdomæner. Selvom koden fejler lukket (FRA som standard), bør lukkede miljøer overveje at bygge en intern udgave med indsnævrede domæner i manifestet — eller låse adgangen via <code>chrome://extensions</code> → <em>Webstedsadgang</em>.</li>
          <li><strong>2. Brugerinitieret lokal disklagring:</strong> Mens live trafik kun ligger i RAM, skrives stjernemarkerede <em>Favoritter</em> ukomprimeret/ukrypteret i browserprofilens <code>localStorage</code>, og <em>Tilladte sider</em>-værtsnavne ligger i <code>chrome.storage.local</code>. Gem aldrig klassificerede payloads som favoritter, og vær opmærksom på at regex-redaktion i eksport ikke kan kende domænespecifikke hemmeligheder (navne, interne koder, koordinater) — gennemgå altid eksporterede filer manuelt.</li>
          <li><strong>3. OS swap, dvale og crash dumps:</strong> Under aktiv overvågning af en tilladt fane ligger dekrypterede rammer i klartekst i RAM (ligesom i sidens egen hukommelse og Chrome DevTools). Sørg for fuld disk-kryptering (BitLocker/LUKS) og slå automatiske browser-nedbrudsrapporter fra på følsomme maskiner.</li>
          <li><strong>4. Extension-fingerprinting via <code>web_accessible_resources</code>:</strong> En besøgt webside kan teoretisk teste, om en statisk ressource under <code>chrome-extension://&lt;id&gt;/...</code> eksisterer for at opdage, at udvidelsen er installeret (siden kan dog <em>aldrig</em> læse data eller udløse kommandoer). Indsnævring af <code>matches</code> i manifestet eliminerer dette helt.</li>
          <li><strong>5. Forsyningskæde &amp; automatiske opdateringer:</strong> Installér aldrig en udvidelse med automatiske offentlige store-opdateringer på en klassificeret arbejdsstation. Revidér et specifikt git-commit, kør <code>npm test</code> og <code>npm audit --omit=dev</code>, byg offline fra kildekoden (<code>pnpm install --frozen-lockfile &amp;&amp; pnpm run build</code>) og lås denne build-version internt.</li>
          <li><strong>6. Aktive testfunktioner på tilladte værter:</strong> Simulator, breakpoints, omskrivningsregler, blokering og chaos kan ændre eller droppe trafik på en tilladt fane. Fjern altid produktions- eller driftskritiske værter fra <em>Tilladte sider</em> og slå hovedafbryderen FRA straks efter afsluttet fejlfinding.</li>
        </ul>
      </section>

      <section class="sec-section">
        <h2>9. Automatiseret testdækning (23 testsuiter · 80 / 80 bestået)</h2>
        <p>
          Sikkerhedsgarantierne er ikke kun dokumentation — de håndhæves automatisk ved hver ændring i kodebasen af
          Node.js' indbyggede testrunner (<code>node --test</code>):
        </p>
        <div class="sec-arch-grid">
          <div class="sec-arch-card">
            <h3>Kerne-sikkerhed &amp; isolation</h3>
            <p>
              <code>securityHardening.test.js</code>, <code>allowedSites.test.js</code>,
              <code>controlRouting.test.js</code>, <code>navigationLifecycle.test.js</code> og
              <code>manifestMetadata.test.js</code> verificerer MessageChannel-håndtryk, cross-origin afvisning,
              fjernede globale hooks, <code>tabId</code>-isolation, RAM-sletning og fail-closed allowlist.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Dekoder-sikkerhed &amp; DoS-lofter</h3>
            <p>
              <code>protobufDecodeBounds.test.js</code>, <code>decoders.test.js</code>,
              <code>jsonObjectUtils.test.js</code>, <code>filterUtils.test.js</code> og
              <code>messageGrouping.test.js</code> beviser modstand mod Gzip-bomber, 2^31 MessagePack-allokeringer,
              dyb JSON-rekursion og binær Protobuf-CPU-udsultning.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Avancerede v2.1–v2.9 sikkerhedsgrænser</h3>
            <p>
              <code>correlationEngine.test.js</code>, <code>jsonDiff.test.js</code>,
              <code>heartbeatAndCloseCodes.test.js</code>, <code>interceptRules.test.js</code>,
              <code>chaosProfiles.test.js</code>, <code>metricsTracker.test.js</code>,
              <code>sessionExportReplay.test.js</code> og <code>schemaInference.test.js</code> sikrer redaktion,
              parameter-clamping, auto-release og beskyttelse mod prototype-forurening samt TS-kodeinjektion.
            </p>
          </div>
          <div class="sec-arch-card">
            <h3>Stabilitet, lukning &amp; dokumentation</h3>
            <p>
              <code>closeConnection.test.js</code>, <code>injectedCallbackErrors.test.js</code>,
              <code>popupImports.test.js</code>, <code>websiteI18n.test.js</code> og <code>sitemap.test.js</code>
              verificerer 5s lukke-failsafe, isoleret fejlhåndtering, alle 4 sprog (DA/EN/DE/FR) og XML-sitemap.
            </p>
          </div>
        </div>
      </section>

      <section class="sec-section">
        <h2>10. Verificér det selv (Reproducerbar kontrol på under 60 sekunder)</h2>
        <p>
          Du behøver aldrig stole blindt på en sikkerhedsrapport. Hele projektet er open source under MIT-licens, og
          enhver udvikler eller sikkerhedsrevisor kan efterprøve alle påstande lokalt:
        </p>
        <pre class="sec-code"># 1. Klon repoet og kør samtlige 80 automatiserede tests (inkl. sikkerhed, allowlist &amp; DoS-tests)
git clone https://github.com/MathiasSchjoedt-Bavngaard/Websocket.git
cd Websocket
npm ci
npm test
# Forventet resultat: 80 tests, 80 pass, 0 fail

# 2. Kontrollér produktionsafhængigheder for kendte sårbarheder
npm audit --omit=dev
# Forventet resultat: found 0 vulnerabilities

# 3. Scan hele src/ for farlige DOM-sinks, dynamisk kodeudførelse og eksterne netværkskald
grep -rnE "dangerouslySetInnerHTML|innerHTML|outerHTML|document\.write|\beval\(|new Function|fetch\(|XMLHttpRequest|sendBeacon|https?://|wss?://" src/
# Forventet resultat: Kun SVG-namespaces, lokal chrome.runtime.getURL()-i18n og statiske metadata-URL'er

# 4. Byg udvidelsen rent fra kildekoden offline
npm run build</pre>

        <div class="sec-links-row">
          <a class="sec-link-pill" href="/browser-parity">Læs Browser-paritet →</a>
          <a class="sec-link-pill" href="/features">Alle 21 funktions-sikkerhedsbeviser →</a>
          <a class="sec-link-pill" href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/commit/afb6d3e"
            target="_blank" rel="noopener noreferrer">Hærdnings-commit (afb6d3e) ↗</a>
          <a class="sec-link-pill"
            href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/blob/main/test/securityHardening.test.js"
            target="_blank" rel="noopener noreferrer">securityHardening.test.js ↗</a>
          <a class="sec-link-pill"
            href="https://github.com/MathiasSchjoedt-Bavngaard/Websocket/blob/main/src/manifest.json" target="_blank"
            rel="noopener noreferrer">manifest.json ↗</a>
        </div>
      </section>`;
