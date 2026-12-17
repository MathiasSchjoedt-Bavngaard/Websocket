# WebSocket Værktøj — Butiksbeskrivelse (Dansk / DK)

> **Chrome Web Store (Yellow Argon–sikret)** og **Microsoft Edge Add-ons** (Dansk · `da`).  
> Skrevet i naturligt sprog uden tætte nøgleordsrækker eller gentagne protokollister.

## Basisoplysninger
- **Navn:** `WebSocket Værktøj`
- **Version:** `2.9.0`
- **Kategori:** `Developer Tools` (Udviklerværktøjer)
- **Hjemmeside:** `https://websocket.masb.dk/?lang=da`
- **Funktioner:** `https://websocket.masb.dk/features?lang=da`
- **Sikkerhedsrapport:** `https://websocket.masb.dk/security?lang=da`
- **Privatlivspolitik:** `https://websocket.masb.dk/privacy?lang=da`

---

## Kort beskrivelse (116 / 132 tegn)
```text
Overvåg, inspicér og fejlfind WebSocket-forbindelser direkte i DevTools med JSON-træ, simulering og lokal sikkerhed.
```

---

## Lang beskrivelse (Chrome Web Store & Microsoft Edge Add-ons)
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
