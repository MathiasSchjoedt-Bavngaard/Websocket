# WebSocket Værktøj

Et dansk WebSocket-fejlfindingsværktøj til **Google Chrome** og **Microsoft Edge** med realtidsovervågning, interaktiv JSON-objektvisning, beskedsimulering og trafikstyring.

## Funktioner

- **Realtidsovervågning i baggrunden** — Opfanger WebSocket-forbindelser og beskeder (inkl. iframes), selv før DevTools åbnes.
- **Interaktivt JSON-objekttræ** — Vis WebSocket-beskeder som et foldbart JSON-objekttræ (ligesom i DevTools Console) med automatisk fortolkning af indlejrede JSON-strenge, samt nem skift til rå tekst/JSON.
- **Beskedsimulering** — Send brugerdefinerede beskeder i begge retninger (`Klient → Server` og `Server → Klient`) samt simulerede luknings- og fejlhændelser.
- **Trafikstyring** — Blokér udgående og/eller indgående beskeder i realtid under test.
- **Ubegrænsede favoritter** — Gem, søg i, redigér og genafspil ofte brugte WebSocket-beskeder.
- **Filtrering & gruppering** — Filtrér på retning/tekst, dekodér binær Protobuf uden skema, og gruppér beskeder efter JSON-felter.
- **Europæiske sprog** — Dansk (standard), Engelsk, Tysk og Fransk med automatisk genkendelse af browsersprog.

## Udvikling og bygning

```bash
pnpm install
pnpm run test
pnpm run build
```

Den færdige udvidelse bygges til `dist/`, som kan indlæses i både `chrome://extensions` og `edge://extensions` via **Indlæs upakket** (*Load unpacked*).

## Privatliv

Al data forbliver lokalt i browseren. Ingen sporing, telemetri eller eksterne servere. Se [PRIVACY.md](./PRIVACY.md).

## Licens

MIT License — se [LICENSE](./LICENSE). Baseret på det open source MIT-licenserede projekt `websocket-devtools`.
