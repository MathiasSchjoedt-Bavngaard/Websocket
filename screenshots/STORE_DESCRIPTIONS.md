# WebSocket Værktøj — Store Descriptions (Short & Long · DK / EN / FR / GE)

Copy-paste-ready **Short** (≤ 132 chars) and **Long** store descriptions for the **Chrome Web Store** and **Microsoft Edge Add-ons** (v2.9.0), written in natural prose to avoid Chrome Web Store's **Yellow Argon (keyword stuffing)** automated filter.

| Folder | Language | Short Length | Long Length | Dedicated File |
|---|---|---|---|---|
| `DK` | Dansk (DK · da) | `116 / 132` | `5083` | [DK/store-description.md](./DK/store-description.md) |
| `EN` | English (EN · en) | `128 / 132` | `5466` | [EN/store-description.md](./EN/store-description.md) |
| `FR` | Français (FR · fr) | `123 / 132` | `5945` | [FR/store-description.md](./FR/store-description.md) |
| `GE` | Deutsch (GE · de) | `121 / 132` | `6134` | [GE/store-description.md](./GE/store-description.md) |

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

### Short Description (116 chars)
```text
Overvåg, inspicér og fejlfind WebSocket-forbindelser direkte i DevTools med JSON-træ, simulering og lokal sikkerhed.
```

### Long Description (5083 chars)
```text
WebSocket Værktøj er en browserudvidelse til overvågning, inspektion og fejlfinding af WebSocket-aktivitet direkte i Chrome og Microsoft Edge. Udvidelsen er bygget til udviklere og testere, der har brug for et klart overblik over, hvordan realtidsforbindelser oprettes, hvordan beskeder udveksles, og hvordan en webapplikation reagerer under test og fejlscenarier. Hele arbejdsflowet er samlet i ét værktøj med en overskuelig popup til hurtige indstillinger og et dedikeret DevTools-panel til dybdegående arbejde.

Udvidelsen fungerer på både HTTP- og HTTPS-sider — herunder også indlejrede iframes — og opfanger forbindelser fra sidens start, så tidlige handshakes ikke går tabt, inden DevTools åbnes. Af sikkerhedshensyn er overvågning slået helt fra som standard på alle websider. Du vælger selv i popup'en, hvilke udviklings- eller testdomæner der skal tillades, hvorefter sidekonteksten udelukkende overvåges på disse godkendte værter via en privat og isoleret kommunikationskanal.

I DevTools-panelet vises indgående og udgående beskeder i et overskueligt layout med fuld frame-kontekst. Strukturerede beskeder kan udforskes som et interaktivt, foldbart JSON-objekttræ — også når JSON-data ligger indlejret som tekststrenge — eller åbnes i en formateret tekstvisning med søgning og hurtig kopiering. Udvidelsen formaterer automatisk udbredte realtidsprotokoller, komprimerede strømme og binære beskeder (herunder skemaløse binære formater) til læsbare forhåndsvisninger med indbyggede ydelsesgrænser, så store datamængder ikke gør browseren langsom.

For at gøre fejlsøgning hurtigere kan du filtrere og gruppere beskedstrømme, følge svartider mellem forespørgsler og svar samt sammenligne to beskeder direkte for at se præcis, hvilke felter der er tilføjet, ændret eller fjernet. Gentagne keep-alive-beskeder samles automatisk i en kompakt sundhedsbjælke, lukkekoder forklares i klart sprog, og en indbygget oversigt viser live trafikrate samt advarer, hvis siden ved en fejl åbner duplikerede forbindelser.

Når du vil afprøve fejlhåndtering uden at ændre din backend, kan du bruge panelets aktive testværktøjer. Du kan sætte udvalgte beskeder på pause for at redigere indholdet før afsendelse, oprette midlertidige omskrivningsregler eller sende og simulere beskeder fra den flydende konsol. Ofte brugte beskeder kan gemmes som favoritter til hurtig genafspilning. Derudover kan du blokere udgående eller indgående trafik, oprette manuelle testforbindelser samt simulere lukninger, forsinkelse og ustabile netværksforhold isoleret til den aktive fane.

Udvidelsen gør det også let at dokumentere og dele fejlfund. Du kan udlede type-definitioner og skemaer fra live-beskeder med advarsel ved strukturændringer — helt uden at medtage rå dataværdier — samt eksportere en session, hvor følsomme tokens og adgangskoder automatisk maskeres, så hændelsesforløb trygt kan afspilles igen offline. Ved ekstrem trafik beskytter en automatisk afbryder browserens ydeevne.

Nøglefunktioner:
- Dedikeret DevTools-panel og popup til live WebSocket-inspektion på HTTP- og HTTPS-sider samt iframes.
- Slået fra som standard med eksplicit liste over tilladte sider og isoleret kommunikation.
- Interaktivt JSON-objekttræ, formateret kodevisning og automatisk forhåndsvisning af strukturerede og binære beskeder.
- Live filtrering, søgning med regulære udtryk, gruppering efter beskedfelter og fleksibelt split-layout.
- Automatisk kobling af forespørgsel og svar med svartidsmåling samt visuel sammenligning af beskedændringer.
- Kompakt visning af gentagne heartbeats, forklaring af lukkekoder, live trafikmetrikker og advarsel mod duplikerede forbindelser.
- Pause og live redigering af beskeder, flydende simulator, gemte favoritter, trafikblokering og lokal netværksfejl-simulering.
- Generering af type- og skemadefinitioner, advarsel ved skemaændringer samt renset sessionseksport til offline afspilning.

Sådan fungerer det:
1. Efter installation forbliver udvidelsen deaktiveret på alle websider, indtil du selv slår den til.
2. Åbn popup'en, aktivér udvidelsen, og tilføj det udviklings- eller testdomæne, du vil overvåge (f.eks. localhost:3000).
3. Genindlæs fanen, så overvågningen starter fra begyndelsen af sideindlæsningen.
4. Åbn DevTools (F12) og vælg fanen "WebSocket Værktøj" for at se aktive og lukkede forbindelser samt deres beskeder.
5. Inspicér, filtrér, sammenlign eller simulér beskeder og netværksforhold direkte i panelet; når DevTools lukkes, nulstilles aktive pauser, blokeringer og fejlsimuleringer automatisk.

Privatliv og sikkerhed:
WebSocket Værktøj kører 100 % lokalt i din browser og er open source under MIT-licens. Der findes ingen eksterne servere, ingen sporing og ingen telemetri, og dine WebSocket-data sendes aldrig ud af browseren. Sideadgang bruges kun på de værter, du selv godkender i listen over tilladte sider, og kun lokale indstillinger, favoritter og rensede værtshistorikker gemmes i browserens lagring. Læs privatlivspolitik og sikkerhedsrapport på https://websocket.masb.dk/privacy?lang=da og https://websocket.masb.dk/security?lang=da.
```

