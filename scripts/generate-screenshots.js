import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_ROOT = path.join(ROOT_DIR, "screenshots");
const WEBSITE_SCREENSHOTS_ROOT = path.join(ROOT_DIR, "website", "screenshots");

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];

function findBrowser() {
  for (const candidate of CHROME_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error(
    "No Chromium/Chrome/Edge executable found. Please install Chrome or Edge."
  );
}

const ICON_SVG = fs
  .readFileSync(path.join(ROOT_DIR, "icons", "icon.svg"), "utf8")
  .trim();

const ICON_DATA_URI = `data:image/svg+xml;base64,${Buffer.from(
  ICON_SVG,
  "utf8"
).toString("base64")}`;

/**
 * Localized copy for all 4 requested folders:
 * DK (Danish), EN (English), FR (French), GE (German)
 */
const LOCALES = {
  DK: {
    folder: "DK",
    htmlLang: "da",
    langCode: "DA",
    brandBadge: "DK · EU",
    platformBadge: "Chrome & Edge · Manifest V3 · 100% lokal",
    monitoringActive: "Overvågning aktiv",
    s1: {
      badge: "OVERVÅGNING · JSON · PROTOKOL-DEKODERE",
      titlePre: "Inspicér WebSocket-trafik i ",
      titleAccent: "interaktivt JSON-træ",
      subtitle:
        "Realtidsovervågning fra document_start, automatisk Request↔Response RTT, regex-filtrering, JSON-gruppering og dekodning af Socket.IO, SignalR, GraphQL-WS & Protobuf.",
      connectionsTitle: "Forbindelser",
      activeGroup: "AKTIVE (2)",
      closedGroup: "LUKKEDE (1)",
      addConn: "+ Tilføj",
      msgsLabel: "besk.",
      filterAll: "Alle",
      filterSend: "Sendt",
      filterRecv: "Modtaget",
      filterInvert: "Invertér",
      groupBy: "Gruppér: orderId",
      searchPlaceholder: "/order|checkout/i",
      colData: "Besked & Protokol",
      colRtt: "RTT",
      colTime: "Tid",
      treeTab: "Objekt",
      rawTab: "Tekst",
      nestedBadge: "Indlejret JSON",
      copyBtn: "Kopiér",
      favBtn: "Favorit",
      simBtn: "Simulér",
      protoStripLabel: "Auto-dekodere:",
      btnBlock: "Blokér",
      btnRules: "Regler",
      btnChaos: "Chaos",
      btnSchema: "Skema",
      btnExport: "Eksportér",
    },
    s2: {
      badge: "SIMULERING · LIVE BREAKPOINTS · TRAFIKSTYRING",
      titlePre: "Pause, redigér, simulér & ",
      titleAccent: "blokér i realtid",
      subtitle:
        "Fang rammer med live breakpoints og omskrivningsregler, redigér JSON før videresendelse, gem ubegrænsede favoritter, blokér trafik og simulér RFC 6455-lukkekoder.",
      bpActive: "LIVE BREAKPOINT PAUSET",
      bpRule: "Regel: order.checkout · Udgående · Auto-frigivelse om 54s",
      bpResume: "▶ Send ændret",
      bpDrop: "✕ Drop ramme",
      simTitle: "Flydende Simuleringskonsol",
      tabEditor: "Editor",
      tabFavorites: "Favoritter (12)",
      tabSystem: "System",
      simRecv: "↓ Simulér modtagelse",
      simSend: "↑ Simulér afsendelse",
      favSave: "★ Gem favorit",
      favTitle: "Ubegrænsede Favoritter & 1-Klik Genafspilning",
      favItem1: "Bekræft ordre (DK-402)",
      favItem2: "Simulér betaling afvist",
      favItem3: "Socket.IO genforbind ack",
      replayBtn: "Genafspil",
      trafficTitle: "Trafikstyring & Systemhændelser",
      blockSend: "Blokér udgående",
      blockRecv: "Blokér indgående",
      blockActiveTag: "BLOKERET",
      blockOffTag: "TILLADT",
      sysCloseTitle: "Simulér RFC 6455 lukkekode / fejl",
      sysCodeLabel: "4001 — Godkendelse mislykkedes",
      sysBtnClient: "Klientlukning",
      sysBtnServer: "Serverlukning",
      sysBtnError: "Fejlhændelse",
      rewriteBadge: "Omskrivningsregel aktiv: status → \"vip_fasttrack\"",
      liveEditedComment: "// redigeret live",
    },
    s3: {
      badge: "JSON DIFF · LIVE METRIKKER · HEARTBEAT-SUNDHED",
      titlePre: "Opdag ændringer, lækager & ",
      titleAccent: "forbindelsesfejl med det samme",
      subtitle:
        "Sammenlign JSON-beskeder med RFC 6902-patch, fold ping/pong i en sundhedsbjælke, mål live msg/s med 60s sparkline og få advarsel om duplikerede sockets.",
      leakBanner:
        "Duplikat-detektor: 2 aktive sockets åbne mod wss://api.shop.dk/ws — mulig React useEffect-lækage",
      metricsRate: "42 besk./s",
      metricsRateLabel: "Gennemstrømning",
      metricsBw: "18,4 KB/s",
      metricsWindow: "60s live sparkline · O(1) RAM",
      topEvents: "Top-events:",
      hbTitle: "Smart Heartbeat Folding",
      hbHealthy: "SUND",
      hbFolded: "124 ping/pong foldet",
      hbInterval: "Interval: 25,0 s · Sidste pong: 1,2 s siden",
      closeDiagTitle: "RFC 6455 Close-Code Diagnostik",
      closeDiag1006: "1006 · Unormal lukning (netværksudfald / ingen close-ramme)",
      closeDiag4001: "4001 · Applikationskode: Token udløbet — forny session",
      diffTitle: "JSON State Diffing",
      diffSub: "Ramme #142 → #148 (order.updated) · 1 tilføjet · 2 ændret · 1 fjernet",
      diffCopyPatch: "Kopiér RFC 6902 Patch",
      diffAdded: "Tilføjet",
      diffChanged: "Ændret",
      diffRemoved: "Fjernet",
    },
    s4: {
      badge: "CHAOS-TEST · TYPESCRIPT SKEMA · OFFLINE AFSPILNING",
      titlePre: "Test fejlhåndtering, generér typer & ",
      titleAccent: "afspil sessioner offline",
      subtitle:
        "Injicér forsinkelse, jitter og pakketab pr. fane, udled TypeScript-interfaces & JSON Schema med drift-advarsler, og eksportér rensede sessioner med auto-maskering.",
      chaosTitle: "WebSocket Chaos & Fejlinjektion",
      chaosAutoReset: "Auto-reset ved luk",
      chaosPreset1: "Langsom 3G",
      chaosPreset2: "Ustabil mobil",
      chaosPreset3: "1006 Storm",
      chaosLatency: "Forsinkelse",
      chaosJitter: "Jitter",
      chaosDrop: "Pakketab",
      chaosZombie: "Tavs zombie-pause (drop uden close)",
      chaosScoped: "Kun isoleret til aktiv fane · nul global effekt",
      schemaTitle: "Schema-inferens & Drift",
      schemaSafe: "Kun typer · 0 rå data",
      schemaTabTs: "TypeScript",
      schemaTabJson: "JSON Schema",
      schemaDrift: "Skema-drift i ramme #209: total ændret fra number → string",
      schemaCopy: "Kopiér interface",
      replayTitle: "Optag, Rens & Offline Afspilning",
      replaySafe: "Auto-maskering TIL",
      replayFormat: ".wsv.json · Markdown",
      replayRedactedNote: "JWT'er, API-nøgler og adgangskoder maskeres automatisk",
      replayPlay: "▶ Afspil offline (1.0x)",
      replayProgress: "Ramme 18 / 42 · Original timing",
    },
    s5: {
      badge: "FAIL-CLOSED SIKKERHED · 4 SPROG · ALLE 21 FUNKTIONER",
      titlePre: "100% lokal & ",
      titleAccent: "sikkerhedsgodkendt som standard",
      subtitle:
        "Slået FRA som standard på alle websider. Aktivér kun de domæner og porte du vælger i popup'en — nul eksterne servere, nul sporing, og fuld dansk, engelsk, tysk & fransk UI.",
      popupEnabled: "Aktiveret",
      popupSubtitle: "Aktiv kun på tilladte sider",
      popupAllowedTitle: "Tilladte sider (Fail-Closed)",
      popupPlaceholder: "f.eks. localhost:3000 eller *.app.dk",
      popupAdd: "Tilføj",
      popupAllowCurrent: "✓ Tillad denne side (localhost:3000)",
      popupOpenDevtools: "Åbn DevTools-panel (F12)",
      sec1Title: "FRA som standard (Fail-Closed)",
      sec1Desc: "Injicerer aldrig på banker, mail eller uautoriserede domæner.",
      sec2Title: "Privat MessageChannel",
      sec2Desc: "Kommandoer isoleres mod sidescripts — ingen åbne window-events.",
      sec3Title: "100% lokal · Nul telemetri",
      sec3Desc: "Dine WebSocket-data forlader aldrig din browser. Open source (MIT).",
      sec4Title: "4 europæiske sprog",
      sec4Desc: "Dansk, engelsk, tysk og fransk indbygget lokalt uden eksterne API'er.",
      allFeaturesTitle: "Alle 21 funktioner inkluderet i v2.9.0",
      pills: [
        "Realtids-proxy",
        "JSON-træ & CodeMirror",
        "Regex & Split-layout",
        "JSON-gruppering",
        "Ubegr. favoritter",
        "Flydende simulator",
        "Manuel forbindelse",
        "Trafikblokering",
        "Systemhændelser",
        "Skemaløs Protobuf",
        "4 lokale sprog",
        "Tilladte sider",
        "RTT-korrelation",
        "JSON State Diff",
        "Heartbeat-folding",
        "Protokol-dekodere",
        "Live Breakpoints",
        "Chaos-injektion",
        "Duplikat & Metrikker",
        "Renset Offline Replay",
        "TS Schema & Drift",
      ],
    },
    promo: {
      eyebrow: "Chrome & Microsoft Edge · Manifest V3 · 100% lokal",
      titleLine1: "Fuld kontrol over",
      titleAccent: "WebSocket-trafik",
      titleLine2: "direkte i DevTools",
      subtitle:
        "Overvåg i realtid, udforsk JSON-objekttræer, mål RTT, diff beskeder, kør breakpoints & chaos-tests — 100% lokalt med Fail-Closed sikkerhed.",
      chips: [
        "Interaktivt JSON-træ",
        "RTT & JSON Diff",
        "Live Breakpoints",
        "Chaos & Blokering",
        "TS Schema & Replay",
        "DA · EN · DE · FR",
      ],
      previewStatus: "Overvågning aktiv · 42 besk./s",
      previewBadge: "Socket.IO · SignalR · GraphQL · Protobuf",
      previewFooterPill: "Fail-Closed · 21 funktioner",
    },
  },

  EN: {
    folder: "EN",
    htmlLang: "en",
    langCode: "EN",
    brandBadge: "DK · EU",
    platformBadge: "Chrome & Edge · Manifest V3 · 100% Local",
    monitoringActive: "Monitoring Active",
    s1: {
      badge: "MONITORING · JSON TREE · PROTOCOL DECODERS",
      titlePre: "Inspect WebSocket traffic as an ",
      titleAccent: "interactive JSON tree",
      subtitle:
        "Capture connections from document_start, pair Request↔Response RTT, filter with regex or JSON grouping, and auto-decode Socket.IO, SignalR, GraphQL-WS & Protobuf.",
      connectionsTitle: "Connections",
      activeGroup: "ACTIVE (2)",
      closedGroup: "CLOSED (1)",
      addConn: "+ Connect",
      msgsLabel: "msgs",
      filterAll: "All",
      filterSend: "Send",
      filterRecv: "Receive",
      filterInvert: "Invert",
      groupBy: "Group: orderId",
      searchPlaceholder: "/order|checkout/i",
      colData: "Message & Protocol",
      colRtt: "RTT",
      colTime: "Time",
      treeTab: "Object",
      rawTab: "Text",
      nestedBadge: "Nested JSON",
      copyBtn: "Copy",
      favBtn: "Favorite",
      simBtn: "Simulate",
      protoStripLabel: "Auto-decoders:",
      btnBlock: "Block",
      btnRules: "Rules",
      btnChaos: "Chaos",
      btnSchema: "Schema",
      btnExport: "Export",
    },
    s2: {
      badge: "SIMULATOR · LIVE BREAKPOINTS · TRAFFIC CONTROL",
      titlePre: "Pause, edit, simulate & ",
      titleAccent: "block frames in real time",
      subtitle:
        "Intercept matching frames with live breakpoints and rewrite rules, edit JSON before resuming, replay unlimited favorites, block traffic, and trigger RFC 6455 close codes.",
      bpActive: "LIVE BREAKPOINT PAUSED",
      bpRule: "Rule: order.checkout · Outgoing · Auto-release in 54s",
      bpResume: "▶ Resume Edited",
      bpDrop: "✕ Drop Frame",
      simTitle: "Floating Simulate Console",
      tabEditor: "Editor",
      tabFavorites: "Favorites (12)",
      tabSystem: "System",
      simRecv: "↓ Simulate Receive",
      simSend: "↑ Simulate Send",
      favSave: "★ Save Favorite",
      favTitle: "Unlimited Favorites & 1-Click Replay",
      favItem1: "Confirm order (DK-402)",
      favItem2: "Simulate payment declined",
      favItem3: "Socket.IO reconnect ack",
      replayBtn: "Replay",
      trafficTitle: "Traffic Control & System Events",
      blockSend: "Block Outgoing",
      blockRecv: "Block Incoming",
      blockActiveTag: "BLOCKED",
      blockOffTag: "ALLOWED",
      sysCloseTitle: "Simulate RFC 6455 Close Code / Error",
      sysCodeLabel: "4001 — Authentication Failed",
      sysBtnClient: "Client Close",
      sysBtnServer: "Server Close",
      sysBtnError: "Error Event",
      rewriteBadge: "Rewrite Rule active: status → \"vip_fasttrack\"",
      liveEditedComment: "// live edited",
    },
    s3: {
      badge: "JSON DIFF · LIVE METRICS · HEARTBEAT HEALTH",
      titlePre: "Spot state diffs, socket leaks & ",
      titleAccent: "dropouts instantaneously",
      subtitle:
        "Compare JSON payloads with RFC 6902 patch export, fold ping/pong keep-alives into a health bar, track live msg/s with a 60s sparkline, and catch duplicate connections.",
      leakBanner:
        "Duplicate Detector: 2 active sockets open to wss://api.shop.dk/ws — possible React useEffect leak",
      metricsRate: "42 msg/s",
      metricsRateLabel: "Throughput",
      metricsBw: "18.4 KB/s",
      metricsWindow: "60s live sparkline · O(1) RAM",
      topEvents: "Top events:",
      hbTitle: "Smart Heartbeat Folding",
      hbHealthy: "HEALTHY",
      hbFolded: "124 ping/pong folded",
      hbInterval: "Interval: 25.0s · Last pong: 1.2s ago",
      closeDiagTitle: "RFC 6455 Close-Code Diagnostics",
      closeDiag1006: "1006 · Abnormal Closure (network drop / no close frame)",
      closeDiag4001: "4001 · App code: Token expired — refresh session",
      diffTitle: "JSON State Diffing",
      diffSub: "Frame #142 → #148 (order.updated) · 1 added · 2 changed · 1 removed",
      diffCopyPatch: "Copy RFC 6902 Patch",
      diffAdded: "Added",
      diffChanged: "Changed",
      diffRemoved: "Removed",
    },
    s4: {
      badge: "CHAOS TESTING · TYPESCRIPT SCHEMA · OFFLINE REPLAY",
      titlePre: "Inject faults, infer schemas & ",
      titleAccent: "replay sessions offline",
      subtitle:
        "Simulate per-tab latency, jitter, and packet drops, generate TypeScript & JSON Schema with drift alerts, and export auto-redacted sessions for offline replay.",
      chaosTitle: "WebSocket Chaos & Fault Injection",
      chaosAutoReset: "Auto-reset on close",
      chaosPreset1: "Slow 3G",
      chaosPreset2: "Flaky Mobile",
      chaosPreset3: "1006 Storm",
      chaosLatency: "Latency",
      chaosJitter: "Jitter",
      chaosDrop: "Packet Drop",
      chaosZombie: "Silent zombie stall (drop without close)",
      chaosScoped: "Strictly scoped to active tab · zero global side effects",
      schemaTitle: "Schema Inference & Drift",
      schemaSafe: "Types only · 0 raw data",
      schemaTabTs: "TypeScript",
      schemaTabJson: "JSON Schema",
      schemaDrift: "Schema drift in frame #209: total changed number → string",
      schemaCopy: "Copy Interface",
      replayTitle: "Record, Sanitize & Offline Replay",
      replaySafe: "Auto-Redaction ON",
      replayFormat: ".wsv.json · Markdown",
      replayRedactedNote: "JWTs, API keys, and passwords are redacted by default",
      replayPlay: "▶ Replay Offline (1.0x)",
      replayProgress: "Frame 18 / 42 · Original timing",
    },
    s5: {
      badge: "FAIL-CLOSED SECURITY · 4 LANGUAGES · ALL 21 FEATURES",
      titlePre: "100% local & ",
      titleAccent: "fail-closed by default",
      subtitle:
        "OFF by default on every website. Inject the WebSocket proxy exclusively on hosts and ports you allow — zero telemetry, private MessageChannel, and 4 built-in languages.",
      popupEnabled: "Enabled",
      popupSubtitle: "Active on Allowed Sites only",
      popupAllowedTitle: "Allowed Sites (Fail-Closed)",
      popupPlaceholder: "e.g. localhost:3000 or *.example.com",
      popupAdd: "Add",
      popupAllowCurrent: "✓ Allow this site (localhost:3000)",
      popupOpenDevtools: "Open DevTools Panel (F12)",
      sec1Title: "OFF by Default (Fail-Closed)",
      sec1Desc: "Never injects into banking, mail, or unapproved sites.",
      sec2Title: "Private MessageChannel",
      sec2Desc: "Isolated control channel — page scripts cannot spoof commands.",
      sec3Title: "100% Local · Zero Telemetry",
      sec3Desc: "Your WebSocket payloads never leave your browser. Open source (MIT).",
      sec4Title: "4 European Languages",
      sec4Desc: "Danish, English, German & French bundled locally with zero APIs.",
      allFeaturesTitle: "All 21 Security-Audited Features in v2.9.0",
      pills: [
        "Live Proxy",
        "JSON Tree & CodeMirror",
        "Regex & Split View",
        "JSON Grouping",
        "Unlimited Favorites",
        "Floating Simulator",
        "Manual Connect",
        "Traffic Blocking",
        "System Events",
        "Schemaless Protobuf",
        "4 Local Languages",
        "Allowed Sites",
        "RTT Correlation",
        "JSON State Diff",
        "Heartbeat Folding",
        "Protocol Decoders",
        "Live Breakpoints",
        "Chaos Injection",
        "Leak & Metrics",
        "Sanitized Replay",
        "TS Schema & Drift",
      ],
    },
    promo: {
      eyebrow: "Chrome & Microsoft Edge · Manifest V3 · 100% Local",
      titleLine1: "Complete control over",
      titleAccent: "WebSocket traffic",
      titleLine2: "right inside DevTools",
      subtitle:
        "Real-time monitoring, interactive JSON object trees, RTT correlation, JSON diffing, live breakpoints & chaos testing — 100% local & fail-closed.",
      chips: [
        "Interactive JSON Tree",
        "RTT & State Diffing",
        "Live Breakpoints",
        "Chaos & Traffic Block",
        "TS Schema & Replay",
        "DA · EN · DE · FR",
      ],
      previewStatus: "Monitoring Active · 42 msg/s",
      previewBadge: "Socket.IO · SignalR · GraphQL · Protobuf",
      previewFooterPill: "Fail-Closed · 21 Features",
    },
  },

  FR: {
    folder: "FR",
    htmlLang: "fr",
    langCode: "FR",
    brandBadge: "DK · EU",
    platformBadge: "Chrome & Edge · Manifest V3 · 100 % local",
    monitoringActive: "Surveillance active",
    s1: {
      badge: "SURVEILLANCE · ARBRE JSON · DÉCODEURS PROTOCOLES",
      titlePre: "Inspectez vos WebSockets en ",
      titleAccent: "arbre JSON interactif",
      subtitle:
        "Capture dès document_start, corrélation Requête↔Réponse avec RTT, filtrage regex, groupement JSON et décodage auto de Socket.IO, SignalR, GraphQL-WS & Protobuf.",
      connectionsTitle: "Connexions",
      activeGroup: "ACTIVES (2)",
      closedGroup: "FERMÉES (1)",
      addConn: "+ Ajouter",
      msgsLabel: "msgs",
      filterAll: "Tous",
      filterSend: "Envoyé",
      filterRecv: "Reçu",
      filterInvert: "Inverser",
      groupBy: "Grouper : orderId",
      searchPlaceholder: "/order|checkout/i",
      colData: "Message & Protocole",
      colRtt: "RTT",
      colTime: "Heure",
      treeTab: "Objet",
      rawTab: "Texte",
      nestedBadge: "JSON imbriqué",
      copyBtn: "Copier",
      favBtn: "Favori",
      simBtn: "Simuler",
      protoStripLabel: "Décodeurs auto :",
      btnBlock: "Bloquer",
      btnRules: "Règles",
      btnChaos: "Chaos",
      btnSchema: "Schéma",
      btnExport: "Exporter",
    },
    s2: {
      badge: "SIMULATEUR · POINTS D'ARRÊT LIVE · CONTRÔLE TRAFIC",
      titlePre: "Mettez en pause, éditez, simulez & ",
      titleAccent: "bloquez en direct",
      subtitle:
        "Interceptez les trames avec points d'arrêt live et règles de réécriture, rejouez vos favoris illimités, bloquez le trafic et simulez les codes de fermeture RFC 6455.",
      bpActive: "POINT D'ARRÊT LIVE EN PAUSE",
      bpRule: "Règle : order.checkout · Sortant · Libération auto dans 54s",
      bpResume: "▶ Envoyer modifié",
      bpDrop: "✕ Rejeter trame",
      simTitle: "Console de Simulation Flottante",
      tabEditor: "Éditeur",
      tabFavorites: "Favoris (12)",
      tabSystem: "Système",
      simRecv: "↓ Simuler réception",
      simSend: "↑ Simuler envoi",
      favSave: "★ Sauver favori",
      favTitle: "Favoris Illimités & Rejeu en 1 Clic",
      favItem1: "Confirmer commande (DK-402)",
      favItem2: "Simuler paiement refusé",
      favItem3: "Accusé reconnexion Socket.IO",
      replayBtn: "Rejouer",
      trafficTitle: "Contrôle du Trafic & Événements Système",
      blockSend: "Bloquer l'envoi",
      blockRecv: "Bloquer la réception",
      blockActiveTag: "BLOQUÉ",
      blockOffTag: "AUTORISÉ",
      sysCloseTitle: "Simuler code RFC 6455 / erreur",
      sysCodeLabel: "4001 — Authentification échouée",
      sysBtnClient: "Fermeture client",
      sysBtnServer: "Fermeture serveur",
      sysBtnError: "Erreur",
      rewriteBadge: "Règle active : status → \"vip_fasttrack\"",
      liveEditedComment: "// modifié en direct",
    },
    s3: {
      badge: "DIFF JSON · MÉTRIQUES LIVE · SANTÉ HEARTBEAT",
      titlePre: "Repérez diffs, fuites de sockets & ",
      titleAccent: "coupures instantanément",
      subtitle:
        "Comparez deux trames JSON avec patch RFC 6902, repliez les ping/pong dans une barre de santé, suivez msg/s sur sparkline 60s et détectez les doublons.",
      leakBanner:
        "Détecteur de doublons : 2 sockets actives vers wss://api.shop.dk/ws — fuite useEffect possible",
      metricsRate: "42 msg/s",
      metricsRateLabel: "Débit",
      metricsBw: "18,4 Ko/s",
      metricsWindow: "Sparkline 60s · RAM O(1)",
      topEvents: "Top événements :",
      hbTitle: "Repli Intelligent des Heartbeats",
      hbHealthy: "SAIN",
      hbFolded: "124 ping/pong repliés",
      hbInterval: "Intervalle : 25,0 s · Dernier pong : il y a 1,2 s",
      closeDiagTitle: "Diagnostic Codes RFC 6455",
      closeDiag1006: "1006 · Fermeture anormale (coupure réseau sans trame close)",
      closeDiag4001: "4001 · Code app : Jeton expiré — renouveler la session",
      diffTitle: "Diff d'état JSON",
      diffSub: "Trame #142 → #148 (order.updated) · 1 ajouté · 2 modifiés · 1 supprimé",
      diffCopyPatch: "Copier Patch RFC 6902",
      diffAdded: "Ajouté",
      diffChanged: "Modifié",
      diffRemoved: "Supprimé",
    },
    s4: {
      badge: "TESTS CHAOS · SCHÉMA TYPESCRIPT · RELECTURE HORS LIGNE",
      titlePre: "Injectez des pannes, inférez les schémas & ",
      titleAccent: "rejouez hors ligne",
      subtitle:
        "Simulez latence, gigue et perte de paquets par onglet, générez interfaces TypeScript et JSON Schema avec alertes de dérive, et exportez avec masquage auto des secrets.",
      chaosTitle: "Chaos WebSocket & Injection de Pannes",
      chaosAutoReset: "Auto-reset à la fermeture",
      chaosPreset1: "3G lente",
      chaosPreset2: "Mobile instable",
      chaosPreset3: "Tempête 1006",
      chaosLatency: "Latence",
      chaosJitter: "Gigue",
      chaosDrop: "Perte paquets",
      chaosZombie: "Blocage zombie silencieux (sans close)",
      chaosScoped: "Isolé à l'onglet actif · zéro effet global",
      schemaTitle: "Inférence de Schéma & Dérive",
      schemaSafe: "Types seuls · 0 donnée brute",
      schemaTabTs: "TypeScript",
      schemaTabJson: "JSON Schema",
      schemaDrift: "Dérive trame #209 : total changé de number → string",
      schemaCopy: "Copier interface",
      replayTitle: "Enregistrer, Nettoyer & Rejouer",
      replaySafe: "Masquage auto ACTIF",
      replayFormat: ".wsv.json · Markdown",
      replayRedactedNote: "JWT, clés API et mots de passe masqués par défaut",
      replayPlay: "▶ Rejouer hors ligne (1.0x)",
      replayProgress: "Trame 18 / 42 · Timing d'origine",
    },
    s5: {
      badge: "SÉCURITÉ FAIL-CLOSED · 4 LANGUES · 21 FONCTIONNALITÉS",
      titlePre: "100 % local & ",
      titleAccent: "sécurisé fail-closed par défaut",
      subtitle:
        "DÉSACTIVÉ par défaut sur tous les sites. Autorisez uniquement vos domaines de développement dans la popup — zéro télémétrie, MessageChannel privé et 4 langues intégrées.",
      popupEnabled: "Activé",
      popupSubtitle: "Actif sur les sites autorisés uniquement",
      popupAllowedTitle: "Sites autorisés (Fail-Closed)",
      popupPlaceholder: "ex. localhost:3000 ou *.exemple.fr",
      popupAdd: "Ajouter",
      popupAllowCurrent: "✓ Autoriser ce site (localhost:3000)",
      popupOpenDevtools: "Ouvrir le panneau DevTools (F12)",
      sec1Title: "DÉSACTIVÉ par défaut (Fail-Closed)",
      sec1Desc: "Ne s'injecte jamais sur banques, messageries ou sites tiers.",
      sec2Title: "MessageChannel privé",
      sec2Desc: "Canal isolé — impossible d'usurper des commandes depuis la page.",
      sec3Title: "100 % local · Zéro télémétrie",
      sec3Desc: "Vos trames WebSocket ne quittent jamais le navigateur. Open source (MIT).",
      sec4Title: "4 langues européennes",
      sec4Desc: "Danois, anglais, allemand et français embarqués localement.",
      allFeaturesTitle: "Les 21 fonctionnalités auditées incluses en v2.9.0",
      pills: [
        "Proxy temps réel",
        "Arbre JSON & CodeMirror",
        "Regex & Split",
        "Groupement JSON",
        "Favoris illimités",
        "Simulateur flottant",
        "Connexion manuelle",
        "Blocage trafic",
        "Événements système",
        "Protobuf sans schéma",
        "4 langues locales",
        "Sites autorisés",
        "Corrélation RTT",
        "Diff d'état JSON",
        "Repli Heartbeat",
        "Décodeurs protocoles",
        "Points d'arrêt Live",
        "Injection Chaos",
        "Doublons & Métriques",
        "Relecture nettoyée",
        "Schéma TS & Dérive",
      ],
    },
    promo: {
      eyebrow: "Chrome & Microsoft Edge · Manifest V3 · 100 % local",
      titleLine1: "Contrôle total du",
      titleAccent: "trafic WebSocket",
      titleLine2: "directement dans DevTools",
      subtitle:
        "Surveillance temps réel, arbre d'objets JSON, corrélation RTT, diff d'état, points d'arrêt live & tests chaos — 100 % local et fail-closed.",
      chips: [
        "Arbre JSON interactif",
        "RTT & Diff d'état",
        "Points d'arrêt Live",
        "Chaos & Blocage",
        "Schéma TS & Rejeu",
        "DA · EN · DE · FR",
      ],
      previewStatus: "Surveillance active · 42 msg/s",
      previewBadge: "Socket.IO · SignalR · GraphQL · Protobuf",
      previewFooterPill: "Fail-Closed · 21 fonctions",
    },
  },

  GE: {
    folder: "GE",
    htmlLang: "de",
    langCode: "DE",
    brandBadge: "DK · EU",
    platformBadge: "Chrome & Edge · Manifest V3 · 100 % lokal",
    monitoringActive: "Überwachung aktiv",
    s1: {
      badge: "ÜBERWACHUNG · JSON-BAUM · PROTOKOLL-DECODER",
      titlePre: "WebSocket-Traffic als ",
      titleAccent: "interaktiven JSON-Baum prüfen",
      subtitle:
        "Echtzeit-Erfassung ab document_start, Request↔Response-RTT, Regex-Filter, JSON-Gruppierung sowie Auto-Decoder für Socket.IO, SignalR, GraphQL-WS & Protobuf.",
      connectionsTitle: "Verbindungen",
      activeGroup: "AKTIV (2)",
      closedGroup: "GESCHLOSSEN (1)",
      addConn: "+ Verbinden",
      msgsLabel: "Nachr.",
      filterAll: "Alle",
      filterSend: "Gesendet",
      filterRecv: "Empfangen",
      filterInvert: "Umkehren",
      groupBy: "Gruppe: orderId",
      searchPlaceholder: "/order|checkout/i",
      colData: "Nachricht & Protokoll",
      colRtt: "RTT",
      colTime: "Zeit",
      treeTab: "Objekt",
      rawTab: "Text",
      nestedBadge: "Verschachtelt",
      copyBtn: "Kopieren",
      favBtn: "Favorit",
      simBtn: "Simulieren",
      protoStripLabel: "Auto-Decoder:",
      btnBlock: "Blockieren",
      btnRules: "Regeln",
      btnChaos: "Chaos",
      btnSchema: "Schema",
      btnExport: "Export",
    },
    s2: {
      badge: "SIMULATOR · LIVE-BREAKPOINTS · TRAFFIC-STEUERUNG",
      titlePre: "Pausieren, bearbeiten, simulieren & ",
      titleAccent: "live blockieren",
      subtitle:
        "Frames mit Live-Breakpoints und Rewrite-Regeln abfangen, JSON direkt bearbeiten, unbegrenzte Favoriten abspielen, Traffic blockieren und RFC-6455-Close-Codes testen.",
      bpActive: "LIVE-BREAKPOINT PAUSIERT",
      bpRule: "Regel: order.checkout · Ausgehend · Auto-Release in 54s",
      bpResume: "▶ Bearbeitet senden",
      bpDrop: "✕ Verwerfen",
      simTitle: "Schwebende Simulationskonsole",
      tabEditor: "Editor",
      tabFavorites: "Favoriten (12)",
      tabSystem: "System",
      simRecv: "↓ Empfang simulieren",
      simSend: "↑ Senden simulieren",
      favSave: "★ Favorit sichern",
      favTitle: "Unbegrenzte Favoriten & 1-Klick-Replay",
      favItem1: "Bestellung bestätigen (DK-402)",
      favItem2: "Zahlung abgelehnt simulieren",
      favItem3: "Socket.IO Reconnect-Ack",
      replayBtn: "Abspielen",
      trafficTitle: "Traffic-Steuerung & Systemereignisse",
      blockSend: "Senden blockieren",
      blockRecv: "Empfang blockieren",
      blockActiveTag: "BLOCKIERT",
      blockOffTag: "ERLAUBT",
      sysCloseTitle: "RFC-6455-Schließcode / Fehler simulieren",
      sysCodeLabel: "4001 — Authentifizierung fehlgeschlagen",
      sysBtnClient: "Client-Close",
      sysBtnServer: "Server-Close",
      sysBtnError: "Fehler",
      rewriteBadge: "Rewrite-Regel aktiv: status → \"vip_fasttrack\"",
      liveEditedComment: "// live bearbeitet",
    },
    s3: {
      badge: "JSON-DIFF · LIVE-METRIKEN · HEARTBEAT-DIAGNOSE",
      titlePre: "Zustandsänderungen, Leaks & ",
      titleAccent: "Abbrüche sofort erkennen",
      subtitle:
        "JSON-Frames mit RFC-6902-Patch vergleichen, Ping/Pong-Keep-Alives in der Statusleiste falten, Live-Msg/s per 60s-Sparkline messen und doppelte Sockets erkennen.",
      leakBanner:
        "Duplikat-Detektor: 2 aktive Sockets zu wss://api.shop.dk/ws — mögliches useEffect-Leak",
      metricsRate: "42 Msg/s",
      metricsRateLabel: "Durchsatz",
      metricsBw: "18,4 KB/s",
      metricsWindow: "60s-Sparkline · O(1) RAM",
      topEvents: "Top-Events:",
      hbTitle: "Smart Heartbeat Folding",
      hbHealthy: "GESUND",
      hbFolded: "124 Ping/Pong gefaltet",
      hbInterval: "Intervall: 25,0 s · Letztes Pong: vor 1,2 s",
      closeDiagTitle: "RFC-6455 Close-Code-Diagnose",
      closeDiag1006: "1006 · Abnormaler Abbruch (Netzwerkverlust / kein Close-Frame)",
      closeDiag4001: "4001 · App-Code: Token abgelaufen — Sitzung erneuern",
      diffTitle: "JSON State Diffing",
      diffSub: "Frame #142 → #148 (order.updated) · 1 neu · 2 geändert · 1 entfernt",
      diffCopyPatch: "RFC-6902-Patch kopieren",
      diffAdded: "Hinzugefügt",
      diffChanged: "Geändert",
      diffRemoved: "Entfernt",
    },
    s4: {
      badge: "CHAOS-TESTS · TYPESCRIPT-SCHEMA · OFFLINE-REPLAY",
      titlePre: "Fehler injizieren, Schemas ableiten & ",
      titleAccent: "offline abspielen",
      subtitle:
        "Latenz, Jitter und Paketverlust pro Tab simulieren, TypeScript-Interfaces & JSON-Schemas mit Drift-Warnung erzeugen und bereinigte Sitzungen offline abspielen.",
      chaosTitle: "WebSocket Chaos & Fehlerinjektion",
      chaosAutoReset: "Auto-Reset bei Ende",
      chaosPreset1: "Langsames 3G",
      chaosPreset2: "Instabiles Mobilnetz",
      chaosPreset3: "1006-Sturm",
      chaosLatency: "Latenz",
      chaosJitter: "Jitter",
      chaosDrop: "Paketverlust",
      chaosZombie: "Stiller Zombie-Hänger (ohne Close)",
      chaosScoped: "Strikt auf aktiven Tab isoliert · kein globaler Effekt",
      schemaTitle: "Schema-Inferenz & Drift",
      schemaSafe: "Nur Typen · 0 Rohdaten",
      schemaTabTs: "TypeScript",
      schemaTabJson: "JSON Schema",
      schemaDrift: "Schema-Drift in Frame #209: total geändert number → string",
      schemaCopy: "Interface kopieren",
      replayTitle: "Aufzeichnen, Bereinigen & Replay",
      replaySafe: "Auto-Schwärzung EIN",
      replayFormat: ".wsv.json · Markdown",
      replayRedactedNote: "JWTs, API-Keys und Passwörter automatisch geschwärzt",
      replayPlay: "▶ Offline abspielen (1.0x)",
      replayProgress: "Frame 18 / 42 · Original-Timing",
    },
    s5: {
      badge: "FAIL-CLOSED-SICHERHEIT · 4 SPRACHEN · ALLE 21 FUNKTIONEN",
      titlePre: "100 % lokal & ",
      titleAccent: "standardmäßig Fail-Closed",
      subtitle:
        "Standardmäßig auf allen Websites AUS. Aktivieren Sie den Proxy nur für freigegebene Hosts & Ports — keine Telemetrie, privater MessageChannel und 4 Sprachen lokal.",
      popupEnabled: "Aktiviert",
      popupSubtitle: "Nur auf erlaubten Seiten aktiv",
      popupAllowedTitle: "Erlaubte Seiten (Fail-Closed)",
      popupPlaceholder: "z. B. localhost:3000 oder *.beispiel.de",
      popupAdd: "Hinzufügen",
      popupAllowCurrent: "✓ Diese Seite erlauben (localhost:3000)",
      popupOpenDevtools: "DevTools-Panel öffnen (F12)",
      sec1Title: "Standardmäßig AUS (Fail-Closed)",
      sec1Desc: "Wird niemals auf Banking-, Mail- oder fremden Seiten injiziert.",
      sec2Title: "Privater MessageChannel",
      sec2Desc: "Isolierter Steuerkanal — Seitenskripte können nichts fälschen.",
      sec3Title: "100 % lokal · Keine Telemetrie",
      sec3Desc: "Ihre WebSocket-Daten verlassen nie den Browser. Open Source (MIT).",
      sec4Title: "4 europäische Sprachen",
      sec4Desc: "Dänisch, Englisch, Deutsch & Französisch lokal ohne APIs.",
      allFeaturesTitle: "Alle 21 sicherheitsgeprüften Funktionen in v2.9.0",
      pills: [
        "Echtzeit-Proxy",
        "JSON-Baum & CodeMirror",
        "Regex & Split-Layout",
        "JSON-Gruppierung",
        "Unbegrenzte Favoriten",
        "Schwebender Simulator",
        "Manuelle Verbindung",
        "Traffic-Blockierung",
        "Systemereignisse",
        "Schemaloses Protobuf",
        "4 lokale Sprachen",
        "Erlaubte Seiten",
        "RTT-Korrelation",
        "JSON State Diff",
        "Heartbeat-Folding",
        "Protokoll-Decoder",
        "Live-Breakpoints",
        "Chaos-Injektion",
        "Leaks & Metriken",
        "Bereinigtes Replay",
        "TS-Schema & Drift",
      ],
    },
    promo: {
      eyebrow: "Chrome & Microsoft Edge · Manifest V3 · 100 % lokal",
      titleLine1: "Volle Kontrolle über",
      titleAccent: "WebSocket-Traffic",
      titleLine2: "direkt in den DevTools",
      subtitle:
        "Echtzeit-Überwachung, interaktiver JSON-Objektbaum, RTT-Korrelation, JSON-Diff, Live-Breakpoints & Chaos-Tests — 100 % lokal & Fail-Closed.",
      chips: [
        "Interaktiver JSON-Baum",
        "RTT & State-Diffing",
        "Live-Breakpoints",
        "Chaos & Blockierung",
        "TS-Schema & Replay",
        "DA · EN · DE · FR",
      ],
      previewStatus: "Überwachung aktiv · 42 Msg/s",
      previewBadge: "Socket.IO · SignalR · GraphQL · Protobuf",
      previewFooterPill: "Fail-Closed · 21 Funktionen",
    },
  },
};

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const BASE_CSS = `
  :root {
    --bg-main: #0b1120;
    --bg-surface: #0f172a;
    --bg-card: #162032;
    --bg-elevated: #1e293b;
    --bg-input: #253349;
    --border: #334155;
    --border-subtle: rgba(148, 163, 184, 0.18);
    --text-primary: #f8fafc;
    --text-secondary: #cbd5e1;
    --text-muted: #94a3b8;
    --crimson: #c8102e;
    --crimson-bright: #fb7185;
    --crimson-soft: rgba(200, 16, 46, 0.18);
    --green: #22c55e;
    --green-soft: rgba(34, 197, 94, 0.14);
    --amber: #fbbf24;
    --amber-soft: rgba(251, 191, 36, 0.15);
    --sky: #38bdf8;
    --sky-soft: rgba(56, 189, 248, 0.14);
    --purple: #c084fc;
    --purple-soft: rgba(192, 132, 252, 0.15);
    --red: #ef4444;
    --red-soft: rgba(239, 68, 68, 0.16);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    overflow: hidden;
    font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, Inter, sans-serif;
    color: var(--text-primary);
    background: var(--bg-main);
    -webkit-font-smoothing: antialiased;
  }
  .mono {
    font-family: "Cascadia Code", "JetBrains Mono", Consolas, ui-monospace, monospace;
  }
  .canvas-1280 {
    width: 1280px;
    height: 800px;
    position: relative;
    padding: 32px 44px 30px;
    display: flex;
    flex-direction: column;
    background:
      radial-gradient(circle at 12% 8%, rgba(200, 16, 46, 0.22), transparent 36%),
      radial-gradient(circle at 88% 12%, rgba(56, 189, 248, 0.12), transparent 34%),
      radial-gradient(circle at 75% 95%, rgba(200, 16, 46, 0.12), transparent 40%),
      linear-gradient(180deg, #0b1120 0%, #0d1527 100%);
  }
  .canvas-1280::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px);
    background-size: 24px 24px;
    pointer-events: none;
  }
  .slide-header {
    position: relative;
    z-index: 2;
    margin-bottom: 20px;
  }
  .header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }
  .brand-lockup {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }
  .brand-lockup img {
    width: 28px;
    height: 28px;
    border-radius: 7px;
  }
  .brand-name {
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  .pill-crimson {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--crimson-soft);
    border: 1px solid rgba(200, 16, 46, 0.48);
    color: #fda4af;
  }
  .pill-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #fb7185;
    box-shadow: 0 0 8px #c8102e;
  }
  .pill-subtle {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--text-secondary);
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(30, 41, 59, 0.85);
    border: 1px solid var(--border);
  }
  .slide-title {
    font-size: 36px;
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.03em;
    margin-bottom: 7px;
  }
  .slide-title .accent {
    color: var(--crimson-bright);
  }
  .slide-subtitle {
    font-size: 14.2px;
    color: var(--text-secondary);
    line-height: 1.42;
    max-width: 1192px;
  }
  .stage {
    position: relative;
    z-index: 2;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .devtools-window {
    flex: 1;
    min-height: 0;
    background: var(--bg-surface);
    border: 1px solid #384963;
    border-radius: 14px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow:
      0 26px 64px rgba(0, 0, 0, 0.58),
      0 0 0 1px rgba(255, 255, 255, 0.04) inset;
  }
  .dt-topbar {
    height: 44px;
    padding: 0 14px;
    background: #172133;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-shrink: 0;
  }
  .dt-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .dots {
    display: flex;
    gap: 6px;
    margin-right: 4px;
  }
  .dots i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    display: block;
  }
  .dots i:nth-child(1) { background: #ef4444; }
  .dots i:nth-child(2) { background: #f59e0b; }
  .dots i:nth-child(3) { background: #22c55e; }
  .dt-app-tab {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 4px 10px;
    border-radius: 7px;
    background: rgba(200, 16, 46, 0.16);
    border: 1px solid rgba(200, 16, 46, 0.4);
    font-size: 12px;
    font-weight: 700;
    color: #fff;
  }
  .dt-app-tab img {
    width: 16px;
    height: 16px;
    border-radius: 4px;
  }
  .status-live {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11.5px;
    font-weight: 600;
    color: #4ade80;
    background: var(--green-soft);
    border: 1px solid rgba(34, 197, 94, 0.35);
    padding: 3px 9px;
    border-radius: 999px;
  }
  .status-live::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #22c55e;
    box-shadow: 0 0 8px #22c55e;
  }
  .dt-toolbar {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .tb-btn {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-secondary);
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 4px 9px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .tb-btn.active-crimson {
    background: var(--crimson);
    border-color: #e11d48;
    color: #fff;
  }
  .tb-btn.active-amber {
    background: rgba(251, 191, 36, 0.18);
    border-color: rgba(251, 191, 36, 0.45);
    color: #fde68a;
  }
  .tb-btn.active-sky {
    background: rgba(56, 189, 248, 0.16);
    border-color: rgba(56, 189, 248, 0.45);
    color: #7dd3fc;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 10.5px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 5px;
    white-space: nowrap;
  }
  .b-green { background: var(--green-soft); color: #4ade80; border: 1px solid rgba(34,197,94,0.32); }
  .b-sky { background: var(--sky-soft); color: #7dd3fc; border: 1px solid rgba(56,189,248,0.32); }
  .b-amber { background: var(--amber-soft); color: #fde68a; border: 1px solid rgba(251,191,36,0.35); }
  .b-purple { background: var(--purple-soft); color: #d8b4fe; border: 1px solid rgba(192,132,252,0.35); }
  .b-red { background: var(--red-soft); color: #fca5a5; border: 1px solid rgba(239,68,68,0.35); }
  .b-crimson { background: var(--crimson-soft); color: #fda4af; border: 1px solid rgba(200,16,46,0.42); }
  .b-slate { background: rgba(51,65,85,0.65); color: #cbd5e1; border: 1px solid #475569; }

  /* JSON syntax colors */
  .jk { color: #7dd3fc; }
  .js { color: #86efac; }
  .jn { color: #fbbf24; }
  .jb { color: #f472b6; }
  .jm { color: #94a3b8; }
`;

function renderSlideHeader(L, s) {
  return `
    <div class="slide-header">
      <div class="header-top">
        <div class="brand-lockup">
          <img src="${ICON_DATA_URI}" alt="logo" />
          <span class="brand-name">WebSocket Værktøj</span>
          <span class="pill-crimson"><span class="pill-dot"></span>${esc(s.badge)}</span>
        </div>
        <span class="pill-subtle">${esc(L.platformBadge)}</span>
      </div>
      <h1 class="slide-title">${esc(s.titlePre)}<span class="accent">${esc(s.titleAccent)}</span></h1>
      <p class="slide-subtitle">${esc(s.subtitle)}</p>
    </div>
  `;
}

function renderTopBar(L, activeBtn = "") {
  const s1 = L.s1;
  return `
    <div class="dt-topbar">
      <div class="dt-left">
        <div class="dots"><i></i><i></i><i></i></div>
        <div class="dt-app-tab">
          <img src="${ICON_DATA_URI}" alt="" />
          <span>WebSocket Værktøj</span>
        </div>
        <span class="status-live">${esc(L.monitoringActive)}</span>
      </div>
      <div class="dt-toolbar">
        <span class="tb-btn ${activeBtn === "block" ? "active-crimson" : ""}">⊘ ${esc(s1.btnBlock)}</span>
        <span class="tb-btn ${activeBtn === "rules" ? "active-amber" : ""}">⚡ ${esc(s1.btnRules)}</span>
        <span class="tb-btn ${activeBtn === "chaos" ? "active-crimson" : ""}">☁ ${esc(s1.btnChaos)}</span>
        <span class="tb-btn ${activeBtn === "schema" ? "active-sky" : ""}">{ } ${esc(s1.btnSchema)}</span>
        <span class="tb-btn ${activeBtn === "export" ? "active-sky" : ""}">↓ ${esc(s1.btnExport)}</span>
        <span class="tb-btn">${esc(L.langCode)}</span>
      </div>
    </div>
  `;
}

/* ========================= SLIDE 1 ========================= */
function buildSlide1(L) {
  const s = L.s1;
  return `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
<meta charset="UTF-8" />
<style>
${BASE_CSS}
.s1-body {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 245px 1fr 410px;
}
.s1-sidebar {
  background: #0d1526;
  border-right: 1px solid var(--border);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  font-weight: 700;
}
.sb-add {
  font-size: 11px;
  font-weight: 700;
  background: var(--crimson);
  color: #fff;
  padding: 3px 8px;
  border-radius: 5px;
}
.sb-group-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  margin-top: 4px;
}
.conn-card {
  background: #152035;
  border: 1px solid var(--border-subtle);
  border-radius: 9px;
  padding: 9px 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.conn-card.active {
  background: rgba(200, 16, 46, 0.12);
  border-color: rgba(200, 16, 46, 0.65);
}
.conn-url {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.conn-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  color: var(--text-muted);
}
.dot-g { color: #22c55e; }
.dot-r { color: #94a3b8; }

.s1-middle {
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border);
  background: #0f172a;
  min-width: 0;
}
.filter-bar {
  padding: 9px 12px;
  border-bottom: 1px solid var(--border);
  background: #131d31;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: nowrap;
}
.f-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  color: var(--text-secondary);
}
.f-pill.on {
  background: var(--crimson);
  border-color: #e11d48;
  color: #fff;
}
.f-search {
  flex: 1;
  font-size: 11.5px;
  padding: 4px 9px;
  border-radius: 6px;
  background: #0b1120;
  border: 1px solid #3b4c68;
  color: #7dd3fc;
}
.msg-table-head {
  display: grid;
  grid-template-columns: 1fr 66px 66px;
  padding: 6px 12px;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 1px solid var(--border-subtle);
  background: #111b2e;
}
.msg-list {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.msg-row {
  display: grid;
  grid-template-columns: 1fr 66px 66px;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid rgba(148,163,184,0.09);
  font-size: 11.5px;
  gap: 8px;
}
.msg-row.selected {
  background: rgba(200, 16, 46, 0.16);
  border-left: 3px solid #e11d48;
  padding-left: 9px;
}
.msg-main {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}
.dir-up { color: #38bdf8; font-weight: 800; }
.dir-dn { color: #4ade80; font-weight: 800; }
.msg-preview {
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.msg-row.selected .msg-preview { color: #fff; font-weight: 600; }
.msg-time { color: var(--text-muted); font-size: 11px; text-align: right; }

.proto-strip {
  padding: 8px 12px;
  border-top: 1px solid var(--border);
  background: #121c2f;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-muted);
  flex-wrap: wrap;
}

.s1-inspector {
  background: #0c1424;
  display: flex;
  flex-direction: column;
}
.insp-head {
  padding: 9px 12px;
  border-bottom: 1px solid var(--border);
  background: #131d31;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.seg-tabs {
  display: inline-flex;
  background: #0b1120;
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 2px;
}
.seg-tab {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 4px;
  color: var(--text-muted);
}
.seg-tab.on {
  background: var(--crimson);
  color: #fff;
}
.insp-actions {
  display: flex;
  gap: 5px;
}
.insp-btn {
  font-size: 10.5px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 5px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  color: var(--text-secondary);
}
.insp-btn.star { color: #fbbf24; border-color: rgba(251,191,36,0.4); }
.tree-body {
  flex: 1;
  padding: 13px 15px;
  font-size: 12.5px;
  line-height: 1.72;
}
.tr { white-space: nowrap; }
.tr-hl {
  background: rgba(56, 189, 248, 0.11);
  border-radius: 5px;
  margin: 2px -6px;
  padding: 1px 6px;
}
.insp-footer {
  padding: 8px 12px;
  border-top: 1px solid var(--border);
  background: #121c2f;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-muted);
}
</style>
</head>
<body>
<div class="canvas-1280">
  ${renderSlideHeader(L, s)}
  <div class="stage">
    <div class="devtools-window">
      ${renderTopBar(L)}
      <div class="s1-body">
        <aside class="s1-sidebar">
          <div class="sb-head">
            <span>${esc(s.connectionsTitle)}</span>
            <span class="sb-add">${esc(s.addConn)}</span>
          </div>
          <div class="sb-group-label">${esc(s.activeGroup)}</div>
          <div class="conn-card active">
            <div class="conn-url mono">wss://api.shop.dk/ws</div>
            <div class="conn-meta">
              <span><span class="dot-g">●</span> 148 ${esc(s.msgsLabel)}</span>
              <span class="badge b-sky">JSON · RTT</span>
            </div>
          </div>
          <div class="conn-card">
            <div class="conn-url mono">wss://chat.app.eu/socket.io</div>
            <div class="conn-meta">
              <span><span class="dot-g">●</span> 64 ${esc(s.msgsLabel)}</span>
              <span class="badge b-purple">iframe</span>
            </div>
          </div>
          <div class="sb-group-label">${esc(s.closedGroup)}</div>
          <div class="conn-card" style="opacity:0.75">
            <div class="conn-url mono">wss://stream.gql.io/graphql</div>
            <div class="conn-meta">
              <span><span class="dot-r">●</span> 29 ${esc(s.msgsLabel)}</span>
              <span class="badge b-slate">1000</span>
            </div>
          </div>
          <div style="margin-top:auto;padding:10px;border-radius:9px;background:#131f35;border:1px solid var(--border-subtle);font-size:11px;color:var(--text-secondary);line-height:1.45">
            <div style="font-weight:700;color:#fff;margin-bottom:4px">⚡ document_start</div>
            <div>JSON · Socket.IO · SignalR · GraphQL-WS · Protobuf · CBOR · gzip</div>
          </div>
        </aside>

        <section class="s1-middle">
          <div class="filter-bar">
            <span class="f-pill on">${esc(s.filterAll)}</span>
            <span class="f-pill">↑ ${esc(s.filterSend)}</span>
            <span class="f-pill">↓ ${esc(s.filterRecv)}</span>
            <span class="f-search mono">${esc(s.searchPlaceholder)}</span>
            <span class="badge b-amber">${esc(s.groupBy)}</span>
          </div>
          <div class="msg-table-head">
            <span>${esc(s.colData)}</span>
            <span>${esc(s.colRtt)}</span>
            <span style="text-align:right">${esc(s.colTime)}</span>
          </div>
          <div class="msg-list">
            <div class="msg-row">
              <div class="msg-main">
                <span class="dir-up">↑</span>
                <span class="badge b-sky">Req #402</span>
                <span class="msg-preview mono">{"event":"order.get","requestId":"req-402"}</span>
              </div>
              <span class="badge b-slate">→ #402</span>
              <span class="msg-time mono">14:21:08</span>
            </div>
            <div class="msg-row selected">
              <div class="msg-main">
                <span class="dir-dn">↓</span>
                <span class="badge b-green">JSON</span>
                <span class="msg-preview mono">{"event":"order.updated","payload":"{\\"orderId\\":\\"DK-402\\"…}"}</span>
              </div>
              <span class="badge b-green">14 ms</span>
              <span class="msg-time mono">14:21:08</span>
            </div>
            <div class="msg-row">
              <div class="msg-main">
                <span class="dir-dn">↓</span>
                <span class="badge b-purple">Socket.IO</span>
                <span class="msg-preview mono">42["inventory.sync",{"sku":"WS-29","stock":18}]</span>
              </div>
              <span class="badge b-green">28 ms</span>
              <span class="msg-time mono">14:21:09</span>
            </div>
            <div class="msg-row">
              <div class="msg-main">
                <span class="dir-up">↑</span>
                <span class="badge b-sky">GraphQL-WS</span>
                <span class="msg-preview mono">{"type":"subscribe","id":"gql-7","payload":{"query":"…"}}</span>
              </div>
              <span class="badge b-slate">→ gql-7</span>
              <span class="msg-time mono">14:21:10</span>
            </div>
            <div class="msg-row">
              <div class="msg-main">
                <span class="dir-dn">↓</span>
                <span class="badge b-amber">Protobuf</span>
                <span class="msg-preview mono">[Binary 68 B] field#1: "eu-north-1", field#2: 1495</span>
              </div>
              <span class="badge b-green">9 ms</span>
              <span class="msg-time mono">14:21:11</span>
            </div>
            <div class="msg-row">
              <div class="msg-main">
                <span class="dir-dn">↓</span>
                <span class="badge b-sky">SignalR</span>
                <span class="msg-preview mono">{"type":1,"target":"NotifyCheckout","arguments":[true]}</span>
              </div>
              <span class="badge b-green">19 ms</span>
              <span class="msg-time mono">14:21:12</span>
            </div>
            <div class="msg-row">
              <div class="msg-main">
                <span class="dir-dn">↓</span>
                <span class="badge b-purple">CBOR · gzip</span>
                <span class="msg-preview mono">{"metrics":{"activeUsers":312,"region":"DK"}}</span>
              </div>
              <span class="badge b-amber">112 ms</span>
              <span class="msg-time mono">14:21:14</span>
            </div>
            <div class="msg-row">
              <div class="msg-main">
                <span class="dir-up">↑</span>
                <span class="badge b-crimson">JSON-RPC</span>
                <span class="msg-preview mono">{"jsonrpc":"2.0","id":91,"method":"cart.applyVoucher"}</span>
              </div>
              <span class="badge b-green">22 ms</span>
              <span class="msg-time mono">14:21:15</span>
            </div>
          </div>
          <div class="proto-strip">
            <span>${esc(s.protoStripLabel)}</span>
            <span class="badge b-purple">Socket.IO</span>
            <span class="badge b-sky">SignalR</span>
            <span class="badge b-sky">GraphQL-WS</span>
            <span class="badge b-crimson">JSON-RPC</span>
            <span class="badge b-amber">Protobuf</span>
            <span class="badge b-green">MsgPack / CBOR / gzip</span>
          </div>
        </section>

        <section class="s1-inspector">
          <div class="insp-head">
            <div class="seg-tabs">
              <span class="seg-tab on">${esc(s.treeTab)}</span>
              <span class="seg-tab">${esc(s.rawTab)}</span>
            </div>
            <div class="insp-actions">
              <span class="insp-btn">${esc(s.copyBtn)}</span>
              <span class="insp-btn star">★ ${esc(s.favBtn)}</span>
              <span class="insp-btn">▶ ${esc(s.simBtn)}</span>
            </div>
          </div>
          <div class="tree-body mono">
            <div class="tr"><span class="jm">▾ Object { 4 }</span></div>
            <div class="tr" style="padding-left:16px"><span class="jk">event</span>: <span class="js">"order.updated"</span></div>
            <div class="tr" style="padding-left:16px"><span class="jk">requestId</span>: <span class="js">"req-402"</span> <span class="badge b-green" style="margin-left:6px">RTT 14 ms</span></div>
            <div class="tr" style="padding-left:16px"><span class="jk">timestamp</span>: <span class="jn">1765110842</span></div>
            <div class="tr tr-hl" style="padding-left:16px">
              <span class="jm">▾</span> <span class="jk">payload</span>: <span class="badge b-sky" style="margin-right:4px">${esc(s.nestedBadge)}</span> <span class="jm">{ 5 }</span>
            </div>
            <div class="tr" style="padding-left:34px"><span class="jk">orderId</span>: <span class="js">"DK-402"</span></div>
            <div class="tr" style="padding-left:34px"><span class="jk">status</span>: <span class="js">"confirmed"</span></div>
            <div class="tr" style="padding-left:34px"><span class="jk">paid</span>: <span class="jb">true</span></div>
            <div class="tr" style="padding-left:34px"><span class="jk">total</span>: <span class="jn">1495</span></div>
            <div class="tr" style="padding-left:34px"><span class="jm">▾</span> <span class="jk">items</span>: <span class="jm">Array [ 2 ]</span></div>
            <div class="tr" style="padding-left:52px"><span class="jm">0:</span> { <span class="jk">sku</span>: <span class="js">"WS-PRO"</span>, <span class="jk">qty</span>: <span class="jn">1</span> }</div>
            <div class="tr" style="padding-left:52px"><span class="jm">1:</span> { <span class="jk">sku</span>: <span class="js">"EU-SUP"</span>, <span class="jk">qty</span>: <span class="jn">2</span> }</div>
          </div>
          <div class="insp-footer">
            <span>JSON.parse · depth ≤ 20 · Zero eval</span>
            <span class="badge b-green">${esc(s.nestedBadge)} ✓</span>
          </div>
        </section>
      </div>
    </div>
  </div>
</div>
</body>
</html>`;
}

/* ========================= SLIDE 2 ========================= */
function buildSlide2(L) {
  const s = L.s2;
  return `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
<meta charset="UTF-8" />
<style>
${BASE_CSS}
.bp-bar {
  padding: 10px 16px;
  background: linear-gradient(90deg, rgba(251, 191, 36, 0.16), rgba(200, 16, 46, 0.14));
  border-bottom: 1px solid rgba(251, 191, 36, 0.42);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.bp-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.bp-tag {
  background: #f59e0b;
  color: #0b1120;
  font-size: 11px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 5px;
  letter-spacing: 0.03em;
}
.bp-info {
  font-size: 12.5px;
  color: #fef3c7;
  font-weight: 600;
}
.bp-actions {
  display: flex;
  gap: 8px;
}
.btn-g {
  background: #16a34a;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 13px;
  border-radius: 7px;
}
.btn-r {
  background: rgba(239, 68, 68, 0.22);
  border: 1px solid rgba(239, 68, 68, 0.55);
  color: #fecaca;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 13px;
  border-radius: 7px;
}
.s2-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 16px;
  padding: 16px;
  background: #0c1424;
}
.float-sim {
  background: #131e33;
  border: 1px solid #3d5070;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 18px 40px rgba(0,0,0,0.45);
}
.fs-head {
  padding: 10px 14px;
  background: #1a2740;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.fs-title { font-size: 13px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
.fs-tabs {
  display: flex;
  gap: 4px;
  padding: 8px 14px 0;
  border-bottom: 1px solid var(--border);
  background: #152036;
}
.fs-tab {
  font-size: 12px;
  font-weight: 600;
  padding: 7px 14px;
  color: var(--text-muted);
  border-bottom: 2px solid transparent;
}
.fs-tab.on {
  color: #fff;
  border-bottom-color: var(--crimson);
}
.code-editor {
  flex: 1;
  margin: 12px 14px;
  background: #0b1120;
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 12px 14px;
  font-size: 12.5px;
  line-height: 1.65;
  display: flex;
  flex-direction: column;
}
.code-line { display: flex; gap: 14px; }
.ln { color: #475569; width: 18px; text-align: right; user-select: none; }
.code-line.edited {
  background: rgba(251, 191, 36, 0.12);
  margin: 0 -14px;
  padding: 0 14px;
  border-left: 3px solid #fbbf24;
}
.fs-footer {
  padding: 10px 14px 12px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.btn-crimson {
  background: var(--crimson);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  padding: 7px 13px;
  border-radius: 7px;
}
.btn-sky {
  background: rgba(56, 189, 248, 0.16);
  border: 1px solid rgba(56, 189, 248, 0.45);
  color: #7dd3fc;
  font-size: 12px;
  font-weight: 700;
  padding: 7px 13px;
  border-radius: 7px;
}
.btn-ghost {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  color: #fbbf24;
  font-size: 12px;
  font-weight: 700;
  padding: 7px 11px;
  border-radius: 7px;
}

.s2-right {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
}
.panel-box {
  background: #131e33;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 13px 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.panel-box h3 {
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.fav-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  background: #0d1628;
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  font-size: 12px;
}
.fav-name { font-weight: 600; color: #f8fafc; }
.fav-sub { font-size: 10.5px; color: var(--text-muted); }
.replay-pill {
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: var(--crimson);
  padding: 4px 10px;
  border-radius: 6px;
}
.traffic-toggles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 9px;
}
.t-card {
  background: #0d1628;
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 9px 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
}
.t-card.blocked {
  border-color: rgba(239, 68, 68, 0.55);
  background: rgba(239, 68, 68, 0.09);
}
.sys-box {
  background: #0d1628;
  border: 1px solid var(--border-subtle);
  border-radius: 9px;
  padding: 10px 11px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sys-select {
  background: #16233a;
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 12px;
  color: #fde68a;
  font-weight: 600;
}
.sys-btns {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 7px;
}
.sys-btn {
  text-align: center;
  font-size: 11px;
  font-weight: 700;
  padding: 6px 8px;
  border-radius: 6px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  color: var(--text-primary);
}
.sys-btn.warn {
  border-color: rgba(200, 16, 46, 0.55);
  background: rgba(200, 16, 46, 0.16);
  color: #fda4af;
}
</style>
</head>
<body>
<div class="canvas-1280">
  ${renderSlideHeader(L, s)}
  <div class="stage">
    <div class="devtools-window">
      ${renderTopBar(L, "rules")}
      <div class="bp-bar">
        <div class="bp-left">
          <span class="bp-tag">⏸ ${esc(s.bpActive)}</span>
          <span class="bp-info">${esc(s.bpRule)}</span>
        </div>
        <div class="bp-actions">
          <span class="btn-g">${esc(s.bpResume)}</span>
          <span class="btn-r">${esc(s.bpDrop)}</span>
        </div>
      </div>
      <div class="s2-grid">
        <div class="float-sim">
          <div class="fs-head">
            <span class="fs-title">⚡ ${esc(s.simTitle)}</span>
            <span class="badge b-amber">${esc(s.rewriteBadge)}</span>
          </div>
          <div class="fs-tabs">
            <span class="fs-tab on">${esc(s.tabEditor)}</span>
            <span class="fs-tab">★ ${esc(s.tabFavorites)}</span>
            <span class="fs-tab">⚙ ${esc(s.tabSystem)}</span>
          </div>
          <div class="code-editor mono">
            <div class="code-line"><span class="ln">1</span><span>{</span></div>
            <div class="code-line"><span class="ln">2</span><span style="padding-left:14px"><span class="jk">"event"</span>: <span class="js">"order.checkout"</span>,</span></div>
            <div class="code-line"><span class="ln">3</span><span style="padding-left:14px"><span class="jk">"orderId"</span>: <span class="js">"DK-402"</span>,</span></div>
            <div class="code-line edited"><span class="ln">4</span><span style="padding-left:14px"><span class="jk">"status"</span>: <span class="js">"vip_fasttrack"</span>, <span class="jm">${esc(s.liveEditedComment)}</span></span></div>
            <div class="code-line"><span class="ln">5</span><span style="padding-left:14px"><span class="jk">"discount"</span>: <span class="jn">250</span>,</span></div>
            <div class="code-line"><span class="ln">6</span><span style="padding-left:14px"><span class="jk">"currency"</span>: <span class="js">"DKK"</span>,</span></div>
            <div class="code-line"><span class="ln">7</span><span style="padding-left:14px"><span class="jk">"retryable"</span>: <span class="jb">true</span></span></div>
            <div class="code-line"><span class="ln">8</span><span>}</span></div>
          </div>
          <div class="fs-footer">
            <span class="btn-ghost">${esc(s.favSave)}</span>
            <div style="display:flex;gap:8px">
              <span class="btn-sky">${esc(s.simRecv)}</span>
              <span class="btn-crimson">${esc(s.simSend)}</span>
            </div>
          </div>
        </div>

        <div class="s2-right">
          <div class="panel-box">
            <h3><span>★ ${esc(s.favTitle)}</span><span class="badge b-amber">∞</span></h3>
            <div class="fav-row">
              <div>
                <div class="fav-name">${esc(s.favItem1)}</div>
                <div class="fav-sub mono">{"event":"order.confirm","id":"DK-402"}</div>
              </div>
              <span class="replay-pill">▶ ${esc(s.replayBtn)}</span>
            </div>
            <div class="fav-row">
              <div>
                <div class="fav-name">${esc(s.favItem2)}</div>
                <div class="fav-sub mono">{"event":"payment.failed","code":402}</div>
              </div>
              <span class="replay-pill">▶ ${esc(s.replayBtn)}</span>
            </div>
            <div class="fav-row">
              <div>
                <div class="fav-name">${esc(s.favItem3)}</div>
                <div class="fav-sub mono">42["reconnect.ack",{"ok":true}]</div>
              </div>
              <span class="replay-pill">▶ ${esc(s.replayBtn)}</span>
            </div>
          </div>

          <div class="panel-box" style="flex:1">
            <h3><span>⊘ ${esc(s.trafficTitle)}</span><span class="badge b-crimson">RFC 6455</span></h3>
            <div class="traffic-toggles">
              <div class="t-card blocked">
                <span>↑ ${esc(s.blockSend)}</span>
                <span class="badge b-red">${esc(s.blockActiveTag)}</span>
              </div>
              <div class="t-card">
                <span>↓ ${esc(s.blockRecv)}</span>
                <span class="badge b-green">${esc(s.blockOffTag)}</span>
              </div>
            </div>
            <div class="sys-box">
              <div style="font-size:11.5px;color:var(--text-secondary);font-weight:600">${esc(s.sysCloseTitle)}</div>
              <div class="sys-select mono">${esc(s.sysCodeLabel)}</div>
              <div class="sys-btns">
                <span class="sys-btn">${esc(s.sysBtnClient)}</span>
                <span class="sys-btn warn">${esc(s.sysBtnServer)}</span>
                <span class="sys-btn">${esc(s.sysBtnError)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</body>
</html>`;
}

/* ========================= SLIDE 3 ========================= */
function buildSlide3(L) {
  const s = L.s3;
  return `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
<meta charset="UTF-8" />
<style>
${BASE_CSS}
.leak-banner {
  padding: 9px 16px;
  background: rgba(239, 68, 68, 0.16);
  border-bottom: 1px solid rgba(239, 68, 68, 0.42);
  color: #fecaca;
  font-size: 12.5px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.metrics-strip {
  padding: 12px 16px;
  background: #121c30;
  border-bottom: 1px solid var(--border);
  display: grid;
  grid-template-columns: auto auto 250px 1fr;
  align-items: center;
  gap: 18px;
}
.kpi-box {
  background: #0c1424;
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 7px 14px;
}
.kpi-val { font-size: 18px; font-weight: 800; color: #fff; }
.kpi-lbl { font-size: 10.5px; color: var(--text-muted); }
.spark-wrap {
  background: #0c1424;
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 6px 10px;
}
.top-ev {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: flex-end;
  font-size: 11px;
  color: var(--text-muted);
}
.s3-main {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  gap: 16px;
  padding: 16px;
  background: #0c1424;
}
.diff-card {
  background: #131e33;
  border: 1px solid var(--border);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.diff-head {
  padding: 11px 14px;
  background: #19263e;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.diff-title { font-size: 13.5px; font-weight: 700; }
.diff-sub { font-size: 11px; color: var(--text-muted); margin-top: 2px; }
.diff-body {
  flex: 1;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12.5px;
}
.d-row {
  padding: 7px 11px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.d-same { background: #0d1628; color: var(--text-muted); }
.d-add { background: rgba(34, 197, 94, 0.14); border-left: 3px solid #22c55e; color: #bbf7d0; }
.d-mod { background: rgba(251, 191, 36, 0.14); border-left: 3px solid #fbbf24; color: #fef3c7; }
.d-rem { background: rgba(239, 68, 68, 0.15); border-left: 3px solid #ef4444; color: #fecaca; }

.s3-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.health-card {
  background: #131e33;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.health-card h3 {
  font-size: 13.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.hb-pill-row {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #0d1628;
  border: 1px solid rgba(34, 197, 94, 0.35);
  border-radius: 9px;
  padding: 10px 12px;
}
.hb-pulse {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 12px #22c55e;
  flex-shrink: 0;
}
.diag-item {
  background: #0d1628;
  border: 1px solid var(--border-subtle);
  border-radius: 9px;
  padding: 10px 12px;
  font-size: 12px;
  line-height: 1.45;
  color: var(--text-secondary);
}
</style>
</head>
<body>
<div class="canvas-1280">
  ${renderSlideHeader(L, s)}
  <div class="stage">
    <div class="devtools-window">
      ${renderTopBar(L)}
      <div class="leak-banner">
        <span>⚠ ${esc(s.leakBanner)}</span>
        <span class="badge b-red">×2 Sockets</span>
      </div>
      <div class="metrics-strip">
        <div class="kpi-box">
          <div class="kpi-val mono">${esc(s.metricsRate)}</div>
          <div class="kpi-lbl">${esc(s.metricsRateLabel)}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val mono" style="color:#7dd3fc">${esc(s.metricsBw)}</div>
          <div class="kpi-lbl">${esc(s.metricsWindow)}</div>
        </div>
        <div class="spark-wrap">
          <svg width="228" height="36" viewBox="0 0 228 36" fill="none">
            <defs>
              <linearGradient id="sg" x1="0" y1="0" x2="0" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#fb7185" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#fb7185" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <path d="M0 30 L16 24 L32 26 L48 18 L64 22 L80 12 L96 15 L112 9 L128 19 L144 14 L160 6 L176 11 L192 8 L208 13 L228 5 L228 36 L0 36 Z" fill="url(#sg)"/>
            <path d="M0 30 L16 24 L32 26 L48 18 L64 22 L80 12 L96 15 L112 9 L128 19 L144 14 L160 6 L176 11 L192 8 L208 13 L228 5" stroke="#fb7185" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="top-ev">
          <span>${esc(s.topEvents)}</span>
          <span class="badge b-sky">order.updated (58)</span>
          <span class="badge b-purple">inventory.sync (31)</span>
          <span class="badge b-green">ack (24)</span>
        </div>
      </div>

      <div class="s3-main">
        <div class="diff-card">
          <div class="diff-head">
            <div>
              <div class="diff-title">⇄ ${esc(s.diffTitle)}</div>
              <div class="diff-sub">${esc(s.diffSub)}</div>
            </div>
            <span class="badge b-sky" style="padding:5px 10px;font-size:11px">📋 ${esc(s.diffCopyPatch)}</span>
          </div>
          <div class="diff-body mono">
            <div class="d-row d-same">
              <span>&nbsp; orderId: "DK-402"</span>
              <span class="badge b-slate">=</span>
            </div>
            <div class="d-row d-mod">
              <span>~ payload.status: "pending" → <strong>"confirmed"</strong></span>
              <span class="badge b-amber">${esc(s.diffChanged)}</span>
            </div>
            <div class="d-row d-mod">
              <span>~ payload.total: 1295 → <strong>1495</strong></span>
              <span class="badge b-amber">${esc(s.diffChanged)}</span>
            </div>
            <div class="d-row d-add">
              <span>+ payload.trackingCode: <strong>"GLS-DK-88412"</strong></span>
              <span class="badge b-green">${esc(s.diffAdded)}</span>
            </div>
            <div class="d-row d-rem">
              <span>- payload.draftLock: true</span>
              <span class="badge b-red">${esc(s.diffRemoved)}</span>
            </div>
            <div class="d-row d-same">
              <span>&nbsp; payload.currency: "DKK"</span>
              <span class="badge b-slate">=</span>
            </div>
          </div>
        </div>

        <div class="s3-side">
          <div class="health-card">
            <h3><span>♥ ${esc(s.hbTitle)}</span><span class="badge b-green">${esc(s.hbHealthy)}</span></h3>
            <div class="hb-pill-row">
              <span class="hb-pulse"></span>
              <div>
                <div style="font-size:12.5px;font-weight:700;color:#fff">${esc(s.hbFolded)}</div>
                <div style="font-size:11px;color:var(--text-muted)">${esc(s.hbInterval)}</div>
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <span class="badge b-slate">ping / pong</span>
              <span class="badge b-slate">Socket.IO "2"/"3"</span>
              <span class="badge b-slate">SignalR type:6</span>
            </div>
          </div>

          <div class="health-card" style="flex:1">
            <h3><span>🔍 ${esc(s.closeDiagTitle)}</span><span class="badge b-amber">1000–4999</span></h3>
            <div class="diag-item">
              <div style="color:#fca5a5;font-weight:700;margin-bottom:3px">⚠ RFC 6455 · 1006</div>
              <div>${esc(s.closeDiag1006)}</div>
            </div>
            <div class="diag-item">
              <div style="color:#fde68a;font-weight:700;margin-bottom:3px">🔑 App Code · 4001</div>
              <div>${esc(s.closeDiag4001)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</body>
</html>`;
}

/* ========================= SLIDE 4 ========================= */
function buildSlide4(L) {
  const s = L.s4;
  return `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
<meta charset="UTF-8" />
<style>
${BASE_CSS}
.s4-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1fr 1.08fr 0.95fr;
  gap: 14px;
  padding: 16px;
  background: #0c1424;
}
.card4 {
  background: #131e33;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px 15px;
  display: flex;
  flex-direction: column;
  gap: 11px;
  min-height: 0;
}
.card4-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.card4-head h3 {
  font-size: 13.5px;
  font-weight: 700;
}
.preset-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.preset {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 11px;
  font-weight: 700;
  padding: 6px 6px;
  border-radius: 7px;
  background: #0d1628;
  border: 1px solid var(--border);
  color: var(--text-secondary);
}
.preset.on {
  background: var(--crimson-soft);
  border-color: rgba(200, 16, 46, 0.7);
  color: #fda4af;
}
.slider-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.slider-lbl {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-secondary);
}
.slider-lbl strong { color: #fff; }
.track {
  height: 7px;
  background: #0b1120;
  border-radius: 999px;
  overflow: hidden;
  border: 1px solid var(--border-subtle);
}
.fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #c8102e, #fb7185);
}
.fill.amber { background: linear-gradient(90deg, #d97706, #fbbf24); }
.fill.sky { background: linear-gradient(90deg, #0284c7, #38bdf8); }
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: #0d1628;
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 9px 11px;
  font-size: 11.5px;
  color: var(--text-secondary);
}
.switch-on {
  width: 34px;
  height: 18px;
  border-radius: 999px;
  background: var(--crimson);
  position: relative;
  flex-shrink: 0;
}
.switch-on::after {
  content: "";
  position: absolute;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #fff;
  top: 2px;
  right: 2px;
}
.code-box {
  flex: 1;
  background: #0b1120;
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 11px 12px;
  font-size: 11.8px;
  line-height: 1.6;
}
.drift-alert {
  background: rgba(251, 191, 36, 0.14);
  border: 1px solid rgba(251, 191, 36, 0.45);
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 11.5px;
  color: #fde68a;
  font-weight: 600;
}
.redacted-pill {
  background: rgba(200, 16, 46, 0.25);
  color: #fda4af;
  padding: 1px 5px;
  border-radius: 4px;
  font-weight: 700;
}
.replay-ctrl {
  background: #0d1628;
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.play-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--crimson);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  padding: 7px 12px;
  border-radius: 7px;
}
</style>
</head>
<body>
<div class="canvas-1280">
  ${renderSlideHeader(L, s)}
  <div class="stage">
    <div class="devtools-window">
      ${renderTopBar(L, "chaos")}
      <div class="s4-grid">
        <!-- CHAOS PANEL -->
        <div class="card4">
          <div class="card4-head">
            <h3>☁ ${esc(s.chaosTitle)}</h3>
            <span class="badge b-green">${esc(s.chaosAutoReset)}</span>
          </div>
          <div class="preset-row">
            <span class="preset">${esc(s.chaosPreset1)}</span>
            <span class="preset on">${esc(s.chaosPreset2)}</span>
            <span class="preset">${esc(s.chaosPreset3)}</span>
          </div>
          <div class="slider-row">
            <div class="slider-lbl"><span>${esc(s.chaosLatency)}</span><strong class="mono">320 ms</strong></div>
            <div class="track"><div class="fill" style="width:64%"></div></div>
          </div>
          <div class="slider-row">
            <div class="slider-lbl"><span>${esc(s.chaosJitter)}</span><strong class="mono">±80 ms</strong></div>
            <div class="track"><div class="fill amber" style="width:42%"></div></div>
          </div>
          <div class="slider-row">
            <div class="slider-lbl"><span>${esc(s.chaosDrop)}</span><strong class="mono">15%</strong></div>
            <div class="track"><div class="fill sky" style="width:30%"></div></div>
          </div>
          <div class="toggle-row">
            <span>${esc(s.chaosZombie)}</span>
            <span class="switch-on"></span>
          </div>
          <div style="margin-top:auto;font-size:11px;color:var(--text-muted);background:#0d1628;padding:8px 10px;border-radius:8px;border:1px solid var(--border-subtle)">
            🛡 ${esc(s.chaosScoped)}
          </div>
        </div>

        <!-- SCHEMA INFERENCE PANEL -->
        <div class="card4">
          <div class="card4-head">
            <h3>{ } ${esc(s.schemaTitle)}</h3>
            <span class="badge b-green">${esc(s.schemaSafe)}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div style="display:flex;gap:6px">
              <span class="badge b-crimson" style="padding:4px 9px">${esc(s.schemaTabTs)}</span>
              <span class="badge b-slate" style="padding:4px 9px">${esc(s.schemaTabJson)}</span>
            </div>
            <span class="badge b-sky">📋 ${esc(s.schemaCopy)}</span>
          </div>
          <div class="code-box mono">
            <div><span class="jb">export interface</span> <span class="jn">OrderUpdatedEvent</span> {</div>
            <div style="padding-left:14px"><span class="jk">event</span>: <span class="js">"order.updated"</span>;</div>
            <div style="padding-left:14px"><span class="jk">requestId</span>: <span class="sky" style="color:#38bdf8">string</span>;</div>
            <div style="padding-left:14px"><span class="jk">timestamp</span>: <span style="color:#38bdf8">number</span>;</div>
            <div style="padding-left:14px"><span class="jk">payload</span>: {</div>
            <div style="padding-left:28px"><span class="jk">orderId</span>: <span style="color:#38bdf8">string</span>;</div>
            <div style="padding-left:28px"><span class="jk">paid</span>: <span style="color:#38bdf8">boolean</span>;</div>
            <div style="padding-left:28px"><span class="jk">total</span>: <span style="color:#fbbf24">number | string</span>;</div>
            <div style="padding-left:28px"><span class="jk">trackingCode?</span>: <span style="color:#38bdf8">string</span>;</div>
            <div style="padding-left:14px">};</div>
            <div>}</div>
          </div>
          <div class="drift-alert">⚠ ${esc(s.schemaDrift)}</div>
        </div>

        <!-- RECORD, SANITIZE & OFFLINE REPLAY -->
        <div class="card4">
          <div class="card4-head">
            <h3>● ${esc(s.replayTitle)}</h3>
            <span class="badge b-green">${esc(s.replaySafe)}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span class="badge b-purple">${esc(s.replayFormat)}</span>
            <span class="badge b-slate">SHA-256 · Offline</span>
          </div>
          <div class="code-box mono" style="font-size:11.3px">
            <div class="jm">// sanitized-session.wsv.json</div>
            <div>{</div>
            <div style="padding-left:12px"><span class="jk">"url"</span>: <span class="js">"wss://api.shop.dk/ws"</span>,</div>
            <div style="padding-left:12px"><span class="jk">"authorization"</span>: <span class="redacted-pill">"[REDACTED_JWT]"</span>,</div>
            <div style="padding-left:12px"><span class="jk">"apiKey"</span>: <span class="redacted-pill">"[REDACTED]"</span>,</div>
            <div style="padding-left:12px"><span class="jk">"event"</span>: <span class="js">"order.updated"</span>,</div>
            <div style="padding-left:12px"><span class="jk">"orderId"</span>: <span class="js">"DK-402"</span></div>
            <div>}</div>
          </div>
          <div style="font-size:11px;color:#86efac">✓ ${esc(s.replayRedactedNote)}</div>
          <div class="replay-ctrl">
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-secondary)">
              <span>${esc(s.replayProgress)}</span>
              <span class="mono">43%</span>
            </div>
            <div class="track"><div class="fill sky" style="width:43%"></div></div>
            <span class="play-btn">${esc(s.replayPlay)}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</body>
</html>`;
}

/* ========================= SLIDE 5 ========================= */
function buildSlide5(L) {
  const s = L.s5;
  const pillsHtml = s.pills
    .map((p) => `<span class="feat-chip">✓ ${esc(p)}</span>`)
    .join("");
  return `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
<meta charset="UTF-8" />
<style>
${BASE_CSS}
.s5-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 375px 1fr;
  gap: 24px;
  align-items: stretch;
}
.popup-mockup {
  background: #0f172a;
  border: 1px solid #415574;
  border-radius: 16px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 13px;
  box-shadow: 0 26px 60px rgba(0, 0, 0, 0.58);
}
.pm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}
.pm-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.pm-brand img {
  width: 34px;
  height: 34px;
  border-radius: 8px;
}
.pm-title { font-size: 15px; font-weight: 800; }
.pm-ver { font-size: 11px; color: var(--text-muted); }
.pm-toggle-box {
  background: #162238;
  border: 1px solid rgba(34, 197, 94, 0.4);
  border-radius: 11px;
  padding: 11px 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pm-switch {
  width: 42px;
  height: 22px;
  border-radius: 999px;
  background: #22c55e;
  position: relative;
}
.pm-switch::after {
  content: "";
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  position: absolute;
  top: 2px;
  right: 2px;
}
.pm-input-row {
  display: flex;
  gap: 7px;
}
.pm-input {
  flex: 1;
  background: #0b1120;
  border: 1px solid var(--border);
  border-radius: 7px;
  padding: 7px 10px;
  font-size: 11.5px;
  color: var(--text-muted);
}
.pm-add {
  background: var(--crimson);
  color: #fff;
  font-size: 11.5px;
  font-weight: 700;
  padding: 7px 12px;
  border-radius: 7px;
}
.site-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.site-item {
  background: #152036;
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 8px 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
}
.pm-cta-green {
  background: rgba(34, 197, 94, 0.14);
  border: 1px solid rgba(34, 197, 94, 0.42);
  color: #86efac;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  padding: 9px;
  border-radius: 9px;
}
.pm-cta-primary {
  background: var(--crimson);
  color: #fff;
  text-align: center;
  font-size: 12.5px;
  font-weight: 700;
  padding: 10px;
  border-radius: 9px;
  margin-top: auto;
}

.s5-right {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.sec-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.sec-card {
  background: rgba(22, 32, 50, 0.92);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sec-icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: var(--crimson-soft);
  border: 1px solid rgba(200, 16, 46, 0.42);
  color: #fda4af;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 800;
  margin-bottom: 2px;
}
.sec-card h3 { font-size: 15px; font-weight: 700; }
.sec-card p { font-size: 12.5px; color: var(--text-secondary); line-height: 1.45; }

.lang-row {
  display: flex;
  gap: 6px;
  margin-top: 4px;
}
.lang-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 6px;
  background: #0f172a;
  border: 1px solid var(--border);
  color: var(--text-secondary);
}
.lang-pill.cur {
  background: var(--crimson);
  border-color: #e11d48;
  color: #fff;
}

.all-feat-box {
  flex: 1;
  background: rgba(15, 23, 42, 0.94);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 15px 18px;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.all-feat-title {
  font-size: 13.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.feat-chip {
  font-size: 10.8px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  background: #162238;
  border: 1px solid #324461;
  color: #e2e8f0;
}
</style>
</head>
<body>
<div class="canvas-1280">
  ${renderSlideHeader(L, s)}
  <div class="stage">
    <div class="s5-grid">
      <div class="popup-mockup">
        <div class="pm-header">
          <div class="pm-brand">
            <img src="${ICON_DATA_URI}" alt="" />
            <div>
              <div class="pm-title">WebSocket Værktøj</div>
              <div class="pm-ver">v2.9.0 · Manifest V3</div>
            </div>
          </div>
          <span class="badge b-crimson">${esc(L.langCode)}</span>
        </div>

        <div class="pm-toggle-box">
          <div>
            <div style="font-size:13px;font-weight:700;color:#4ade80">${esc(s.popupEnabled)}</div>
            <div style="font-size:11px;color:var(--text-muted)">${esc(s.popupSubtitle)}</div>
          </div>
          <div class="pm-switch"></div>
        </div>

        <div style="font-size:12px;font-weight:700;color:var(--text-secondary)">🛡 ${esc(s.popupAllowedTitle)}</div>

        <div class="pm-input-row">
          <div class="pm-input">${esc(s.popupPlaceholder)}</div>
          <div class="pm-add">${esc(s.popupAdd)}</div>
        </div>

        <div class="site-list mono">
          <div class="site-item">
            <span><span style="color:#22c55e">●</span> localhost:3000</span>
            <span style="color:var(--text-muted)">✕</span>
          </div>
          <div class="site-item">
            <span><span style="color:#22c55e">●</span> *.staging.app</span>
            <span style="color:var(--text-muted)">✕</span>
          </div>
          <div class="site-item">
            <span><span style="color:#22c55e">●</span> api.shop.dk:8443</span>
            <span style="color:var(--text-muted)">✕</span>
          </div>
        </div>

        <div class="pm-cta-green">${esc(s.popupAllowCurrent)}</div>
        <div class="pm-cta-primary">${esc(s.popupOpenDevtools)}</div>
      </div>

      <div class="s5-right">
        <div class="sec-grid">
          <div class="sec-card">
            <div class="sec-icon">🛡</div>
            <h3>${esc(s.sec1Title)}</h3>
            <p>${esc(s.sec1Desc)}</p>
          </div>
          <div class="sec-card">
            <div class="sec-icon">🔒</div>
            <h3>${esc(s.sec2Title)}</h3>
            <p>${esc(s.sec2Desc)}</p>
          </div>
          <div class="sec-card">
            <div class="sec-icon">⚡</div>
            <h3>${esc(s.sec3Title)}</h3>
            <p>${esc(s.sec3Desc)}</p>
          </div>
          <div class="sec-card">
            <div class="sec-icon">EU</div>
            <h3>${esc(s.sec4Title)}</h3>
            <p>${esc(s.sec4Desc)}</p>
            <div class="lang-row">
              <span class="lang-pill ${L.langCode === "DA" ? "cur" : ""}">DA · Dansk</span>
              <span class="lang-pill ${L.langCode === "EN" ? "cur" : ""}">EN · English</span>
              <span class="lang-pill ${L.langCode === "DE" ? "cur" : ""}">DE · Deutsch</span>
              <span class="lang-pill ${L.langCode === "FR" ? "cur" : ""}">FR · Français</span>
            </div>
          </div>
        </div>

        <div class="all-feat-box">
          <div class="all-feat-title">
            <span>${esc(s.allFeaturesTitle)}</span>
            <span class="badge b-green">MIT Open Source</span>
          </div>
          <div class="chips-wrap">${pillsHtml}</div>
        </div>
      </div>
    </div>
  </div>
</div>
</body>
</html>`;
}

/* ========================= LARGE PROMOTIONAL TILE (1400 x 560) ========================= */
function buildPromoTile(L) {
  const p = L.promo;
  const chipsHtml = p.chips
    .map((c) => `<span class="p-chip"><span class="p-dot"></span>${esc(c)}</span>`)
    .join("");
  return `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
<meta charset="UTF-8" />
<style>
${BASE_CSS}
.promo-canvas {
  width: 1400px;
  height: 560px;
  position: relative;
  padding: 46px 56px;
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  gap: 44px;
  align-items: center;
  background:
    radial-gradient(circle at 14% 18%, rgba(200, 16, 46, 0.28), transparent 42%),
    radial-gradient(circle at 86% 82%, rgba(200, 16, 46, 0.20), transparent 44%),
    radial-gradient(circle at 72% 14%, rgba(56, 189, 248, 0.14), transparent 36%),
    linear-gradient(135deg, #090f1d 0%, #0f172a 55%, #111c33 100%);
}
.promo-canvas::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(148, 163, 184, 0.09) 1px, transparent 1px);
  background-size: 26px 26px;
  pointer-events: none;
}
.promo-left {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.promo-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}
.promo-brand img {
  width: 54px;
  height: 54px;
  border-radius: 13px;
  box-shadow: 0 10px 28px rgba(200, 16, 46, 0.35);
}
.promo-brand-name {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.promo-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #fda4af;
  background: rgba(200, 16, 46, 0.18);
  border: 1px solid rgba(200, 16, 46, 0.48);
  padding: 4px 12px;
  border-radius: 999px;
  margin-top: 3px;
}
.promo-title {
  font-size: 48px;
  font-weight: 800;
  line-height: 1.07;
  letter-spacing: -0.03em;
}
.promo-title .accent {
  color: #fb7185;
}
.promo-sub {
  font-size: 16.5px;
  color: var(--text-secondary);
  line-height: 1.48;
  max-width: 640px;
}
.promo-chips {
  display: grid;
  grid-template-columns: repeat(3, max-content);
  gap: 9px 10px;
  margin-top: 2px;
}
.p-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  font-weight: 700;
  color: #f1f5f9;
  background: rgba(22, 32, 50, 0.92);
  border: 1px solid #354764;
  padding: 7px 12px;
  border-radius: 9px;
}
.p-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fb7185;
}

.promo-right {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
}
.promo-window {
  background: #0e1628;
  border: 1px solid #415574;
  border-radius: 16px;
  overflow: hidden;
  box-shadow:
    0 32px 72px rgba(0, 0, 0, 0.65),
    0 0 60px rgba(200, 16, 46, 0.16);
}
.pw-top {
  padding: 11px 15px;
  background: #172237;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pw-spark {
  padding: 10px 15px;
  background: #111b2e;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.pw-rows {
  padding: 10px 15px;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 12px;
}
.pw-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 7px;
  background: #131e33;
}
.pw-row.hl {
  background: rgba(200, 16, 46, 0.17);
  border: 1px solid rgba(200, 16, 46, 0.55);
}
.pw-tree {
  padding: 13px 16px 15px;
  font-size: 13px;
  line-height: 1.66;
}
.pw-foot {
  padding: 9px 15px;
  background: #131e33;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--text-muted);
}
</style>
</head>
<body>
<div class="promo-canvas">
  <div class="promo-left">
    <div class="promo-brand">
      <img src="${ICON_DATA_URI}" alt="WebSocket Værktøj" />
      <div>
        <div class="promo-brand-name">WebSocket Værktøj <span class="badge b-crimson" style="vertical-align:middle;margin-left:6px">v2.9</span></div>
        <div class="promo-eyebrow"><span class="pill-dot"></span>${esc(p.eyebrow)}</div>
      </div>
    </div>

    <h1 class="promo-title">
      ${esc(p.titleLine1)}<br/>
      <span class="accent">${esc(p.titleAccent)}</span><br/>
      ${esc(p.titleLine2)}
    </h1>

    <p class="promo-sub">${esc(p.subtitle)}</p>

    <div class="promo-chips">${chipsHtml}</div>
  </div>

  <div class="promo-right">
    <div class="promo-window">
      <div class="pw-top">
        <div class="dt-left">
          <div class="dots"><i></i><i></i><i></i></div>
          <span class="mono" style="font-size:12px;color:#e2e8f0;font-weight:600">wss://api.shop.dk/ws</span>
        </div>
        <span class="status-live">${esc(p.previewStatus)}</span>
      </div>

      <div class="pw-spark">
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <span class="badge b-purple">Socket.IO</span>
          <span class="badge b-sky">SignalR</span>
          <span class="badge b-sky">GraphQL</span>
          <span class="badge b-amber">Protobuf</span>
        </div>
        <svg width="165" height="28" viewBox="0 0 165 28" fill="none">
          <path d="M0 24 L16 19 L32 21 L48 13 L64 16 L80 9 L96 12 L112 6 L128 14 L144 8 L165 4" stroke="#fb7185" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>

      <div class="pw-rows mono">
        <div class="pw-row">
          <span><strong style="color:#38bdf8">↑</strong> {"event":"order.get","id":"req-402"}</span>
          <span class="badge b-slate">Req</span>
        </div>
        <div class="pw-row hl">
          <span><strong style="color:#4ade80">↓</strong> {"event":"order.updated","payload":{…}}</span>
          <span class="badge b-green">14 ms</span>
        </div>
      </div>

      <div class="pw-tree mono">
        <div><span class="jm">▾ Object { 3 }</span></div>
        <div style="padding-left:18px"><span class="jk">event</span>: <span class="js">"order.updated"</span></div>
        <div style="padding-left:18px"><span class="jm">▾</span> <span class="jk">payload</span>: <span class="badge b-sky" style="margin-right:4px">${esc(L.s1.nestedBadge)}</span> <span class="jm">{ 3 }</span></div>
        <div style="padding-left:38px"><span class="jk">orderId</span>: <span class="js">"DK-402"</span></div>
        <div style="padding-left:38px"><span class="jk">paid</span>: <span class="jb">true</span> &nbsp; <span class="jk">total</span>: <span class="jn">1495</span></div>
        <div style="padding-left:38px"><span class="jk">diff</span>: <span class="badge b-green">+trackingCode</span> <span class="badge b-amber">~status</span></div>
      </div>

      <div class="pw-foot">
        <span>${esc(p.previewBadge)}</span>
        <span class="badge b-green">${esc(p.previewFooterPill)}</span>
      </div>
    </div>
  </div>
</div>
</body>
</html>`;
}

function inspectPng(filePath) {
  const buf = fs.readFileSync(filePath);
  const sig = buf.subarray(0, 8).toString("hex");
  if (sig !== "89504e470d0a1a0a") {
    throw new Error(`Invalid PNG signature in ${filePath}`);
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bitDepth: buf[24],
    colorType: buf[25], // 2 = 24-bit RGB (no alpha), 6 = 32-bit RGBA
    bytes: buf.length,
  };
}

function captureHtmlToPng(browserPath, htmlContent, outPath, width, height, profileDir) {
  const tmpHtml = path.join(
    os.tmpdir(),
    `ws-shot-${Date.now()}-${Math.random().toString(36).slice(2)}.html`
  );
  fs.writeFileSync(tmpHtml, htmlContent, "utf8");
  try {
    const fileUrl = `file:///${tmpHtml.replace(/\\/g, "/")}`;
    execFileSync(
      browserPath,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        `--window-size=${width},${height}`,
        `--user-data-dir=${profileDir}`,
        `--screenshot=${outPath}`,
        fileUrl,
      ],
      { stdio: "pipe", timeout: 30000 }
    );
  } finally {
    if (fs.existsSync(tmpHtml)) fs.unlinkSync(tmpHtml);
  }
  const info = inspectPng(outPath);
  if (info.width !== width || info.height !== height) {
    throw new Error(
      `Dimension mismatch for ${outPath}: got ${info.width}x${info.height}, expected ${width}x${height}`
    );
  }
  return info;
}

