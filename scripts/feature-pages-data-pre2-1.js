// 4-language (DA / EN / DE / FR) documentation & security proofs for Pre-v2.0.0 Features #01-#06 (v1.0.0).

export const PRE2_FEATURES_1 = [
  {
    slug: "realtime-monitoring-connections",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #01",
    langs: {
      da: {
        title: "Realtidsovervågning & Forbindelsesoversigt",
        shortDesc: "Opfanger WebSocket-forbindelser fra document_start (inkl. iframes) med aktiv/inaktiv liste, trafikindikator, ignorer-knap og circuit breaker.",
        safeBadge: "✓ Fane-isoleret · RAM-begrænset",
        eyebrow: "Før v2.0.0 · Funktion #01 · Realtids-proxy · Fane-isoleret",
        subtitle: "Få øjeblikkeligt overblik over alle aktive og lukkede WebSocket-forbindelser (inkl. iframes) med live beskedtæller, blinkende aktivitetsindikator, søgning i forbindelser og beskyttelse mod høj trafik.",
        cards: [
          {
            h: "Aktiv/inaktiv liste & iframe-opfangning",
            p: "<code>WebSocketList.jsx</code> opdeler automatisk forbindelser i aktive og lukkede, viser seneste aktivitet med millisekund-præcision, understøtter tekst-/regex-søgning og fremhæver nye beskeder med et 300 ms flash.",
          },
          {
            h: "Høj-trafik-detektion, Ignorér & Circuit Breaker",
            p: "Forbindelser over 100–500 msg/s markeres tydeligt og kan ignoreres individuelt med ét klik. Den indbyggede circuit breaker i <code>injected.js</code> beskytter browseren mod overbelastning.",
          },
        ],
        risks: [
          "<strong>Baggrunds-RAM-forbrug ved høj trafik:</strong> Ubegrænset lagring af alle WebSocket-beskeder i <code>background.js</code> kunne bruge meget hukommelse eller lade følsomme data blive liggende i RAM.",
          "<strong>Lækage på tværs af faner:</strong> Hvis forbindelser fra én fane kunne ses fra en anden fane, kunne følsom trafik blandes sammen.",
          "<strong>Utilsigtet overvågning af følsomme sider:</strong> Hvis proxyen kørte ubetinget på alle websider, ville den også indfange bank- eller arbejds-faner.",
        ],
        safeIntro: "Overvågningsmotoren i <code>src/content/injected.js</code>, <code>content.js</code> og <code>background.js</code> er sikret hele vejen igennem:",
        reasons: [
          { h: "1. Streng <code>tabId</code>-isolation &amp; øjeblikkelig RAM-sletning", p: "<code>background.js</code> ruter udelukkende hændelser til den tilhørende fane og sletter straks alle data fra RAM via <code>chrome.tabs.onRemoved</code>, når fanen lukkes." },
          { h: "2. Hårdt 10.000-hændelsesloft &amp; circuit breaker", p: "Ringbufferen er begrænset til maksimalt <code>10.000</code> hændelser pr. fane, og høj trafik bremses automatisk uden at påvirke sidens egen WebSocket-forbindelse." },
          { h: "3. Privat <code>MessageChannel</code> (nul <code>postMessage(\"*\")</code>)", p: "Alle fangede forbindelser og rammer sendes over en privat <code>MessagePort</code> med 128-bit tilfældigt token — usynligt for sidens scripts og iframes." },
          { h: "4. Hærdet af v2.0.0 Fail-Closed Allowlist", p: "Siden v2.0.0 er overvågning slået FRA som standard og kører udelukkende på domæner i din eksplicitte <strong>Tilladte sider</strong>-liste." },
        ],
      },
      en: {
        title: "Real-Time Monitoring & Connection Inspector",
        shortDesc: "Captures WebSocket connections from document_start (including iframes) with active/closed lists, high-traffic indicators, per-socket ignore, and circuit breaker.",
        safeBadge: "✓ Tab-Isolated · RAM-Capped",
        eyebrow: "Pre-v2.0.0 · Feature #01 · Live Proxy · Tab-Isolated",
        subtitle: "Track every active and closed WebSocket connection (including iframes) with live message counters, 300ms new-message flash indicators, connection filtering, and high-traffic protection.",
        cards: [
          {
            h: "Active/Closed List & Iframe Capture",
            p: "<code>WebSocketList.jsx</code> separates active and closed sockets, formats millisecond timestamps, filters URLs/IDs with text or <code>/regex/</code>, and flashes new activity.",
          },
          {
            h: "High-Traffic Warnings, Ignore & Circuit Breaker",
            p: "Sockets exceeding 100–500 msg/s are flagged and can be muted individually with one click, while the built-in circuit breaker in <code>injected.js</code> protects page responsiveness.",
          },
        ],
        risks: [
          "<strong>Unbounded RAM Growth Under Load:</strong> Storing unlimited frames in <code>background.js</code> could consume excessive memory or retain sensitive session frames.",
          "<strong>Cross-Tab Data Leakage:</strong> Mixing WebSocket events across tabs would expose sensitive traffic to the wrong DevTools window.",
          "<strong>Unintended Capture on Sensitive Sites:</strong> Running capture unconditionally everywhere would monitor unrelated banking or classified tabs.",
        ],
        safeIntro: "The capture pipeline in <code>src/content/injected.js</code>, <code>content.js</code>, and <code>background.js</code> enforces hard boundaries:",
        reasons: [
          { h: "1. Strict <code>tabId</code> Isolation &amp; Instant Purge", p: "<code>background.js</code> scopes every event by <code>tabId</code> and wipes closed tabs from RAM immediately via <code>chrome.tabs.onRemoved</code>." },
          { h: "2. 10,000-Event Cap &amp; Non-Blocking Circuit Breaker", p: "In-memory storage is strictly capped at <code>10,000</code> events per tab, and burst traffic pauses capture without breaking the page's real socket." },
          { h: "3. Private <code>MessageChannel</code> (Zero <code>postMessage(\"*\")</code>)", p: "Captured events never touch open <code>window.postMessage</code>; they travel over a 128-bit token-authenticated private <code>MessagePort</code>." },
          { h: "4. Gated by v2.0.0 Fail-Closed Allowlist", p: "Monitoring is OFF by default and injects only on hosts explicitly listed in your <strong>Allowed Sites</strong> allowlist." },
        ],
      },
      de: {
        title: "Echtzeit-Überwachung & Verbindungsliste",
        shortDesc: "Erfasst WebSockets ab document_start (inkl. Iframes) mit Aktiv/Geschlossen-Liste, Traffic-Warnungen, Ignorieren-Schalter und Circuit Breaker.",
        safeBadge: "✓ Tab-isoliert · RAM-begrenzt",
        eyebrow: "Vor v2.0.0 · Funktion #01 · Live-Proxy · Tab-isoliert",
        subtitle: "Überblicken Sie alle aktiven und geschlossenen WebSocket-Verbindungen (inkl. Iframes) mit Nachrichtenzählern, 300-ms-Aktivitätsblinken, Filterung und Schutz bei hohem Datenaufkommen.",
        cards: [
          {
            h: "Aktiv/Geschlossen-Liste & Iframe-Erfassung",
            p: "<code>WebSocketList.jsx</code> trennt aktive und geschlossene Sockets, zeigt Millisekunden-Zeitstempel, filtert per Text/Regex und hebt neue Nachrichten sofort hervor.",
          },
          {
            h: "High-Traffic-Warnung, Ignorieren & Circuit Breaker",
            p: "Sockets über 100–500 Msg/s werden markiert und lassen sich per Klick ignorieren; der integrierte Circuit Breaker schützt die Browser-Leistung.",
          },
        ],
        risks: [
          "<strong>Unbegrenzter RAM-Verbrauch:</strong> Ungekappte Speicherung im Service Worker könnte Speicher erschöpfen oder sensible Daten zu lange vorhalten.",
          "<strong>Tab-übergreifende Datenvermischung:</strong> Ohne strikte Trennung könnten Events aus anderen Tabs sichtbar werden.",
          "<strong>Ungewollte Erfassung auf sensiblen Seiten:</strong> Eine dauerhaft aktive Erfassung auf allen Websites wäre ein Risiko.",
        ],
        safeIntro: "Die Erfassungspipeline in <code>injected.js</code>, <code>content.js</code> und <code>background.js</code> erzwingt harte Grenzen:",
        reasons: [
          { h: "1. Strikte <code>tabId</code>-Isolation &amp; sofortige Löschung", p: "<code>background.js</code> trennt alle Events nach <code>tabId</code> und löscht geschlossene Tabs sofort per <code>chrome.tabs.onRemoved</code>." },
          { h: "2. 10.000-Events-Limit &amp; Circuit Breaker", p: "Der Ringpuffer ist auf <code>10.000</code> Events pro Tab begrenzt; der Circuit Breaker pausiert nur die Aufzeichnung, nie den echten Socket." },
          { h: "3. Privater <code>MessageChannel</code>", p: "Alle Frames laufen über einen token-geschützten <code>MessagePort</code> — kein offenes <code>window.postMessage(..., \"*\")</code>." },
          { h: "4. Geschützt durch v2.0.0 Fail-Closed-Allowlist", p: "Standardmäßig AUS und ausschließlich auf explizit erlaubten Hosts aktiv." },
        ],
      },
      fr: {
        title: "Surveillance Temps Réel & Inspecteur de Connexions",
        shortDesc: "Capture les WebSockets dès document_start (iframes incluses) avec liste active/fermée, alertes de fort trafic, bouton Ignorer et disjoncteur.",
        safeBadge: "✓ Isolé par onglet · RAM plafonnée",
        eyebrow: "Avant v2.0.0 · Fonction #01 · Proxy temps réel · Isolé",
        subtitle: "Suivez toutes les connexions WebSocket actives et fermées (iframes comprises) avec compteurs en direct, flash d'activité 300 ms, filtrage et protection contre les pics de trafic.",
        cards: [
          {
            h: "Liste Actives/Fermées & Capture d'iframes",
            p: "<code>WebSocketList.jsx</code> sépare les sockets actifs et fermés, affiche les horodatages à la milliseconde, filtre par texte/regex et signale chaque nouvelle trame.",
          },
          {
            h: "Fort trafic, Ignorer par socket & Disjoncteur",
            p: "Les connexions dépassant 100–500 msg/s sont signalées et peuvent être ignorées en un clic ; le disjoncteur dans <code>injected.js</code> préserve la fluidité du navigateur.",
          },
        ],
        risks: [
          "<strong>Croissance illimitée de la RAM :</strong> Stocker un nombre illimité de trames dans <code>background.js</code> saturerait la mémoire ou retiendrait des données sensibles.",
          "<strong>Fuite inter-onglets :</strong> Mélanger les événements entre onglets exposerait le trafic d'un autre site.",
          "<strong>Capture involontaire :</strong> Une surveillance active partout intercepterait aussi les sites bancaires ou sensibles.",
        ],
        safeIntro: "La chaîne de capture (<code>injected.js</code>, <code>content.js</code>, <code>background.js</code>) impose des garde-fous stricts :",
        reasons: [
          { h: "1. Isolation stricte par <code>tabId</code> &amp; purge immédiate", p: "Chaque événement est cloisonné par <code>tabId</code> et purgé de la RAM dès <code>chrome.tabs.onRemoved</code>." },
          { h: "2. Plafond de 10 000 événements &amp; disjoncteur", p: "Le tampon est limité à <code>10 000</code> entrées par onglet et les pics mettent en pause la capture sans couper le socket réel." },
          { h: "3. <code>MessageChannel</code> privé uniquement", p: "Aucune trame ne transite via <code>window.postMessage(..., \"*\")</code> ; seul le <code>MessagePort</code> authentifié par jeton 128 bits est utilisé." },
          { h: "4. Protégé par la liste blanche Fail-Closed v2.0.0", p: "DÉSACTIVÉ par défaut et injecté uniquement sur vos <strong>Sites autorisés</strong>." },
        ],
      },
    },
  },
  {
    slug: "json-object-tree",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #02",
    langs: {
      da: {
        title: "Interaktivt JSON-objekttræ & CodeMirror-visning",
        shortDesc: "Viser WebSocket-beskeder som foldbare JSON-objekter — inkl. automatisk fortolkning af indlejrede JSON-strenge, SignalR og Socket.IO samt rå CodeMirror-visning.",
        safeBadge: "✓ 100% DevTools-lokal",
        eyebrow: "Før v2.0.0 · Funktion #02 · 100% DevTools-lokal · Nul XSS",
        subtitle: "Inspicér rå WebSocket-rammer som rigtige, foldbare JSON-objekter med automatisk udpakning af dobbelt-enkodede og indlejrede JSON-strenge, SignalR- og Socket.IO-rammer samt øjeblikkelig skift til CodeMirror.",
        cards: [
          {
            h: "Foldbart træ & automatisk JSON-udpakning",
            p: "<code>jsonObjectUtils.js</code> genkender automatisk almindelig JSON, dobbelt-enkodede JSON-strenge (<code>\"{\\\"a\\\":1}\"</code>), indlejrede JSON-felter, SignalR <code>\\x1e</code>-rammer og Socket.IO-præfikser.",
          },
          {
            h: "Hurtig kopiering & rå CodeMirror-visning",
            p: "Skift frit mellem interaktivt objekttræ (<code>JsonTreeViewer.jsx</code>) og rå CodeMirror-visning (<code>JsonViewer.jsx</code>) med søgning (Ctrl+F), linjebrydning og 1-klik kopiering.",
          },
        ],
        risks: [
          "<strong>XSS ved visning af ukendt JSON:</strong> Hvis JSON-nøgler eller værdier med <code>&lt;script&gt;</code> eller HTML blev indsat via <code>innerHTML</code>, kunne en ondsindet server afvikle kode i DevTools.",
          "<strong>Stack overflow / CPU-frys ved dyb rekursion:</strong> Dybt indlejrede JSON-strenge kunne låse parseren ved uendelig rekursiv udpakning.",
          "<strong>Usikker <code>eval()</code>-parsing:</strong> Brug af <code>eval</code> eller <code>new Function</code> til at parse JSON-lignende strenge ville bryde CSP og skabe kodeudførelse.",
        ],
        safeIntro: "Implementeringen i <code>src/utils/jsonObjectUtils.js</code>, <code>JsonTreeViewer.jsx</code> og <code>JsonViewer.jsx</code> eliminerer disse risici fuldstændigt:",
        reasons: [
          { h: "1. Kun ren <code>JSON.parse()</code> (nul <code>eval</code>)", p: "Al parsing bruger browserens native <code>JSON.parse()</code> under streng MV3 CSP (<code>script-src 'self'</code>). Der køres aldrig dynamisk kode." },
          { h: "2. Hårdt rekursionsloft (<code>depth &gt; 20</code>)", p: "<code>parseNestedJson()</code> stopper automatisk ved dybde 20, så dybt indlejrede strenge aldrig kan forårsage stack overflow." },
          { h: "3. 100% XSS-sikker React-rendering", p: "Alle nøgler og værdier renderes udelukkende som React-tekstnoder (nul <code>dangerouslySetInnerHTML</code> i hele kodebasen)." },
          { h: "4. 100% lokal &amp; flygtig RAM", p: "Ingen netværkskald, ingen eksterne skemaer og ingen lagring af rå beskeder på disken." },
        ],
      },
      en: {
        title: "Interactive JSON Object Tree & CodeMirror Viewer",
        shortDesc: "View WebSocket messages as collapsible JSON objects — with automatic unwrapping of nested stringified JSON, SignalR, Socket.IO, and raw CodeMirror view.",
        safeBadge: "✓ 100% DevTools-Only",
        eyebrow: "Pre-v2.0.0 · Feature #02 · 100% DevTools-Only · Zero XSS",
        subtitle: "Inspect raw WebSocket frames as real collapsible JSON trees with automatic unwrapping of double-encoded and nested stringified JSON, SignalR, and Socket.IO payloads, or switch instantly to CodeMirror.",
        cards: [
          {
            h: "Collapsible Tree & Nested JSON Unwrapping",
            p: "<code>jsonObjectUtils.js</code> automatically handles standard JSON, double-encoded JSON strings, nested stringified JSON fields, SignalR <code>\\x1e</code> frames, and Socket.IO prefixes.",
          },
          {
            h: "Instant Copy & Raw CodeMirror View",
            p: "Toggle effortlessly between the interactive object tree (<code>JsonTreeViewer.jsx</code>) and raw CodeMirror view (<code>JsonViewer.jsx</code>) with search (Ctrl+F), line wrap, and 1-click copy.",
          },
        ],
        risks: [
          "<strong>XSS via Untrusted JSON Rendering:</strong> Inserting JSON keys or values containing HTML/<code>&lt;script&gt;</code> tags via <code>innerHTML</code> could execute scripts inside DevTools.",
          "<strong>Stack Overflow on Deep Nesting:</strong> Deeply nested stringified JSON payloads could crash or freeze an unbounded recursive parser.",
          "<strong>Unsafe <code>eval()</code> Parsing:</strong> Evaluating JSON-like text with <code>eval</code> or <code>new Function</code> would enable remote code execution.",
        ],
        safeIntro: "Our implementation in <code>src/utils/jsonObjectUtils.js</code>, <code>JsonTreeViewer.jsx</code>, and <code>JsonViewer.jsx</code> neutralizes every risk:",
        reasons: [
          { h: "1. Native <code>JSON.parse()</code> Only (Zero <code>eval</code>)", p: "Strictly uses native <code>JSON.parse()</code> under MV3 CSP (<code>script-src 'self'</code>). Zero dynamic code evaluation anywhere." },
          { h: "2. Hard Recursion Cap (<code>depth &gt; 20</code>)", p: "<code>parseNestedJson()</code> stops recursion at depth 20, preventing stack overflows on crafted nested strings." },
          { h: "3. Strict React Text Nodes (Zero XSS)", p: "All keys and values render strictly as escaped React text nodes with zero <code>dangerouslySetInnerHTML</code> across the codebase." },
          { h: "4. 100% Local &amp; Ephemeral", p: "Runs exclusively inside DevTools RAM with zero external network calls and zero automatic disk writes." },
        ],
      },
      de: {
        title: "Interaktiver JSON-Objektbaum & CodeMirror-Ansicht",
        shortDesc: "Zeigt WebSocket-Nachrichten als aufklappbare JSON-Objekte — inkl. automatischem Parsen verschachtelter JSON-Strings, SignalR, Socket.IO und CodeMirror.",
        safeBadge: "✓ 100% DevTools-lokal",
        eyebrow: "Vor v2.0.0 · Funktion #02 · 100% DevTools-lokal · Kein XSS",
        subtitle: "Untersuchen Sie rohe WebSocket-Frames als aufklappbare JSON-Bäume mit automatischer Entpackung doppelt kodierter und verschachtelter JSON-Strings sowie CodeMirror-Rohansicht.",
        cards: [
          {
            h: "Aufklappbarer Baum & automatisches Entpacken",
            p: "<code>jsonObjectUtils.js</code> verarbeitet Standard-JSON, doppelt kodierte JSON-Strings, verschachtelte JSON-Felder, SignalR-<code>\\x1e</code>-Frames und Socket.IO-Präfixe.",
          },
          {
            h: "Schnellkopie & CodeMirror-Rohansicht",
            p: "Wechseln Sie sofort zwischen <code>JsonTreeViewer.jsx</code> und <code>JsonViewer.jsx</code> mit Suche (Strg+F), Zeilenumbruch und 1-Klick-Kopie.",
          },
        ],
        risks: [
          "<strong>XSS bei der JSON-Darstellung:</strong> Ungefilterte HTML-/<code>&lt;script&gt;</code>-Tags in JSON-Schlüsseln oder -Werten über <code>innerHTML</code> könnten Code in DevTools ausführen.",
          "<strong>Stack-Overflow bei tiefer Verschachtelung:</strong> Extrem verschachtelte JSON-Strings könnten einen unbegrenzten rekursiven Parser zum Absturz bringen.",
          "<strong>Unsicheres Parsen mit <code>eval()</code>:</strong> Dynamische Codeausführung beim Parsen würde die CSP verletzen und RCE ermöglichen.",
        ],
        safeIntro: "Die Umsetzung in <code>src/utils/jsonObjectUtils.js</code>, <code>JsonTreeViewer.jsx</code> und <code>JsonViewer.jsx</code> schließt jedes Risiko aus:",
        reasons: [
          { h: "1. Ausschließlich natives <code>JSON.parse()</code>", p: "Verwendet strikt <code>JSON.parse()</code> unter MV3-CSP (<code>script-src 'self'</code>) — kein <code>eval</code> oder <code>new Function</code>." },
          { h: "2. Harte Rekursionsgrenze (<code>depth &gt; 20</code>)", p: "<code>parseNestedJson()</code> beendet die Rekursion sicher ab Tiefe 20." },
          { h: "3. 100% XSS-sicheres React-Rendering", p: "Alle Schlüssel und Werte werden als sichere React-Textknoten gerendert (kein <code>dangerouslySetInnerHTML</code>)." },
          { h: "4. 100% lokal im DevTools-RAM", p: "Keine externen Anfragen, keine Telemetrie und keine automatische Festplattenspeicherung." },
        ],
      },
      fr: {
        title: "Arbre d'objets JSON interactif & Vue CodeMirror",
        shortDesc: "Affiche les messages WebSocket comme des objets JSON pliables — avec décodage automatique du JSON imbriqué, SignalR, Socket.IO et vue brute CodeMirror.",
        safeBadge: "✓ 100% local DevTools",
        eyebrow: "Avant v2.0.0 · Fonction #02 · 100% local DevTools · Zéro XSS",
        subtitle: "Inspectez les trames WebSocket brutes sous forme d'arbres JSON pliables avec dépliage automatique du JSON doublement encodé, SignalR et Socket.IO, ou basculez en vue CodeMirror.",
        cards: [
          {
            h: "Arbre pliable & dépliage JSON imbriqué",
            p: "<code>jsonObjectUtils.js</code> prend en charge le JSON standard, le JSON doublement encodé, les champs imbriqués, les trames SignalR <code>\\x1e</code> et les préfixes Socket.IO.",
          },
          {
            h: "Copie rapide & vue brute CodeMirror",
            p: "Basculez entre <code>JsonTreeViewer.jsx</code> et <code>JsonViewer.jsx</code> avec recherche (Ctrl+F), retour à la ligne et copie en 1 clic.",
          },
        ],
        risks: [
          "<strong>XSS lors du rendu JSON :</strong> Insérer des clés ou valeurs contenant du HTML/<code>&lt;script&gt;</code> via <code>innerHTML</code> permettrait d'exécuter du code dans DevTools.",
          "<strong>Débordement de pile (Stack Overflow) :</strong> Un JSON profondément imbriqué pourrait bloquer un analyseur récursif non borné.",
          "<strong>Analyse non sûre via <code>eval()</code> :</strong> Évaluer des chaînes via <code>eval</code> violerait la CSP et ouvrirait une exécution de code.",
        ],
        safeIntro: "Notre implémentation dans <code>src/utils/jsonObjectUtils.js</code>, <code>JsonTreeViewer.jsx</code> et <code>JsonViewer.jsx</code> élimine tous ces risques :",
        reasons: [
          { h: "1. Uniquement <code>JSON.parse()</code> natif", p: "Aucun <code>eval</code> ni <code>new Function</code>, sous CSP MV3 stricte (<code>script-src 'self'</code>)." },
          { h: "2. Plafond de récursion (<code>depth &gt; 20</code>)", p: "<code>parseNestedJson()</code> s'arrête proprement au-delà de 20 niveaux d'imbrication." },
          { h: "3. Rendu texte React pur (zéro XSS)", p: "Toutes les clés et valeurs sont rendues comme nœuds texte React échappés (zéro <code>dangerouslySetInnerHTML</code>)." },
          { h: "4. 100% local &amp; en RAM éphémère", p: "Zéro appel réseau externe et zéro écriture automatique des messages sur le disque." },
        ],
      },
    },
  },
  {
    slug: "message-filtering-search",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #03",
    langs: {
      da: {
        title: "Live Beskedfiltrering, Regex-søgning & Split-layout",
        shortDesc: "Filtrér på retning (Indgående/Udgående), søg med fritekst eller /regex/flags, inverter resultater, sortér tidsstempler og skift mellem lodret/vandret split.",
        safeBadge: "✓ 100% skrivebeskyttet DevTools",
        eyebrow: "Før v2.0.0 · Funktion #03 · Regex & Invertering · Skrivebeskyttet",
        subtitle: "Find præcis den WebSocket-ramme du leder efter i støjende strømme med retningsfilter, tekst- og <code>/regex/flags</code>-søgning, inverteret match, sortering og justerbare split-paneler.",
        cards: [
          {
            h: "Retning, Tekst, Regex & Invertering",
            p: "<code>filterUtils.js</code> understøtter øjeblikkelig filtrering på <code>all / outgoing / incoming</code>, case-insensitiv tekstsøgning, ægte <code>/mønster/flag</code>-regex, invertering (skjul match) og O(n)-deduplikering.",
          },
          {
            h: "Tidsstempelsortering & Lodret/Vandret Layout",
            p: "Sortér beskeder stigende eller faldende, og skift mellem lodret og vandret split med <code>react-resizable-panels</code> — kun dit layout-valg gemmes lokalt (<code>websocket-message-layout</code>).",
          },
        ],
        risks: [
          "<strong>Ugyldigt regex-mønster der crasher UI:</strong> Hvis en bruger taster et ukomplet regex (f.eks. <code>/[abc/</code>), kunne en ubeskyttet <code>new RegExp()</code> få hele panelet til at kaste en fejl.",
          "<strong>XSS ved visning af søgeord eller matchede rammer:</strong> Ufiltreret HTML-fremhævning kunne eksekvere script-tags fra beskedindhold.",
          "<strong> utilsigtet ændring af trafik:</strong> En fejl i filtrering må aldrig ændre eller blokere sidens rigtige WebSocket-beskeder.",
        ],
        safeIntro: "<code>src/utils/filterUtils.js</code> og <code>MessageDetails.jsx</code> kører rent skrivebeskyttet i DevTools-panelet:",
        reasons: [
          { h: "1. Fejlsikker <code>parseRegexFromFilter()</code>", p: "Alle regex-udtryk parses i en <code>try/catch</code>-blok og falder automatisk og sikkert tilbage til ren tekstsøgning ved ugyldig syntaks." },
          { h: "2. 100% skrivebeskyttet &amp; nul side-påvirkning", p: "Filtrering ændrer kun visningen i DevTools-RAM og sender aldrig kommandoer til websiden eller serveren." },
          { h: "3. O(n)-deduplikering &amp; XSS-sikker React-visning", p: "Beskeder filtreres uden DOM-injektion (nul <code>innerHTML</code>) og deduplikeres effektivt med <code>Set</code>." },
          { h: "4. Kun UI-præference i <code>localStorage</code>", p: "Kun strengen <code>\"vertical\"</code> eller <code>\"horizontal\"</code> gemmes — aldrig søgeord eller beskedindhold." },
        ],
      },
      en: {
        title: "Live Message Filtering, Regex Search & Split Layouts",
        shortDesc: "Filter by direction (Incoming/Outgoing), search with plain text or /regex/flags, invert matches, toggle timestamp order, and switch vertical/horizontal split panes.",
        safeBadge: "✓ 100% Read-Only DevTools",
        eyebrow: "Pre-v2.0.0 · Feature #03 · Regex & Invert · Read-Only",
        subtitle: "Cut through noisy WebSocket streams instantly with direction filters, plain-text and <code>/regex/flags</code> search, match inversion, asc/desc timestamp sorting, and resizable split layouts.",
        cards: [
          {
            h: "Direction, Text, Regex & Invert Filter",
            p: "<code>filterUtils.js</code> supports instant <code>all / outgoing / incoming</code> filtering, case-insensitive substring matching, native <code>/pattern/flags</code> regex, match inversion, and O(n) deduplication.",
          },
          {
            h: "Timestamp Sorting & Resizable Split Views",
            p: "Flip between newest-first and oldest-first sorting and switch vertical or horizontal split views via <code>react-resizable-panels</code> (only the layout preference persists locally).",
          },
        ],
        risks: [
          "<strong>Malformed Regex Crashing DevTools:</strong> Typing an incomplete regex like <code>/[abc/</code> into an unguarded <code>new RegExp()</code> could throw and break rendering.",
          "<strong>XSS in Search Highlighting:</strong> Rendering matched message excerpts with raw HTML strings could execute payloads from server frames.",
          "<strong>Side Effects on Live Traffic:</strong> Filtering logic must never drop or mutate real WebSocket traffic on the page.",
        ],
        safeIntro: "<code>src/utils/filterUtils.js</code> and <code>MessageDetails.jsx</code> operate strictly read-only inside DevTools:",
        reasons: [
          { h: "1. Crash-Safe <code>parseRegexFromFilter()</code>", p: "Regex compilation is wrapped in <code>try/catch</code> and gracefully falls back to plain substring matching on invalid patterns." },
          { h: "2. 100% Read-Only UI Projection", p: "Filtering runs purely on DevTools React state and never injects scripts, mutates frames, or contacts external services." },
          { h: "3. O(n) Deduplication &amp; Escaped React Rendering", p: "Uses a linear <code>Set</code> pass and escaped React text nodes with zero <code>dangerouslySetInnerHTML</code>." },
          { h: "4. Zero Sensitive Persistence", p: "Only the layout mode (<code>\"vertical\"</code> or <code>\"horizontal\"</code>) is stored in <code>localStorage</code> — never filter queries or message payloads." },
        ],
      },
      de: {
        title: "Live-Nachrichtenfilter, Regex-Suche & Split-Layout",
        shortDesc: "Filtern nach Richtung (Ein-/Ausgehend), Suche per Text oder /regex/flags, Invertierung, Zeitstempel-Sortierung und vertikales/horizontales Split-Layout.",
        safeBadge: "✓ 100% schreibgeschützt",
        eyebrow: "Vor v2.0.0 · Funktion #03 · Regex & Invertierung · Nur-Lesen",
        subtitle: "Finden Sie relevante Frames in Sekunden durch Richtungsfilter, Text- und <code>/regex/flags</code>-Suche, Treffer-Invertierung, Sortierung und flexible Split-Ansichten.",
        cards: [
          {
            h: "Richtung, Text, Regex & Invertierung",
            p: "<code>filterUtils.js</code> kombiniert Richtungsfilter, Groß-/Kleinschreibungs-unabhängige Suche, echtes <code>/muster/flags</code>-Regex, Invertierung und O(n)-Deduplizierung.",
          },
          {
            h: "Sortierung & Anpassbares Split-Layout",
            p: "Wechseln Sie zwischen auf-/absteigender Zeitstempel-Sortierung sowie vertikalem und horizontalem Split per <code>react-resizable-panels</code>.",
          },
        ],
        risks: [
          "<strong>Absturz durch ungültiges Regex:</strong> Unvollständige Ausdrücke wie <code>/[abc/</code> könnten ein ungeschütztes <code>new RegExp()</code> zum Absturz bringen.",
          "<strong>XSS bei Treffer-Hervorhebung:</strong> Unsicheres HTML-Rendering von Suchtreffern könnte Skript-Tags ausführen.",
          "<strong>Eingriff in Live-Traffic:</strong> Filterlogik darf echte WebSocket-Frames niemals verändern oder verwerfen.",
        ],
        safeIntro: "<code>src/utils/filterUtils.js</code> und <code>MessageDetails.jsx</code> arbeiten rein lesend im DevTools-Speicher:",
        reasons: [
          { h: "1. Abgesichertes <code>parseRegexFromFilter()</code>", p: "Fehlerhafte Regex-Muster werden per <code>try/catch</code> abgefangen und fallen nahtlos auf Textsuche zurück." },
          { h: "2. 100% Nur-Lesen ohne Seiten-Eingriff", p: "Wirkt ausschließlich auf die lokale DevTools-Ansicht — null Einfluss auf aktive Sockets." },
          { h: "3. O(n)-Deduplizierung &amp; sicheres React-Rendering", p: "Nutzt ein lineares <code>Set</code> und strikt maskierte React-Textknoten ohne <code>innerHTML</code>." },
          { h: "4. Keine sensiblen Daten im Speicher", p: "Nur <code>\"vertical\"</code>/<code>\"horizontal\"</code> wird gespeichert — niemals Suchbegriffe oder Payloads." },
        ],
      },
      fr: {
        title: "Filtrage en Direct, Recherche Regex & Disposition Divisée",
        shortDesc: "Filtrez par direction (Entrant/Sortant), recherchez en texte ou /regex/flags, inversez les résultats, triez par horodatage et choisissez un split vertical ou horizontal.",
        safeBadge: "✓ 100% lecture seule DevTools",
        eyebrow: "Avant v2.0.0 · Fonction #03 · Regex & Inversion · Lecture seule",
        subtitle: "Isolez instantanément les trames utiles dans les flux denses grâce aux filtres de direction, la recherche texte et <code>/regex/flags</code>, l'inversion, le tri et les panneaux redimensionnables.",
        cards: [
          {
            h: "Direction, Texte, Regex & Inversion",
            p: "<code>filterUtils.js</code> gère le filtrage <code>all / outgoing / incoming</code>, la recherche insensible à la casse, les expressions <code>/motif/flags</code>, l'inversion et la déduplication O(n).",
          },
          {
            h: "Tri chronologique & Panneaux redimensionnables",
            p: "Inversez l'ordre chronologique et basculez entre affichage vertical et horizontal avec <code>react-resizable-panels</code>.",
          },
        ],
        risks: [
          "<strong>Crash sur regex invalide :</strong> Une expression incomplète comme <code>/[abc/</code> dans un <code>new RegExp()</code> non protégé ferait planter l'interface.",
          "<strong>XSS lors de l'affichage :</strong> Un rendu HTML brut des résultats pourrait exécuter du code issu d'un message.",
          "<strong>Impact sur le trafic réel :</strong> Le filtrage ne doit jamais altérer les trames échangées par la page.",
        ],
        safeIntro: "<code>src/utils/filterUtils.js</code> et <code>MessageDetails.jsx</code> fonctionnent strictement en lecture seule dans DevTools :",
        reasons: [
          { h: "1. <code>parseRegexFromFilter()</code> tolérant aux erreurs", p: "Compilé dans un bloc <code>try/catch</code> avec repli automatique sur la recherche textuelle." },
          { h: "2. 100% lecture seule", p: "N'agit que sur l'état React de DevTools — zéro modification de la page ou du socket." },
          { h: "3. Déduplication O(n) &amp; rendu React échappé", p: "Passe linéaire par <code>Set</code> et nœuds texte React sans <code>dangerouslySetInnerHTML</code>." },
          { h: "4. Aucune donnée sensible persistée", p: "Seule la préférence <code>\"vertical\"</code> ou <code>\"horizontal\"</code> est sauvegardée localement." },
        ],
      },
    },
  },
  {
    slug: "json-message-grouping",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #04",
    langs: {
      da: {
        title: "Gruppering & Sortering på JSON-felter",
        shortDesc: "Gruppér sammenhørende WebSocket-beskeder efter et valgfrit JSON-felt (f.eks. requestID), filtrér på feltværdi, vælg visningsfelt og fold grupper sammen.",
        safeBadge: "✓ WeakMap-cache & nul eval",
        eyebrow: "Før v2.0.0 · Funktion #04 · JSON-gruppering · 100% DevTools-lokal",
        subtitle: "Saml hele samtaler og RPC-forløb ved at gruppere beskeder på vilkårlige indlejrede JSON-stier (f.eks. <code>requestID</code> eller <code>meta.traceId</code>), med valgfri værdifiltrering og foldbare sektioner.",
        cards: [
          {
            h: "Fleksibel feltsti & automatisk nøglesøgning",
            p: "<code>messageGrouping.js</code> finder værdier via både punktum-stier (<code>data.id</code>) og rekursiv case-insensitiv nøglesøgning på tværs af både JSON og dekodet Protobuf.",
          },
          {
            h: "Brugerdefineret gruppenavn & sortering",
            p: "Vælg et visningsfelt som overskrift for hver gruppe, filtrér til en bestemt gruppeværdi, og sortér grupper efter første udgående besked eller seneste aktivitet.",
          },
        ],
        risks: [
          "<strong>Prototype-forurening ved sti-opslag:</strong> Hvis en sti som <code>__proto__.polluted</code> eller <code>constructor</code> evalueres usikkert eller muterer objekter, kunne det skabe fejl.",
          "<strong>Hukommelseslækage ved caching af beskeder:</strong> En almindelig <code>Map</code>-cache over beskedobjekter kunne forhindre garbage collection når beskeder ryddes.",
          "<strong>XSS i gruppeoverskrifter:</strong> Visning af server-kontrollerede feltværdier som gruppeoverskrifter skal undgå HTML-injektion.",
        ],
        safeIntro: "<code>src/utils/messageGrouping.js</code> er rent funktionel, hukommelsessikker og skrivebeskyttet:",
        reasons: [
          { h: "1. <code>WeakMap</code>-cache (nul hukommelseslækage)", p: "<code>createMessageGroupingCache()</code> bruger en <code>WeakMap</code>, så når beskeder fjernes fra listen, frigives cachen automatisk af garbage collectoren." },
          { h: "2. Kun skrivebeskyttet læsning &amp; ren <code>JSON.parse()</code>", p: "<code>getValueByPath()</code> og <code>findValuesByKey()</code> muterer aldrig objekter og bruger aldrig <code>eval()</code> eller <code>new Function()</code>." },
          { h: "3. 100% XSS-sikre gruppeoverskrifter", p: "Gruppeværdier og visningsfelter normaliseres til tekststrenge og renderes kun som escapede React-tekstnoder." },
          { h: "4. 100% lokal &amp; flygtig", p: "Grupperingsindstillinger og grupper lever udelukkende i DevTools-panelets RAM uden netværks- eller diskskrivning." },
        ],
      },
      en: {
        title: "JSON Field Message Grouping & Sorting",
        shortDesc: "Group related WebSocket messages by any JSON field path (e.g. requestID), filter by value, pick a custom display field, and collapse groups cleanly.",
        safeBadge: "✓ WeakMap Cache & Zero eval",
        eyebrow: "Pre-v2.0.0 · Feature #04 · JSON Grouping · 100% DevTools-Only",
        subtitle: "Organize interleaved WebSocket traffic into collapsible threads by grouping on any JSON path (e.g. <code>requestID</code> or <code>meta.traceId</code>), with value filtering and custom group headers.",
        cards: [
          {
            h: "Dot-Path & Deep Key Extraction",
            p: "<code>messageGrouping.js</code> extracts group keys via dot-paths (<code>data.id</code>) or case-insensitive recursive lookup across both JSON payloads and decoded Protobuf objects.",
          },
          {
            h: "Custom Display Labels & Sort Modes",
            p: "Surface a secondary field in the group header, filter down to a specific group value, collapse individual groups, and sort by first outgoing message or latest activity.",
          },
        ],
        risks: [
          "<strong>Prototype Pollution on Path Lookup:</strong> Unsafe property writes or path evaluation could mutate prototypes or throw on crafted keys.",
          "<strong>Memory Retention in Parsing Caches:</strong> Caching parsed JSON in a strong <code>Map</code> could retain cleared message objects in DevTools RAM.",
          "<strong>XSS in Group Header Labels:</strong> Server-supplied field values rendered into group headers must never be parsed as HTML.",
        ],
        safeIntro: "<code>src/utils/messageGrouping.js</code> is pure, read-only, and memory-safe:",
        reasons: [
          { h: "1. <code>WeakMap</code> Parsing Cache (Zero Leaks)", p: "<code>createMessageGroupingCache()</code> uses a <code>WeakMap</code>, so clearing messages lets JavaScript garbage-collect cached parse entries automatically." },
          { h: "2. Read-Only Traversal &amp; Native <code>JSON.parse()</code>", p: "<code>getValueByPath()</code> and <code>findValuesByKey()</code> never write to objects and never invoke <code>eval()</code>." },
          { h: "3. Escaped React Group Headers (Zero XSS)", p: "Extracted group values are normalized to strings and rendered strictly as React text nodes." },
          { h: "4. 100% Local &amp; Ephemeral", p: "Runs exclusively inside DevTools RAM with zero disk persistence and zero external calls." },
        ],
      },
      de: {
        title: "JSON-Feld-Gruppierung & Sortierung",
        shortDesc: "Gruppieren Sie WebSocket-Nachrichten nach beliebigen JSON-Feldern (z. B. requestID), filtern Sie nach Werten, wählen Sie Anzeigefelder und klappen Sie Gruppen ein.",
        safeBadge: "✓ WeakMap-Cache & Kein eval",
        eyebrow: "Vor v2.0.0 · Funktion #04 · JSON-Gruppierung · DevTools-lokal",
        subtitle: "Bündeln Sie zusammengehörige Nachrichten anhand beliebiger JSON-Pfade (z. B. <code>requestID</code>), filtern Sie nach Gruppenwerten und sortieren Sie aufklappbare Abschnitte.",
        cards: [
          {
            h: "Punktpfad- & Tiefensuche",
            p: "<code>messageGrouping.js</code> liest Gruppenschlüssel über Punktpfade (<code>data.id</code>) oder rekursive Schlüsselsuche in JSON und dekodiertem Protobuf.",
          },
          {
            h: "Benutzerdefinierte Gruppenköpfe & Sortierung",
            p: "Wählen Sie ein Anzeigefeld als Gruppenüberschrift, filtern Sie nach einem konkreten Wert und sortieren Sie nach erster ausgehender Nachricht.",
          },
        ],
        risks: [
          "<strong>Prototype Pollution bei Pfad-Zugriffen:</strong> Unsichere Pfad-Auswertung könnte Objekte mutieren.",
          "<strong>Speicherlecks durch Caching:</strong> Ein starker <code>Map</code>-Cache könnte gelöschte Nachrichten im Speicher festhalten.",
          "<strong>XSS in Gruppenüberschriften:</strong> Vom Server stammende Feldwerte dürfen nie als HTML interpretiert werden.",
        ],
        safeIntro: "<code>src/utils/messageGrouping.js</code> arbeitet rein lesend und speichersicher:",
        reasons: [
          { h: "1. <code>WeakMap</code>-Cache ohne Speicherlecks", p: "<code>createMessageGroupingCache()</code> nutzt eine <code>WeakMap</code>, sodass geleerte Nachrichten sofort vom Garbage Collector freigegeben werden." },
          { h: "2. Rein lesender Zugriff &amp; natives <code>JSON.parse()</code>", p: "Kein Schreiben auf Objekte und keinerlei <code>eval()</code>." },
          { h: "3. XSS-sichere React-Gruppenköpfe", p: "Alle Feldwerte werden als sichere React-Textknoten gerendert." },
          { h: "4. 100% lokal im DevTools-RAM", p: "Keine Netzwerkzugriffe und keine Speicherung auf der Festplatte." },
        ],
      },
      fr: {
        title: "Groupement & Tri par Champ JSON",
        shortDesc: "Regroupez les messages WebSocket selon n'importe quel champ JSON (ex. requestID), filtrez par valeur, choisissez un libellé et pliez les groupes.",
        safeBadge: "✓ Cache WeakMap & zéro eval",
        eyebrow: "Avant v2.0.0 · Fonction #04 · Groupement JSON · Local DevTools",
        subtitle: "Rassemblez les échanges liés en sections pliables selon n'importe quel chemin JSON (ex. <code>requestID</code> ou <code>meta.traceId</code>), avec filtrage par valeur et tri dédié.",
        cards: [
          {
            h: "Extraction par chemin & recherche récursive",
            p: "<code>messageGrouping.js</code> extrait les clés via chemin pointé (<code>data.id</code>) ou recherche récursive insensible à la casse sur JSON et Protobuf décodé.",
          },
          {
            h: "En-têtes personnalisés & modes de tri",
            p: "Affichez un champ secondaire en titre de groupe, filtrez sur une valeur précise et triez selon le premier message sortant.",
          },
        ],
        risks: [
          "<strong>Pollution de prototype :</strong> Une résolution de chemin non maîtrisée pourrait altérer des objets.",
          "<strong>Fuites mémoire dans le cache :</strong> Une <code>Map</code> classique retiendrait les messages supprimés en RAM.",
          "<strong>XSS dans les titres de groupe :</strong> Les valeurs issues du serveur ne doivent jamais être injectées en HTML brut.",
        ],
        safeIntro: "<code>src/utils/messageGrouping.js</code> est purement fonctionnel, en lecture seule et sûr en mémoire :",
        reasons: [
          { h: "1. Cache <code>WeakMap</code> sans fuite mémoire", p: "<code>createMessageGroupingCache()</code> libère automatiquement les entrées dès que les messages sont effacés." },
          { h: "2. Lecture seule &amp; <code>JSON.parse()</code> natif", p: "Aucune mutation d'objet et aucun appel à <code>eval()</code>." },
          { h: "3. En-têtes React échappés (zéro XSS)", p: "Les valeurs extraites sont normalisées en chaînes et rendues comme nœuds texte React." },
          { h: "4. 100% local &amp; éphémère", p: "Exécution exclusivement dans la RAM de DevTools sans écriture disque ni réseau." },
        ],
      },
    },
  },
  {
    slug: "favorites-quick-replay",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #05",
    langs: {
      da: {
        title: "Ubegrænsede Favoritter & 1-Klik Genafspilning",
        shortDesc: "Stjernemarkér enhver besked direkte fra listen, søg i favoritter, omdøb og redigér indholdet inline, og genafspil udgående eller simuleret indgående med ét klik.",
        safeBadge: "✓ Brugerstyret & nul cloud-sync",
        eyebrow: "Før v2.0.0 · Funktion #05 · Favoritbibliotek · 100% lokal lagring",
        subtitle: "Byg dit eget lokale bibliotek over hyppigt brugte WebSocket-beskeder uden antalsgrænse — med 1-klik stjernemarkering, inline-redigering, søgning og øjeblikkelig afsendelse.",
        cards: [
          {
            h: "Stjernemarkér, Søg & Redigér inline",
            p: "<code>FavoritesTab.jsx</code> og <code>favoritesService.js</code> lader dig gemme enhver besked fra beskedlisten, give den navn, søge i alle gemte payloads og redigere direkte med <em>Gem &amp; Send</em>.",
          },
          {
            h: "Send udgående, simulér indgående eller åbn i editor",
            p: "Hver favorit kan sendes direkte til serveren, injiceres lokalt som <code>Server → Klient</code> eller indlæses i den flydende CodeMirror-editor.",
          },
        ],
        risks: [
          "<strong>Lokal lagring af følsomme payloads:</strong> Gemte favoritter opbevares i browserens <code>localStorage</code> under nøglen <code>websocket-favorites</code>, så man bør undgå at stjernemarkere produktions-tokens.",
          "<strong>Forfalsket afsendelse fra websider:</strong> Hvis en webside kunne udløse afspilning af favoritter, kunne den sende uautoriserede beskeder.",
          "<strong>XSS ved visning af gemte navne/payloads:</strong> Favoritnavne og JSON-forhåndsvisninger skal renderes sikkert.",
        ],
        safeIntro: "Favoritsystemet i <code>src/utils/favoritesService.js</code> og <code>FavoritesTab.jsx</code> er strengt isoleret til din egen lokale browser:",
        reasons: [
          { h: "1. Kun eksplicit opt-in &amp; 1-klik sletning", p: "Intet gemmes automatisk — en besked lagres kun når du aktivt klikker på stjernen, og kan slettes enkeltvis eller samlet når som helst." },
          { h: "2. Nul cloud-synkronisering &amp; nul eksterne servere", p: "Favoritter forlader aldrig din lokale browserprofil og synkroniseres ikke til nogen ekstern tjeneste." },
          { h: "3. Afspilning kun over privat <code>MessageChannel</code>", p: "Når du klikker Send/Modtag på en favorit, går kommandoen fra DevTools via <code>background.js</code> (blokeret for content scripts) til den token-beskyttede <code>MessagePort</code>." },
          { h: "4. XSS-sikker React-visning", p: "Alle favoritnavne, datoer og forhåndsvisninger renderes som escapede React-tekstnoder (nul <code>dangerouslySetInnerHTML</code>)." },
        ],
      },
      en: {
        title: "Unlimited Favorites & One-Click Replay",
        shortDesc: "Star any message right from the list, search your saved library, rename and edit payloads inline, and replay outgoing or simulated incoming frames in one click.",
        safeBadge: "✓ Explicit Opt-In · Zero Cloud Sync",
        eyebrow: "Pre-v2.0.0 · Feature #05 · Favorites Library · 100% Local Storage",
        subtitle: "Build an unlimited local library of reusable WebSocket payloads with one-click starring from the message list, instant search, inline editing, Save & Send, and bidirectional replay.",
        cards: [
          {
            h: "One-Click Star, Search & Inline Edit",
            p: "<code>FavoritesTab.jsx</code> and <code>favoritesService.js</code> let you star captured messages, assign custom names, filter saved payloads, and edit inline with <em>Save &amp; Send</em>.",
          },
          {
            h: "Send Outgoing, Simulate Incoming, or Load to Editor",
            p: "Replay any favorite directly to the server, inject it locally as a <code>Server → Client</code> frame, or load it into the floating CodeMirror editor.",
          },
        ],
        risks: [
          "<strong>Local Persistence of Starred Payloads:</strong> Favorites persist in extension <code>localStorage</code> (<code>websocket-favorites</code>), so users should avoid starring production secrets.",
          "<strong>Unauthorized Replay from Web Pages:</strong> A web page must never be able to trigger replay of saved favorites.",
          "<strong>XSS in Saved Names or Previews:</strong> Rendering favorite names or payloads unsafely could inject HTML into DevTools.",
        ],
        safeIntro: "Favorites in <code>src/utils/favoritesService.js</code> and <code>FavoritesTab.jsx</code> remain strictly local and user-controlled:",
        reasons: [
          { h: "1. Explicit Opt-In Only &amp; Instant Deletion", p: "Nothing is auto-saved; payloads are persisted only when you click the star icon and can be deleted individually at any time." },
          { h: "2. Zero Cloud Sync or External Telemetry", p: "Favorites stay strictly inside your local browser profile — never uploaded or synced to any server." },
          { h: "3. Replay Strictly via Private <code>MessageChannel</code>", p: "Send/Receive actions travel from DevTools through <code>background.js</code> (rejecting content scripts) over the 128-bit authenticated <code>MessagePort</code>." },
          { h: "4. XSS-Safe React Rendering", p: "Names, timestamps, and 150-char previews render strictly as escaped React text nodes." },
        ],
      },
      de: {
        title: "Unbegrenzte Favoriten & 1-Klick-Wiedergabe",
        shortDesc: "Markieren Sie jede Nachricht als Favorit, durchsuchen und bearbeiten Sie Payloads inline und senden Sie sie mit einem Klick erneut.",
        safeBadge: "✓ Explizites Opt-In · Kein Cloud-Sync",
        eyebrow: "Vor v2.0.0 · Funktion #05 · Favoritenbibliothek · 100% lokal",
        subtitle: "Erstellen Sie eine unbegrenzte lokale Bibliothek häufig genutzter WebSocket-Nachrichten mit 1-Klick-Stern, Suche, Inline-Bearbeitung und direktem Senden oder Simulieren.",
        cards: [
          {
            h: "1-Klick-Favorit, Suche & Inline-Bearbeitung",
            p: "<code>FavoritesTab.jsx</code> und <code>favoritesService.js</code> bieten Benennung, Suche, Inline-Bearbeitung sowie direktes <em>Speichern &amp; Senden</em>.",
          },
          {
            h: "Senden, Empfangen simulieren oder im Editor öffnen",
            p: "Jeder Favorit lässt sich direkt an den Server senden, als <code>Server → Client</code> simulieren oder in den CodeMirror-Editor laden.",
          },
        ],
        risks: [
          "<strong>Lokale Speicherung von Payloads:</strong> Favoriten liegen lokal im <code>localStorage</code> (<code>websocket-favorites</code>); Produktions-Tokens sollten nicht gespeichert werden.",
          "<strong>Unbefugte Wiedergabe durch Webseiten:</strong> Eine Seite darf gespeicherte Favoriten niemals auslösen können.",
          "<strong>XSS in Favoritennamen:</strong> Gespeicherte Namen und Vorschauen müssen sicher gerendert werden.",
        ],
        safeIntro: "Das Favoritensystem in <code>favoritesService.js</code> und <code>FavoritesTab.jsx</code> bleibt vollständig lokal und abgesichert:",
        reasons: [
          { h: "1. Nur explizites Opt-In &amp; sofortiges Löschen", p: "Nichts wird automatisch gespeichert — nur aktiv markierte Nachrichten werden lokal abgelegt." },
          { h: "2. Kein Cloud-Sync, keine Server", p: "Favoriten verlassen niemals Ihr lokales Browserprofil." },
          { h: "3. Wiedergabe nur über privaten <code>MessageChannel</code>", p: "Befehle laufen ausschließlich von DevTools über <code>background.js</code> an den token-geschützten <code>MessagePort</code>." },
          { h: "4. XSS-sicheres React-Rendering", p: "Alle Namen und Vorschauen werden als sichere React-Textknoten ausgegeben." },
        ],
      },
      fr: {
        title: "Favoris Illimités & Rejeu en 1 Clic",
        shortDesc: "Ajoutez tout message aux favoris en 1 clic, recherchez, renommez et éditez en ligne puis rejouez en émission ou en réception simulée.",
        safeBadge: "✓ Opt-in explicite · Zéro cloud",
        eyebrow: "Avant v2.0.0 · Fonction #05 · Favoris · Stockage 100% local",
        subtitle: "Constituez une bibliothèque locale illimitée de messages WebSocket réutilisables avec ajout en 1 clic, recherche, édition en ligne et envoi bidirectionnel.",
        cards: [
          {
            h: "Ajout 1 clic, Recherche & Édition en ligne",
            p: "<code>FavoritesTab.jsx</code> et <code>favoritesService.js</code> permettent de nommer, filtrer et modifier vos favoris avec <em>Enregistrer &amp; Envoyer</em>.",
          },
          {
            h: "Envoyer, Simuler la réception ou Charger dans l'éditeur",
            p: "Rejouez n'importe quel favori vers le serveur, injectez-le en <code>Serveur → Client</code> ou ouvrez-le dans l'éditeur flottant CodeMirror.",
          },
        ],
        risks: [
          "<strong>Persistance locale des charges utiles :</strong> Les favoris sont stockés dans <code>localStorage</code> (<code>websocket-favorites</code>) ; évitez d'y enregistrer des jetons sensibles.",
          "<strong>Rejeu non autorisé depuis une page :</strong> Aucune page web ne doit pouvoir déclencher l'envoi d'un favori.",
          "<strong>XSS dans les noms/aperçus :</strong> Les libellés doivent être rendus sans interprétation HTML.",
        ],
        safeIntro: "Les favoris (<code>favoritesService.js</code> et <code>FavoritesTab.jsx</code>) sont strictement locaux et sous votre contrôle :",
        reasons: [
          { h: "1. Opt-in explicite &amp; suppression immédiate", p: "Rien n'est enregistré automatiquement : seules les trames explicitement étoilées sont conservées." },
          { h: "2. Zéro synchronisation cloud", p: "Vos favoris ne quittent jamais votre profil de navigateur local." },
          { h: "3. Rejeu via <code>MessageChannel</code> privé uniquement", p: "Les actions transitent de DevTools via <code>background.js</code> vers le <code>MessagePort</code> authentifié." },
          { h: "4. Rendu React échappé (zéro XSS)", p: "Noms, dates et aperçus sont rendus comme nœuds texte React purs." },
        ],
      },
    },
  },
  {
    slug: "floating-message-simulator",
    group: "pre2",
    version: "v1.0.0",
    code: "Pre-2.0 #06",
    langs: {
      da: {
        title: "Flydende Beskedsimulator (Klient ↔ Server)",
        shortDesc: "Træk-og-tilpas flydende vindue med CodeMirror JSON-editor til at sende live udgående beskeder eller injicere lokale Server → Klient-beskeder.",
        safeBadge: "✓ Privat MessageChannel · Kun DevTools",
        eyebrow: "Før v2.0.0 · Funktion #06 · Bidirektionel simulator · Privat kanal",
        subtitle: "Redigér og afsend brugerdefinerede WebSocket-beskeder i et flydende, skalerbart vindue direkte over beskedlisten — både som rigtige <code>Klient → Server</code>-rammer og lokale <code>Server → Klient</code>-simuleringer.",
        cards: [
          {
            h: "Flydende vindue & CodeMirror-editor",
            p: "<code>FloatingSimulate.jsx</code> og <code>SimulateEditorTab.jsx</code> giver et flytbart og skalerbart vindue med JSON-syntaksfremhævning, formatering og direkte indlæsning fra enhver valgt besked.",
          },
          {
            h: "Bidirektionel simulering",
            p: "Test backend-svar med <code>Klient → Server</code> (rigtig <code>ws.send()</code>) eller test frontend-fejl og push-notifikationer med lokal <code>Server → Klient</code> <code>MessageEvent</code>-injektion uden at røre serveren.",
          },
        ],
        risks: [
          "<strong>Forfalsket <code>simulate-message</code> fra websider:</strong> Hvis sidekonteksten lyttede på åben <code>window.postMessage</code>, kunne en fremmed iframe injicere falske WebSocket-svar eller sende beskeder på brugerens vegne.",
          "<strong>Lækage på tværs af faner:</strong> En simuleringskommando må kun ramme den aktivt inspicerede fane.",
          "<strong>Fejl i sidens egen <code>onmessage</code>-handler:</strong> En uventet simuleret payload kunne kaste en fejl i applikationen.",
        ],
        safeIntro: "Simuleringspipelinen er hærdet i hele kæden og testet i <code>test/securityHardening.test.js</code>:",
        reasons: [
          { h: "1. Kun over privat <code>MessageChannel</code>", p: "<code>simulate-message</code> accepteres aldrig fra <code>window.postMessage</code> — kun fra den 128-bit token-autentificerede <code>MessagePort</code>." },
          { h: "2. Blokeret for content scripts i <code>background.js</code>", p: "<code>simulate-message</code> ligger i <code>privilegedTypes</code> og afvises straks, hvis <code>sender.tab</code> er sat." },
          { h: "3. Streng <code>tabId</code>-målretning", p: "Kommandoen sendes kun til den valgte fane og det specifikke <code>connectionId</code>, og lokal <code>Server → Klient</code>-simulering sender nul netværkstrafik ud af browseren." },
          { h: "4. Isoleret fejlhåndtering &amp; nul globale hooks", p: "<code>window.websocketProxyDebug</code> og <code>ws._proxyControl</code> er fjernet, og callback-fejl indkapsles sikkert." },
        ],
      },
      en: {
        title: "Floating Message Simulator (Client ↔ Server)",
        shortDesc: "Draggable, resizable floating CodeMirror JSON editor to send real outgoing frames or inject local simulated Server → Client messages without touching the backend.",
        safeBadge: "✓ Private MessageChannel · DevTools Only",
        eyebrow: "Pre-v2.0.0 · Feature #06 · Bidirectional Simulator · Private Channel",
        subtitle: "Draft, edit, and dispatch custom WebSocket payloads from a floating resizable editor — either as real <code>Client → Server</code> frames or local <code>Server → Client</code> simulations.",
        cards: [
          {
            h: "Draggable Floating Window & CodeMirror Editor",
            p: "<code>FloatingSimulate.jsx</code> and <code>SimulateEditorTab.jsx</code> provide a smooth draggable/resizable editor with JSON syntax highlighting and 1-click loading from any captured message.",
          },
          {
            h: "Bidirectional Testing",
            p: "Send real <code>Client → Server</code> frames via the active socket, or inject local <code>Server → Client</code> <code>MessageEvent</code>s to test frontend edge cases without backend deployments.",
          },
        ],
        risks: [
          "<strong>Spoofed <code>simulate-message</code> from Web Pages:</strong> If the page proxy listened on unauthenticated <code>window.postMessage</code>, a cross-origin iframe could forge server pushes or send client messages.",
          "<strong>Cross-Tab Injection:</strong> Simulation commands must never leak to other browser tabs.",
          "<strong>App Handler Exceptions:</strong> Malformed simulated frames could throw inside the target app's <code>onmessage</code> handler.",
        ],
        safeIntro: "Every layer of message simulation is hardened and verified by <code>test/securityHardening.test.js</code>:",
        reasons: [
          { h: "1. Private <code>MessageChannel</code> Exclusively", p: "<code>simulate-message</code> is accepted solely over the 128-bit token-authenticated <code>MessagePort</code> — completely unreachable by page scripts or iframes." },
          { h: "2. Rejected from Content Scripts", p: "<code>background.js</code> includes <code>simulate-message</code> in <code>privilegedTypes</code> and rejects any call with <code>sender.tab</code>." },
          { h: "3. Strict <code>tabId</code> + <code>connectionId</code> Targeting", p: "Commands target one specific socket in the inspected tab, and <code>Server → Client</code> simulation generates zero network traffic." },
          { h: "4. Zero Global Page Debug Hooks", p: "<code>window.websocketProxyDebug</code> and <code>ws._proxyControl</code> have been completely removed." },
        ],
      },
      de: {
        title: "Schwebender Nachrichten-Simulator (Client ↔ Server)",
        shortDesc: "Verschiebbares, skalierbares CodeMirror-Fenster zum Senden echter ausgehender Frames oder zur lokalen Server → Client-Simulation.",
        safeBadge: "✓ Privater MessageChannel · Nur DevTools",
        eyebrow: "Vor v2.0.0 · Funktion #06 · Bidirektionaler Simulator",
        subtitle: "Bearbeiten und versenden Sie benutzerdefinierte WebSocket-Nachrichten im schwebenden CodeMirror-Editor — als echte <code>Client → Server</code>-Frames oder lokale <code>Server → Client</code>-Simulation.",
        cards: [
          {
            h: "Schwebendes Fenster & CodeMirror-Editor",
            p: "<code>FloatingSimulate.jsx</code> und <code>SimulateEditorTab.jsx</code> bieten ein frei positionierbares Fenster mit JSON-Highlighting und direkter Übernahme aus der Nachrichtenliste.",
          },
          {
            h: "Bidirektionale Tests",
            p: "Senden Sie echte Nachrichten an den Server oder injizieren Sie lokale <code>Server → Client</code>-Ereignisse zum Testen von Frontend-Zuständen ohne Backend-Änderung.",
          },
        ],
        risks: [
          "<strong>Gefälschte <code>simulate-message</code>-Aufrufe:</strong> Über ein offenes <code>window.postMessage</code> könnten fremde Iframes Server-Antworten fälschen.",
          "<strong>Tab-übergreifende Injektion:</strong> Simulationen dürfen niemals andere Tabs betreffen.",
          "<strong>Ausnahmen in Seiten-Handlern:</strong> Unerwartete Test-Payloads könnten Fehler im <code>onmessage</code>-Handler auslösen.",
        ],
        safeIntro: "Die gesamte Simulationskette ist gehärtet und in <code>test/securityHardening.test.js</code> geprüft:",
        reasons: [
          { h: "1. Nur über privaten <code>MessageChannel</code>", p: "<code>simulate-message</code> läuft ausschließlich über den token-geschützten <code>MessagePort</code> — unerreichbar für Seitenskripte." },
          { h: "2. Für Content Scripts blockiert", p: "<code>background.js</code> lehnt <code>simulate-message</code> strikt ab, sobald <code>sender.tab</code> gesetzt ist." },
          { h: "3. Exakte <code>tabId</code>- &amp; <code>connectionId</code>-Zuordnung", p: "Befehle treffen exakt einen Socket im inspizierten Tab; lokale Empfangssimulation erzeugt null Netzwerkverkehr." },
          { h: "4. Keine globalen Debug-Hooks", p: "<code>window.websocketProxyDebug</code> und <code>ws._proxyControl</code> sind vollständig entfernt." },
        ],
      },
      fr: {
        title: "Simulateur de Messages Flottant (Client ↔ Serveur)",
        shortDesc: "Fenêtre flottante redimensionnable avec éditeur JSON CodeMirror pour envoyer de vraies trames sortantes ou simuler localement des messages Serveur → Client.",
        safeBadge: "✓ MessageChannel privé · DevTools uniquement",
        eyebrow: "Avant v2.0.0 · Fonction #06 · Simulateur bidirectionnel",
        subtitle: "Éditez et envoyez des trames WebSocket personnalisées depuis une fenêtre flottante — soit en réel <code>Client → Serveur</code>, soit en simulation locale <code>Serveur → Client</code>.",
        cards: [
          {
            h: "Fenêtre flottante & Éditeur CodeMirror",
            p: "<code>FloatingSimulate.jsx</code> et <code>SimulateEditorTab.jsx</code> offrent une fenêtre déplaçable avec coloration JSON et chargement en 1 clic depuis n'importe quel message.",
          },
          {
            h: "Tests bidirectionnels",
            p: "Envoyez de vraies trames au serveur ou injectez localement des <code>MessageEvent</code> <code>Serveur → Client</code> pour tester votre interface sans modifier le backend.",
          },
        ],
        risks: [
          "<strong>Falsification de <code>simulate-message</code> :</strong> Un écouteur <code>window.postMessage</code> ouvert permettrait à une iframe externe de forger des messages.",
          "<strong>Injection inter-onglets :</strong> Les commandes ne doivent jamais atteindre un autre onglet.",
          "<strong>Exceptions dans le gestionnaire de la page :</strong> Une trame simulée inattendue pourrait lever une erreur dans <code>onmessage</code>.",
        ],
        safeIntro: "La chaîne de simulation est durcie de bout en bout et vérifiée par <code>test/securityHardening.test.js</code> :",
        reasons: [
          { h: "1. Canal <code>MessageChannel</code> privé uniquement", p: "<code>simulate-message</code> n'est accepté que sur le <code>MessagePort</code> authentifié par jeton 128 bits." },
          { h: "2. Refusé aux Content Scripts", p: "<code>background.js</code> classe <code>simulate-message</code> dans <code>privilegedTypes</code> et rejette tout appel avec <code>sender.tab</code>." },
          { h: "3. Ciblage strict <code>tabId</code> + <code>connectionId</code>", p: "Cible un unique socket dans l'onglet inspecté ; la simulation <code>Serveur → Client</code> ne génère aucun trafic réseau." },
          { h: "4. Zéro hook global sur <code>window</code>", p: "<code>window.websocketProxyDebug</code> et <code>ws._proxyControl</code> ont été totalement supprimés." },
        ],
      },
    },
  },
];
