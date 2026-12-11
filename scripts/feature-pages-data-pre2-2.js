// 4-language (DA / EN / DE / FR) documentation & security proofs for Pre-v2.0.0 Features #07-#11 (v1.0.0) + v2.0.0 Security.

export const PRE2_FEATURES_2 = [
  {
    slug: "manual-websocket-connect",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #07",
    langs: {
      da: {
        title: "Manuelle WebSocket-forbindelser & Renset Historik",
        shortDesc: "Opret testforbindelser direkte fra DevTools med streng ws:// og wss:// validering og lokal historik over de 3 seneste værter — renset for tokens og adgangskoder.",
        safeBadge: "✓ Automatisk token-rensning",
        eyebrow: "Før v2.0.0 · Funktion #07 · Manuel forbindelse · Renset URL-historik",
        subtitle: "Forbind direkte til enhver <code>ws://</code> eller <code>wss://</code> testserver fra DevTools uden at skrive klientkode, komplet med hurtig genforbindelse fra din rensede 3-post-historik.",
        cards: [
          {
            h: "Direkte ws:// & wss:// testforbindelse",
            p: "<code>ManualConnectModal.jsx</code> validerer protokollen (kun <code>ws:</code>/<code>wss:</code>), opretter forbindelsen gennem den aktive sidekontekst og viser den straks i forbindelseslisten.",
          },
          {
            h: "Kompakt & renset 3-post-historik",
            p: "<code>wsHistoryService.js</code> gemmer maksimalt 3 nylige forbindelser (<code>maxRecords = 3</code>) med brugstæller og 1-klik sletning — og fjerner følsomme parametre før lagring.",
          },
        ],
        risks: [
          "<strong>Lækage af tokens i URL-historik:</strong> Hvis en manuel URL som <code>wss://api.eksempel.dk/ws?token=abc&amp;api_key=xyz</code> eller <code>wss://user:pass@host</code> blev gemt uændret i <code>localStorage</code>, ville hemmeligheder ende på disken.",
          "<strong>Forfalsket <code>create-manual-websocket</code> fra websider:</strong> En fremmed iframe må ikke kunne tvinge udvidelsen til at åbne vilkårlige sockets (SSRF / port-scanning).",
          "<strong>Ugyldige URL-skemaer:</strong> Skemaer som <code>javascript:</code> eller <code>file://</code> må aldrig accepteres.",
        ],
        safeIntro: "Både URL-lagring og forbindelsesoprettelse er hærdet i <code>src/utils/wsHistoryService.js</code>, <code>ManualConnectModal.jsx</code> og <code>background.js</code>:",
        reasons: [
          { h: "1. Automatisk fjernelse af tokens &amp; adgangskoder", p: "<code>sanitizeUrlForStorage()</code> sletter <code>user:pass@</code> og 20+ følsomme query-parametre (<code>token</code>, <code>access_token</code>, <code>api_key</code>, <code>jwt</code>, <code>secret</code>, <code>password</code>, <code>sid</code> m.fl.) før lagring." },
          { h: "2. Kun via privat <code>MessageChannel</code> &amp; blokeret for content scripts", p: "<code>create-manual-websocket</code> ligger i <code>background.js</code>'s <code>privilegedTypes</code> og leveres kun over den 128-bit autentificerede <code>MessagePort</code>." },
          { h: "3. Streng <code>ws:</code> / <code>wss:</code> protokolvalidering", p: "<code>isValidWsUrl()</code> parser URL'en med native <code>new URL()</code> og afviser alt andet end <code>ws:</code> og <code>wss:</code>." },
          { h: "4. Maksimalt 3 poster &amp; 1-klik sletning", p: "Historikken er hårdt begrænset til 3 poster (kun lokalt i browseren, nul cloud-sync) og kan ryddes øjeblikkeligt." },
        ],
      },
      en: {
        title: "Manual WebSocket Connections & Sanitized History",
        shortDesc: "Open test sockets directly from DevTools with strict ws:// and wss:// validation and a 3-item recent history automatically stripped of credentials and tokens.",
        safeBadge: "✓ Auto Credential Stripping",
        eyebrow: "Pre-v2.0.0 · Feature #07 · Manual Connect · Sanitized URL History",
        subtitle: "Connect directly to any <code>ws://</code> or <code>wss://</code> endpoint straight from DevTools without writing client code, backed by a compact 3-item history stripped of secrets.",
        cards: [
          {
            h: "Direct ws:// & wss:// Test Connections",
            p: "<code>ManualConnectModal.jsx</code> validates the URL protocol (strictly <code>ws:</code>/<code>wss:</code>), opens the connection inside the active tab context, and displays it immediately in the inspector.",
          },
          {
            h: "Compact 3-Record Sanitized History",
            p: "<code>wsHistoryService.js</code> remembers at most 3 recent hosts (<code>maxRecords = 3</code>) with usage count and 1-click deletion, stripping credentials before writing to storage.",
          },
        ],
        risks: [
          "<strong>Credential Leakage in URL History:</strong> Persisting manual URLs such as <code>wss://host/ws?token=abc</code> or <code>wss://user:pass@host</code> verbatim to <code>localStorage</code> could leave secrets on disk.",
          "<strong>Spoofed <code>create-manual-websocket</code> from Web Pages:</strong> A malicious iframe must never be able to open arbitrary sockets for local port probing.",
          "<strong>Unsafe URL Schemes:</strong> Non-WebSocket schemes (<code>javascript:</code>, <code>file:</code>) must be strictly rejected.",
        ],
        safeIntro: "URL sanitization and socket creation are locked down across <code>wsHistoryService.js</code>, <code>ManualConnectModal.jsx</code>, and <code>background.js</code>:",
        reasons: [
          { h: "1. Automatic Token &amp; Password Stripping", p: "<code>sanitizeUrlForStorage()</code> strips <code>user:pass@</code> and 20+ sensitive query keys (<code>token</code>, <code>access_token</code>, <code>api_key</code>, <code>jwt</code>, <code>secret</code>, <code>password</code>, <code>sid</code>, etc.) before saving." },
          { h: "2. Private <code>MessageChannel</code> &amp; Content-Script Rejection", p: "<code>create-manual-websocket</code> is in <code>privilegedTypes</code> in <code>background.js</code> and travels exclusively over the 128-bit authenticated <code>MessagePort</code>." },
          { h: "3. Strict <code>ws:</code> / <code>wss:</code> Validation", p: "<code>isValidWsUrl()</code> parses with native <code>new URL()</code> and rejects every non-WebSocket protocol." },
          { h: "4. Hard 3-Item Cap &amp; Local-Only Storage", p: "Never exceeds 3 local entries, supports instant deletion, and performs zero cloud sync." },
        ],
      },
      de: {
        title: "Manuelle WebSocket-Verbindungen & Bereinigte Historie",
        shortDesc: "Öffnen Sie Test-Sockets direkt aus DevTools mit strikter ws://- & wss://-Prüfung und 3-Einträge-Historie ohne Zugangsdaten oder Tokens.",
        safeBadge: "✓ Automatische Token-Bereinigung",
        eyebrow: "Vor v2.0.0 · Funktion #07 · Manuelle Verbindung · Bereinigte Historie",
        subtitle: "Verbinden Sie sich direkt aus DevTools mit jedem <code>ws://</code>- oder <code>wss://</code>-Endpunkt — mit strikter Protokollprüfung und automatisch bereinigter 3-Einträge-Historie.",
        cards: [
          {
            h: "Direkte ws://- & wss://-Testverbindungen",
            p: "<code>ManualConnectModal.jsx</code> prüft das Protokoll (nur <code>ws:</code>/<code>wss:</code>) und öffnet die Verbindung direkt im aktiven Tab-Kontext.",
          },
          {
            h: "Kompakte 3-Einträge-Historie",
            p: "<code>wsHistoryService.js</code> speichert maximal 3 Hosts (<code>maxRecords = 3</code>) mit 1-Klick-Löschung und entfernt zuvor alle sensiblen Parameter.",
          },
        ],
        risks: [
          "<strong>Token-Leck in der URL-Historie:</strong> Unbereinigte URLs mit <code>?token=...</code> oder <code>user:pass@</code> im <code>localStorage</code> könnten Zugangsdaten offenlegen.",
          "<strong>Gefälschte Verbindungsbefehle:</strong> Fremde Iframes dürfen niemals <code>create-manual-websocket</code> auslösen.",
          "<strong>Unsichere URL-Schemata:</strong> Schemata wie <code>javascript:</code> oder <code>file:</code> müssen abgewiesen werden.",
        ],
        safeIntro: "URL-Bereinigung und Verbindungsaufbau sind in <code>wsHistoryService.js</code> und <code>background.js</code> abgesichert:",
        reasons: [
          { h: "1. Automatische Entfernung von Tokens &amp; Passwörtern", p: "<code>sanitizeUrlForStorage()</code> entfernt <code>user:pass@</code> und sensible Query-Parameter (<code>token</code>, <code>api_key</code>, <code>jwt</code>, <code>secret</code>, <code>password</code> usw.) vor dem Speichern." },
          { h: "2. Privater <code>MessageChannel</code> &amp; Content-Script-Sperre", p: "<code>create-manual-websocket</code> ist für Content Scripts gesperrt und läuft nur über den token-geschützten <code>MessagePort</code>." },
          { h: "3. Strikte <code>ws:</code>/<code>wss:</code>-Prüfung", p: "<code>isValidWsUrl()</code> erlaubt ausschließlich gültige WebSocket-URLs." },
          { h: "4. Maximal 3 Einträge &amp; kein Cloud-Sync", p: "Harte Obergrenze von 3 lokalen Einträgen, jederzeit sofort löschbar." },
        ],
      },
      fr: {
        title: "Connexions WebSocket Manuelles & Historique Nettoyé",
        shortDesc: "Ouvrez des sockets de test depuis DevTools avec validation stricte ws:// / wss:// et historique limité à 3 hôtes automatiquement purgé des jetons et mots de passe.",
        safeBadge: "✓ Nettoyage auto des jetons",
        eyebrow: "Avant v2.0.0 · Fonction #07 · Connexion manuelle · Historique nettoyé",
        subtitle: "Connectez-vous directement à tout serveur <code>ws://</code> ou <code>wss://</code> depuis DevTools sans écrire de code client, avec un historique local de 3 entrées nettoyé de tout secret.",
        cards: [
          {
            h: "Connexion directe ws:// & wss://",
            p: "<code>ManualConnectModal.jsx</code> valide le protocole (uniquement <code>ws:</code>/<code>wss:</code>) et ouvre le socket dans l'onglet actif.",
          },
          {
            h: "Historique compact à 3 entrées",
            p: "<code>wsHistoryService.js</code> conserve au maximum 3 hôtes récents (<code>maxRecords = 3</code>) avec suppression en 1 clic après nettoyage des paramètres sensibles.",
          },
        ],
        risks: [
          "<strong>Fuite de jetons dans l'historique :</strong> Enregistrer <code>?token=...</code> ou <code>user:pass@</code> tel quel dans <code>localStorage</code> laisserait des secrets sur le disque.",
          "<strong>Commandes falsifiées par une page :</strong> Une iframe ne doit jamais pouvoir déclencher <code>create-manual-websocket</code>.",
          "<strong>Schémas URL dangereux :</strong> Les schémas autres que WebSocket doivent être rejetés.",
        ],
        safeIntro: "Le nettoyage d'URL et l'ouverture de sockets sont durcis dans <code>wsHistoryService.js</code> et <code>background.js</code> :",
        reasons: [
          { h: "1. Suppression automatique des identifiants et jetons", p: "<code>sanitizeUrlForStorage()</code> efface <code>user:pass@</code> et plus de 20 paramètres sensibles (<code>token</code>, <code>api_key</code>, <code>jwt</code>, <code>secret</code>, <code>password</code>, etc.) avant écriture." },
          { h: "2. <code>MessageChannel</code> privé &amp; refus des Content Scripts", p: "<code>create-manual-websocket</code> est dans <code>privilegedTypes</code> et transite uniquement par le <code>MessagePort</code> authentifié." },
          { h: "3. Validation stricte <code>ws:</code> / <code>wss:</code>", p: "<code>isValidWsUrl()</code> rejette tout autre protocole via <code>new URL()</code>." },
          { h: "4. Plafond à 3 entrées &amp; stockage local pur", p: "Limité à 3 entrées locales, effaçables en 1 clic, zéro synchronisation cloud." },
        ],
      },
    },
  },
  {
    slug: "traffic-control-blocking",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #08",
    langs: {
      da: {
        title: "Trafikstyring & Blokering i Realtid",
        shortDesc: "Blokér udgående og/eller indgående WebSocket-beskeder øjeblikkeligt fra DevTools eller popup for at teste netværksudfald og fejlhåndtering.",
        safeBadge: "✓ Fane-isoleret & auto-nulstillet",
        eyebrow: "Før v2.0.0 · Funktion #08 · Fane-isoleret · Nulstilles ved DevTools-lukning",
        subtitle: "Slå blokering af udgående (Klient → Server) og/eller indgående (Server → Klient) trafik til og fra med ét klik for at teste timeouts, retry-logik og offline-tilstand.",
        cards: [
          { h: "Separat styring pr. retning", p: "Blokér kun udgående, kun indgående eller begge retninger samtidig — blokerede rammer logges tydeligt i DevTools med et blokerings-ikon." },
          { h: "Styring fra DevTools & popup", p: "Skift blokering direkte i <code>ControlPanel.jsx</code> eller fra udvidelsens værktøjslinje-popup med synkroniseret status." },
        ],
        risks: [
          "<strong>Cross-origin DoS via <code>block-outgoing</code>/<code>block-incoming</code>:</strong> Hvis sidekonteksten accepterede uautentificerede <code>postMessage</code>-kald, kunne en fremmed iframe blokere en apps WebSocket-trafik.",
          "<strong>Blokering der rammer forkerte faner eller glemmes:</strong> Global blokering på tværs af faner kunne forstyrre andre åbne sider.",
        ],
        safeIntro: "Trafikblokering er sikret på både kanal-, fane- og livscyklusniveau:",
        reasons: [
          { h: "1. Kun over privat <code>MessageChannel</code>", p: "Websider og cross-origin iframes kan aldrig aktivere <code>block-outgoing</code> eller <code>block-incoming</code> (bekræftet i <code>test/securityHardening.test.js</code>)." },
          { h: "2. Blokeret for content scripts i <code>background.js</code>", p: "<code>block-outgoing</code> og <code>block-incoming</code> ligger i <code>privilegedTypes</code> og må kun sendes fra DevTools eller popup." },
          { h: "3. Streng fane-routing &amp; auto-nulstilling", p: "Kommandoer rutes til den specifikke <code>tabId</code>, og <code>reset-proxy-state</code> nulstiller automatisk blokering til <code>false</code>, når DevTools lukkes." },
          { h: "4. Ingen globale debug-funktioner på <code>window</code>", p: "<code>window.websocketProxyDebug</code> og <code>ws._proxyControl</code> er fjernet fuldstændigt." },
        ],
      },
      en: {
        title: "Real-Time Traffic Control & Blocking",
        shortDesc: "Block outgoing and/or incoming WebSocket frames live from DevTools or the toolbar popup to test network drops and error handling.",
        safeBadge: "✓ Tab-Scoped & Auto-Reset",
        eyebrow: "Pre-v2.0.0 · Feature #08 · Tab-Scoped · Auto-Resets on Close",
        subtitle: "Toggle blocking of outgoing (Client → Server) and/or incoming (Server → Client) WebSocket traffic in one click to verify retry logic, timeouts, and offline UI states.",
        cards: [
          { h: "Independent Per-Direction Switches", p: "Block outgoing only, incoming only, or both directions at once — blocked frames remain visible in DevTools with a clear blocked badge." },
          { h: "Synchronized DevTools & Popup Controls", p: "Control blocking from either <code>ControlPanel.jsx</code> or the toolbar popup with real-time state sync." },
        ],
        risks: [
          "<strong>Cross-Origin DoS via <code>block-outgoing</code>/<code>block-incoming</code>:</strong> An unauthenticated <code>postMessage</code> listener could allow an embedded iframe to silently block a page's WebSockets.",
          "<strong>Forgotten or Cross-Tab Blocking:</strong> Unscoped blocking could disrupt unrelated sensitive tabs.",
        ],
        safeIntro: "Traffic blocking is locked down across channel, privilege, and lifecycle boundaries:",
        reasons: [
          { h: "1. Private <code>MessageChannel</code> Only", p: "Page scripts and cross-origin iframes cannot trigger <code>block-outgoing</code> or <code>block-incoming</code> (proven in <code>test/securityHardening.test.js</code>)." },
          { h: "2. Rejected from Content Scripts", p: "Both block commands are in <code>background.js</code>'s <code>privilegedTypes</code> set and cannot be invoked by any tab." },
          { h: "3. Tab-Scoped &amp; Auto-Reset on DevTools Close", p: "Commands target the active <code>tabId</code>, and <code>port.onDisconnect</code> triggers <code>reset-proxy-state</code> to automatically unblock traffic." },
          { h: "4. Zero Global Page Controls", p: "<code>window.websocketProxyDebug</code> and <code>ws._proxyControl</code> have been completely removed." },
        ],
      },
      de: {
        title: "Echtzeit-Traffic-Steuerung & Blockierung",
        shortDesc: "Blockieren Sie ausgehende und/oder eingehende WebSocket-Frames live aus DevTools oder dem Popup zum Testen von Netzwerkausfällen.",
        safeBadge: "✓ Tab-isoliert & Auto-Reset",
        eyebrow: "Vor v2.0.0 · Funktion #08 · Tab-isoliert · Automatischer Reset",
        subtitle: "Aktivieren oder deaktivieren Sie die Blockierung ausgehender (Client → Server) und/oder eingehender (Server → Client) Nachrichten mit einem Klick für Retry- und Offline-Tests.",
        cards: [
          { h: "Getrennte Richtungssteuerung", p: "Blockieren Sie nur ausgehend, nur eingehend oder beide Richtungen — blockierte Frames werden in DevTools eindeutig markiert." },
          { h: "Synchronisiert in DevTools & Popup", p: "Steuern Sie Blockierungen direkt in <code>ControlPanel.jsx</code> oder im Popup der Symbolleiste." },
        ],
        risks: [
          "<strong>Cross-Origin-DoS:</strong> Ein unauthentifizierter <code>postMessage</code>-Empfänger könnte fremden Iframes erlauben, WebSockets einer Seite zu blockieren.",
          "<strong>Tab-übergreifende Störung:</strong> Globale Blockierungen könnten andere geöffnete Anwendungen beeinträchtigen.",
        ],
        safeIntro: "Die Blockierungsfunktion ist auf Kanal-, Berechtigungs- und Lebenszyklusebene abgesichert:",
        reasons: [
          { h: "1. Nur über privaten <code>MessageChannel</code>", p: "Seitenskripte und Cross-Origin-Iframes können Blockierungen weder lesen noch auslösen (<code>test/securityHardening.test.js</code>)." },
          { h: "2. Für Content Scripts gesperrt", p: "<code>background.js</code> verweigert Blockierbefehle, wenn <code>sender.tab</code> gesetzt ist." },
          { h: "3. Strikt pro <code>tabId</code> &amp; Auto-Reset", p: "Beim Schließen von DevTools setzt <code>reset-proxy-state</code> alle Blockierungen sofort auf <code>false</code> zurück." },
          { h: "4. Keine globalen Debug-Hooks auf <code>window</code>", p: "<code>window.websocketProxyDebug</code> und <code>ws._proxyControl</code> wurden vollständig entfernt." },
        ],
      },
      fr: {
        title: "Contrôle & Blocage du Trafic en Temps Réel",
        shortDesc: "Bloquez instantanément les trames WebSocket sortantes et/ou entrantes depuis DevTools ou la popup pour tester les coupures réseau.",
        safeBadge: "✓ Isolé par onglet & Auto-reset",
        eyebrow: "Avant v2.0.0 · Fonction #08 · Isolé par onglet · Réinitialisation auto",
        subtitle: "Activez le blocage du trafic sortant (Client → Serveur) et/ou entrant (Serveur → Client) en un clic pour valider vos délais d'attente et reconnexions.",
        cards: [
          { h: "Contrôle indépendant par direction", p: "Bloquez uniquement l'envoi, la réception ou les deux — les trames bloquées restent visibles dans DevTools avec un badge dédié." },
          { h: "Synchronisé entre DevTools & Popup", p: "Pilotez le blocage depuis <code>ControlPanel.jsx</code> ou la popup d'extension avec état synchronisé." },
        ],
        risks: [
          "<strong>Déni de service Cross-Origin :</strong> Un écouteur <code>postMessage</code> non authentifié permettrait à une iframe externe de bloquer les WebSockets d'une page.",
          "<strong>Blocage oublié ou multi-onglets :</strong> Un blocage global pourrait perturber d'autres onglets sensibles.",
        ],
        safeIntro: "Le blocage est sécurisé au niveau du canal, des privilèges et du cycle de vie :",
        reasons: [
          { h: "1. Canal <code>MessageChannel</code> privé uniquement", p: "Les scripts de page et iframes cross-origin ne peuvent jamais activer le blocage (<code>test/securityHardening.test.js</code>)." },
          { h: "2. Refusé aux Content Scripts", p: "<code>background.js</code> rejette ces commandes dès que <code>sender.tab</code> est présent." },
          { h: "3. Isolé par <code>tabId</code> &amp; réinitialisation auto", p: "À la fermeture de DevTools, <code>reset-proxy-state</code> remet immédiatement le blocage à <code>false</code>." },
          { h: "4. Zéro contrôle global sur <code>window</code>", p: "<code>window.websocketProxyDebug</code> et <code>ws._proxyControl</code> ont été totalement supprimés." },
        ],
      },
    },
  },
  {
    slug: "system-events-simulation",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #09",
    langs: {
      da: {
        title: "Simulering af Systemhændelser (Lukkekoder & Fejl)",
        shortDesc: "Simulér klient- og serverinitierede lukninger med RFC 6455-koder (1000–4999) og tilpasset årsag samt fejlhændelser (ECONNREFUSED, ETIMEDOUT m.fl.) uden at genstarte backend.",
        safeBadge: "✓ Privat kanal & 5s failsafe",
        eyebrow: "Før v2.0.0 · Funktion #09 · Lukkekoder 1000–4999 · Fejlsimulering",
        subtitle: "Test din frontend-applikations genforbindelses- og fejlhåndtering ved at simulere præcise <code>client-close</code>, <code>server-close</code> (kode 1000–4999) og <code>client-error</code>-hændelser direkte fra DevTools.",
        cards: [
          {
            h: "Klient- & Serverlukning (RFC 6455)",
            p: "<code>SystemEventsTab.jsx</code> lader dig vælge standardkoder (<code>1000</code>, <code>1001</code>, <code>1002</code>, <code>1008</code>, <code>1009</code>, <code>1011</code>) eller valgfri applikationskode (<code>3000–4999</code>) med brugerdefineret årsagstekst.",
          },
          {
            h: "Fejlscenarier med ét klik",
            p: "Simulér <code>ECONNREFUSED</code>, <code>ENETUNREACH</code>, <code>EPROTO</code>, <code>ETIMEDOUT</code> og <code>EUNEXPECTED</code> lokalt uden at slukke din server.",
          },
        ],
        risks: [
          "<strong>Forfalskede lukkehændelser fra fremmede iframes:</strong> Hvis en webside kunne sende <code>simulate-system-event</code> via <code>window.postMessage</code>, kunne en angriber lukke applikationens WebSocket-forbindelser.",
          "<strong>Hængende <code>closing</code>-tilstand:</strong> Hvis en peer aldrig besvarer et lukkehåndtryk, kunne forbindelsen blive låst med åbne timere.",
          "<strong>Ufanget fejl i sidens <code>onclose</code>/<code>onerror</code>:</strong> En fejl i applikationens egen handler kunne afbryde øvrige event-lyttere.",
        ],
        safeIntro: "Systemhændelser er beskyttet på tværs af kanal, livscyklus og callback-isolation (testet i <code>test/closeConnection.test.js</code> og <code>test/securityHardening.test.js</code>):",
        reasons: [
          { h: "1. Kun via privat <code>MessageChannel</code>", p: "<code>simulate-system-event</code> modtages udelukkende over den token-autentificerede <code>MessagePort</code> — utilgængeligt for sidens egne scripts." },
          { h: "2. Blokeret fra content scripts i <code>background.js</code>", p: "Kommandoen afvises øjeblikkeligt hvis <code>sender.tab</code> er sat, og må kun udløses fra DevTools." },
          { h: "3. Isoleret callback-fejlhåndtering", p: "Exceptions i sidens <code>onclose</code>/<code>onerror</code> fanges af <code>reportUserCallbackError()</code> uden at bryde andre lyttere." },
          { h: "4. 5-sekunders timeout-failsafe", p: "Hvis serveren ikke svarer på lukkehåndtrykket, rydder en 5s failsafe-timer sikkert forbindelsen op uden lækkede ressourcer." },
        ],
      },
      en: {
        title: "System Events Simulation (Close Codes & Errors)",
        shortDesc: "Simulate client/server closes with RFC 6455 codes (1000–4999) and custom reasons, plus error events (ECONNREFUSED, ETIMEDOUT, etc.) without restarting your backend.",
        safeBadge: "✓ Private Port & 5s Failsafe",
        eyebrow: "Pre-v2.0.0 · Feature #09 · Close Codes 1000–4999 · Error Injection",
        subtitle: "Verify your app's reconnect backoff and error banners by triggering exact <code>client-close</code>, <code>server-close</code> (codes 1000–4999), and <code>client-error</code> events straight from DevTools.",
        cards: [
          {
            h: "Client & Server Close Handshakes (RFC 6455)",
            p: "<code>SystemEventsTab.jsx</code> supports preset codes (<code>1000</code>, <code>1001</code>, <code>1002</code>, <code>1008</code>, <code>1009</code>, <code>1011</code>) or custom application codes (<code>3000–4999</code>) with custom reason strings.",
          },
          {
            h: "One-Click Error Scenarios",
            p: "Trigger <code>ECONNREFUSED</code>, <code>ENETUNREACH</code>, <code>EPROTO</code>, <code>ETIMEDOUT</code>, and <code>EUNEXPECTED</code> locally without touching backend servers.",
          },
        ],
        risks: [
          "<strong>Spoofed Disconnects from Web Pages:</strong> If <code>simulate-system-event</code> were reachable via <code>window.postMessage</code>, an embedded iframe could terminate a page's sockets.",
          "<strong>Stuck <code>closing</code> Connections:</strong> An unresponsive peer during a client close could leak timers or stall cleanup.",
          "<strong>Uncaught Page Listener Exceptions:</strong> A throwing <code>onclose</code> or <code>onerror</code> callback could break subsequent listeners.",
        ],
        safeIntro: "System event dispatch is locked down and verified in <code>test/closeConnection.test.js</code> and <code>test/securityHardening.test.js</code>:",
        reasons: [
          { h: "1. Private <code>MessageChannel</code> Exclusively", p: "<code>simulate-system-event</code> is accepted solely over the 128-bit token-authenticated <code>MessagePort</code>." },
          { h: "2. Rejected from Content Scripts", p: "<code>background.js</code> rejects <code>simulate-system-event</code> whenever <code>sender.tab</code> is present." },
          { h: "3. Isolated Callback Error Dispatch", p: "Errors thrown by page handlers are safely isolated via <code>reportUserCallbackError()</code> so other listeners still run." },
          { h: "4. Bounded 5-Second Close Failsafe", p: "If the remote peer ignores a close handshake, a 5s fallback timer transitions the socket to closed cleanly with zero leaked timers." },
        ],
      },
      de: {
        title: "Systemereignis-Simulation (Schließcodes & Fehler)",
        shortDesc: "Simulieren Sie Client-/Server-Schließungen mit RFC-6455-Codes (1000–4999) und Fehlerereignisse (ECONNREFUSED, ETIMEDOUT usw.) ohne Backend-Neustart.",
        safeBadge: "✓ Privater Kanal & 5s-Failsafe",
        eyebrow: "Vor v2.0.0 · Funktion #09 · Schließcodes 1000–4999 · Fehlersimulation",
        subtitle: "Prüfen Sie Reconnect- und Fehlerlogik durch gezielte <code>client-close</code>-, <code>server-close</code>- (1000–4999) und <code>client-error</code>-Ereignisse direkt aus DevTools.",
        cards: [
          {
            h: "Client- & Server-Schließungen (RFC 6455)",
            p: "<code>SystemEventsTab.jsx</code> bietet Standardcodes (<code>1000</code>–<code>1011</code>) sowie eigene Anwendungscodes (<code>3000–4999</code>) mit individuellem Grund.",
          },
          {
            h: "1-Klick-Fehlerszenarien",
            p: "Simulieren Sie <code>ECONNREFUSED</code>, <code>ENETUNREACH</code>, <code>EPROTO</code>, <code>ETIMEDOUT</code> und <code>EUNEXPECTED</code> lokal ohne Server-Neustart.",
          },
        ],
        risks: [
          "<strong>Gefälschte Verbindungsabbrüche:</strong> Über ein ungesichertes <code>postMessage</code> könnten fremde Iframes aktive Sockets beenden.",
          "<strong>Hängender <code>closing</code>-Zustand:</strong> Ein nicht antwortender Peer könnte Timer blockieren.",
          "<strong>Fehler in Seiten-Callbacks:</strong> Exceptions in <code>onclose</code>/<code>onerror</code> könnten andere Listener unterbrechen.",
        ],
        safeIntro: "Die Systemereignis-Steuerung ist in <code>test/closeConnection.test.js</code> und <code>test/securityHardening.test.js</code> abgesichert:",
        reasons: [
          { h: "1. Nur über privaten <code>MessageChannel</code>", p: "<code>simulate-system-event</code> läuft ausschließlich über den token-geschützten <code>MessagePort</code>." },
          { h: "2. Für Content Scripts gesperrt", p: "<code>background.js</code> lehnt den Befehl bei gesetztem <code>sender.tab</code> strikt ab." },
          { h: "3. Isolierte Callback-Fehlerbehandlung", p: "Exceptions werden über <code>reportUserCallbackError()</code> abgefangen, ohne andere Listener zu stören." },
          { h: "4. 5-Sekunden-Fallback bei Client-Close", p: "Ein begrenzter 5s-Timer schließt blockierte Verbindungen sauber ab." },
        ],
      },
      fr: {
        title: "Simulation d'Événements Système (Codes de Fermeture & Erreurs)",
        shortDesc: "Simulez fermetures client/serveur avec codes RFC 6455 (1000–4999) et événements d'erreur (ECONNREFUSED, ETIMEDOUT, etc.) sans redémarrer le backend.",
        safeBadge: "✓ Port privé & délai 5 s",
        eyebrow: "Avant v2.0.0 · Fonction #09 · Codes 1000–4999 · Injection d'erreurs",
        subtitle: "Testez la reconnexion et la gestion d'erreurs de votre application en simulant <code>client-close</code>, <code>server-close</code> (1000–4999) et <code>client-error</code> depuis DevTools.",
        cards: [
          {
            h: "Fermetures Client & Serveur (RFC 6455)",
            p: "<code>SystemEventsTab.jsx</code> propose les codes standards (<code>1000</code>–<code>1011</code>) et personnalisés (<code>3000–4999</code>) avec motif libre.",
          },
          {
            h: "Scénarios d'erreur en 1 clic",
            p: "Déclenchez <code>ECONNREFUSED</code>, <code>ENETUNREACH</code>, <code>EPROTO</code>, <code>ETIMEDOUT</code> et <code>EUNEXPECTED</code> localement.",
          },
        ],
        risks: [
          "<strong>Fermetures falsifiées :</strong> Une iframe externe ne doit jamais pouvoir appeler <code>simulate-system-event</code>.",
          "<strong>Sockets bloqués en état <code>closing</code> :</strong> Un pair silencieux pourrait laisser des minuteurs ouverts.",
          "<strong>Exceptions dans les callbacks :</strong> Une erreur dans <code>onclose</code>/<code>onerror</code> ne doit pas interrompre les autres écouteurs.",
        ],
        safeIntro: "La simulation d'événements système est validée par <code>test/closeConnection.test.js</code> et <code>test/securityHardening.test.js</code> :",
        reasons: [
          { h: "1. Canal <code>MessageChannel</code> privé uniquement", p: "<code>simulate-system-event</code> transite uniquement sur le <code>MessagePort</code> authentifié par jeton 128 bits." },
          { h: "2. Refusé aux Content Scripts", p: "<code>background.js</code> rejette la commande dès que <code>sender.tab</code> est présent." },
          { h: "3. Isolation des erreurs de callbacks", p: "Les exceptions sont isolées via <code>reportUserCallbackError()</code>." },
          { h: "4. Garde-fou de 5 secondes", p: "Un minuteur borné de 5 s nettoie proprement la connexion si le pair ne répond pas." },
        ],
      },
    },
  },
  {
    slug: "schemaless-protobuf-decoding",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #10",
    langs: {
      da: {
        title: "Skemaløs Binær Protobuf-dekodning",
        shortDesc: "Genkender og afkoder automatisk binære Protobuf-beskeder (ArrayBuffer / Uint8Array / Base64 / Hex) uden .proto-filer — med 4-dobbelt DoS-budget og hex-fallback.",
        safeBadge: "✓ 4-dobbelt DoS-budget (20 ms)",
        eyebrow: "Før v2.0.0 · Funktion #10 · Binær Protobuf · Tids- & dybdebegrænset",
        subtitle: "Inspicér binære Protocol Buffers-rammer direkte i DevTools som læsbar JSON uden at uploade <code>.proto</code>-skemaer, med automatisk signaturgenkendelse og rå hex-visning som fallback.",
        cards: [
          {
            h: "Automatisk wire-format genkendelse",
            p: "<code>protobufUtils.js</code> og <code>injected.js</code> inspicerer binære <code>ArrayBuffer</code>-, <code>Uint8Array</code>-, Base64- og hex-rammer for gyldige Protobuf-felt-tags og wire-typer (0–5).",
          },
          {
            h: "Læsbare felter & rå hex-fallback",
            p: "Dekodede felter vises direkte i objekttræet og kan indgå i JSON-gruppering, mens vilkårlige ikke-Protobuf binære data vises rent som begrænset hex.",
          },
        ],
        risks: [
          "<strong>CPU-frys / DoS på vilkårlige binære strømme (lyd/video/billeder):</strong> Uden strenge grænser kan en skemaløs Protobuf-dekoder fortolke tilfældig binær støj som dybt indlejrede beskeder og fryse fanen.",
          "<strong>Hukommelseseksplosion på store binære rammer:</strong> En 50 MB binær payload konverteret ubegrænset til tekst/JSON kunne overbelaste RAM.",
          "<strong>XSS ved dekodede UTF-8 strenge:</strong> Binære strenge med HTML-tegn må aldrig fortolkes som markup.",
        ],
        safeIntro: "Dekoderen er hærdet med hårde budgetter i <code>src/content/injected.js</code> og dækket af <code>test/protobufDecodeBounds.test.js</code>:",
        reasons: [
          { h: "1. 4-dobbelt Protobuf-budget (DoS-sikret)", p: "Håndhæver <code>MAX_PROTOBUF_DEPTH = 5</code>, <code>MAX_PROTOBUF_FIELD_BYTES = 64 KB</code>, <code>MAX_PROTOBUF_NODES = 20.000</code> og <code>MAX_PROTOBUF_DECODE_MS = 20 ms</code>." },
          { h: "2. 100 KB binært preview-loft", p: "Store binære payloads afskæres rent ved <code>100 KB</code> før serialisering, så store fil- eller mediestrømme aldrig overbelaster RAM." },
          { h: "3. 100% lokal wire-parsing uden eksterne skemaer", p: "Ingen upload af binære payloads og ingen eksterne <code>.proto</code>-opslag." },
          { h: "4. XSS-sikker React-visning", p: "Alle dekodede feltnumre, strenge og hex-bytes renderes udelukkende som escapede React-tekstnoder." },
        ],
      },
      en: {
        title: "Schemaless Binary Protobuf Decoding",
        shortDesc: "Automatically detects and decodes binary Protocol Buffers frames (ArrayBuffer / Uint8Array / Base64 / Hex) without .proto files — guarded by a 4-layer DoS budget.",
        safeBadge: "✓ 4-Layer DoS Budget (20 ms)",
        eyebrow: "Pre-v2.0.0 · Feature #10 · Binary Protobuf · Time- & Depth-Bounded",
        subtitle: "Inspect binary Protocol Buffers frames directly in DevTools as structured JSON without needing <code>.proto</code> files, with wire-format detection and clean hex fallback.",
        cards: [
          {
            h: "Automatic Wire-Format Detection",
            p: "<code>protobufUtils.js</code> and <code>injected.js</code> inspect <code>ArrayBuffer</code>, <code>Uint8Array</code>, Base64, and hex frames for valid Protobuf field tags and wire types (0–5).",
          },
          {
            h: "Structured Fields & Raw Hex Fallback",
            p: "Decoded fields appear directly in the JSON tree and work with JSON grouping, while non-Protobuf binary streams fall back cleanly to bounded hex previews.",
          },
        ],
        risks: [
          "<strong>CPU Freeze on Arbitrary Binary Traffic (Audio/Video):</strong> Without strict depth and time caps, a schemaless Protobuf decoder could interpret random binary bytes as deeply nested sub-messages and stall the page.",
          "<strong>Memory Spike on Large Binary Frames:</strong> Uncapped decoding of multi-megabyte binary payloads could bloat RAM.",
          "<strong>XSS in Decoded UTF-8 Strings:</strong> Binary strings containing HTML tags must never render as active markup.",
        ],
        safeIntro: "Decoding enforces hard safety budgets in <code>src/content/injected.js</code> and is verified by <code>test/protobufDecodeBounds.test.js</code>:",
        reasons: [
          { h: "1. Quadruple Protobuf Decode Budget", p: "Enforces <code>MAX_PROTOBUF_DEPTH = 5</code>, <code>MAX_PROTOBUF_FIELD_BYTES = 64 KB</code>, <code>MAX_PROTOBUF_NODES = 20,000</code>, and <code>MAX_PROTOBUF_DECODE_MS = 20 ms</code>." },
          { h: "2. 100 KB Binary Preview Cap", p: "Large binary frames truncate cleanly at <code>100 KB</code> before serialization so media streams never bloat DevTools RAM." },
          { h: "3. 100% Local Wire Decoding", p: "Runs purely in-browser with zero external schema fetches and zero payload uploads." },
          { h: "4. XSS-Safe React Rendering", p: "Decoded field tags, strings, and hex bytes render strictly as escaped React text nodes." },
        ],
      },
      de: {
        title: "Schemalose binäre Protobuf-Dekodierung",
        shortDesc: "Erkennt und dekodiert binäre Protobuf-Frames (ArrayBuffer / Uint8Array / Base64 / Hex) ohne .proto-Dateien — abgesichert durch ein 4-faches DoS-Budget.",
        safeBadge: "✓ 4-fach DoS-Budget (20 ms)",
        eyebrow: "Vor v2.0.0 · Funktion #10 · Binäres Protobuf · Zeit- & Tiefenbegrenzt",
        subtitle: "Untersuchen Sie binäre Protocol-Buffers-Frames direkt in DevTools ohne <code>.proto</code>-Dateien, mit automatischer Wire-Format-Erkennung und Hex-Fallback.",
        cards: [
          {
            h: "Automatische Wire-Format-Erkennung",
            p: "<code>protobufUtils.js</code> und <code>injected.js</code> prüfen <code>ArrayBuffer</code>, <code>Uint8Array</code>, Base64 und Hex auf gültige Protobuf-Tags und Wire-Typen (0–5).",
          },
          {
            h: "Strukturierte Felder & Hex-Fallback",
            p: "Dekodierte Felder erscheinen direkt im JSON-Baum und in der Gruppierung; sonstige Binärdaten fallen sauber auf begrenztes Hex zurück.",
          },
        ],
        risks: [
          "<strong>CPU-Blockade bei beliebigen Binärdaten:</strong> Ohne harte Grenzen könnten Audio-/Video-Frames als tief verschachteltes Protobuf fehlinterpretiert werden.",
          "<strong>Speicherspitzen bei großen Binär-Frames:</strong> Unbegrenzte Konvertierung großer Payloads könnte RAM überlasten.",
          "<strong>XSS in dekodierten UTF-8-Strings:</strong> HTML-Zeichen in Binärstrings dürfen nie ausgeführt werden.",
        ],
        safeIntro: "Die Dekodierung erzwingt strikte Budgets in <code>src/content/injected.js</code> und wird in <code>test/protobufDecodeBounds.test.js</code> geprüft:",
        reasons: [
          { h: "1. Vierfaches Protobuf-Budget", p: "Erzwingt <code>MAX_PROTOBUF_DEPTH = 5</code>, <code>64 KB</code> Feldlimit, <code>20.000</code> Knoten und <code>20 ms</code> Zeitlimit." },
          { h: "2. 100-KB-Vorschau-Obergrenze", p: "Große Binär-Frames werden sicher bei <code>100 KB</code> gekappt." },
          { h: "3. 100% lokale Dekodierung", p: "Keine externen Schema-Downloads und kein Upload von Binärdaten." },
          { h: "4. XSS-sicheres React-Rendering", p: "Alle dekodierten Felder und Hex-Werte werden als React-Textknoten gerendert." },
        ],
      },
      fr: {
        title: "Décodage Protobuf Binaire sans Schéma",
        shortDesc: "Détecte et décode automatiquement les trames Protocol Buffers binaires (ArrayBuffer / Uint8Array / Base64 / Hex) sans fichier .proto — protégé par un quadruple budget DoS.",
        safeBadge: "✓ Quadruple budget DoS (20 ms)",
        eyebrow: "Avant v2.0.0 · Fonction #10 · Protobuf binaire · Borné",
        subtitle: "Inspectez les trames Protocol Buffers binaires directement dans DevTools sans fichier <code>.proto</code>, avec détection automatique du format filaire et repli hexadécimal.",
        cards: [
          {
            h: "Détection automatique du format filaire",
            p: "<code>protobufUtils.js</code> et <code>injected.js</code> analysent <code>ArrayBuffer</code>, <code>Uint8Array</code>, Base64 et hex pour valider les balises et types Protobuf (0–5).",
          },
          {
            h: "Champs structurés & repli hexadécimal",
            p: "Les champs décodés s'affichent dans l'arbre JSON et fonctionnent avec le groupement ; les autres données binaires s'affichent en hexadécimal borné.",
          },
        ],
        risks: [
          "<strong>Gel CPU sur trafic binaire arbitraire :</strong> Sans plafond de profondeur ni de temps, de l'audio ou vidéo pourrait être décodé récursivement à l'infini.",
          "<strong>Pic mémoire sur grosses trames :</strong> Décoder sans limite des charges de plusieurs mégaoctets saturerait la RAM.",
          "<strong>XSS dans les chaînes UTF-8 décodées :</strong> Les chaînes contenant du HTML ne doivent jamais être interprétées.",
        ],
        safeIntro: "Le décodeur impose des budgets stricts dans <code>src/content/injected.js</code>, validés par <code>test/protobufDecodeBounds.test.js</code> :",
        reasons: [
          { h: "1. Quadruple budget Protobuf", p: "Impose <code>MAX_PROTOBUF_DEPTH = 5</code>, <code>64 Ko</code>/champ, <code>20 000</code> nœuds et <code>20 ms</code> maximum." },
          { h: "2. Plafond d'aperçu binaire à 100 Ko", p: "Les trames volumineuses sont tronquées proprement à <code>100 Ko</code> avant sérialisation." },
          { h: "3. Décodage 100% local", p: "Zéro téléchargement de schéma externe et zéro envoi de données." },
          { h: "4. Rendu React échappé (zéro XSS)", p: "Tous les champs décodés et octets hexadécimaux sont rendus comme nœuds texte React." },
        ],
      },
    },
  },
  {
    slug: "multi-language-support",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #11",
    langs: {
      da: {
        title: "Dansk, Engelsk, Tysk & Fransk (Lokal i18n)",
        shortDesc: "Fuld understøttelse af dansk, engelsk, tysk og fransk i både udvidelsen og hjemmesiden — 100% lokalt bundlet uden eksterne oversættelses-API'er.",
        safeBadge: "✓ 100% lokalt bundlet",
        eyebrow: "Før v2.0.0 · Funktion #11 · DA / EN / DE / FR · Nul eksterne API-kald",
        subtitle: "Automatisk genkendelse af browsersprog med 1-klik sprogskift mellem dansk, engelsk, tysk og fransk — leveret udelukkende fra lokale JSON-filer i udvidelsespakken.",
        cards: [
          { h: "4 komplette sprogpakker", p: "Alle knapper, fejlmeddelelser, statusbjælker og dokumentationssider er oversat til <strong>DA</strong>, <strong>EN</strong>, <strong>DE</strong> og <strong>FR</strong>." },
          { h: "Offline sproggenkendelse", p: "Genkender automatisk brugerens browsersprog og gemmer kun en 2-bogstavs sprogkode (f.eks. <code>\"da\"</code>) lokalt i browseren." },
        ],
        risks: [
          "<strong>Eksterne sprog-CDN'er eller sporing:</strong> Nogle udvidelser henter oversættelser fra eksterne servere, hvilket kan lække IP-adresser eller muliggøre supply-chain-angreb.",
          "<strong>XSS via oversættelsesstrenge:</strong> Indsættelse af oversættelser via <code>innerHTML</code> kunne skabe DOM-XSS.",
        ],
        safeIntro: "Vores i18n-system i <code>src/utils/i18n.js</code> og <code>website/i18n.js</code> er helt offline og verificeret af <code>test/websiteI18n.test.js</code>:",
        reasons: [
          { h: "1. 100% bundlet lokalt", p: "Det eneste <code>fetch()</code>-kald i hele udvidelsen indlæser den lokale pakke-fil via <code>chrome.runtime.getURL('utils/i18n-key-mapping.json')</code> — nul internetadgang." },
          { h: "2. Kun <code>textContent</code> / React-tekstnoder", p: "Både udvidelsen og hjemmesidens <code>i18n.js</code> indsætter oversættelser udelukkende med <code>el.textContent</code> (nul <code>innerHTML</code>)." },
          { h: "3. Streng allowlist af sprogkoder", p: "<code>normalizeLang()</code> accepterer udelukkende <code>['da', 'en', 'de', 'fr']</code> og afviser alle ukendte værdier." },
          { h: "4. Automatisk testet i CI", p: "<code>test/websiteI18n.test.js</code> verificerer automatisk, at alle sider indeholder samtlige 4 sprog og gyldige nøgler." },
        ],
      },
      en: {
        title: "Danish, English, German & French (Local i18n)",
        shortDesc: "Full support for Danish, English, German, and French across both the extension and website — 100% locally bundled with zero external translation APIs.",
        safeBadge: "✓ 100% Locally Bundled",
        eyebrow: "Pre-v2.0.0 · Feature #11 · DA / EN / DE / FR · Zero External APIs",
        subtitle: "Automatic browser language detection and instant switching between Danish, English, German, and French — served exclusively from local bundled JSON files.",
        cards: [
          { h: "4 Complete Language Packs", p: "Every control, diagnostic message, and website documentation page is available in <strong>DA</strong>, <strong>EN</strong>, <strong>DE</strong>, and <strong>FR</strong>." },
          { h: "Offline Detection & Preference", p: "Detects browser locale locally and persists only a 2-letter language code (e.g. <code>\"en\"</code>) in local browser storage." },
        ],
        risks: [
          "<strong>External CDN / Translation API Leaks:</strong> Fetching language packs from remote CDNs could leak user metadata or introduce supply-chain risks.",
          "<strong>DOM-XSS via Localized Strings:</strong> Writing translations with <code>innerHTML</code> could introduce injection bugs.",
        ],
        safeIntro: "Our i18n layer in <code>src/utils/i18n.js</code> and <code>website/i18n.js</code> is completely offline and verified by <code>test/websiteI18n.test.js</code>:",
        reasons: [
          { h: "1. 100% Locally Bundled Assets", p: "The single <code>fetch()</code> in the extension loads a local packaged file via <code>chrome.runtime.getURL('utils/i18n-key-mapping.json')</code> — zero remote requests." },
          { h: "2. Strict <code>textContent</code> / React Text Rendering", p: "Translations are applied exclusively via <code>el.textContent</code> and React text nodes (zero <code>innerHTML</code>)." },
          { h: "3. Strict Language Allowlist", p: "<code>normalizeLang()</code> only accepts <code>['da', 'en', 'de', 'fr']</code> and safely rejects arbitrary query inputs." },
          { h: "4. Automated 4-Language Test Coverage", p: "<code>test/websiteI18n.test.js</code> verifies every page includes all 4 language toggles and content blocks." },
        ],
      },
      de: {
        title: "Dänisch, Englisch, Deutsch & Französisch (Lokale i18n)",
        shortDesc: "Volle Unterstützung für Dänisch, Englisch, Deutsch und Französisch in Erweiterung und Website — 100% lokal gebündelt ohne externe Übersetzungs-APIs.",
        safeBadge: "✓ 100% lokal gebündelt",
        eyebrow: "Vor v2.0.0 · Funktion #11 · DA / EN / DE / FR · Keine externen APIs",
        subtitle: "Automatische Erkennung der Browsersprache und sofortiger Wechsel zwischen Dänisch, Englisch, Deutsch und Französisch — rein aus lokal gebündelten JSON-Dateien.",
        cards: [
          { h: "4 vollständige Sprachpakete", p: "Alle Bedienelemente, Diagnosen und Dokumentationsseiten stehen auf <strong>DA</strong>, <strong>EN</strong>, <strong>DE</strong> und <strong>FR</strong> bereit." },
          { h: "Offline-Spracherkennung", p: "Erkennt die Browsersprache lokal und speichert lediglich einen 2-Buchstaben-Code (z. B. <code>\"de\"</code>) lokal im Browser." },
        ],
        risks: [
          "<strong>Externe Sprach-CDNs / Tracking:</strong> Das Nachladen von Übersetzungen von Remote-Servern könnte Metadaten preisgeben oder Supply-Chain-Risiken schaffen.",
          "<strong>DOM-XSS über Übersetzungen:</strong> Einsetzen über <code>innerHTML</code> könnte XSS ermöglichen.",
        ],
        safeIntro: "Unsere i18n-Schicht in <code>src/utils/i18n.js</code> und <code>website/i18n.js</code> läuft vollständig offline und wird durch <code>test/websiteI18n.test.js</code> geprüft:",
        reasons: [
          { h: "1. 100% lokal im Paket enthalten", p: "Der einzige <code>fetch()</code>-Aufruf lädt die lokale Datei über <code>chrome.runtime.getURL('utils/i18n-key-mapping.json')</code>." },
          { h: "2. Ausschließlich <code>textContent</code> &amp; React-Text", p: "Alle Übersetzungen werden sicher via <code>el.textContent</code> gerendert (kein <code>innerHTML</code>)." },
          { h: "3. Strikte Sprach-Allowlist", p: "<code>normalizeLang()</code> akzeptiert nur <code>['da', 'en', 'de', 'fr']</code>." },
          { h: "4. Automatisierte 4-Sprachen-Tests", p: "<code>test/websiteI18n.test.js</code> überprüft alle Seiten automatisch auf vollständige DA/EN/DE/FR-Abdeckung." },
        ],
      },
      fr: {
        title: "Danois, Anglais, Allemand & Français (i18n locale)",
        shortDesc: "Prise en charge complète du danois, de l'anglais, de l'allemand et du français dans l'extension et le site — 100% embarquée sans API externe.",
        safeBadge: "✓ 100% embarqué localement",
        eyebrow: "Avant v2.0.0 · Fonction #11 · DA / EN / DE / FR · Zéro API externe",
        subtitle: "Détection automatique de la langue du navigateur et bascule instantanée entre danois, anglais, allemand et français — uniquement depuis des fichiers JSON locaux.",
        cards: [
          { h: "4 packs de langues complets", p: "Chaque interface, diagnostic et page de documentation est traduit en <strong>DA</strong>, <strong>EN</strong>, <strong>DE</strong> et <strong>FR</strong>." },
          { h: "Détection hors ligne", p: "Détecte la langue du navigateur localement et n'enregistre qu'un code de 2 lettres (ex. <code>\"fr\"</code>) dans le stockage local." },
        ],
        risks: [
          "<strong>Fuites via CDN de traduction :</strong> Charger des fichiers de langue distants pourrait divulguer des métadonnées réseau.",
          "<strong>DOM-XSS via chaînes traduites :</strong> Injecter des traductions avec <code>innerHTML</code> créerait une surface XSS.",
        ],
        safeIntro: "Notre couche i18n dans <code>src/utils/i18n.js</code> et <code>website/i18n.js</code> est 100% hors ligne et validée par <code>test/websiteI18n.test.js</code> :",
        reasons: [
          { h: "1. 100% embarqué localement", p: "Le seul <code>fetch()</code> charge le fichier local via <code>chrome.runtime.getURL('utils/i18n-key-mapping.json')</code> — zéro trafic externe." },
          { h: "2. Rendu strict via <code>textContent</code>", p: "Toutes les chaînes sont appliquées par <code>el.textContent</code> et nœuds texte React (zéro <code>innerHTML</code>)." },
          { h: "3. Liste blanche stricte des codes langue", p: "<code>normalizeLang()</code> n'accepte que <code>['da', 'en', 'de', 'fr']</code>." },
          { h: "4. Tests automatisés sur les 4 langues", p: "<code>test/websiteI18n.test.js</code> vérifie la présence des 4 langues sur chaque page du site." },
        ],
      },
    },
  },
];

