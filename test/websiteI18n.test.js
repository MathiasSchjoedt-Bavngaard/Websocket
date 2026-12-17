import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const LANGUAGES = ["da", "en", "de", "fr"];

async function loadSiteI18n() {
  const code = await readFile(new URL("../website/i18n.js", import.meta.url), "utf8");
  const sandbox = { URLSearchParams, URL };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return sandbox.SiteI18n;
}

test("website i18n normalizes all 4 supported languages and query strings", async () => {
  const SiteI18n = await loadSiteI18n();

  assert.deepEqual(Array.from(SiteI18n.SUPPORTED_LANGS), LANGUAGES);
  assert.equal(SiteI18n.normalizeLang("da"), "da");
  assert.equal(SiteI18n.normalizeLang("da-DK"), "da");
  assert.equal(SiteI18n.normalizeLang("en"), "en");
  assert.equal(SiteI18n.normalizeLang("en-us"), "en");
  assert.equal(SiteI18n.normalizeLang("en_GB"), "en");
  assert.equal(SiteI18n.normalizeLang("de-DE"), "de");
  assert.equal(SiteI18n.normalizeLang("fr-FR"), "fr");
  assert.equal(SiteI18n.normalizeLang("es"), null);
  assert.equal(SiteI18n.normalizeLang(""), null);

  assert.equal(SiteI18n.getQueryLang("?lang=de"), "de");
  assert.equal(SiteI18n.getQueryLang("?lang=fr"), "fr");
  assert.equal(SiteI18n.getQueryLang("?foo=1&lang=en-us"), "en");
  assert.equal(SiteI18n.getQueryLang("?lang=invalid"), null);
});

test("all website pages include the 4-language top toggle and i18n.js", async () => {
  const featureFiles = (await readdir(new URL("../website/features/", import.meta.url)))
    .filter((name) => name.endsWith(".html"))
    .map((name) => `features/${name}`);

  assert.equal(featureFiles.length, 21, "Expected all 21 feature pages (11 pre-v2.0 + 1 v2.0 + 9 v2.1-v2.9) to exist");

  const expectedPre2Pages = [
    "features/realtime-monitoring-connections.html",
    "features/json-object-tree.html",
    "features/message-filtering-search.html",
    "features/json-message-grouping.html",
    "features/favorites-quick-replay.html",
    "features/floating-message-simulator.html",
    "features/manual-websocket-connect.html",
    "features/traffic-control-blocking.html",
    "features/system-events-simulation.html",
    "features/schemaless-protobuf-decoding.html",
    "features/multi-language-support.html",
  ];
  for (const pre2Page of expectedPre2Pages) {
    assert.ok(featureFiles.includes(pre2Page), `Expected pre-v2.0.0 feature page ${pre2Page}`);
  }

  const pages = ["index.html", "features.html", "privacy.html", "security.html", "browser-parity.html", ...featureFiles];

  for (const page of pages) {
    const html = await readFile(new URL(`../website/${page}`, import.meta.url), "utf8");
    assert.ok(html.includes('<script src="/i18n.js"></script>'), `${page} should load /i18n.js`);
    for (const lang of LANGUAGES) {
      assert.ok(
        html.includes(`data-lang="${lang}"`),
        `${page} should include a top toggle button for ${lang}`,
      );
    }
  }
});

