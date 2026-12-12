# WebSocket Værktøj — Butiksbeskrivelse (Dansk / DK)

> Klar til **Chrome Web Store** og **Microsoft Edge Add-ons** (Dansk · `da`).  
> Indeholder både **Kort beskrivelse** (≤ 132 tegn) og **Lang beskrivelse** (fuld produkt-, arkitektur-, funktions- og privatlivsbeskrivelse for v2.9.0).

## Basisoplysninger
- **Navn:** `WebSocket Værktøj`
- **Version:** `2.9.0`
- **Kategori:** `Developer Tools` (Udviklerværktøjer)
- **Hjemmeside:** `https://websocket.masb.dk/?lang=da`
- **Funktioner:** `https://websocket.masb.dk/features?lang=da`
- **Sikkerhedsrapport:** `https://websocket.masb.dk/security?lang=da`
- **Privatlivspolitik:** `https://websocket.masb.dk/privacy?lang=da`

---

## Kort beskrivelse (129 / 132 tegn)
```text
Overvåg, inspicér som JSON-træ, mål RTT, diff beskeder, kør live breakpoints & chaos-tests på WebSockets — 100% lokal i DevTools.
```

---

## Lang beskrivelse (Chrome Web Store & Microsoft Edge Add-ons)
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
