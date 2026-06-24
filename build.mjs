import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, statSync, copyFileSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { marked } from "marked";

const SITE = "https://finchcontext.com";
const BASE = `${SITE}/skills`;
const OUT = "dist";
const TODAY = new Date().toISOString().slice(0, 10);

// The "Request premium version" CTA on every skill page links to the web app's
// localized "Pro Skill Upgrade" page — https://finchcontext.com/{localePrefix}/validate
// The skill identity is passed via query params (the static pages can't write
// to the SPA's sessionStorage).
const PREMIUM_PATH = "validate";

// Region slug → web-app locale URL prefix (without leading slash). Mirrors
// LOCALE_TO_REGION + LOCALE_PREFIXES in the finchcontext.web repo; keep in sync.
// Regions with no dedicated locale (e.g. "spain", "global") are omitted and fall
// back to the unprefixed /validate route.
const REGION_TO_LOCALE_PREFIX = {
  poland: "pl-pl",
  us: "en-us",
  uk: "en-gb",
  germany: "de-de",
  france: "fr-fr",
  japan: "ja-jp",
  uae: "ar-ae",
  czech: "cs-cz",
  slovakia: "sk-sk",
  hungary: "hu-hu",
  india: "en-in",
  brazil: "pt-br",
  mexico: "es-mx",
  italy: "it-it",
  china: "zh-cn",
  korea: "ko-kr",
  indonesia: "id-id",
  "saudi-arabia": "ar-sa",
  turkey: "tr-tr",
  australia: "en-au",
  canada: "en-ca",
  argentina: "es-ar",
  "south-africa": "en-za",
  "european-union": "en-eu",
  romania: "ro-ro",
  greece: "el-gr",
  netherlands: "nl-nl",
  portugal: "pt-pt",
  belgium: "fr-be",
  malaysia: "en-my",
  singapore: "en-sg",
};

// Region-aware links into the web app (SPA). The SPA derives the active market
// purely from the locale URL prefix (see LOCALE_PREFIXES / getLocaleFromUrl in
// the finchcontext.web repo), so carrying the region's prefix makes the Skills
// browser (home) and the Agents gallery (/agents) open with that market already
// selected — the same mechanism the "Request premium version" CTA uses. Regions
// with no dedicated locale (e.g. spain, global) fall back to the unprefixed
// routes, which show the full library.
function appHref(region, page = "") {
  const prefix = REGION_TO_LOCALE_PREFIX[region];
  return `${SITE}${prefix ? `/${prefix}` : ""}/${page}`;
}

// Topbar nav that links a static page back into the SPA, keeping the region.
// The labels name the region (e.g. "Belgium skills") only when it actually has
// a locale the SPA can select; regions with no dedicated locale (spain, global)
// and the library index fall back to the generic "Skills"/"Agents" labels so a
// link never promises a market it can't preselect.
function appNav(region, regionName) {
  const named = regionName && REGION_TO_LOCALE_PREFIX[region];
  const skillsLabel = named ? `${regionName} skills` : "Skills";
  const agentsLabel = named ? `${regionName} agents` : "Agents";
  return `<nav class="skill-topbar__app" aria-label="Browse FinchContext">
        <a href="${esc(appHref(region))}">${esc(skillsLabel)}</a>
        <a href="${esc(appHref(region, "agents"))}">${esc(agentsLabel)}</a>
      </nav>`;
}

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
  india: "India",
  brazil: "Brazil",
  mexico: "Mexico",
  italy: "Italy",
  spain: "Spain",
  china: "China",
  korea: "South Korea",
  indonesia: "Indonesia",
  "saudi-arabia": "Saudi Arabia",
  turkey: "Türkiye",
  australia: "Australia",
  canada: "Canada",
  argentina: "Argentina",
  "south-africa": "South Africa",
  "european-union": "European Union",
  romania: "Romania",
  belgium: "Belgium",
  portugal: "Portugal",
  greece: "Greece",
  netherlands: "Netherlands",
  malaysia: "Malaysia",
  singapore: "Singapore",
  global: "Global",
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

