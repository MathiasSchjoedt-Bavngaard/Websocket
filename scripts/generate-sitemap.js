import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const websiteDir = path.join(rootDir, "website");
const featuresDir = path.join(websiteDir, "features");

export const SITE_ORIGIN = "https://websocket.masb.dk";
const LANGS = ["da", "en", "de", "fr"];

// Verification files or non-content HTML files excluded from the public sitemap
const EXCLUDED_HTML = new Set(["googlef76f5d95562e46c3.html"]);

const STATIC_PAGE_CONFIG = [
  { file: "index.html", route: "/", changefreq: "weekly", priority: "1.0" },
  { file: "features.html", route: "/features", changefreq: "weekly", priority: "0.9" },
  { file: "security.html", route: "/security", changefreq: "monthly", priority: "0.9" },
  { file: "browser-parity.html", route: "/browser-parity", changefreq: "monthly", priority: "0.9" },
  { file: "privacy.html", route: "/privacy", changefreq: "monthly", priority: "0.7" },
];

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatLastmod(filePath) {
  const stats = fs.statSync(filePath);
  return stats.mtime.toISOString().slice(0, 10);
}

function buildUrlEntry({ route, filePath, changefreq, priority }) {
  const loc = route === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route}`;
  const lastmod = formatLastmod(filePath);
  const altLinks = [
    ...LANGS.map(
      (lang) =>
        `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(`${loc}?lang=${lang}`)}" />`
    ),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(loc)}" />`,
  ].join("\n");

  return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
${altLinks}
  </url>`;
}

export function generateSitemap() {
  const entries = [];

  // 1. Top-level pages in deterministic order
  const coveredTopLevel = new Set();
  for (const cfg of STATIC_PAGE_CONFIG) {
    const filePath = path.join(websiteDir, cfg.file);
    if (fs.existsSync(filePath)) {
      entries.push(buildUrlEntry({ ...cfg, filePath }));
      coveredTopLevel.add(cfg.file);
    }
  }

  // Include any additional future top-level HTML pages automatically
  for (const name of fs.readdirSync(websiteDir).sort()) {
    if (!name.endsWith(".html") || coveredTopLevel.has(name) || EXCLUDED_HTML.has(name)) {
      continue;
    }
    const slug = name.replace(/\.html$/, "");
    entries.push(
      buildUrlEntry({
        route: `/${slug}`,
        filePath: path.join(websiteDir, name),
        changefreq: "monthly",
        priority: "0.7",
      })
    );
  }

  // 2. All feature pages under /features/<slug>
  if (fs.existsSync(featuresDir)) {
    const featureFiles = fs
      .readdirSync(featuresDir)
      .filter((name) => name.endsWith(".html"))
      .sort();

    for (const name of featureFiles) {
      const slug = name.replace(/\.html$/, "");
      entries.push(
        buildUrlEntry({
          route: `/features/${slug}`,
          filePath: path.join(featuresDir, name),
          changefreq: "monthly",
          priority: "0.8",
        })
      );
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;

  const outPath = path.join(websiteDir, "sitemap.xml");
  fs.writeFileSync(outPath, xml, "utf8");
  return { outPath, count: entries.length };
}

// Run directly when executed as a CLI script
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { count } = generateSitemap();
  console.log(`Generated website/sitemap.xml with ${count} URLs.`);
}