test("features, feature subpages, privacy, and security contain all 4 language content blocks", async () => {
  const featureFiles = (await readdir(new URL("../website/features/", import.meta.url)))
    .filter((name) => name.endsWith(".html"))
    .map((name) => `features/${name}`);

  for (const page of ["features.html", "privacy.html", "security.html", "browser-parity.html", ...featureFiles]) {
    const html = await readFile(new URL(`../website/${page}`, import.meta.url), "utf8");
    for (const lang of LANGUAGES) {
      assert.ok(
        html.includes(`data-lang-block="${lang}"`),
        `${page} should include data-lang-block="${lang}"`,
      );
    }
  }

  // Verify features.html links to every single feature page
  const featuresHtml = await readFile(new URL("../website/features.html", import.meta.url), "utf8");
  for (const rel of featureFiles) {
    const slug = rel.replace(/^features\//, "").replace(/\.html$/, "");
    assert.ok(
      featuresHtml.includes(`href="/features/${slug}"`),
      `features.html should link to /features/${slug}`,
    );
  }
});

test("index.html data-i18n keys are translated in all 4 languages", async () => {
  const SiteI18n = await loadSiteI18n();
  const indexHtml = await readFile(new URL("../website/index.html", import.meta.url), "utf8");
  const appJs = await readFile(new URL("../website/app.js", import.meta.url), "utf8");

  const sandbox = {
    document: {
      querySelectorAll: () => [],
      getElementById: () => null,
    },
    window: {},
  };
  vm.createContext(sandbox);
  vm.runInContext(`${appJs}\nthis.__copy = copy; this.__demoCopy = demoCopy;`, sandbox);

  const keys = [...indexHtml.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(keys.length > 20, "Expected index.html to contain data-i18n keys");

  for (const lang of LANGUAGES) {
    const merged = {
      ...SiteI18n.COMMON_COPY[lang],
      ...sandbox.__copy[lang],
    };
    for (const key of keys) {
      assert.ok(
        typeof merged[key] === "string" && merged[key].length > 0,
        `Missing translation for key "${key}" in language "${lang}"`,
      );
    }
    assert.ok(sandbox.__demoCopy[lang], `Missing demoCopy for language "${lang}"`);
  }
});

test("features.html and all 21 feature pages reference existing localized screenshots for DK/EN/FR/GE", async () => {
  const { access } = await import("node:fs/promises");
  const featureFiles = (await readdir(new URL("../website/features/", import.meta.url)))
    .filter((name) => name.endsWith(".html"))
    .map((name) => `features/${name}`);

  const folders = ["DK", "EN", "GE", "FR"];
  const pages = ["features.html", ...featureFiles];
  const checkedAssets = new Set();

  for (const page of pages) {
    const html = await readFile(new URL(`../website/${page}`, import.meta.url), "utf8");
    for (const folder of folders) {
      assert.ok(
        html.includes(`/screenshots/${folder}/`),
        `${page} should include localized screenshots from /screenshots/${folder}/`,
      );
    }
    for (const match of html.matchAll(/src="(\/screenshots\/[^"]+)"/g)) {
      const assetPath = match[1];
      if (!checkedAssets.has(assetPath)) {
        checkedAssets.add(assetPath);
        await access(new URL(`../website${assetPath}`, import.meta.url));
      }
    }
  }

  assert.equal(checkedAssets.size, 24, "Expected all 24 localized screenshots (6 per language) to be referenced and exist");
});

test("security.html contains comprehensive 2000+ word v2.9.0 security audit in all 4 languages", async () => {
  const html = await readFile(new URL("../website/security.html", import.meta.url), "utf8");
  for (const lang of LANGUAGES) {
    const match = html.match(
      new RegExp(`<div data-lang-block="${lang}">([\\s\\S]*?)(?=<div data-lang-block=|</main>)`),
    );
    assert.ok(match, `security.html should contain a ${lang} content block`);
    const plain = match[1]
      .replace(/<[^>]+>/g, " ")
      .replace(/&[a-z#0-9]+;/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    const wordCount = plain.split(" ").filter(Boolean).length;
    assert.ok(
      wordCount >= 2000,
      `security.html [${lang}] should have at least 2000 words (got ${wordCount})`,
    );
    assert.ok(match[1].includes("2.9.0"), `security.html [${lang}] should reflect v2.9.0`);
    assert.ok(match[1].includes("/browser-parity"), `security.html [${lang}] should link to /browser-parity`);
  }
});

test("app.js detects Edge and Chrome and maps to the published store URLs", async () => {
  const appJs = await readFile(new URL("../website/app.js", import.meta.url), "utf8");
  const sandbox = {
    document: {
      querySelectorAll: () => [],
      getElementById: () => null,
    },
    window: {},
  };
  vm.createContext(sandbox);
  vm.runInContext(`${appJs}\nthis.__detectBrowser = detectBrowser; this.__STORE_URLS = STORE_URLS;`, sandbox);

  assert.equal(
    sandbox.__STORE_URLS.edge,
    "https://microsoftedge.microsoft.com/addons/detail/websocket-v%C3%A6rkt%C3%B8j/dajmkhkgmplkclhhfabhdpphehcdpnck",
  );
  assert.equal(
    sandbox.__STORE_URLS.chrome,
    "https://chromewebstore.google.com/detail/websocket-v%C3%A6rkt%C3%B8j/cipiaceaeolckldjgbajcmfmpnelljpn",
  );

  // Edge via User-Agent Client Hints
  assert.equal(
    sandbox.__detectBrowser({
      userAgentData: { brands: [{ brand: "Chromium" }, { brand: "Microsoft Edge" }] },
      userAgent: "Mozilla/5.0 Chrome/130.0.0.0",
    }),
    "edge",
  );
  // Edge via User-Agent string (desktop & mobile)
  assert.equal(
    sandbox.__detectBrowser({
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0",
    }),
    "edge",
  );
  assert.equal(
    sandbox.__detectBrowser({ userAgent: "Mozilla/5.0 Mobile Safari/537.36 EdgA/130.0.0.0" }),
    "edge",
  );

  // Chrome via User-Agent Client Hints & UA string
  assert.equal(
    sandbox.__detectBrowser({
      userAgentData: { brands: [{ brand: "Chromium" }, { brand: "Google Chrome" }] },
    }),
    "chrome",
  );
  assert.equal(
    sandbox.__detectBrowser({
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36",
    }),
    "chrome",
  );

  // Non-Chromium browser fallback
  assert.equal(
    sandbox.__detectBrowser({
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:130.0) Gecko/20100101 Firefox/130.0",
    }),
    "other",
  );
});
