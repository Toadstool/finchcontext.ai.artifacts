import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, statSync, copyFileSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { marked } from "marked";

const SITE = "https://finchcontext.com";
const BASE = `${SITE}/skills`;
const OUT = "dist";
const TODAY = new Date().toISOString().slice(0, 10);

// Human-readable region names, keyed by the folder / skills.json "region" value.
const REGION_NAMES = {
  poland: "Poland",
  us: "United States",
  uk: "United Kingdom",
  germany: "Germany",
  france: "France",
  japan: "Japan",
  uae: "United Arab Emirates",
  czech: "Czech Republic",
  slovakia: "Slovakia",
  hungary: "Hungary",
};

marked.setOptions({ gfm: true, breaks: false });

function esc(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Embed raw markdown as a JS string literal that is safe inside a <script> tag.
function jsString(str) {
  return JSON.stringify(str)
    .replaceAll("<", "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function copyDirSync(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const s = join(src, entry.name);
    const d = join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(s, d);
    else copyFileSync(s, d);
  }
}

function htmlPathFor(region, file) {
  return `${region}/${file.replace(/\.md$/, ".html")}`;
}

function pageTemplate({ title, description, keywords, canonical, region, regionName, bodyHtml, source }) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)} — FinchContext Skills</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="keywords" content="${esc(keywords)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${esc(canonical)}" />
    <link rel="icon" type="image/x-icon" href="${SITE}/favicon.ico" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="${BASE}/skill.css" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="FinchContext" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${esc(canonical)}" />
    <meta property="og:image" content="${SITE}/finch-logo.png" />
    <meta name="twitter:card" content="summary" />
    <script type="application/ld+json">
${JSON.stringify(
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${canonical}#article`,
        headline: title,
        description,
        keywords,
        inLanguage: "en",
        url: canonical,
        datePublished: TODAY,
        dateModified: TODAY,
        image: `${SITE}/finch-logo.png`,
        author: {
          "@type": "Organization",
          name: "FinchContext",
          url: `${SITE}/`,
          "@id": `${SITE}/#organization`,
        },
        publisher: {
          "@type": "Organization",
          name: "FinchContext",
          url: `${SITE}/`,
          logo: {
            "@type": "ImageObject",
            url: `${SITE}/finch-logo.png`,
          },
          "@id": `${SITE}/#organization`,
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${canonical}#app`,
        name: title,
        description,
        keywords,
        url: canonical,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        provider: {
          "@type": "Organization",
          name: "FinchContext",
          "@id": `${SITE}/#organization`,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home",   item: `${SITE}/`  },
          { "@type": "ListItem", position: 2, name: "Skills", item: `${BASE}/`  },
          { "@type": "ListItem", position: 3, name: regionName, item: `${BASE}/#${region}` },
          { "@type": "ListItem", position: 4, name: title,    item: canonical   },
        ],
      },
    ],
  },
  null,
  2
)}
    </script>
  </head>
  <body>
    <header class="skill-topbar">
      <a class="skill-topbar__brand" href="${SITE}/">FinchContext</a>
      <nav class="skill-breadcrumb" aria-label="Breadcrumb">
        <a href="${SITE}/">Home</a>
        <span aria-hidden="true">›</span>
        <a href="${BASE}/">Skills</a>
        <span aria-hidden="true">›</span>
        <a href="${BASE}/#${esc(region)}">${esc(regionName)}</a>
        <span aria-hidden="true">›</span>
        <span class="skill-breadcrumb__current">${esc(title)}</span>
      </nav>
    </header>
    <main class="skill-main">
      <div class="skill-actions">
        <button type="button" class="skill-btn" id="copy-btn">Copy Skill</button>
        <span class="skill-actions__label">Run with</span>
        <button type="button" class="skill-btn skill-btn--claude" id="claude-btn">Claude</button>
        <button type="button" class="skill-btn skill-btn--chatgpt" id="chatgpt-btn">ChatGPT</button>
      </div>
      <article class="skill-content">
${bodyHtml}
      </article>
      <footer class="skill-footer">
        <a href="${BASE}/">← Browse all skills</a>
        <span>© FinchContext</span>
      </footer>
    </main>
    <script>
      window.__SKILL_SOURCE__ = ${source};
      (function () {
        var src = window.__SKILL_SOURCE__ || "";
        var copyBtn = document.getElementById("copy-btn");
        copyBtn.addEventListener("click", function () {
          navigator.clipboard.writeText(src).then(function () {
            var prev = copyBtn.textContent;
            copyBtn.textContent = "Copied!";
            setTimeout(function () { copyBtn.textContent = prev; }, 2000);
          });
        });
        document.getElementById("claude-btn").addEventListener("click", function () {
          window.open("https://claude.ai/new?q=" + encodeURIComponent(src), "_blank", "noopener,noreferrer");
        });
        document.getElementById("chatgpt-btn").addEventListener("click", function () {
          window.open("https://chatgpt.com/?q=" + encodeURIComponent(src), "_blank", "noopener,noreferrer");
        });
      })();
    </script>
  </body>
</html>
`;
}

function indexTemplate(groups) {
  const totalSkills = groups.reduce((n, g) => n + g.skills.length, 0);
  const sections = groups
    .map(
      (g) => `      <section class="index-region" id="${esc(g.region)}">
        <h2>${esc(g.regionName)}</h2>
        <ul class="index-list">