function main() {
  const browserPath = findBrowser();
  console.log(`Using browser: ${browserPath}`);

  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "ws-shots-chrome-"));
  const results = [];

  try {
    for (const [key, L] of Object.entries(LOCALES)) {
      const langDir = path.join(OUTPUT_ROOT, L.folder);
      const webLangDir = path.join(WEBSITE_SCREENSHOTS_ROOT, L.folder);
      fs.mkdirSync(langDir, { recursive: true });
      fs.mkdirSync(webLangDir, { recursive: true });

      const jobs = [
        { name: "01-monitoring-json-tree.png", w: 1280, h: 800, html: buildSlide1(L) },
        { name: "02-simulate-breakpoints-control.png", w: 1280, h: 800, html: buildSlide2(L) },
        { name: "03-diff-metrics-heartbeat.png", w: 1280, h: 800, html: buildSlide3(L) },
        { name: "04-chaos-schema-replay.png", w: 1280, h: 800, html: buildSlide4(L) },
        { name: "05-security-allowed-sites.png", w: 1280, h: 800, html: buildSlide5(L) },
        { name: "promo-tile-1400x560.png", w: 1400, h: 560, html: buildPromoTile(L) },
      ];

      for (const job of jobs) {
        const outPath = path.join(langDir, job.name);
        const info = captureHtmlToPng(
          browserPath,
          job.html,
          outPath,
          job.w,
          job.h,
          profileDir
        );
        fs.copyFileSync(outPath, path.join(webLangDir, job.name));
        results.push({
          lang: key,
          file: path.relative(ROOT_DIR, outPath),
          size: `${info.width}x${info.height}`,
          colorType: info.colorType === 2 ? "24-bit RGB (no alpha)" : `colorType=${info.colorType}`,
          kb: (info.bytes / 1024).toFixed(1),
        });
        console.log(
          `[OK] ${key}/${job.name} (${info.width}x${info.height}, ${
            info.colorType === 2 ? "24-bit RGB" : `type=${info.colorType}`
          }, ${(info.bytes / 1024).toFixed(1)} KB)`
        );
      }
    }
  } finally {
    fs.rmSync(profileDir, { recursive: true, force: true });
  }

  console.log(`\nGenerated ${results.length} images successfully.`);
}

main();