---

## English (EN · en)

### Short Description (128 chars)
```text
Inspect, simulate, and debug live WebSocket connections right inside DevTools with an interactive JSON viewer and local privacy.
```

### Long Description (5466 chars)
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

---

## Français (FR · fr)

### Short Description (123 chars)
```text
Inspectez, simulez et déboguez vos connexions WebSocket dans DevTools avec une vue JSON interactive et un mode 100 % local.
```

### Long Description (5945 chars)
```text
WebSocket Værktøj est une extension de navigateur dédiée à la surveillance, l'inspection et au débogage des connexions WebSocket directement dans Google Chrome et Microsoft Edge. Conçue pour les développeurs et les équipes QA, elle offre une vue claire sur l'ouverture des connexions temps réel, l'échange des messages dans les deux sens et la réaction des applications face à des charges utiles personnalisées ou des pannes réseau. L'ensemble réunit une popup rapide dans la barre d'outils et un panneau DevTools complet.

L'extension fonctionne sur les pages HTTP et HTTPS, y compris dans les iframes intégrées, et commence la capture dès le chargement de la page afin de ne manquer aucun handshake initial avant même d'ouvrir DevTools. Par mesure de sécurité, la surveillance est totalement désactivée par défaut sur tous les sites web. Vous autorisez explicitement dans la popup les hôtes de développement ou de préproduction souhaités, et l'observateur ne s'active que sur ces domaines approuvés via un canal de communication privé et isolé.

Dans le panneau DevTools, le trafic entrant et sortant est présenté clairement avec le contexte de chaque frame afin d'identifier immédiatement l'origine de chaque connexion. Les messages structurés s'ouvrent dans un arbre d'objets JSON interactif et pliable capable de développer automatiquement les chaînes JSON imbriquées, avec bascule instantanée vers une vue texte formatée incluant recherche et copie rapide. L'inspecteur décode également les principaux protocoles de messagerie temps réel, les trames compressées et les messages binaires sans schéma en aperçus lisibles, tout en appliquant des limites de taille et de temps pour préserver la fluidité du navigateur.

Pour accélérer le diagnostic quotidien, vous pouvez filtrer et regrouper les messages par direction, par expression régulière ou selon un champ précis. Le panneau associe automatiquement requêtes sortantes et réponses entrantes afin d'afficher la latence en direct et de repérer les délais dépassés. Une vue comparative visuelle met en évidence les champs ajoutés, modifiés ou supprimés entre deux trames. Les messages heartbeat répétitifs sont regroupés dans une barre de santé compacte, les codes de fermeture sont traduits en langage clair et les métriques de débit signalent immédiatement l'ouverture involontaire de connexions en double.

Pour tester la gestion d'erreurs sans modifier ni redémarrer votre serveur, WebSocket Værktøj intègre des outils de simulation isolés à l'onglet actif. Mettez en pause des trames ciblées pour modifier leur contenu avant transmission, appliquez des règles de réécriture temporaires ou envoyez et simulez des messages depuis la console flottante. Vos messages récurrents peuvent être enregistrés en favoris pour un rejeu en un clic. Vous pouvez également bloquer le trafic entrant ou sortant, ouvrir des connexions de test manuelles et simuler des fermetures serveur, de la latence ou des coupures réseau localement.

Enfin, l'extension simplifie le partage en équipe et la vérification des structures de données. Générez des définitions de types et des schémas à partir du trafic observé — uniquement la structure, sans jamais inclure de valeurs brutes — et recevez une alerte en cas de changement de format. Les sessions enregistrées s'exportent avec masquage automatique des jetons d'authentification et informations sensibles, puis peuvent être rejouées hors ligne selon le rythme d'origine. Lors des pics de trafic intenses, un disjoncteur intégré protège automatiquement les performances du navigateur.

Fonctionnalités clés :
- Panneau DevTools dédié et popup pour l'inspection WebSocket en direct sur pages HTTP/HTTPS et iframes.
- Désactivé par défaut avec liste explicite de sites autorisés et canal de commande privé isolé.
- Arbre d'objets JSON interactif, vue code formatée et décodage lisible des trames structurées, compressées et binaires.
- Filtrage en direct, recherche par expression régulière, groupement par champ et disposition divisée modulable.
- Association automatique requête-réponse avec mesure de latence et comparaison visuelle des changements d'état.
- Regroupement compact des heartbeats, explication des codes de fermeture, graphiques de débit et détection des connexions en double.
- Points d'arrêt en direct, règles de réécriture temporaires, simulateur flottant, favoris enregistrés, blocage du trafic et simulation locale de pannes réseau.
- Génération de types et schémas avec alertes de dérive, plus export de session nettoyé pour relecture hors ligne.

Comment ça fonctionne :
1. Après installation, l'extension reste inactive sur l'ensemble des sites web tant que vous ne l'activez pas.
2. Ouvrez la popup de la barre d'outils, activez l'extension et ajoutez l'hôte de développement ou de test à surveiller (par exemple localhost:3000).
3. Rechargez l'onglet afin que l'observation démarre dès le début du chargement de la page.
4. Ouvrez DevTools (F12) et sélectionnez l'onglet « WebSocket Værktøj » pour consulter les connexions actives et fermées ainsi que leurs messages.
5. Inspectez, filtrez, comparez ou simulez vos messages et conditions réseau dans le panneau ; la fermeture de DevTools réinitialise automatiquement les points d'arrêt, blocages et simulations actifs.

Confidentialité et sécurité :
WebSocket Værktøj fonctionne 100 % localement dans votre navigateur et est open source sous licence MIT. Aucun serveur externe, aucun suivi et aucune télémétrie ne sont utilisés : vos données WebSocket ne quittent jamais votre poste. L'accès aux pages s'active uniquement sur les hôtes explicitement approuvés dans les sites autorisés, et seuls vos réglages locaux, favoris enregistrés et historiques d'hôtes nettoyés sont conservés dans le stockage du navigateur. La politique de confidentialité et le rapport de sécurité sont disponibles sur https://websocket.masb.dk/privacy?lang=fr et https://websocket.masb.dk/security?lang=fr.
```

