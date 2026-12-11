import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SECURITY_DA } from "./security-page-da.js";
import { SECURITY_EN } from "./security-page-en.js";
import { SECURITY_DE } from "./security-page-de.js";
import { SECURITY_FR } from "./security-page-fr.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outPath = path.join(rootDir, "website", "security.html");

const BLOCKS = {
  da: SECURITY_DA,
  en: SECURITY_EN,
  de: SECURITY_DE,
  fr: SECURITY_FR,
};

function countWords(htmlFragment) {
  return htmlFragment
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length;
}

const html = `<!DOCTYPE html>
<html lang="da" data-active-lang="da">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sikkerhedsrapport &amp; Trusselsmodel (v2.9.0) — WebSocket Værktøj</title>
  <meta name="description"
    content="Komplet sikkerhedsvurdering, trusselsmodel, tillidsgrænser, 21 funktions-sikkerhedsbeviser og verificerbar dokumentation for WebSocket Værktøj v2.9.0." />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="stylesheet" href="/styles.css" />
</head>

<body>
  <header class="site-header">
    <div class="container nav-inner">
      <a href="/" class="brand">
        <img src="/favicon.svg" alt="WebSocket Værktøj logo" />
        <span>WebSocket Værktøj</span>
        <span class="brand-badge">DK · EU</span>
      </a>

      <nav class="nav-links">
        <a href="/" class="hide-mobile" data-i18n="nav.home">Forside</a>
        <a href="/features" data-i18n="nav.features">Funktioner</a>
        <a href="/browser-parity" data-i18n="nav.browserParity">Browser-paritet</a>
        <a href="/privacy" data-i18n="nav.privacy">Privatliv</a>
        <a href="/security" style="color: var(--text-primary); font-weight: 600;" data-i18n="nav.security">Sikkerhed</a>
        <div class="lang-toggle" role="group" aria-label="Vælg sprog">
          <button type="button" class="lang-btn active" data-lang="da" aria-pressed="true" title="Dansk">DA</button>
          <button type="button" class="lang-btn" data-lang="en" aria-pressed="false" title="English">EN</button>
          <button type="button" class="lang-btn" data-lang="de" aria-pressed="false" title="Deutsch">DE</button>
          <button type="button" class="lang-btn" data-lang="fr" aria-pressed="false" title="Français">FR</button>
        </div>
      </nav>
    </div>
  </header>

  <main class="container" style="padding-bottom: 80px;">
    <!-- ==================== DANISH REPORT ==================== -->
    <div data-lang-block="da">
${SECURITY_DA}
    </div>

    <!-- ==================== ENGLISH REPORT ==================== -->
    <div data-lang-block="en">
${SECURITY_EN}
    </div>

    <!-- ==================== GERMAN REPORT ==================== -->
    <div data-lang-block="de">
${SECURITY_DE}
    </div>

    <!-- ==================== FRENCH REPORT ==================== -->
    <div data-lang-block="fr">
${SECURITY_FR}
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>© 2026 WebSocket Værktøj · websocket.masb.dk</span>
      <div class="footer-links">
        <a href="/" data-i18n="nav.home">Forside</a>
        <a href="/features" data-i18n="nav.features">Funktioner</a>
        <a href="/privacy" data-i18n="nav.privacyPolicy">Privatlivspolitik</a>
        <a href="/security" data-i18n="nav.securityReport">Sikkerhedsrapport</a>
        <a href="/browser-parity" data-i18n="nav.browserParity">Browser-paritet</a>
      </div>
    </div>
  </footer>

  <script src="/i18n.js"></script>
  <script>
    window.SiteI18n?.init({
      meta: {
        da: {
          title: "Sikkerhedsrapport & Trusselsmodel (v2.9.0) — WebSocket Værktøj",
          description: "Komplet sikkerhedsvurdering, trusselsmodel, tillidsgrænser, 21 funktions-sikkerhedsbeviser og verificerbar dokumentation for WebSocket Værktøj v2.9.0.",
        },
        en: {
          title: "Security Audit & Threat Model (v2.9.0) — WebSocket Værktøj",
          description: "Complete security audit, threat model, trust boundaries, 21 feature safety proofs, and reproducible verification for WebSocket Værktøj v2.9.0.",
        },
        de: {
          title: "Sicherheitsbericht & Bedrohungsmodell (v2.9.0) — WebSocket Værktøj",
          description: "Vollständiger Sicherheitsbericht, Bedrohungsmodell, Vertrauensgrenzen, 21 Funktions-Sicherheitsnachweise und reproduzierbare Prüfung für WebSocket Værktøj v2.9.0.",
        },
        fr: {
          title: "Rapport de Sécurité & Modèle de Menace (v2.9.0) — WebSocket Værktøj",
          description: "Audit de sécurité complet, modèle de menace, frontières de confiance, 21 preuves par fonction et vérification reproductible pour WebSocket Værktøj v2.9.0.",
        },
      },
    });
  </script>
</body>

</html>
`;

fs.writeFileSync(outPath, html, "utf8");

for (const [lang, content] of Object.entries(BLOCKS)) {
  console.log(`security.html [${lang}]: ${countWords(content)} words`);
}
