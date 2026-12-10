import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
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
  const pages = ["index.html", "privacy.html", "security.html"];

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

test("privacy.html and security.html contain all 4 language content blocks", async () => {
  for (const page of ["privacy.html", "security.html"]) {
    const html = await readFile(new URL(`../website/${page}`, import.meta.url), "utf8");
    for (const lang of LANGUAGES) {
      assert.ok(
        html.includes(`data-lang-block="${lang}"`),
        `${page} should include data-lang-block="${lang}"`,
      );
    }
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