// Crude markdown \u2192 plain text, for short schema/snippet fields. Drops fenced
// code, tables, links/emphasis markers and collapses whitespace.
function mdToText(md = "") {
  return String(md)
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^\s*\|.*$/gm, " ") // table rows
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1") // links / images \u2192 text
    .replace(/[*_#>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// First H1 ("# ...") of a skill file \u2014 the English, action-oriented title used
// for HowTo/llms.txt even when the manifest name is localized.
function extractH1(md = "") {
  const m = md.match(/^#\s+(.+?)\s*$/m);
  return m ? m[1].trim() : null;
}

// Turn the level-2 (`## `) sections of a skill into ordered HowTo steps. The
// leading "## Skill: ..." restatement is skipped; each remaining heading
// becomes a step whose text is the first slice of prose beneath it.
function extractSteps(md = "") {
  const parts = md.split(/^##\s+/m).slice(1); // drop content before first ##
  const steps = [];
  for (const part of parts) {
    const nl = part.indexOf("\n");
    const name = (nl === -1 ? part : part.slice(0, nl)).trim();
    if (!name || /^skill\s*:/i.test(name)) continue;
    const body = mdToText(nl === -1 ? "" : part.slice(nl + 1));
    steps.push({ name, text: (body || name).slice(0, 320) });
  }
  return steps;
}

// Agent docs use `### Step N: <title>` headings; turn each into a HowTo step
// (with the first line of prose beneath it) so agent pages get rich JSON-LD.
function extractAgentSteps(md = "") {
  const lines = md.split("\n");
  const steps = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^###\s+Step\s+\d+:\s*(.+?)\s*$/);
    if (!m) continue;
    const name = m[1].trim();
    let text = "";
    for (let j = i + 1; j < lines.length; j++) {
      if (/^#{1,3}\s/.test(lines[j]) || /^---/.test(lines[j])) break;
      const t = lines[j].trim();
      if (t && !t.startsWith("**") && !t.startsWith(">")) { text = t; break; }
    }
    steps.push({ name, text: (text || name).slice(0, 320) });
  }
  return steps;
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

function pageTemplate({ title, description, keywords, canonical, region, regionName, bodyHtml, source, h1, steps, uuid, copyLabel = "Copy Skill" }) {
  const techArticle = {
    "@type": "TechArticle",
    "@id": `${canonical}#article`,
    headline: title,
    description,
    keywords,
    inLanguage: "en",
    url: canonical,
    publisher: {
      "@type": "Organization",
      name: "FinchContext",
      url: `${SITE}/`,
      logo: `${SITE}/finch-logo.png`,
    },
  };

  // A skill IS a how-to (turn source data → the exact filing format), so expose
  // it as schema.org HowTo. Steps mirror the page's own `##` sections.
  const howTo =
    steps && steps.length
      ? {
          "@type": "HowTo",
          "@id": `${canonical}#howto`,
          name: h1 || title,
          description,
          inLanguage: "en",
          totalTime: "PT10M",
          tool: [{ "@type": "HowToTool", name: "Claude or ChatGPT" }],
          step: steps.map((s, i) => ({
            "@type": "HowToStep",
            position: i + 1,
            name: s.name,
            text: s.text,
          })),
        }
      : null;

  // Short, factual FAQ — exactly the questions a user asks an answer engine.
  const faq = {
    "@type": "FAQPage",
    "@id": `${canonical}#faq`,
    mainEntity: [
      {
        "@type": "Question",
        name: `What does the ${h1 || title} skill do?`,
        acceptedAnswer: { "@type": "Answer", text: description },
      },
      {
        "@type": "Question",
        name: `How do I run the ${h1 || title} skill?`,
        acceptedAnswer: {
          "@type": "Answer",
          text:
            "Copy the skill and paste it into your own Claude or ChatGPT, then provide your source data. FinchContext skills run inside your own AI assistant, so your financial data never leaves your control.",
        },
      },
      {
        "@type": "Question",
        name: `Which region does the ${h1 || title} skill cover?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${regionName}. It targets the local tax authority / e-invoicing format described on this page.`,
        },
      },
    ],
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [techArticle, ...(howTo ? [howTo] : []), faq],
  };

  // "Request premium version" CTA — links to the web app's localized Pro Skill
  // Upgrade page, carrying the skill identity so that page can explain the
  // request and attribute it to this exact skill.
  const premiumParams = new URLSearchParams({
    skill: h1 || title,
    region,
    uuid: uuid || "",
  }).toString();
  const localePrefix = REGION_TO_LOCALE_PREFIX[region];
  const premiumBase = `${SITE}${localePrefix ? `/${localePrefix}` : ""}/${PREMIUM_PATH}`;
  const premiumHref = `${premiumBase}?${premiumParams}`;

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
${JSON.stringify(jsonLd, null, 2)}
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
        <a href="${BASE}/${esc(region)}/">${esc(regionName)}</a>
        <span aria-hidden="true">›</span>
        <span class="skill-breadcrumb__current">${esc(title)}</span>
      </nav>
      ${appNav(region, regionName)}
    </header>
    <main class="skill-main">
      <div class="skill-actions">
        <button type="button" class="skill-btn" id="copy-btn">${esc(copyLabel)}</button>
        <span class="skill-actions__label">Run with</span>
        <button type="button" class="skill-btn skill-btn--claude" id="claude-btn">Claude</button>
        <button type="button" class="skill-btn skill-btn--chatgpt" id="chatgpt-btn">ChatGPT</button>
        <a class="skill-btn skill-btn--premium" id="premium-btn" href="${esc(premiumHref)}">Request premium version</a>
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

// Main landing page: a plain list of regions, each linking to its own regional
// page. Individual skills live on the regional pages, not here.
function indexTemplate(groups) {
  const totalSkills = groups.reduce((n, g) => n + g.skills.length, 0);
  const items = groups
    .map((g) => {
      const count = g.skills.length;
      const label = `${count} skill${count === 1 ? "" : "s"}`;
      return `          <li class="index-item">
            <a class="index-item__link" href="${BASE}/${esc(g.region)}/">${esc(g.regionName)}</a>
            <p class="index-item__desc">${esc(label)}</p>
          </li>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Skills Library — FinchContext</title>
    <meta name="description" content="Browse ${totalSkills} ready-to-use AI skills for regulatory, tax, and e-invoicing workflows across ${groups.length} regions. Pick a region to see its skills, then copy any skill or run it instantly in Claude or ChatGPT." />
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
  </head>
  <body>
    <header class="skill-topbar">
      <a class="skill-topbar__brand" href="${SITE}/">FinchContext</a>
      <nav class="skill-breadcrumb" aria-label="Breadcrumb">
        <a href="${SITE}/">Home</a>
        <span aria-hidden="true">›</span>
        <span class="skill-breadcrumb__current">Skills</span>
      </nav>
      ${appNav()}
    </header>
    <main class="skill-main">
      <h1 class="index-title">AI Skills Library</h1>
      <p class="index-sub">${totalSkills} ready-to-use skills across ${groups.length} regions. Choose a region to browse its skills.</p>
      <ul class="index-list">
${items}
      </ul>
      <footer class="skill-footer">
        <a href="${SITE}/">← Back to FinchContext</a>
        <span>© FinchContext</span>
      </footer>
    </main>
  </body>
</html>
`;
}

// Regional page: lists every skill for a single region, each linking to its
// own skill page. One of these is emitted at dist/<region>/index.html.
function regionTemplate(group) {
  const { region, regionName, skills, agents = [] } = group;
  const canonical = `${BASE}/${region}/`;
  const count = skills.length;
  const description = `Browse ${count} ready-to-use AI skill${count === 1 ? "" : "s"}${agents.length ? ` and ${agents.length} multi-step agent${agents.length === 1 ? "" : "s"}` : ""} for ${regionName} regulatory, tax, and e-invoicing workflows. Copy any skill or run it instantly in Claude or ChatGPT.`;
  const items = skills
    .map(
      (s) => `          <li class="index-item">
            <a class="index-item__link" href="${BASE}/${esc(s.htmlPath)}">${esc(s.name)}</a>
            <p class="index-item__desc">${esc(s.description)}</p>
          </li>`
    )
    .join("\n");

  const agentItems = agents
    .map(
      (a) => `          <li class="index-item">
            <a class="index-item__link" href="${BASE}/${esc(a.htmlPath)}">${esc(a.name)}</a>
            <p class="index-item__desc">${esc(a.description)}</p>
          </li>`
    )
    .join("\n");
  const agentsSection = agents.length
    ? `
      <h2 class="index-title index-title--agents">${esc(regionName)} agents</h2>
      <p class="index-sub">${agents.length} multi-step agent${agents.length === 1 ? "" : "s"} that chain these skills into complete compliance workflows.</p>
      <ul class="index-list">
${agentItems}
      </ul>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(regionName)} AI Skills — FinchContext</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${esc(canonical)}" />
    <link rel="icon" type="image/x-icon" href="${SITE}/favicon.ico" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="${BASE}/skill.css" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="FinchContext" />
    <meta property="og:title" content="${esc(regionName)} AI Skills — FinchContext" />
    <meta property="og:url" content="${esc(canonical)}" />
    <meta property="og:image" content="${SITE}/finch-logo.png" />
  </head>
  <body>
    <header class="skill-topbar">
      <a class="skill-topbar__brand" href="${SITE}/">FinchContext</a>
      <nav class="skill-breadcrumb" aria-label="Breadcrumb">
        <a href="${SITE}/">Home</a>
        <span aria-hidden="true">›</span>
        <a href="${BASE}/">Skills</a>
        <span aria-hidden="true">›</span>
        <span class="skill-breadcrumb__current">${esc(regionName)}</span>
      </nav>
      ${appNav(region, regionName)}
    </header>
    <main class="skill-main">
      <h1 class="index-title">${esc(regionName)} skills</h1>
      <p class="index-sub">${count} ready-to-use skill${count === 1 ? "" : "s"} for ${esc(regionName)}. Open a skill to read it, copy it, or run it in Claude or ChatGPT.</p>
      <ul class="index-list">
${items}
      </ul>${agentsSection}
      <footer class="skill-footer">
        <a href="${BASE}/">← All regions</a>
        <span>© FinchContext</span>
      </footer>
    </main>
  </body>
</html>
`;
}

// llms.txt — a plain-Markdown map of the skill library for LLMs / answer
// engines (https://llmstxt.org). Auto-generated so it never drifts.
function llmsTxt(groups) {
  const total = groups.reduce((n, g) => n + g.skills.length, 0);
  const totalAgents = groups.reduce((n, g) => n + (g.agents?.length || 0), 0);
  const sections = groups
    .map((g) => {
      const skillLines = g.skills
        .map((s) => `- [${s.h1 || s.name}](${BASE}/${s.htmlPath}): ${mdToText(s.description)}`)
        .join("\n");
      const agentLines = (g.agents || [])
        .map((a) => `- [${a.h1 || a.name}](${BASE}/${a.htmlPath}): ${mdToText(a.description)}`)
        .join("\n");
      return `## ${g.regionName}\n\n` + skillLines + (agentLines ? "\n" + agentLines : "");
    })
    .join("\n\n");

  return `# FinchContext Skills

> ${total} ready-to-use regulatory, tax and e-invoicing skills — plus ${totalAgents} multi-step agents that chain them into complete compliance workflows — across ${groups.length} regions. Each skill converts ordinary invoice, payroll or return data into the exact structured file (XML/JSON/EDI) a country's tax authority or e-invoicing system requires. Skills and agents run inside the user's own Claude or ChatGPT, so source data never leaves their control.

- [All skills (index)](${BASE}/)
- [FinchContext home](${SITE}/)
- [For business / custom skills](${SITE}/business)

${sections}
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
    const h1 = extractH1(md) || skill.name;
    const steps = extractSteps(md);

    const html = pageTemplate({
      title: skill.name,
      description: skill.description,
      keywords: (skill.tags || []).join(", "),
      canonical,
      region: manifest.region,
      regionName,
      bodyHtml,
      source: jsString(md),
      h1,
      steps,
      uuid: skill.uuid,
    });

    const outFile = join(OUT, htmlPath);
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, html);
    pageCount += 1;

    groupSkills.push({ ...skill, htmlPath, h1 });
    sitemapUrls.push({ loc: canonical, priority: "0.6" });
  }

  // Render an indexable HTML page for each pre-built agent (from agents.json),
  // so search engines and answer engines can discover the regional agents the
  // same way they discover skills.
  const groupAgents = [];
  let agentsManifest = null;
  try {
    agentsManifest = JSON.parse(readFileSync(join(region, "agents.json"), "utf8"));
  } catch {
    agentsManifest = null;
  }
  for (const a of agentsManifest?.agents || []) {
    let md;
    try {
      md = readFileSync(join(region, a.doc), "utf8");
    } catch {
      continue;
    }
    const bodyHtml = marked.parse(md);
    const htmlPath = `${region}/agents/${a.process}.html`;
    const canonical = `${BASE}/${htmlPath}`;
    const h1 = extractH1(md) || a.name;
    const steps = extractAgentSteps(md);
    const keywords = [
      manifest.region,
      regionName.toLowerCase(),
      a.process.replace(/-/g, " "),
      "ai agent",
      "compliance automation",
      "multi-step workflow",
    ].join(", ");

    const html = pageTemplate({
      title: a.name,
      description: a.description,
      keywords,
      canonical,
      region: manifest.region,
      regionName,
      bodyHtml,
      source: jsString(md),
      h1,
      steps,
      copyLabel: "Copy Agent",
    });

    const outFile = join(OUT, htmlPath);
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, html);
    pageCount += 1;

    groupAgents.push({ ...a, htmlPath, h1 });
    sitemapUrls.push({ loc: canonical, priority: "0.6" });
  }

  groups.push({ region, regionName, skills: groupSkills, agents: groupAgents });
}

// One regional landing page per region (dist/<region>/index.html), plus the
// main index that links out to them.
for (const group of groups) {
  writeFileSync(join(OUT, group.region, "index.html"), regionTemplate(group));
  sitemapUrls.push({ loc: `${BASE}/${group.region}/`, priority: "0.65" });
}

writeFileSync(join(OUT, "index.html"), indexTemplate(groups));
writeFileSync(join(OUT, "sitemap.xml"), sitemapXml(sitemapUrls));
writeFileSync(join(OUT, "llms.txt"), llmsTxt(groups));
copyFileSync("skill.css", join(OUT, "skill.css"));

const agentPageCount = groups.reduce((n, g) => n + (g.agents?.length || 0), 0);
console.log(`Generated ${pageCount} page(s) (incl. ${agentPageCount} agent page(s)) across ${groups.length} region(s) into ${OUT}/`);
console.log(`Index: ${OUT}/index.html  Sitemap: ${OUT}/sitemap.xml (${sitemapUrls.length} URLs)`);
