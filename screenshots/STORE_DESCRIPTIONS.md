# WebSocket Værktøj — Store Descriptions (Short & Long · DK / EN / FR / GE)

Copy-paste-ready **Short** (≤ 132 chars) and **Long** (full narrative + Key Features + How It Works + Privacy & Security) store descriptions for the **Chrome Web Store** and **Microsoft Edge Add-ons** (v2.9.0).

| Folder | Language | Short Length | Long Length | Dedicated File |
|---|---|---|---|---|
| `DK` | Dansk (DK · da) | `129 / 132` | `8540` | [DK/store-description.md](./DK/store-description.md) |
| `EN` | English (EN · en) | `126 / 132` | `8483` | [EN/store-description.md](./EN/store-description.md) |
| `FR` | Français (FR · fr) | `124 / 132` | `9128` | [FR/store-description.md](./FR/store-description.md) |
| `GE` | Deutsch (GE · de) | `118 / 132` | `9304` | [GE/store-description.md](./GE/store-description.md) |

## Shared Store Metadata
- **Extension Name:** `WebSocket Værktøj`
- **Version:** `2.9.0`
- **Category:** `Developer Tools`
- **Homepage:** `https://websocket.masb.dk`
- **Features & Security Proofs:** `https://websocket.masb.dk/features`
- **Security Report:** `https://websocket.masb.dk/security`
- **Privacy Policy:** `https://websocket.masb.dk/privacy`
- **Screenshots (`1280 × 800`, 24-bit RGB PNG):** `01-monitoring-json-tree.png` – `05-security-allowed-sites.png`
- **Large Promotional Tile (`1400 × 560`, 24-bit RGB PNG):** `promo-tile-1400x560.png`

---

## Dansk (DK · da)

### Short Description (129 chars)
```text
Overvåg, inspicér som JSON-træ, mål RTT, diff beskeder, kør live breakpoints & chaos-tests på WebSockets — 100% lokal i DevTools.
```

