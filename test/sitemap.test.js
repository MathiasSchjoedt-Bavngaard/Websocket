import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";

const SITE_ORIGIN = "https://websocket.masb.dk";
const EXCLUDED = new Set(["googlef76f5d95562e46c3.html"]);
const LANGS = ["da", "en", "de", "fr"];

test("website/sitemap.xml exposes every public page as valid clean-URL XML with 4-language hreflang", async () => {
  const xml = await readFile(new URL("../website/sitemap.xml", import.meta.url), "utf8");

  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), "Must start with XML declaration");
  assert.ok(
    xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'),
    "Must declare Sitemap 0.9 namespace",
  );
  assert.ok(
    xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'),
    "Must declare xhtml namespace for hreflang links",
  );

  // Discover every public HTML page in website/ and website/features/
  const topFiles = (await readdir(new URL("../website/", import.meta.url))).filter(
    (f) => f.endsWith(".html") && !EXCLUDED.has(f),
  );
  const featureFiles = (await readdir(new URL("../website/features/", import.meta.url))).filter((f) =>
    f.endsWith(".html"),
  );

  const expectedLocs = [
    ...topFiles.map((f) => (f === "index.html" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}/${f.replace(/\.html$/, "")}`)),
    ...featureFiles.map((f) => `${SITE_ORIGIN}/features/${f.replace(/\.html$/, "")}`),
  ];

  const actualLocs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(actualLocs.length, expectedLocs.length, "Sitemap URL count must match all public website pages");
  assert.equal(new Set(actualLocs).size, actualLocs.length, "Sitemap must not contain duplicate <loc> entries");

  for (const loc of expectedLocs) {
    assert.ok(actualLocs.includes(loc), `Sitemap should include <loc>${loc}</loc>`);
    assert.ok(!loc.endsWith(".html"), `Sitemap URL should be a clean URL without .html: ${loc}`);
    for (const lang of LANGS) {
      assert.ok(
        xml.includes(`hreflang="${lang}" href="${loc}?lang=${lang}"`),
        `Missing hreflang="${lang}" alternate for ${loc}`,
      );
    }
    assert.ok(
      xml.includes(`hreflang="x-default" href="${loc}"`),
      `Missing hreflang="x-default" alternate for ${loc}`,
    );
  }

  // Must not leak Google site verification file into public sitemap
  assert.ok(!xml.includes("googlef76f5d95562e46c3"), "Must exclude Google verification HTML file");
});

test("website/robots.txt and vercel.json expose /sitemap.xml cleanly", async () => {
  const robots = await readFile(new URL("../website/robots.txt", import.meta.url), "utf8");
  assert.ok(robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`), "robots.txt must reference sitemap.xml");

  const vercelConfig = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
  const sitemapHeaderRule = (vercelConfig.headers || []).find((h) => h.source === "/sitemap.xml");
  assert.ok(sitemapHeaderRule, "vercel.json should configure headers for /sitemap.xml");
  assert.ok(
    sitemapHeaderRule.headers.some(
      (h) => h.key.toLowerCase() === "content-type" && h.value.includes("application/xml"),
    ),
    "vercel.json should serve /sitemap.xml as application/xml",
  );
});
