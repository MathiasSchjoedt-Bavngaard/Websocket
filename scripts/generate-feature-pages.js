import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PRE2_FEATURES_1 } from "./feature-pages-data-pre2-1.js";
import { PRE2_FEATURES_2, V20_SECURITY_FEATURES } from "./feature-pages-data-pre2-2.js";
import { ADVANCED_FEATURES_1 } from "./feature-pages-data-advanced-1.js";
import { ADVANCED_FEATURES_2 } from "./feature-pages-data-advanced-2.js";
import { generateSitemap } from "./generate-sitemap.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const websiteDir = path.join(rootDir, "website");
const featuresDir = path.join(websiteDir, "features");
fs.mkdirSync(featuresDir, { recursive: true });

const ALL_FEATURES = [
  ...PRE2_FEATURES_1,
  ...PRE2_FEATURES_2,
  ...V20_SECURITY_FEATURES,
  ...ADVANCED_FEATURES_1,
  ...ADVANCED_FEATURES_2,
];
const LANGS = ["da", "en", "de", "fr"];

const LANG_TO_SCREENSHOT_FOLDER = {
  da: "DK",
  en: "EN",
  de: "GE",
  fr: "FR",
};

const SCREENSHOT_SLIDES = {
  monitoring: {
    file: "01-monitoring-json-tree.png",
    caption: {
      da: "Realtidsovervågning, JSON-objekttræ, regex-filtrering, RTT & protokol-dekodere",
      en: "Real-time monitoring, JSON object tree, regex filtering, RTT & protocol decoders",
      de: "Echtzeit-Überwachung, JSON-Objektbaum, Regex-Filter, RTT & Protokoll-Decoder",
      fr: "Surveillance temps réel, arbre JSON, filtrage regex, RTT & décodeurs protocoles",
    },
  },
  simulate: {
    file: "02-simulate-breakpoints-control.png",
    caption: {
      da: "Live breakpoints, flydende simulator, ubegrænsede favoritter, blokering & systemhændelser",
      en: "Live breakpoints, floating simulator, unlimited favorites, blocking & system events",
      de: "Live-Breakpoints, schwebender Simulator, Favoriten, Blockierung & Systemereignisse",
      fr: "Points d'arrêt live, simulateur flottant, favoris illimités, blocage & événements système",
    },
  },
  metrics: {
    file: "03-diff-metrics-heartbeat.png",
    caption: {
      da: "JSON State Diffing, live metrikker med 60s sparkline, heartbeat-folding & close-codes",
      en: "JSON State Diffing, live metrics with 60s sparkline, heartbeat folding & close codes",
      de: "JSON State Diffing, Live-Metriken mit 60s-Sparkline, Heartbeat-Folding & Close-Codes",
      fr: "Diff d'état JSON, métriques live avec sparkline 60s, repli heartbeat & codes de fermeture",
    },
  },
  chaos: {
    file: "04-chaos-schema-replay.png",
    caption: {
      da: "WebSocket Chaos-injektion, TypeScript/JSON Schema-inferens & renset offline afspilning",
      en: "WebSocket Chaos injection, TypeScript/JSON Schema inference & sanitized offline replay",
      de: "WebSocket-Chaos-Injektion, TypeScript/JSON-Schema-Inferenz & bereinigtes Offline-Replay",
      fr: "Injection Chaos WebSocket, inférence schéma TypeScript/JSON & relecture hors ligne",
    },
  },
  security: {
    file: "05-security-allowed-sites.png",
    caption: {
      da: "Fail-Closed tilladte sider, privat MessageChannel, 100% lokal & 4 europæiske sprog",
      en: "Fail-Closed Allowed Sites, private MessageChannel, 100% local & 4 European languages",
      de: "Fail-Closed Erlaubte Seiten, privater MessageChannel, 100 % lokal & 4 Sprachen",
      fr: "Sites autorisés Fail-Closed, MessageChannel privé, 100 % local & 4 langues européennes",
    },
  },
};