### Long Description (8540 chars)
```text
WebSocket Værktøj er en specialiseret, sikkerhedshærdet browserudvidelse til overvågning, inspektion, simulering og fejlfinding af WebSocket-aktivitet direkte i Google Chrome og Microsoft Edge. Udvidelsen er bygget til udviklere, QA-testere og tekniske teams, der har brug for fuld gennemsigtighed i, hvordan WebSocket-forbindelser oprettes, hvordan realtidstrafik og tilstande udvikler sig, og hvordan klientapplikationer reagerer på netværksfejl, latenstid, skemaændringer og brugerdefinerede payloads. Hele arbejdsflowet er samlet i ét integreret værktøj: et hurtigt popup-vindue til styring og tilladte sider, et dedikeret DevTools-panel til dybdegående inspektion og debugging, en baggrundsservice worker til fane-isoleret koordinering samt sikker sideinjektion tæt på browserens native WebSocket-objekter.

Udvidelsen understøtter både HTTP- og HTTPS-sider — herunder både hovedvinduet og alle iframes — og indfanger forbindelser helt fra document_start, så tidlige handshakes og autentificeringsrammer aldrig går tabt, selv før DevTools åbnes. Ved sideindlæsning tjekker udvidelsen først sin fail-closed sikkerhedspolitik: overvågning er slået helt FRA som standard på alle websider og injiceres udelukkende på de værter, porte eller wildcards (f.eks. localhost:3000 eller *.staging.dk), som brugeren udtrykkeligt har tilføjet i popup'ens liste over tilladte sider. Kommunikation mellem den injicerede WebSocket-proxy og udvidelsen sker over en privat MessageChannel isoleret fra sidens egne scripts, og alle hændelser spores med frame-kontekst (URL og iframe-markering), så komplekse apps med flere samtidige sockets altid er nemme at overskue.

Kernen i det daglige fejlfindingsarbejde er hurtig og læsbar datainspektion. WebSocket Værktøj præsenterer rå WebSocket-rammer som et interaktivt, foldbart JSON-objekttræ med automatisk udpakning af indlejrede og dobbelt-enkodede JSON-strenge, og giver mulighed for at skifte direkte til en fuld CodeMirror-visning med søgning (Ctrl/Cmd+F), linjebrydning og 1-klik kopiering. Udvidelsen genkender og dekoder desuden moderne realtidsprotokoller og binære formater automatisk — herunder Socket.IO, SignalR, GraphQL-WS, JSON-RPC, MessagePack, CBOR, gzip/deflate (med indbygget beskyttelse mod dekomprimeringsbomber) samt skemaløs binær Protobuf-dekodning (ArrayBuffer, Uint8Array, Base64 og Hex) uden behov for .proto-filer og med et 4-dobbelt DoS-tidsbudget. Beskedstrømme kan filtreres live på retning (Indgående/Udgående), fritekst eller /regex/flags, inverteres, sorteres og grupperes efter et valgfrit JSON-felt (f.eks. requestId eller orderId) i både lodret og vandret split-layout.

For dybere analyse af realtidsflow kobler udvidelsen automatisk udgående forespørgsler med indgående svar (via id, requestId, correlationId eller Socket.IO acks) og viser live RTT i millisekunder samt timeout-markeringer. Med JSON State Diffing kan du sammenligne to vilkårlige rammer — eller auto-diffe mod forrige besked af samme event-type — med farvemarkering af tilføjede, ændrede og fjernede felter og 1-klik kopi som RFC 6902 JSON Patch. Smart Heartbeat Folding samler gentagne ping/pong-rammer i en kompakt sundhedsbjælke, advarer mod tavse zombie-forbindelser og oversætter alle RFC 6455-lukkekoder (1000–4999). Samtidig måler live-metrikkerne besk./s, KB/s, en 60-sekunders SVG-sparkline og top-events i konstant O(1)-hukommelse, mens duplikat-detektoren øjeblikkeligt advarer, hvis din frontend ved en fejl åbner flere identiske sockets eller dobbelt-abonnementer.

Når du vil teste robusthed og fejlhåndtering uden at ændre eller genstarte din backend, tilbyder WebSocket Værktøj fuld aktiv trafikstyring og simulering. Du kan sætte matchende rammer på pause med Live Breakpoints, redigere JSON-indholdet før videresendelse eller droppe rammen — eller køre fane-isolerede omskrivningsregler med 60 sekunders TTL og automatisk frigivelse. Den flydende beskedsimulator (Klient ↔ Server) lader dig sende ægte udgående beskeder eller injicere lokale Server → Klient-beskeder, og du kan gemme et ubegrænset antal favoritter til 1-klik genafspilning. Fra både DevTools og popup kan du øjeblikkeligt blokere udgående og/eller indgående trafik, oprette manuelle ws://- eller wss://-forbindelser med token-renset historik og simulere klient-/serverlukninger (1000–4999) samt fejlhændelser. Med WebSocket Chaos kan du injicere forsinkelse, jitter, pakketab, tavse zombie-stop og 1006 reconnect-storme isoleret til den aktive fane med automatisk nulstilling ved lukning.

Endelig gør v2.9.0 det nemt at dokumentere, dele og typetjekke dine WebSocket-kontrakter. Du kan generere TypeScript-interfaces og JSON Schema (Draft 2020-12) direkte fra live-trafik med ét klik og få øjeblikkelige skema-drift-advarsler, når en backend ændrer datatyper — garanteret kun typer og aldrig rå payload-værdier. Sessioner kan optages og eksporteres som .wsv.json eller Markdown med automatisk maskering af JWT'er, Bearer-tokens, API-nøgler og adgangskoder slået TIL som standard, og indgående server-strømme kan afspilles lokalt offline med original timing. En indbygget circuit breaker beskytter desuden browserens ydeevne ved ekstrem trafik, og hele brugerfladen er fuldt lokaliseret på dansk, engelsk, tysk og fransk.

Nøglefunktioner:
- Dedikeret DevTools-panel og popup til komplet WebSocket-overvågning, inspektion og fejlfinding på HTTP- og HTTPS-sider (inkl. iframes).
- Fail-closed "Tilladte sider"-arkitektur (slået FRA som standard) og privat MessageChannel isoleret fra sidens egne scripts.
- Interaktivt JSON-objekttræ & CodeMirror-visning med automatisk udpakning af indlejrede JSON-strenge.
- Protokol-bevidste dekodere til Socket.IO, SignalR, GraphQL-WS, JSON-RPC, MessagePack, CBOR, gzip/deflate samt skemaløs binær Protobuf.
- Live filtrering, /regex/flags-søgning, invertering, JSON-feltgruppering og lodret/vandret split-layout.
- Request ↔ Response korrelation med live RTT (ms), JSON State Diffing (inkl. RFC 6902 Patch) og Smart Heartbeat Folding med RFC 6455 close-code diagnostik.
- Duplikat-forbindelsesdetektor og live metrikker (besk./s, KB/s, 60s SVG-sparkline, top-events) i begrænset O(1) RAM samt høj-trafik circuit breaker.
- Live Breakpoints & omskrivningsregler (60s TTL & auto-frigivelse), flydende Klient ↔ Server beskedsimulator, ubegrænsede favoritter og 1-klik genafspilning.
- Trafikblokering i realtid (udgående/indgående), manuelle ws:// / wss:// forbindelser, simulering af systemhændelser (lukkekoder 1000–4999 & fejl) samt WebSocket Chaos-fejlinjektion.
- 1-klik TypeScript / JSON Schema-inferens med skema-drift-advarsler samt sessionseksport (.wsv.json / Markdown) med automatisk token-maskering og offline afspilning.
- Fuld understøttelse af 4 lokalt indbyggede sprog: Dansk, Engelsk, Tysk og Fransk.

Sådan fungerer det:
1. Efter installation er udvidelsen slået FRA som standard på alle websider (fail-closed) for maksimal sikkerhed.
2. Klik på udvidelsesikonet i værktøjslinjen, aktivér udvidelsen og tilføj dine udviklings- eller testdomæner (f.eks. localhost:3000 eller *.staging.dk) til "Tilladte sider".
3. Genindlæs fanen: Content scriptet kontrollerer tilladelseslisten ved document_start og opretter en privat MessageChannel til den injicerede WebSocket-proxy.
4. Åbn DevTools (F12) og vælg fanen "WebSocket Værktøj" for at se alle aktive og lukkede forbindelser (inkl. iframe-kilder) og tidligere indfangede beskeder på fanen.
5. Inspicér rammer i JSON-objekttræet eller CodeMirror, følg live RTT, sammenlign JSON-tilstande med diffing, og overvåg sundhed, metrikker og duplikat-advarsler.
6. Brug breakpoints, omskrivningsregler, den flydende simulator, favoritter, trafikblokering, systemhændelser eller Chaos-profiler til at teste din applikations fejlhåndtering lokalt.
7. Eksportér rensede fejlreproduktioner (.wsv.json / Markdown) eller generér TypeScript-interfaces og JSON Schema med ét klik; ved lukning af DevTools nulstilles breakpoints, chaos og blokering automatisk.

Privatliv & Sikkerhed:
WebSocket Værktøj er 100% lokalt og open source (MIT). Udvidelsen har ingen eksterne servere, ingen sporing, ingen reklamer og ingen telemetri — dine WebSocket-data forlader aldrig din browser. Sideadgang bruges udelukkende på de domæner, du eksplicit godkender i "Tilladte sider", og kun indstillinger, favoritter og rensede værtshistorikker gemmes lokalt i browserens lagring. Komplet privatlivspolitik og sikkerhedsrapport for alle 21 funktioner kan læses på https://websocket.masb.dk/privacy?lang=da og https://websocket.masb.dk/security?lang=da.
```