${g.skills
  .map(
    (s) => `          <li class="index-item">
            <a class="index-item__link" href="${BASE}/${esc(s.htmlPath)}">${esc(s.name)}</a>
            <p class="index-item__desc">${esc(s.description)}</p>
          </li>`
  )
  .join("\n")}
        </ul>
      </section>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Skills Library — FinchContext</title>
    <meta name="description" content="Browse ${totalSkills} ready-to-use AI skills for regulatory, tax, and e-invoicing workflows across ${groups.length} regions. Copy any skill or run it instantly in Claude or ChatGPT." />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${BASE}/" />
    <link rel="icon" type="image/x-icon" href="${SITE}/favicon.ico" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="${BASE}/skill.css" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="FinchContext" />
    <meta property="og:title" content="AI Skills Library — FinchContext" />
    <meta property="og:url" content="${BASE}/" />
    <meta property="og:image" content="${SITE}/finch-logo.png" />
    <meta name="twitter:card" content="summary" />
    <script type="application/ld+json">
${JSON.stringify(
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${BASE}/#collection`,
        name: "AI Skills Library — FinchContext",
        description: `Browse ${totalSkills} ready-to-use AI skills for regulatory, tax, and e-invoicing workflows across ${groups.length} regions.`,
        url: `${BASE}/`,
        image: `${SITE}/finch-logo.png`,
        publisher: {
          "@type": "Organization",
          name: "FinchContext",
          "@id": `${SITE}/#organization`,
        },
      },
      {
        "@type": "ItemList",
        "@id": `${BASE}/#list`,
        name: "AI Skills Library",
        url: `${BASE}/`,
        numberOfItems: totalSkills,
        itemListElement: groups.flatMap((g) => g.skills).map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "SoftwareApplication",
              name: s.name,
              description: s.description,
              url: `${BASE}/${s.htmlPath}`,
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            },
          })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${BASE}/#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home",   item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Skills", item: `${BASE}/` },
        ],
      },
    ],
  },
  null,
  2
)}
    </script>
  </head>
  <body>
    <header class="skill-topbar">
      <a class="skill-topbar__brand" href="${SITE}/">FinchContext</a>
      <nav class="skill-breadcrumb" aria-label="Breadcrumb">
        <a href="${SITE}/">Home</a>
        <span aria-hidden="true">›</span>
        <span class="skill-breadcrumb__current">Skills</span>
      </nav>
    </header>
    <main class="skill-main">
      <h1 class="index-title">AI Skills Library</h1>
      <p class="index-sub">${totalSkills} ready-to-use skills across ${groups.length} regions. Open a skill to read it, copy it, or run it in Claude or ChatGPT.</p>
${sections}
      <footer class="skill-footer">
        <a href="${SITE}/">← Back to FinchContext</a>
        <span>© FinchContext</span>
      </footer>
    </main>
  </body>
</html>
`;
}

function sitemapXml(urls) {
  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

// --- main ---------------------------------------------------------------

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const regionDirs = readdirSync(".", { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith(".") && e.name !== OUT && e.name !== "node_modules")
  .map((e) => e.name)
  .filter((name) => {
    try {
      return statSync(join(name, "skills.json")).isFile();
    } catch {
      return false;
    }
  })
  .sort();

const groups = [];
const sitemapUrls = [{ loc: `${BASE}/`, priority: "0.7" }];
let pageCount = 0;

for (const region of regionDirs) {
  const manifest = JSON.parse(readFileSync(join(region, "skills.json"), "utf8"));
  const regionName = REGION_NAMES[manifest.region] || REGION_NAMES[region] || region;

  // Copy the region folder verbatim (skills.json + .md files are still fetched
  // at runtime by the web app), then render an HTML page next to each .md.
  copyDirSync(region, join(OUT, region));

  const groupSkills = [];
  for (const skill of manifest.skills) {
    const mdPath = join(region, skill.file);
    const md = readFileSync(mdPath, "utf8");
    const bodyHtml = marked.parse(md);
    const htmlPath = htmlPathFor(region, skill.file);
    const canonical = `${BASE}/${htmlPath}`;

    const html = pageTemplate({
      title: skill.name,
      description: skill.description,
      keywords: (skill.tags || []).join(", "),
      canonical,
      region: manifest.region,
      regionName,
      bodyHtml,
      source: jsString(md),
    });

    const outFile = join(OUT, htmlPath);
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, html);
    pageCount += 1;

    groupSkills.push({ ...skill, htmlPath });
    sitemapUrls.push({ loc: canonical, priority: "0.6" });
  }

  groups.push({ region: manifest.region, regionName, skills: groupSkills });
}

writeFileSync(join(OUT, "index.html"), indexTemplate(groups));
writeFileSync(join(OUT, "sitemap.xml"), sitemapXml(sitemapUrls));
copyFileSync("skill.css", join(OUT, "skill.css"));

console.log(`Generated ${pageCount} skill page(s) across ${groups.length} region(s) into ${OUT}/`);
console.log(`Index: ${OUT}/index.html  Sitemap: ${OUT}/sitemap.xml (${sitemapUrls.length} URLs)`);