export const V20_SECURITY_FEATURES = [
  {
    slug: "allowed-sites-monitoring",
    group: "v20",
    version: "v2.0.0",
    code: "Security v2.0",
    langs: {
      da: {
        title: "Tilladte Sider & Fail-Closed Sikkerhedshærdning",
        shortDesc: "Slået FRA som standard på alle websider. Injicerer udelukkende WebSocket-proxyen på domæner og porte, du selv tilføjer i popup-listen.",
        safeBadge: "✓ Fail-Closed · FRA som standard",
        eyebrow: "v2.0.0 Sikkerhedsarkitektur · Fail-Closed · Eksplicit Allowlist",
        subtitle: "Fuld overvågning fra <code>document_start</code> (inkl. iframes) — men <strong>kun</strong> når du aktivt har slået udvidelsen TIL og tilføjet sidens domæne til <strong>Tilladte sider</strong>.",
        cards: [
          { h: "1-klik allowlist & wildcards", p: "Tilføj den aktive fane med ét klik i popup'en eller indtast specifikke værter (<code>localhost:3000</code>, <code>api.eksempel.dk</code>, <code>*.dev.intern</code>)." },
          { h: "Privat MessageChannel & øjeblikkelig RAM-sletning", p: "Al kommunikation mellem side og udvidelse kører over en token-autentificeret <code>MessagePort</code>, og lukkede faner slettes øjeblikkeligt fra RAM via <code>chrome.tabs.onRemoved</code>." },
        ],
        risks: [
          "<strong>Bred manifest-tilladelse (<code>http://*/*</code>, <code>https://*/*</code>):</strong> Udvidelsen beder om bred adgang for at kunne fejlfinde vilkårlige udviklingsdomæner, hvilket ville være en risiko hvis den var aktiv overalt som standard.",
          "<strong>Klartekst-data i baggrunds-RAM:</strong> Opsnappede beskeder i service workeren kunne ellers blive liggende i RAM efter lukning af følsomme faner.",
        ],
        safeIntro: "Arkitekturen er designet specifikt til høj-sikkerhedsmiljøer og bevist i <code>test/allowedSites.test.js</code> og <code>test/securityHardening.test.js</code>:",
        reasons: [
          { h: "1. FRA som standard + tom allowlist", p: "Ny installation sætter <code>websocket-proxy-enabled: false</code> og <code>websocket-allowed-sites: []</code>. Intet injiceres på nogen side før du selv vælger det." },
          { h: "2. Streng værts- &amp; portmatching", p: "<code>allowedSites.js</code> skelner præcist mellem <code>localhost:3000</code> og andre porte og afviser falske præfiks-matches som <code>evil-api.eksempel.dk</code>." },
          { h: "3. Øjeblikkelig sletning ved fanelukning &amp; 10.000-loft", p: "<code>chrome.tabs.onRemoved</code> rydder fanens trafik straks ved lukning, ringbufferen har loft på <code>10.000</code> hændelser, og det tidligere 15s keep-alive ping er fjernet." },
          { h: "4. Privat <code>MessageChannel</code> &amp; fane-isolation", p: "WebSocket-payloads sendes aldrig over <code>window.postMessage(..., \"*\")</code>, og <code>background.js</code> isolerer al trafik pr. <code>tabId</code>." },
        ],
      },
      en: {
        title: "Allowed Sites & Fail-Closed Security Hardening",
        shortDesc: "OFF by default on every website. Injects the WebSocket proxy exclusively on hosts, ports, or wildcards you explicitly add to Allowed Sites.",
        safeBadge: "✓ Fail-Closed · OFF by Default",
        eyebrow: "v2.0.0 Security Architecture · Fail-Closed · Explicit Allowlist",
        subtitle: "Captures WebSockets from <code>document_start</code> (including iframes) — but <strong>only</strong> when explicitly toggled ON and the page host matches your <strong>Allowed Sites</strong> list.",
        cards: [
          { h: "1-Click Allowlist & Wildcards", p: "Allow or remove the current tab in one click from the popup, or add exact hosts/ports/wildcards (<code>localhost:3000</code>, <code>api.example.com</code>, <code>*.dev.internal</code>)." },
          { h: "Private MessageChannel & Instant RAM Purge", p: "Page-to-extension transport uses a token-authenticated <code>MessagePort</code>, and closing any tab immediately wipes its events from RAM via <code>chrome.tabs.onRemoved</code>." },
        ],
        risks: [
          "<strong>Broad Host Permissions (<code>http://*/*</code>, <code>https://*/*</code>):</strong> Declared so developers can debug any custom host, which would be risky if capture ran unconditionally everywhere.",
          "<strong>Plaintext RAM Retention:</strong> Background service worker memory could otherwise retain captured frames after closing sensitive tabs.",
        ],
        safeIntro: "Built for zero-leak operation and verified in <code>test/allowedSites.test.js</code> and <code>test/securityHardening.test.js</code>:",
        reasons: [
          { h: "1. OFF by Default + Empty Allowlist", p: "Fresh installs set <code>websocket-proxy-enabled: false</code> and <code>websocket-allowed-sites: []</code>. Nothing is injected anywhere until you opt in." },
          { h: "2. Exact Host, Port &amp; Subdomain Matching", p: "<code>allowedSites.js</code> enforces exact port matches (<code>localhost:3000</code>) and rejects prefix spoofing like <code>evil-example.com</code>." },
          { h: "3. Immediate Purge on Tab Close &amp; 10,000-Event Cap", p: "<code>chrome.tabs.onRemoved</code> immediately purges closed tabs from RAM, storage caps at <code>10,000</code> events, and the idle 15s keep-alive has been removed." },
          { h: "4. Private <code>MessageChannel</code> &amp; Tab Isolation", p: "Payloads never touch <code>window.postMessage(..., \"*\")</code>, and <code>background.js</code> scopes every event strictly by <code>tabId</code>." },
        ],
      },
      de: {
        title: "Erlaubte Seiten & Fail-Closed-Sicherheitshärtung",
        shortDesc: "Standardmäßig auf allen Websites AUS. Injiziert den WebSocket-Proxy ausschließlich auf explizit freigegebenen Hosts, Ports oder Wildcards.",
        safeBadge: "✓ Fail-Closed · Standard AUS",
        eyebrow: "v2.0.0 Sicherheitsarchitektur · Fail-Closed · Explizite Allowlist",
        subtitle: "Erfasst WebSockets ab <code>document_start</code> (inkl. Iframes) — jedoch <strong>nur</strong>, wenn die Erweiterung aktiv eingeschaltet ist und der Host in <strong>Erlaubte Seiten</strong> steht.",
        cards: [
          { h: "1-Klick-Allowlist & Wildcards", p: "Erlauben oder entfernen Sie den aktuellen Tab mit einem Klick im Popup oder fügen Sie Muster wie <code>localhost:3000</code> oder <code>*.dev.intern</code> hinzu." },
          { h: "Privater MessageChannel & sofortige RAM-Löschung", p: "Der Transport läuft über einen token-geschützten <code>MessagePort</code>, und <code>chrome.tabs.onRemoved</code> löscht geschlossene Tabs sofort aus dem Arbeitsspeicher." },
        ],
        risks: [
          "<strong>Breite Host-Berechtigungen (<code>http://*/*</code>, <code>https://*/*</code>):</strong> Ermöglicht Debugging beliebiger Entwicklungs-Hosts, wäre aber riskant bei dauerhafter Aktivierung.",
          "<strong>Klartext im Service-Worker-RAM:</strong> Ohne Bereinigung könnten erfasste Frames nach dem Schließen sensibler Tabs im RAM verbleiben.",
        ],
        safeIntro: "Für höchste Sicherheitsanforderungen gehärtet und in <code>test/allowedSites.test.js</code> sowie <code>test/securityHardening.test.js</code> verifiziert:",
        reasons: [
          { h: "1. Standardmäßig AUS + leere Allowlist", p: "Bei Neuinstallation sind <code>websocket-proxy-enabled: false</code> und <code>websocket-allowed-sites: []</code> gesetzt. Auf fremden Seiten wird nichts injiziert." },
          { h: "2. Exakte Host-, Port- &amp; Subdomain-Prüfung", p: "<code>allowedSites.js</code> trennt Ports präzise und weist Präfix-Täuschungen wie <code>evil-example.com</code> ab." },
          { h: "3. Sofortige Löschung bei Tab-Schließung &amp; 10.000-Limit", p: "<code>chrome.tabs.onRemoved</code> leert den Tab-Speicher sofort, der Puffer ist auf <code>10.000</code> Events begrenzt und der Leerlauf-Keep-Alive wurde entfernt." },
          { h: "4. Privater <code>MessageChannel</code> &amp; Tab-Isolation", p: "Keine Payloads über <code>window.postMessage(..., \"*\")</code>; strikte <code>tabId</code>-Isolation im Hintergrund." },
        ],
      },
      fr: {
        title: "Sites Autorisés & Durcissement Fail-Closed",
        shortDesc: "DÉSACTIVÉ par défaut sur tous les sites. N'injecte le proxy WebSocket que sur les hôtes, ports ou sous-domaines explicitement autorisés.",
        safeBadge: "✓ Fail-Closed · DÉSACTIVÉ par défaut",
        eyebrow: "Architecture Sécurité v2.0.0 · Fail-Closed · Liste blanche explicite",
        subtitle: "Capture les WebSockets dès <code>document_start</code> (iframes incluses) — mais <strong>uniquement</strong> lorsque l'extension est activée et que l'hôte figure dans vos <strong>Sites autorisés</strong>.",
        cards: [
          { h: "Liste blanche en 1 clic & jokers", p: "Autorisez ou retirez l'onglet actif en un clic depuis la popup, ou ajoutez des hôtes précis (<code>localhost:3000</code>, <code>*.dev.interne</code>)." },
          { h: "MessageChannel privé & purge RAM immédiate", p: "Le transport repose sur un <code>MessagePort</code> authentifié et <code>chrome.tabs.onRemoved</code> efface immédiatement les données des onglets fermés." },
        ],
        risks: [
          "<strong>Permissions d'hôtes larges (<code>http://*/*</code>, <code>https://*/*</code>) :</strong> Nécessaires pour déboguer n'importe quel domaine de dev, risquées si actives par défaut.",
          "<strong>Rétention en RAM en clair :</strong> Sans purge, le trafic d'onglets fermés pourrait subsister dans le Service Worker.",
        ],
        safeIntro: "Conçu pour les environnements sensibles et prouvé dans <code>test/allowedSites.test.js</code> et <code>test/securityHardening.test.js</code> :",
        reasons: [
          { h: "1. DÉSACTIVÉ par défaut + liste vide", p: "Une nouvelle installation démarre avec <code>websocket-proxy-enabled: false</code> et <code>websocket-allowed-sites: []</code>." },
          { h: "2. Correspondance stricte hôte/port/sous-domaine", p: "<code>allowedSites.js</code> distingue les ports et bloque les faux préfixes comme <code>evil-example.com</code>." },
          { h: "3. Purge à la fermeture d'onglet &amp; plafond à 10 000", p: "<code>chrome.tabs.onRemoved</code> vide instantanément la RAM, le tampon est plafonné à <code>10 000</code> événements et le ping 15s inutile a été retiré." },
          { h: "4. <code>MessageChannel</code> privé &amp; isolation par <code>tabId</code>", p: "Zéro diffusion via <code>window.postMessage(..., \"*\")</code> et filtrage strict côté service worker." },
        ],
      },
    },
  },
];
