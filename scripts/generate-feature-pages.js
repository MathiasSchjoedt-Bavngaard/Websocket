import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CORE_FEATURES } from "./feature-pages-data-core.js";
import { ADVANCED_FEATURES_1 } from "./feature-pages-data-advanced-1.js";
import { ADVANCED_FEATURES_2 } from "./feature-pages-data-advanced-2.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const websiteDir = path.join(rootDir, "website");
const featuresDir = path.join(websiteDir, "features");
fs.mkdirSync(featuresDir, { recursive: true });

const ALL_FEATURES = [...CORE_FEATURES, ...ADVANCED_FEATURES_1, ...ADVANCED_FEATURES_2];
const LANGS = ["da", "en", "de", "fr"];

const UI_TEXT = {
  da: {
    backAll: "← Tilbage til alle funktioner",
    whatHeading: "Hvad funktionen gør",
    risksHeading: "Teoretiske sikkerhedsrisici (Hvorfor det skal analyseres)",
    safeHeading: "Hvorfor funktionen IKKE er en sikkerhedsrisiko (Alle vores garantier)",
    readMore: "Læs funktion & sikkerhedsbevis →",
    indexEyebrow: "Alle 15 sikkerhedsgodkendte funktioner · 100% lokal · DA / EN / DE / FR",
    indexTitle: "Funktioner & Sikkerhedsdokumentation",
    indexSub: "Hver eneste funktion i <strong>WebSocket Værktøj</strong> har sin egen side med fuld teknisk forklaring, gennemsigtig risikovurdering og alle grundene til, at funktionen er helt sikker i både udviklings- og høj-sikkerhedsmiljøer.",
    coreHeading: "Kernefunktioner (v1.0 – v2.0)",
    coreSub: "Grundlæggende værktøjer til overvågning, JSON-inspektion, simulering, trafikblokering og fail-closed tilladte sider.",
    advHeading: "Avancerede udviklerfunktioner (v2.1 – v2.9)",
    advSub: "Specialiserede fejlfindingsværktøjer med individuelle sikkerhedsbeviser og automatiserede regressionstests.",
  },
  en: {
    backAll: "← Back to all features",
    whatHeading: "What This Feature Does",
    risksHeading: "Potential Security Risks (Why It Must Be Analyzed)",
    safeHeading: "Why This Feature Is NOT a Security Risk (Every Safeguard)",
    readMore: "Read feature & safety proof →",
    indexEyebrow: "All 15 Security-Audited Features · 100% Local · DA / EN / DE / FR",
    indexTitle: "Features & Security Documentation",
    indexSub: "Every single feature in <strong>WebSocket Værktøj</strong> has its own dedicated page with a technical walkthrough, honest risk analysis, and every reason why the implementation is safe for both everyday development and high-security environments.",
    coreHeading: "Core Functions (v1.0 – v2.0)",
    coreSub: "Essential tools for fail-closed monitoring, JSON object trees, simulation, real-time traffic blocking, and local multi-language support.",
    advHeading: "Advanced Developer Functions (v2.1 – v2.9)",
    advSub: "Specialized debugging capabilities with dedicated threat models, safety proofs, and automated regression tests.",
  },
  de: {
    backAll: "← Zurück zu allen Funktionen",
    whatHeading: "Was diese Funktion leistet",
    risksHeading: "Potenzielle Sicherheitsrisiken (Warum eine Prüfung nötig ist)",
    safeHeading: "Warum diese Funktion KEIN Sicherheitsrisiko ist (Alle Schutzmaßnahmen)",
    readMore: "Funktion & Sicherheitsnachweis lesen →",
    indexEyebrow: "Alle 15 sicherheitsgeprüften Funktionen · 100% lokal · DA / EN / DE / FR",
    indexTitle: "Funktionen & Sicherheitsdokumentation",
    indexSub: "Jede einzelne Funktion von <strong>WebSocket Værktøj</strong> verfügt über eine eigene Seite mit technischer Erklärung, ehrlicher Risikoanalyse und allen Gründen, warum sie sowohl im Alltag als auch in Hochsicherheitsumgebungen sicher ist.",
    coreHeading: "Kernfunktionen (v1.0 – v2.0)",
    coreSub: "Grundlegende Werkzeuge für Fail-Closed-Überwachung, JSON-Objektbäume, Simulation, Live-Blockierung und lokale Mehrsprachigkeit.",
    advHeading: "Erweiterte Entwicklerfunktionen (v2.1 – v2.9)",
    advSub: "Spezialisierte Debugging-Funktionen mit eigenem Bedrohungsmodell, Sicherheitsnachweisen und automatisierten Tests.",
  },
  fr: {
    backAll: "← Retour à toutes les fonctionnalités",
    whatHeading: "Ce que fait cette fonctionnalité",
    risksHeading: "Risques de sécurité potentiels (Pourquoi l'analyser)",
    safeHeading: "Pourquoi cette fonctionnalité N'EST PAS un risque (Toutes nos garanties)",
    readMore: "Lire la fonction & la preuve de sécurité →",
    indexEyebrow: "Les 15 fonctionnalités auditées · 100% local · DA / EN / DE / FR",
    indexTitle: "Fonctionnalités & Documentation de Sécurité",
    indexSub: "Chaque fonctionnalité de <strong>WebSocket Værktøj</strong> dispose de sa propre page avec explication technique, analyse honnête des risques et toutes les raisons pour lesquelles l'implémentation est sûre même en environnement sensible.",
    coreHeading: "Fonctions cœur (v1.0 – v2.0)",
    coreSub: "Outils essentiels pour la surveillance fail-closed, l'arbre JSON, la simulation, le blocage temps réel et le multilingue local.",
    advHeading: "Fonctions développeur avancées (v2.1 – v2.9)",
    advSub: "Outils de débogage avancés accompagnés de preuves de sécurité et de tests de régression automatisés.",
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
  const metaObj = {
    da: {
      title: "Funktioner & Sikkerhed — WebSocket Værktøj",
      description: "Udforsk alle 15 funktioner i WebSocket Værktøj med komplet sikkerhedsanalyse på dansk, engelsk, tysk og fransk.",
    },
    en: {
      title: "Features & Security — WebSocket Værktøj",
      description: "Explore all 15 features in WebSocket Værktøj with complete security risk & safety proofs in Danish, English, German, and French.",
    },
    de: {
      title: "Funktionen & Sicherheit — WebSocket Værktøj",
      description: "Entdecken Sie alle 15 Funktionen von WebSocket Værktøj mit vollständigen Sicherheitsnachweisen auf Dänisch, Englisch, Deutsch und Französisch.",
    },
    fr: {
      title: "Fonctionnalités & Sécurité — WebSocket Værktøj",
      description: "Découvrez les 15 fonctionnalités de WebSocket Værktøj avec preuves de sécurité complètes en danois, anglais, allemand et français.",
    },
  };

  const coreList = ALL_FEATURES.filter((f) => f.group === "core");
  const advList = ALL_FEATURES.filter((f) => f.group === "advanced");

  const blocks = LANGS.map((lang) => {
    const ui = UI_TEXT[lang];
    return `    <div data-lang-block="${lang}">
      <section class="sec-hero">
        <div class="eyebrow">
          <span class="eyebrow-dot"></span>
          <span>${ui.indexEyebrow}</span>
        </div>
        <h1>${ui.indexTitle}</h1>
        <p class="sec-hero-sub">${ui.indexSub}</p>
      </section>

      <section style="margin-bottom: 48px;">
        <h2 style="font-size: 22px; margin-bottom: 6px;">${ui.coreHeading}</h2>
        <p style="color: var(--text-secondary); font-size: 14.5px; margin-bottom: 18px;">${ui.coreSub}</p>
        <div class="feat-grid">
${coreList.map((f) => renderCard(f, lang)).join("\n")}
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

// Generate features.html and all 15 dedicated feature pages
fs.writeFileSync(path.join(websiteDir, "features.html"), renderFeaturesIndex(), "utf8");
for (const feat of ALL_FEATURES) {
  fs.writeFileSync(path.join(featuresDir, `${feat.slug}.html`), renderFeaturePage(feat), "utf8");
}

console.log(`Generated website/features.html + ${ALL_FEATURES.length} 4-language (DA/EN/DE/FR) feature pages.`);