const FEATURE_SCREENSHOT_KEY = {
  "realtime-monitoring-connections": "monitoring",
  "json-object-tree": "monitoring",
  "message-filtering-search": "monitoring",
  "json-message-grouping": "monitoring",
  "manual-websocket-connect": "monitoring",
  "schemaless-protobuf-decoding": "monitoring",
  "request-response-correlation": "monitoring",
  "protocol-aware-decoders": "monitoring",
  "favorites-quick-replay": "simulate",
  "floating-message-simulator": "simulate",
  "traffic-control-blocking": "simulate",
  "system-events-simulation": "simulate",
  "live-breakpoints-rewrite-rules": "simulate",
  "json-state-diffing": "metrics",
  "heartbeat-folding-close-codes": "metrics",
  "duplicate-connection-metrics": "metrics",
  "chaos-fault-injection": "chaos",
  "record-sanitize-offline-replay": "chaos",
  "schema-inference-drift-alerts": "chaos",
  "multi-language-support": "security",
  "allowed-sites-monitoring": "security",
};

const UI_TEXT = {
  da: {
    backAll: "← Tilbage til alle funktioner",
    whatHeading: "Hvad funktionen gør",
    risksHeading: "Teoretiske sikkerhedsrisici (Hvorfor det skal analyseres)",
    safeHeading: "Hvorfor funktionen IKKE er en sikkerhedsrisiko (Alle vores garantier)",
    readMore: "Læs funktion & sikkerhedsbevis →",
    indexEyebrow: `Alle ${ALL_FEATURES.length} sikkerhedsgodkendte funktioner · 100% lokal · DA / EN / DE / FR`,
    indexTitle: "Funktioner & Sikkerhedsdokumentation",
    indexSub: "Hver eneste funktion i <strong>WebSocket Værktøj</strong> — fra de 11 oprindelige funktioner før v2.0.0 til v2.0.0-sikkerhedsarkitekturen og de 9 avancerede udviklerværktøjer — har sin egen side med fuld teknisk forklaring, gennemsigtig risikovurdering og alle grundene til, at funktionen er helt sikker.",
    pre2Heading: "Oprindelige funktioner (før v2.0.0 · v1.0.0)",
    pre2Sub: "Alle 11 grundfunktioner fra før v2.0.0 med hver sin side: realtidsovervågning, JSON-træ, regex-filtrering, JSON-gruppering, favoritter, flydende simulator, manuelle forbindelser, blokering, systemhændelser, skemaløs Protobuf og 4 sprog.",
    v20Heading: "Sikkerhedsarkitektur (v2.0.0)",
    v20Sub: "Fail-closed tilladte sider, privat MessageChannel og fane-isolation designet til høj-sikkerhedsmiljøer.",
    advHeading: "Avancerede udviklerfunktioner (v2.1.0 – v2.9.0)",
    advSub: "Specialiserede fejlfindingsværktøjer med individuelle sikkerhedsbeviser og automatiserede regressionstests.",
    openFullSize: "Åbn i fuld størrelse (1280×800) ↗",
    galleryHeading: "Skærmbilleder af WebSocket Værktøj",
    gallerySub: "Se alle funktionerne i aktion — lokaliseret på dansk, engelsk, tysk og fransk.",
    promoAlt: "WebSocket Værktøj — Komplet WebSocket-fejlfinding i DevTools",
  },
  en: {
    backAll: "← Back to all features",
    whatHeading: "What This Feature Does",
    risksHeading: "Potential Security Risks (Why It Must Be Analyzed)",
    safeHeading: "Why This Feature Is NOT a Security Risk (Every Safeguard)",
    readMore: "Read feature & safety proof →",
    indexEyebrow: `All ${ALL_FEATURES.length} Security-Audited Features · 100% Local · DA / EN / DE / FR`,
    indexTitle: "Features & Security Documentation",
    indexSub: "Every single feature in <strong>WebSocket Værktøj</strong> — from all 11 original pre-v2.0.0 functions to the v2.0.0 security architecture and the 9 advanced developer tools — has its own dedicated page with a technical walkthrough, honest risk analysis, and every reason why it is safe.",
    pre2Heading: "Original Functions (Before v2.0.0 · v1.0.0)",
    pre2Sub: "All 11 foundational pre-2.0.0 capabilities, each with its own page: live monitoring, JSON object tree, regex filtering, JSON grouping, unlimited favorites, floating simulator, manual connect, traffic blocking, system events, schemaless Protobuf, and 4-language i18n.",
    v20Heading: "Security Architecture (v2.0.0)",
    v20Sub: "Default-OFF fail-closed site allowlist, private MessageChannel transport, and per-tab isolation built for high-security workstations.",
    advHeading: "Advanced Developer Functions (v2.1.0 – v2.9.0)",
    advSub: "Specialized debugging capabilities with dedicated threat models, safety proofs, and automated regression tests.",
    openFullSize: "Open full size (1280×800) ↗",
    galleryHeading: "WebSocket Værktøj Screenshots",
    gallerySub: "Explore the complete DevTools workflow — localized in Danish, English, German, and French.",
    promoAlt: "WebSocket Værktøj — Complete WebSocket debugging in DevTools",
  },
  de: {
    backAll: "← Zurück zu allen Funktionen",
    whatHeading: "Was diese Funktion leistet",
    risksHeading: "Potenzielle Sicherheitsrisiken (Warum eine Prüfung nötig ist)",
    safeHeading: "Warum diese Funktion KEIN Sicherheitsrisiko ist (Alle Schutzmaßnahmen)",
    readMore: "Funktion & Sicherheitsnachweis lesen →",
    indexEyebrow: `Alle ${ALL_FEATURES.length} sicherheitsgeprüften Funktionen · 100% lokal · DA / EN / DE / FR`,
    indexTitle: "Funktionen & Sicherheitsdokumentation",
    indexSub: "Jede einzelne Funktion von <strong>WebSocket Værktøj</strong> — von allen 11 ursprünglichen Funktionen vor v2.0.0 über die v2.0.0-Sicherheitsarchitektur bis zu den 9 erweiterten Entwicklerwerkzeugen — hat eine eigene Seite mit technischer Erklärung, ehrlicher Risikoanalyse und allen Sicherheitsgarantien.",
    pre2Heading: "Ursprüngliche Funktionen (vor v2.0.0 · v1.0.0)",
    pre2Sub: "Alle 11 Basisfunktionen vor v2.0.0 auf jeweils einer eigenen Seite: Echtzeit-Überwachung, JSON-Baum, Regex-Filter, JSON-Gruppierung, Favoriten, schwebender Simulator, manuelle Verbindung, Blockierung, Systemereignisse, schemaloses Protobuf und Mehrsprachigkeit.",
    v20Heading: "Sicherheitsarchitektur (v2.0.0)",
    v20Sub: "Standardmäßig deaktivierte Fail-Closed-Allowlist, privater MessageChannel und Tab-Isolation für Hochsicherheitsumgebungen.",
    advHeading: "Erweiterte Entwicklerfunktionen (v2.1.0 – v2.9.0)",
    advSub: "Spezialisierte Debugging-Funktionen mit eigenem Bedrohungsmodell, Sicherheitsnachweisen und automatisierten Tests.",
    openFullSize: "In voller Größe öffnen (1280×800) ↗",
    galleryHeading: "WebSocket Værktøj Screenshots",
    gallerySub: "Entdecken Sie alle Funktionen in Aktion — lokalisiert auf Dänisch, Englisch, Deutsch und Französisch.",
    promoAlt: "WebSocket Værktøj — Vollständiges WebSocket-Debugging in den DevTools",
  },
  fr: {
    backAll: "← Retour à toutes les fonctionnalités",
    whatHeading: "Ce que fait cette fonctionnalité",
    risksHeading: "Risques de sécurité potentiels (Pourquoi l'analyser)",
    safeHeading: "Pourquoi cette fonctionnalité N'EST PAS un risque (Toutes nos garanties)",
    readMore: "Lire la fonction & la preuve de sécurité →",
    indexEyebrow: `Les ${ALL_FEATURES.length} fonctionnalités auditées · 100% local · DA / EN / DE / FR`,
    indexTitle: "Fonctionnalités & Documentation de Sécurité",
    indexSub: "Chaque fonctionnalité de <strong>WebSocket Værktøj</strong> — des 11 fonctions d'origine d'avant v2.0.0 à l'architecture sécurité v2.0.0 et aux 9 outils avancés — dispose de sa propre page avec explication technique, analyse honnête des risques et toutes nos garanties de sécurité.",
    pre2Heading: "Fonctions d'origine (avant v2.0.0 · v1.0.0)",
    pre2Sub: "Les 11 fonctionnalités fondatrices d'avant v2.0.0, chacune sur sa propre page : surveillance temps réel, arbre JSON, filtrage regex, groupement JSON, favoris illimités, simulateur flottant, connexion manuelle, blocage, événements système, Protobuf sans schéma et 4 langues.",
    v20Heading: "Architecture Sécurité (v2.0.0)",
    v20Sub: "Liste blanche fail-closed désactivée par défaut, MessageChannel privé et isolation par onglet pour postes sensibles.",
    advHeading: "Fonctions développeur avancées (v2.1.0 – v2.9.0)",
    advSub: "Outils de débogage avancés accompagnés de preuves de sécurité et de tests de régression automatisés.",
    openFullSize: "Ouvrir en taille réelle (1280×800) ↗",
    galleryHeading: "Captures d'écran de WebSocket Værktøj",
    gallerySub: "Découvrez toutes les fonctionnalités en action — localisées en danois, anglais, allemand et français.",
    promoAlt: "WebSocket Værktøj — Débogage WebSocket complet dans DevTools",
  },
};