---

## English (EN · en)

### Short Description (126 chars)
```text
Monitor WebSockets in DevTools with JSON trees, RTT tracking, state diffs, live breakpoints, chaos testing & schema inference.
```

### Long Description (8483 chars)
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

---

## Français (FR · fr)

### Short Description (124 chars)
```text
Inspectez vos WebSockets dans DevTools : arbre JSON, RTT, diff d'état, points d'arrêt live, chaos, schémas TS — 100 % local.
```

### Long Description (9128 chars)
```text
WebSocket Værktøj est une extension de navigateur spécialisée et durcie pour la surveillance, l'inspection, la simulation et le débogage du trafic WebSocket directement dans Google Chrome et Microsoft Edge. Conçue pour les développeurs, les ingénieurs QA et les équipes techniques, elle offre une visibilité complète sur la création des connexions WebSocket, l'évolution des messages et des états en temps réel, ainsi que la résilience des applications face à la latence, aux pertes de paquets, aux dérives de schéma ou aux charges utiles personnalisées. L'extension réunit chaque étape dans un seul flux cohérent : une popup rapide pour les actions courantes et la liste des sites autorisés, un panneau DevTools dédié pour l'analyse approfondie, un service worker en arrière-plan pour la coordination isolée par onglet et un proxy injecté au plus près des objets WebSocket natifs du navigateur.

L'extension fonctionne sur les pages HTTP et HTTPS — y compris dans le document principal et toutes les iframes — et capture les connexions dès document_start afin de ne jamais manquer les premiers handshakes ni les trames d'authentification, même avant d'ouvrir DevTools. À chaque chargement de page, une politique de sécurité fail-closed stricte s'applique : la capture est DÉSACTIVÉE par défaut sur tous les sites web et le proxy WebSocket n'est injecté que sur les hôtes, ports ou sous-domaines (ex. localhost:3000 ou *.staging.app) explicitement ajoutés à votre liste « Sites autorisés » dans la popup. Toutes les commandes entre le contexte de la page et l'extension transitent par un MessageChannel privé isolé des scripts de la page, et chaque événement conserve son contexte de frame (URL source et badge iframe) pour clarifier immédiatement les applications comportant plusieurs sockets simultanées.

L'inspection lisible des données est au cœur du panneau. WebSocket Værktøj affiche les trames sous forme d'arbre d'objets JSON interactif et pliable avec décodage automatique des chaînes JSON imbriquées ou doublement encodées, et permet de basculer instantanément vers une vue CodeMirror complète avec recherche (Ctrl/Cmd+F), retour à la ligne et copie en un clic. Au-delà du JSON classique, des décodeurs conscients des protocoles reconnaissent et décodent automatiquement Socket.IO, SignalR, GraphQL-WS, JSON-RPC, MessagePack, CBOR et les flux gzip/deflate (protégés contre les bombes de décompression), ainsi que les trames Protobuf binaires sans schéma (ArrayBuffer, Uint8Array, Base64 et Hex) sans fichier .proto grâce à un quadruple budget anti-DoS. Les flux de messages peuvent être filtrés en direct par direction (Entrant/Sortant), recherchés en texte brut ou /regex/flags, inversés, triés par horodatage et regroupés par n'importe quel champ JSON (ex. requestId ou orderId) en disposition divisée verticale ou horizontale.

Pour un diagnostic encore plus fin, l'extension associe automatiquement requêtes sortantes et réponses entrantes (via id, requestId, correlationId ou accusés Socket.IO) afin d'afficher la latence RTT en millisecondes et de signaler les timeouts. Le Diff d'état JSON compare deux messages quelconques — ou effectue un diff automatique avec la trame précédente du même type d'événement — en mettant en évidence les champs ajoutés, modifiés et supprimés avec copie en un clic du patch JSON RFC 6902. Le Repli intelligent des heartbeats regroupe les ping/pong répétitifs dans une barre de santé compacte, alerte sur les connexions zombies silencieuses et explique chaque code de fermeture RFC 6455 (1000–4999). Parallèlement, les métriques en direct suivent msg/s, Ko/s, une sparkline SVG sur 60 secondes et les événements principaux en mémoire O(1) bornée, tandis que le détecteur de doublons signale immédiatement les fuites de sockets ou les abonnements redondants.

Pour tester les cas limites et la tolérance aux pannes sans modifier ni redémarrer votre backend, WebSocket Værktøj propose des contrôles actifs complets. Mettez en pause les trames correspondantes grâce aux Points d'arrêt live pour éditer le JSON avant envoi ou rejet, ou exécutez des règles de réécriture isolées par onglet avec TTL de 60 secondes et libération automatique. Le Simulateur de messages flottant (Client ↔ Serveur) avec éditeur CodeMirror permet d'envoyer de vraies trames sortantes ou d'injecter localement des messages Serveur → Client simulés, et vous pouvez conserver un nombre illimité de favoris à rejouer en un clic. Depuis DevTools ou la popup, bloquez instantanément le trafic sortant et/ou entrant, ouvrez des connexions manuelles ws:// ou wss:// avec historique purgé des jetons, et simulez les codes de fermeture client/serveur (1000–4999) ou les événements d'erreur. Le module Chaos WebSocket permet d'injecter latence, gigue, perte de paquets, blocages zombies silencieux et tempêtes de reconnexion 1006 strictement isolés à l'onglet actif avec réinitialisation automatique à la fermeture.

Enfin, la version 2.9.0 facilite la collaboration d'équipe et la validation des contrats de données. Générez des interfaces TypeScript et des schémas JSON (Draft 2020-12) en un clic à partir du trafic en direct et recevez des alertes de dérive de schéma dès qu'une structure change — uniquement les types, jamais aucune valeur brute. Enregistrez et exportez vos sessions en .wsv.json ou Markdown avec masquage automatique des JWT, jetons Bearer, clés API et mots de passe activé par défaut, puis rejouez localement hors ligne les flux entrants avec leur timing d'origine. Un disjoncteur intégré protège les performances du navigateur lors des pics de trafic extrêmes, et toute l'interface est embarquée localement en danois, anglais, allemand et français.

Fonctionnalités clés :
- Panneau DevTools dédié et popup pour la surveillance WebSocket temps réel sur pages HTTP et HTTPS, iframes incluses.
- Architecture sécurité fail-closed « Sites autorisés » (DÉSACTIVÉE par défaut) avec MessageChannel privé isolé des scripts de la page.
- Arbre d'objets JSON interactif & vue CodeMirror avec décodage automatique du JSON imbriqué ou doublement encodé.
- Décodeurs conscients des protocoles pour Socket.IO, SignalR, GraphQL-WS, JSON-RPC, MessagePack, CBOR, gzip/deflate et Protobuf binaire sans schéma.
- Filtrage en direct, recherche /regex/flags, inversion, groupement par champ JSON et disposition divisée verticale/horizontale.
- Corrélation Requête ↔ Réponse avec RTT (ms), Diff d'état JSON (export Patch RFC 6902) et repli intelligent des heartbeats avec diagnostic des codes RFC 6455.
- Détecteur de connexions dupliquées, métriques temps réel (msg/s, Ko/s, sparkline SVG 60s, top événements) en mémoire O(1) et disjoncteur de fort trafic.
- Points d'arrêt live & règles de réécriture (TTL 60s et libération auto), simulateur flottant Client ↔ Serveur, favoris illimités et rejeu en 1 clic.
- Blocage du trafic en temps réel (sortant/entrant), connexions manuelles ws:// et wss://, simulation d'événements système (1000–4999 & erreurs) et injection de pannes Chaos par onglet.
- Inférence TypeScript / JSON Schema en 1 clic avec alertes de dérive, plus export nettoyé (.wsv.json / Markdown) et relecture hors ligne.
- Interface embarquée en 4 langues : Danois, Anglais, Allemand et Français.

Comment ça fonctionne :
1. Après installation, l'extension reste DÉSACTIVÉE par défaut sur tous les sites (fail-closed) afin de protéger vos sessions sensibles.
2. Cliquez sur l'icône de l'extension, activez-la et ajoutez vos hôtes de développement ou de préproduction (ex. localhost:3000 ou *.staging.app) dans « Sites autorisés ».
3. Rechargez l'onglet : le content script vérifie la liste blanche dès document_start et ouvre un MessageChannel privé avec le proxy WebSocket de la page.
4. Ouvrez DevTools (F12) et sélectionnez l'onglet « WebSocket Værktøj » pour consulter toutes les connexions actives, fermées et iframes ainsi que les messages déjà capturés.
5. Inspectez les trames dans l'arbre JSON ou CodeMirror, suivez le RTT en direct, comparez les états avec le diff JSON et surveillez santé, métriques et alertes de doublons.
6. Utilisez les points d'arrêt live, les règles de réécriture, le simulateur flottant, les favoris, le blocage, les événements système ou les profils Chaos pour tester votre gestion d'erreurs localement.
7. Exportez des sessions automatiquement masquées (.wsv.json / Markdown) ou générez vos interfaces TypeScript et schémas JSON en un clic ; la fermeture de DevTools réinitialise automatiquement points d'arrêt, chaos et blocages.

Confidentialité & Sécurité :
WebSocket Værktøj est 100 % local et open source (MIT). Aucun serveur externe, aucun suivi, aucune publicité et aucune télémétrie : vos données WebSocket ne quittent jamais votre navigateur. L'accès aux pages ne s'active que sur les hôtes explicitement approuvés dans « Sites autorisés », et seuls les préférences, favoris enregistrés et historiques d'hôtes nettoyés sont stockés localement dans le navigateur. La politique de confidentialité et les preuves de sécurité des 21 fonctionnalités sont consultables sur https://websocket.masb.dk/privacy?lang=fr et https://websocket.masb.dk/security?lang=fr.
```

---

## Deutsch (GE · de)

### Short Description (118 chars)
```text
WebSockets in DevTools debuggen: JSON-Baum, RTT, State-Diff, Live-Breakpoints, Chaos-Tests & TS-Schemas — 100 % lokal.
```

### Long Description (9304 chars)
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