---

## Deutsch (GE · de)

### Short Description (121 chars)
```text
WebSocket-Verbindungen direkt in den DevTools prüfen, simulieren und debuggen — mit JSON-Ansicht und lokalem Datenschutz.
```

### Long Description (6134 chars)
```text
WebSocket Værktøj ist eine Browser-Erweiterung zur Überwachung, Inspektion und Fehlerdiagnose von WebSocket-Verbindungen direkt in Google Chrome und Microsoft Edge. Sie wurde für Entwickler und Tester konzipiert, die einen klaren Einblick darin benötigen, wie Echtzeitverbindungen aufgebaut werden, wie Nachrichten in beide Richtungen fließen und wie Webanwendungen auf eigene Testdaten oder Netzwerkstörungen reagieren. Der gesamte Ablauf vereint ein kompaktes Popup für schnelle Einstellungen mit einem dedizierten DevTools-Panel für detaillierte Analysen.

Die Erweiterung funktioniert auf HTTP- und HTTPS-Seiten einschließlich eingebetteter Iframes und beginnt bereits beim Laden der Seite mit der Beobachtung, sodass frühe Handshakes auch vor dem Öffnen der DevTools nicht verloren gehen. Aus Sicherheitsgründen bleibt die Überwachung standardmäßig auf allen Websites vollständig deaktiviert. Im Popup legen Sie selbst fest, welche Entwicklungs- oder Test-Hosts freigegeben werden; nur auf diesen ausdrücklich erlaubten Seiten wird die Beobachtung über einen privaten, isolierten Kommunikationskanal aktiviert.

Im DevTools-Panel werden ein- und ausgehende Nachrichten übersichtlich zusammen mit dem jeweiligen Frame-Kontext dargestellt, sodass sofort erkennbar ist, welche Seite oder welches Iframe eine Verbindung geöffnet hat. Strukturierte Nachrichten lassen sich als interaktiver, aufklappbarer JSON-Objektbaum erkunden — auch bei verschachtelten JSON-Textfeldern — oder per Klick in einer formatierten Code-Ansicht mit Suchfunktion und Kopierbutton anzeigen. Zudem werden verbreitete Echtzeit-Nachrichtenprotokolle, komprimierte Datenströme sowie schemalose binäre Inhalte mit festen Leistungs- und Größenlimits lesbar aufbereitet, damit der Browser jederzeit flüssig bleibt.

Für eine zügige Fehlersuche können Nachrichtenströme nach Richtung, regulären Ausdrücken oder einzelnen Datenfeldern gefiltert und gruppiert werden. Das Panel ordnet ausgehende Anfragen automatisch den passenden Antworten zu, zeigt die Antwortzeit in Millisekunden an und markiert Zeitüberschreitungen. Eine integrierte Vergleichsansicht hebt genau die Felder hervor, die zwischen zwei Nachrichten hinzugefügt, geändert oder entfernt wurden. Wiederkehrende Keep-Alive-Signale werden platzsparend in einer Statusleiste zusammengefasst, Schließcodes verständlich erklärt und Live-Kennzahlen warnen sofort, wenn eine Seite versehentlich doppelte Verbindungen öffnet.

Um Fehlerfälle zu prüfen, ohne das Backend zu ändern oder neu zu starten, stellt WebSocket Værktøj sichere, auf den aktiven Tab begrenzte Testwerkzeuge bereit. Passende Nachrichten lassen sich vor dem Weiterleiten pausieren und bearbeiten, über temporäre Umschreiberegeln anpassen oder über die schwebende Konsole senden und simulieren. Häufig genutzte Nachrichten können als Favoriten gespeichert und jederzeit erneut abgespielt werden. Darüber hinaus können Sie ausgehenden oder eingehenden Datenverkehr blockieren, manuelle Testverbindungen öffnen sowie Server-Schließungen, Verzögerungen oder instabile Verbindungen lokal im aktiven Tab nachstellen.

Darüber hinaus erleichtert die Erweiterung die Zusammenarbeit im Team und die Prüfung von Datenstrukturen. Aus dem laufenden Datenverkehr lassen sich Typdefinitionen und Schemas ableiten — rein strukturell ohne Rohdatenwerte — inklusive Warnung bei unerwarteten Formatänderungen. Aufgezeichnete Sitzungen werden mit automatischer Schwärzung von Zugangsdaten und Authentifizierungs-Tokens exportiert und können offline im ursprünglichen Zeitverlauf erneut abgespielt werden. Bei extremen Lastspitzen schützt eine automatische Sicherheitsabschaltung die Browser-Leistung.

Hauptfunktionen:
- Dediziertes DevTools-Panel und Popup zur Live-Inspektion von WebSockets auf HTTP-/HTTPS-Seiten und in Iframes.
- Standardmäßig deaktiviert mit ausdrücklicher Liste erlaubter Seiten und isoliertem privatem Steuerkanal.
- Interaktiver JSON-Objektbaum, formatierte Code-Ansicht und lesbare Aufbereitung strukturierter, komprimierter und binärer Nachrichten.
- Live-Filterung, Suche mit regulären Ausdrücken, Gruppierung nach Nachrichtenfeldern und flexibles Split-Layout.
- Automatische Zuordnung von Anfrage und Antwort mit Latenzmessung sowie visueller Zustandsvergleich zwischen Nachrichten.
- Kompakte Zusammenfassung wiederkehrender Heartbeats, verständliche Schließcode-Erklärungen, Live-Durchsatzgrafiken und Warnung bei doppelten Verbindungen.
- Live-Pausieren und Bearbeiten von Nachrichten, temporäre Umschreiberegeln, schwebender Simulator, gespeicherte Favoriten, Traffic-Blockierung und lokale Fehlersimulation.
- Ableitung von Typ- und Schemadefinitionen mit Änderungs-Warnungen sowie automatisch bereinigter Sitzungsexport für Offline-Wiedergabe.

So funktioniert es:
1. Nach der Installation bleibt die Erweiterung auf allen Websites inaktiv, bis Sie sie bewusst einschalten.
2. Öffnen Sie das Popup in der Symbolleiste, aktivieren Sie die Erweiterung und fügen Sie den gewünschten Entwicklungs- oder Test-Host hinzu (z. B. localhost:3000).
3. Laden Sie den Tab neu, damit die Beobachtung ab dem Beginn des Seitenaufrufs aktiv ist.
4. Öffnen Sie die DevTools (F12) und wechseln Sie zum Tab „WebSocket Værktøj“, um aktive und geschlossene Verbindungen samt erfassten Nachrichten anzuzeigen.
5. Prüfen, filtern, vergleichen oder simulieren Sie Nachrichten und Netzwerkfehler direkt im Panel; beim Schließen der DevTools werden aktive Pausen, Blockierungen und Fehlersimulationen automatisch zurückgesetzt.

Datenschutz und Sicherheit:
WebSocket Værktøj arbeitet zu 100 % lokal im Browser und ist Open Source unter der MIT-Lizenz. Es gibt keine externen Server, kein Tracking und keine Telemetrie — Ihre WebSocket-Daten verlassen niemals Ihr Gerät. Der Seitenzugriff erfolgt ausschließlich auf ausdrücklich freigegebenen Hosts in der Liste erlaubter Seiten, und nur lokale Einstellungen, gespeicherte Favoriten sowie bereinigte Host-Verläufe werden im Browser gespeichert. Datenschutzerklärung und Sicherheitsbericht stehen unter https://websocket.masb.dk/privacy?lang=de und https://websocket.masb.dk/security?lang=de bereit.
```