function escapeHtmlAttr(str) {
  return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderHeader() {
  return `  <header class="site-header">
    <div class="container nav-inner">
      <a href="/" class="brand">
        <img src="/favicon.svg" alt="WebSocket Værktøj logo" />
        <span>WebSocket Værktøj</span>
        <span class="brand-badge">DK · EU</span>
      </a>

      <nav class="nav-links">
        <a href="/" class="hide-mobile" data-i18n="nav.home">Forside</a>
        <a href="/features" style="color: var(--text-primary); font-weight: 600;" data-i18n="nav.features">Funktioner</a>
        <a href="/security" data-i18n="nav.security">Sikkerhed</a>
        <a href="/privacy" data-i18n="nav.privacy">Privatliv</a>
        <div class="lang-toggle" role="group" aria-label="Vælg sprog">
          <button type="button" class="lang-btn active" data-lang="da" aria-pressed="true" title="Dansk">DA</button>
          <button type="button" class="lang-btn" data-lang="en" aria-pressed="false" title="English">EN</button>
          <button type="button" class="lang-btn" data-lang="de" aria-pressed="false" title="Deutsch">DE</button>
          <button type="button" class="lang-btn" data-lang="fr" aria-pressed="false" title="Français">FR</button>
        </div>
      </nav>
    </div>
  </header>`;
}

function renderFooter() {
  return `  <footer class="site-footer">
    <div class="container footer-inner">
      <span>© 2026 WebSocket Værktøj · websocket.masb.dk</span>
      <div class="footer-links">
        <a href="/" data-i18n="nav.home">Forside</a>
        <a href="/features" data-i18n="nav.features">Funktioner</a>
        <a href="/security" data-i18n="nav.securityReport">Sikkerhedsrapport</a>
        <a href="/privacy" data-i18n="nav.privacyPolicy">Privatlivspolitik</a>
      </div>
    </div>
  </footer>`;
}

function renderFeaturePage(feat) {
  const metaObj = {};
  for (const lang of LANGS) {
    metaObj[lang] = {
      title: `${feat.langs[lang].title} — WebSocket Værktøj`,
      description: feat.langs[lang].shortDesc,
    };
  }

  const blocks = LANGS.map((lang) => {
    const f = feat.langs[lang];
    const ui = UI_TEXT[lang];
    const folder = LANG_TO_SCREENSHOT_FOLDER[lang];
    const slideKey = FEATURE_SCREENSHOT_KEY[feat.slug] || "monitoring";
    const slide = SCREENSHOT_SLIDES[slideKey];
    const imgSrc = `/screenshots/${folder}/${slide.file}`;
    const imgAlt = escapeHtmlAttr(`${f.title} — ${slide.caption[lang]}`);
    return `    <div data-lang-block="${lang}">
      <section class="sec-hero">
        <div class="feat-breadcrumb"><a href="/features">${ui.backAll}</a></div>
        <div class="eyebrow">
          <span class="eyebrow-dot"></span>
          <span>${f.eyebrow}</span>
        </div>
        <h1>${f.title}</h1>
        <p class="sec-hero-sub">${f.subtitle}</p>
      </section>

      <section class="feat-screenshot-section">
        <figure class="feat-screenshot-card">
          <a class="feat-screenshot-link" href="${imgSrc}" target="_blank" rel="noopener noreferrer">
            <img class="feat-screenshot-img" src="${imgSrc}" alt="${imgAlt}" width="1280" height="800" loading="lazy" />
          </a>
          <figcaption class="feat-screenshot-bar">
            <span>${slide.caption[lang]}</span>
            <a href="${imgSrc}" target="_blank" rel="noopener noreferrer">${ui.openFullSize}</a>
          </figcaption>
        </figure>
      </section>

      <section class="sec-section">
        <h2>${ui.whatHeading}</h2>
        <div class="sec-arch-grid">
          ${f.cards
            .map(
              (c) => `<div class="sec-arch-card">
            <h3>${c.h}</h3>
            <p>${c.p}</p>
          </div>`
            )
            .join("\n          ")}
        </div>
      </section>

      <section class="sec-section">
        <h2>${ui.risksHeading}</h2>
        <ul class="sec-checklist">
          ${f.risks.map((r) => `<li>${r}</li>`).join("\n          ")}
        </ul>
      </section>

      <div class="feat-safe-callout">
        <h2>${ui.safeHeading}</h2>
        <p>${f.safeIntro}</p>
        <div class="feat-reasons-grid">
          ${f.reasons
            .map(
              (r) => `<div class="feat-reason-card">
            <h3>${r.h}</h3>
            <p>${r.p}</p>
          </div>`
            )
            .join("\n          ")}
        </div>
      </div>
    </div>`;
  }).join("\n\n");

  return `<!DOCTYPE html>
<html lang="da" data-active-lang="da">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtmlAttr(metaObj.da.title)}</title>
  <meta name="description" content="${escapeHtmlAttr(metaObj.da.description)}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
${renderHeader()}

  <main class="container" style="padding-bottom: 80px;">
${blocks}
  </main>

${renderFooter()}

  <script src="/i18n.js"></script>
  <script>
    window.SiteI18n.init({
      meta: ${JSON.stringify(metaObj, null, 6)},
    });
  </script>
</body>
</html>
`;
}

function renderCard(feat, lang) {
  const f = feat.langs[lang];
  const ui = UI_TEXT[lang];
  return `          <article class="feat-card">
            <div>
              <div class="feat-card-top">
                <span class="feat-version-pill">${feat.version} · ${feat.code}</span>
                <span class="feat-safe-pill">${f.safeBadge}</span>
              </div>
              <h3 style="margin-top: 12px;">${f.title}</h3>
              <p style="margin-top: 8px;">${f.shortDesc}</p>
            </div>
            <a class="feat-card-link" href="/features/${feat.slug}">${ui.readMore}</a>
          </article>`;
}

function renderFeaturesIndex() {
  const count = ALL_FEATURES.length;
  const metaObj = {
    da: {
      title: "Funktioner & Sikkerhed — WebSocket Værktøj",
      description: `Udforsk alle ${count} funktioner i WebSocket Værktøj — inkl. alle 11 funktioner fra før v2.0.0 — med komplet sikkerhedsanalyse på dansk, engelsk, tysk og fransk.`,
    },
    en: {
      title: "Features & Security — WebSocket Værktøj",
      description: `Explore all ${count} features in WebSocket Værktøj — including all 11 pre-v2.0.0 functions — with complete security risk & safety proofs in Danish, English, German, and French.`,
    },
    de: {
      title: "Funktionen & Sicherheit — WebSocket Værktøj",
      description: `Entdecken Sie alle ${count} Funktionen von WebSocket Værktøj — inkl. aller 11 Funktionen vor v2.0.0 — mit vollständigen Sicherheitsnachweisen auf DA, EN, DE und FR.`,
    },
    fr: {
      title: "Fonctionnalités & Sécurité — WebSocket Værktøj",
      description: `Découvrez les ${count} fonctionnalités de WebSocket Værktøj — dont les 11 fonctions d'avant v2.0.0 — avec preuves de sécurité complètes en DA, EN, DE et FR.`,
    },
  };

  const pre2List = ALL_FEATURES.filter((f) => f.group === "pre2");
  const v20List = ALL_FEATURES.filter((f) => f.group === "v20");
  const advList = ALL_FEATURES.filter((f) => f.group === "advanced");

  const blocks = LANGS.map((lang) => {
    const ui = UI_TEXT[lang];
    const folder = LANG_TO_SCREENSHOT_FOLDER[lang];
    const promoSrc = `/screenshots/${folder}/promo-tile-1400x560.png`;
    const galleryItems = Object.values(SCREENSHOT_SLIDES)
      .map((slide) => {
        const src = `/screenshots/${folder}/${slide.file}`;
        const cap = slide.caption[lang];
        return `          <a class="feat-gallery-item" href="${src}" target="_blank" rel="noopener noreferrer">
            <img src="${src}" alt="${escapeHtmlAttr(cap)}" width="1280" height="800" loading="lazy" />
            <span class="feat-gallery-caption">${cap}</span>
          </a>`;
      })
      .join("\n");
    return `    <div data-lang-block="${lang}">
      <section class="sec-hero">
        <div class="eyebrow">
          <span class="eyebrow-dot"></span>
          <span>${ui.indexEyebrow}</span>
        </div>
        <h1>${ui.indexTitle}</h1>
        <p class="sec-hero-sub">${ui.indexSub}</p>
      </section>

      <section class="feat-gallery-section">
        <h2 style="font-size: 22px; margin-bottom: 6px;">${ui.galleryHeading}</h2>
        <p style="color: var(--text-secondary); font-size: 14.5px; margin-bottom: 18px;">${ui.gallerySub}</p>
        <div class="feat-gallery-promo">
          <a href="${promoSrc}" target="_blank" rel="noopener noreferrer">
            <img src="${promoSrc}" alt="${escapeHtmlAttr(ui.promoAlt)}" width="1400" height="560" loading="lazy" />
          </a>
        </div>
        <div class="feat-gallery-grid">
${galleryItems}
        </div>
      </section>

      <section style="margin-bottom: 48px;">
        <h2 style="font-size: 22px; margin-bottom: 6px;">${ui.pre2Heading}</h2>
        <p style="color: var(--text-secondary); font-size: 14.5px; margin-bottom: 18px;">${ui.pre2Sub}</p>
        <div class="feat-grid">
${pre2List.map((f) => renderCard(f, lang)).join("\n")}
        </div>
      </section>

      <section style="margin-bottom: 48px;">
        <h2 style="font-size: 22px; margin-bottom: 6px;">${ui.v20Heading}</h2>
        <p style="color: var(--text-secondary); font-size: 14.5px; margin-bottom: 18px;">${ui.v20Sub}</p>
        <div class="feat-grid">
${v20List.map((f) => renderCard(f, lang)).join("\n")}
        </div>
      </section>

      <section>
        <h2 style="font-size: 22px; margin-bottom: 6px;">${ui.advHeading}</h2>
        <p style="color: var(--text-secondary); font-size: 14.5px; margin-bottom: 18px;">${ui.advSub}</p>
        <div class="feat-grid">
${advList.map((f) => renderCard(f, lang)).join("\n")}
        </div>
      </section>
    </div>`;
  }).join("\n\n");

  return `<!DOCTYPE html>
<html lang="da" data-active-lang="da">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtmlAttr(metaObj.da.title)}</title>
  <meta name="description" content="${escapeHtmlAttr(metaObj.da.description)}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
${renderHeader()}

  <main class="container" style="padding-bottom: 80px;">
${blocks}
  </main>

${renderFooter()}

  <script src="/i18n.js"></script>
  <script>
    window.SiteI18n.init({
      meta: ${JSON.stringify(metaObj, null, 6)},
    });
  </script>
</body>
</html>
`;
}

// Clean out stale feature pages not in ALL_FEATURES
const validFiles = new Set(ALL_FEATURES.map((f) => `${f.slug}.html`));
for (const entry of fs.readdirSync(featuresDir)) {
  if (entry.endsWith(".html") && !validFiles.has(entry)) {
    fs.unlinkSync(path.join(featuresDir, entry));
  }
}

// Generate features.html and all dedicated feature pages
fs.writeFileSync(path.join(websiteDir, "features.html"), renderFeaturesIndex(), "utf8");
for (const feat of ALL_FEATURES) {
  fs.writeFileSync(path.join(featuresDir, `${feat.slug}.html`), renderFeaturePage(feat), "utf8");
}

console.log(`Generated website/features.html + ${ALL_FEATURES.length} 4-language (DA/EN/DE/FR) feature pages.`);
const { count: sitemapCount } = generateSitemap();
console.log(`Generated website/sitemap.xml with ${sitemapCount} URLs.`);
