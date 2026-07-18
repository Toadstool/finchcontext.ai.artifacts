// Layer 1 — build output. The site is built up front by global-setup.mjs
// (Vitest globalSetup), so these tests assert against the already-generated
// dist/: the emitted artifacts, the per-page SEO/JSON-LD payload, and the
// llms.txt map. The library is category-first: a skill's page lives at
// /ai-artifacts/<category>/<skill>.html (region is metadata), an agent's at
// /ai-artifacts/<primary-category>/agents/<region>-<process>.html.
import { describe, it, expect, beforeAll } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, allSkills, allAgents, categoryDirs } from "../lib/skills.mjs";

const out = join(ROOT, "dist");

// Must mirror build.mjs (SITE + "/ai-artifacts"). Used to assert canonical URLs.
const SITE = "https://finchcontext.com";
const BASE = `${SITE}/ai-artifacts`;

// The root-relative HTML path for a skill (its `file` with .md → .html).
const htmlOf = (s) => s.file.replace(/\.md$/, ".html");

// Same HTML-attribute escaping build.mjs applies (esc()), so tests can compare
// meta content against the raw manifest values.
function esc(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Same SERP-length clamp build.mjs applies to the <meta name="description"> and
// og:description tags (metaDescription()), so tests compare against the trimmed
// value rather than the full manifest description.
function metaDescription(text, max = 160) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/\s+\S*$/, "").trim() + "…";
}

// Pull the JSON-LD graph out of a built page.
function jsonLd(html) {
  const m = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
  if (!m) return null;
  return JSON.parse(m[1]);
}

// Recover the exact markdown embedded as `window.__SKILL_SOURCE__ = "<json>";`.
// Returns the parsed string, or null if the assignment isn't present/parseable.
function embeddedSource(html) {
  const m = html.match(/__SKILL_SOURCE__\s*=\s*("(?:\\.|[^"\\])*")\s*;/);
  if (!m) return null;
  return JSON.parse(m[1]);
}

beforeAll(() => {
  // Guard against running without the global build step.
  if (!existsSync(join(out, "index.html"))) {
    throw new Error(
      "dist/ not found — the build should run first via globalSetup (tests/lib/global-setup.mjs)."
    );
  }
});

describe("static site build", () => {
  it("emits the top-level artifacts", () => {
    for (const f of ["index.html", "sitemap.xml", "llms.txt", "skill.css", ".htaccess", "catalog.json"]) {
      expect(existsSync(join(out, f)), f).toBe(true);
    }
  });

  it("emits a single combined catalog.json with lean skill + agent records", () => {
    const catalog = JSON.parse(readFileSync(join(out, "catalog.json"), "utf8"));
    // One file holds every skill and every agent (what the web app fetches once).
    expect(catalog.skills.length).toBe(allSkills().length);
    expect(catalog.agents.length).toBe(allAgents().length);
    // Only the fields the web UI reads — nothing heavier.
    const skillKeys = new Set(["uuid", "name", "description", "tags", "file", "region"]);
    const agentKeys = new Set(["uuid", "name", "description", "region", "process", "categorySlugs", "doc", "skillStepCount"]);
    for (const s of catalog.skills)
      expect(Object.keys(s).every((k) => skillKeys.has(k)), `skill ${s.uuid} keys`).toBe(true);
    for (const a of catalog.agents)
      expect(Object.keys(a).every((k) => agentKeys.has(k)), `agent ${a.uuid} keys`).toBe(true);
    // Minified (no pretty-print) to keep the initial fetch small.
    const raw = readFileSync(join(out, "catalog.json"), "utf8");
    expect(raw.includes('\n  "')).toBe(false);
  });

  it("ships .htaccess rules that redirect unknown URLs to the library home", () => {
    const htaccess = readFileSync(join(out, ".htaccess"), "utf8");
    // Real files/directories are served as-is…
    expect(htaccess).toMatch(/RewriteCond\s+%\{REQUEST_FILENAME\}\s+-f/);
    expect(htaccess).toMatch(/RewriteCond\s+%\{REQUEST_FILENAME\}\s+-d/);
    // …and everything else is redirected to the /ai-artifacts/ home.
    expect(htaccess).toMatch(/RewriteRule\s+\^\s+\/ai-artifacts\/\s+\[R=302,L\]/);
    expect(htaccess).toMatch(/ErrorDocument\s+404\s+\/ai-artifacts\/index\.html/);
  });

  it("injects the region→category 301 redirects for old region-first URLs", () => {
    const htaccess = readFileSync(join(out, ".htaccess"), "utf8");
    // The generic region-strip rule (drops the leading region segment), and the
    // region alternation includes a known region.
    expect(htaccess).toContain("/(.+\\.html)$ /ai-artifacts/$2 [R=301,L]");
    expect(htaccess).toMatch(/RewriteRule \^\(argentina\|[a-z|-]*us\)/);
    // One explicit rule per agent (its new path can't be derived by stripping).
    for (const a of allAgents()) {
      const rule = `RewriteRule ^${a.region}/agents/${a.process}\\.html$ /ai-artifacts/${a.htmlPath} [R=301,L]`;
      expect(htaccess, `${a.region}/${a.process}`).toContain(rule);
    }
  });

  it("emits an HTML page for every skill", () => {
    const missing = allSkills()
      .map((s) => htmlOf(s))
      .filter((p) => !existsSync(join(out, p)));
    expect(missing).toEqual([]);
  });

  it("emits an HTML page for every agent", () => {
    const missing = allAgents()
      .map((a) => a.htmlPath)
      .filter((p) => !existsSync(join(out, p)));
    expect(missing).toEqual([]);
  });

  it("lists every skill in the sitemap", () => {
    const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
    const missing = allSkills()
      .map((s) => htmlOf(s))
      .filter((p) => !sitemap.includes(p));
    expect(missing).toEqual([]);
  });

  it("copies each category's raw skills.json + .md alongside the HTML (web app fetches them at runtime)", () => {
    // build.mjs copies the category folder verbatim before rendering; if that
    // ever regresses the live site can render a page but fail to load the source.
    const missing = [];
    for (const category of categoryDirs()) {
      if (!existsSync(join(out, category, "skills.json"))) missing.push(`${category}/skills.json`);
    }
    for (const s of allSkills()) {
      if (!existsSync(join(out, s.file))) missing.push(s.relPath);
    }
    expect(missing).toEqual([]);
  });
});

describe("index page", () => {
  const html = () => readFileSync(join(out, "index.html"), "utf8");

  it("links to every category's page", () => {
    const idx = html();
    const missing = categoryDirs().filter(
      (category) => !idx.includes(`href="${BASE}/${category}/"`)
    );
    expect(missing).toEqual([]);
  });

  it("does not link to individual skill pages (those live on the category pages)", () => {
    const idx = html();
    const leaked = allSkills()
      .filter((s) => idx.includes(`${BASE}/${htmlOf(s)}`))
      .map((s) => s.relPath);
    expect(leaked).toEqual([]);
  });

  it("carries canonical, title and description meta", () => {
    const idx = html();
    expect(/<link rel="canonical" href="[^"]+"/.test(idx)).toBe(true);
    expect(/<title>[^<]+<\/title>/.test(idx)).toBe(true);
    expect(/<meta name="description" content="[^"]+"/.test(idx)).toBe(true);
  });
});

describe("category pages", () => {
  const pageFor = (category) => join(out, category, "index.html");

  it("emits an index page for every category", () => {
    const missing = categoryDirs().filter((category) => !existsSync(pageFor(category)));
    expect(missing).toEqual([]);
  });

  it("each category page links to every one of its skills", () => {
    const offenders = [];
    for (const category of categoryDirs()) {
      const html = readFileSync(pageFor(category), "utf8");
      for (const s of allSkills().filter((s) => s.category === category)) {
        const href = `href="${BASE}/${htmlOf(s)}"`;
        if (!html.includes(href)) offenders.push(s.relPath);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("carries canonical/title/description meta with canonical pointing at the category URL", () => {
    const offenders = [];
    for (const category of categoryDirs()) {
      const html = readFileSync(pageFor(category), "utf8");
      if (!html.includes(`<link rel="canonical" href="${BASE}/${category}/" />`))
        offenders.push(`${category}: canonical`);
      if (!/<title>[^<]+<\/title>/.test(html)) offenders.push(`${category}: title`);
      if (!/<meta name="description" content="[^"]+"/.test(html))
        offenders.push(`${category}: description`);
    }
    expect(offenders).toEqual([]);
  });
});

describe("per-page SEO payload", () => {
  const pageFor = (s) => join(out, htmlOf(s));

  it("every page carries canonical, title, description and the copy source", () => {
    const offenders = [];
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      const ok =
        /<link rel="canonical" href="[^"]+"/.test(html) &&
        /<title>[^<]+<\/title>/.test(html) &&
        /<meta name="description" content="[^"]*"/.test(html) &&
        /window\.__SKILL_SOURCE__\s*=/.test(html);
      if (!ok) offenders.push(s.relPath);
    }
    expect(offenders).toEqual([]);
  });

  it("canonical/og:url point at the page's own correct URL", () => {
    const offenders = [];
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      const want = `${BASE}/${htmlOf(s)}`;
      if (!html.includes(`<link rel="canonical" href="${want}" />`))
        offenders.push(`${s.relPath}: canonical`);
      if (!html.includes(`<meta property="og:url" content="${want}" />`))
        offenders.push(`${s.relPath}: og:url`);
    }
    expect(offenders).toEqual([]);
  });

  it("description and keywords meta reflect the manifest description + tags", () => {
    const offenders = [];
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      if (!html.includes(`<meta name="description" content="${esc(metaDescription(s.description))}" />`))
        offenders.push(`${s.relPath}: description`);
      const keywords = esc((s.tags || []).join(", "));
      if (!html.includes(`<meta name="keywords" content="${keywords}" />`))
        offenders.push(`${s.relPath}: keywords`);
    }
    expect(offenders).toEqual([]);
  });

  it("og:title carries the skill name", () => {
    const offenders = [];
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      if (!html.includes(`<meta property="og:title" content="${esc(s.name)}" />`))
        offenders.push(s.relPath);
    }
    expect(offenders).toEqual([]);
  });

  it("labels the copy button per page type: 'Copy & use skill' on skills, 'Copy & use agent' on agents", () => {
    const offenders = [];
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      if (!html.includes('id="copy-btn">Copy &amp; use skill<'))
        offenders.push(`${s.relPath}: expected 'Copy & use skill'`);
    }
    for (const a of allAgents()) {
      const html = readFileSync(join(out, a.htmlPath), "utf8");
      if (!html.includes('id="copy-btn">Copy &amp; use agent<'))
        offenders.push(`${a.htmlPath}: expected 'Copy & use agent'`);
    }
    expect(offenders).toEqual([]);
  });

  it("opens every page with a three-part SEO hero: category, name, then how to use it", () => {
    const offenders = [];
    // The hero must appear before the copy action so the page starts with it.
    const heroBeforeActions = (html) => {
      const i = html.indexOf('class="skill-hero"');
      const a = html.indexOf('class="skill-actions"');
      return i !== -1 && a !== -1 && i < a;
    };
    // The parts must appear in order: category title → name → how.
    const partsInOrder = (html) => {
      const cat = html.indexOf('class="skill-hero__title"');
      const name = html.indexOf('class="skill-hero__name"');
      const how = html.indexOf('class="skill-hero__how"');
      return cat !== -1 && name !== -1 && how !== -1 && cat < name && name < how;
    };
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      if (!heroBeforeActions(html)) offenders.push(`${s.relPath}: hero missing/misplaced`);
      if (!partsInOrder(html)) offenders.push(`${s.relPath}: hero parts out of order`);
      if (!html.includes("AI Skill for "))
        offenders.push(`${s.relPath}: expected 'AI Skill for <category>' header`);
      if (!html.includes("How to use it"))
        offenders.push(`${s.relPath}: expected 'How to use it'`);
    }
    for (const a of allAgents()) {
      const html = readFileSync(join(out, a.htmlPath), "utf8");
      if (!heroBeforeActions(html)) offenders.push(`${a.htmlPath}: hero missing/misplaced`);
      if (!partsInOrder(html)) offenders.push(`${a.htmlPath}: hero parts out of order`);
      if (!html.includes("AI Agent for "))
        offenders.push(`${a.htmlPath}: expected 'AI Agent for <category>' header`);
      if (!html.includes("How to use it"))
        offenders.push(`${a.htmlPath}: expected 'How to use it'`);
    }
    expect(offenders).toEqual([]);
  });

  it("the brand and breadcrumb 'Home' links carry the region into the app", () => {
    // The SPA picks the active market from the locale URL prefix, so the "Home"
    // links must carry it (e.g. /en-be) — region is still metadata, driving the
    // market a skill page links into. The brand logo and the breadcrumb "Home"
    // link must therefore encode the exact same prefix.
    const prefixOf = (re, html) => {
      const m = html.match(re);
      return m ? m[1] ?? "" : null;
    };
    const offenders = [];
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      const brand = prefixOf(
        /class="header__logo" href="https:\/\/finchcontext\.com(\/[a-z-]+)?\/"/,
        html
      );
      const home = prefixOf(
        /<a href="https:\/\/finchcontext\.com(\/[a-z-]+)?\/">Home<\/a>/,
        html
      );
      if (brand !== home) {
        offenders.push(`${s.relPath}: home=${home} brand=${brand}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("gives skills and agents the same category-first breadcrumb: Home › <category> › <name>", () => {
    const offenders = [];
    // Both page types go straight from Home into their own category page — where
    // the category's skills and agents are listed together — before the item
    // name. There is no intermediate "Skills" library-index crumb (the full
    // category index lives at /ai-artifacts/ and is reached from the header nav,
    // not the breadcrumb). The retired standalone SPA agents gallery
    // (…/agents, …/agents/<slug>) must no longer be linked from anywhere.
    const checkCategoryFirst = (html, id) => {
      if (html.includes(`<a href="${BASE}/">Skills</a>`))
        offenders.push(`${id}: breadcrumb must not carry the 'Skills' library-index crumb`);
      // The category crumb links to /ai-artifacts/<category>/ (its own listing).
      if (!/<a href="https:\/\/finchcontext\.com\/ai-artifacts\/[a-z0-9-]+\/">/.test(html))
        offenders.push(`${id}: expected a category-page breadcrumb link`);
      // The retired SPA gallery form is finchcontext.com[/en-<region>]/agents…;
      // the static agent page's own …/ai-artifacts/<cat>/agents/… path is fine.
      if (/finchcontext\.com(\/en-[a-z-]+)?\/agents(\/|")/.test(html))
        offenders.push(`${id}: must not link to the retired SPA agents gallery`);
    };
    for (const s of allSkills()) {
      checkCategoryFirst(readFileSync(pageFor(s), "utf8"), s.relPath);
    }
    for (const a of allAgents()) {
      checkCategoryFirst(readFileSync(join(out, a.htmlPath), "utf8"), a.htmlPath);
    }
    expect(offenders).toEqual([]);
  });

  it("the region-aware app links open the English UI with the right market (/en-<region>)", () => {
    // e.g. a Slovak skill page must link Home to /en-slovakia so the web app
    // opens in English with the Slovakia market selected (not the dropped /sk-sk
    // locale, and not the region's own language).
    const slovak = allSkills().find((s) => s.region === "slovakia");
    expect(slovak, "expected at least one slovakia skill").toBeTruthy();
    const html = readFileSync(pageFor(slovak), "utf8");
    expect(html).toContain('href="https://finchcontext.com/en-slovakia/">Home</a>');
    expect(html).toContain(
      'class="header__logo" href="https://finchcontext.com/en-slovakia/"'
    );
  });

  it("embeds the exact skill markdown as copy source, safely escaped", () => {
    // The source is inlined into a <script>; build.mjs escapes "<" to "\\u003c"
    // so a "</script>" inside a skill can't break out of the tag. We assert (a)
    // the embedded value round-trips to the original markdown byte-for-byte, and
    // (b) the page has exactly the three expected </script> closers (JSON-LD +
    // the inline copy script + the feedback-widget script) — a breakout would
    // change that count.
    const offenders = [];
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      const md = readFileSync(s.absPath, "utf8");
      const source = embeddedSource(html);
      if (source !== md) offenders.push(`${s.relPath}: source does not round-trip`);
      const closers = (html.match(/<\/script>/g) || []).length;
      if (closers !== 3) offenders.push(`${s.relPath}: ${closers} </script> tags (expected 3)`);
    }
    expect(offenders).toEqual([]);
  });

  it("every page embeds a valid schema.org JSON-LD graph (TechArticle + FAQPage)", () => {
    const offenders = [];
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      let ld;
      try {
        ld = jsonLd(html);
      } catch (e) {
        offenders.push(`${s.relPath}: JSON-LD did not parse (${e.message})`);
        continue;
      }
      const types = Array.isArray(ld?.["@graph"]) ? ld["@graph"].map((n) => n["@type"]) : [];
      if (ld?.["@context"] !== "https://schema.org")
        offenders.push(`${s.relPath}: bad @context`);
      else if (!types.includes("TechArticle") || !types.includes("FAQPage"))
        offenders.push(`${s.relPath}: graph types ${JSON.stringify(types)}`);
    }
    expect(offenders).toEqual([]);
  });

  it("every page's HowTo carries ordered steps and the FAQ has its 4 questions", () => {
    const offenders = [];
    for (const s of allSkills()) {
      const ld = jsonLd(readFileSync(pageFor(s), "utf8"));
      const graph = Array.isArray(ld?.["@graph"]) ? ld["@graph"] : [];
      const howTo = graph.find((n) => n["@type"] === "HowTo");
      const faq = graph.find((n) => n["@type"] === "FAQPage");
      // Every converter skill has "##" sections beyond "## Skill:", so the build
      // always emits a HowTo with at least one positioned step.
      if (!howTo) {
        offenders.push(`${s.relPath}: no HowTo`);
      } else if (!Array.isArray(howTo.step) || howTo.step.length === 0) {
        offenders.push(`${s.relPath}: HowTo has no steps`);
      } else if (howTo.step.some((st, i) => st.position !== i + 1 || !st.name)) {
        offenders.push(`${s.relPath}: HowTo steps mis-numbered or unnamed`);
      }
      if (!faq || !Array.isArray(faq.mainEntity) || faq.mainEntity.length !== 4)
        offenders.push(`${s.relPath}: FAQ does not have 4 questions`);
    }
    expect(offenders).toEqual([]);
  });

  it("JSON-LD node @ids are anchored to the page's canonical URL", () => {
    const offenders = [];
    for (const s of allSkills()) {
      const canonical = `${BASE}/${htmlOf(s)}`;
      const ld = jsonLd(readFileSync(pageFor(s), "utf8"));
      const graph = Array.isArray(ld?.["@graph"]) ? ld["@graph"] : [];
      for (const node of graph) {
        if (node["@id"] && !node["@id"].startsWith(`${canonical}#`))
          offenders.push(`${s.relPath}: ${node["@type"]} @id=${node["@id"]}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe("category hub links & breadcrumb structured data", () => {
  const pageFor = (s) => join(out, htmlOf(s));
  const graphOf = (html) => jsonLd(html)?.["@graph"] || [];
  const nodeOf = (html, type) => graphOf(html).find((n) => n["@type"] === type);

  it("every skill page carries a BreadcrumbList ending at the skill name/canonical", () => {
    const offenders = [];
    for (const s of allSkills()) {
      const canonical = `${BASE}/${htmlOf(s)}`;
      const bc = nodeOf(readFileSync(pageFor(s), "utf8"), "BreadcrumbList");
      if (!bc) { offenders.push(`${s.relPath}: no BreadcrumbList`); continue; }
      const items = bc.itemListElement || [];
      const last = items[items.length - 1];
      if (last?.name !== s.name || last?.item !== canonical)
        offenders.push(`${s.relPath}: last crumb ${JSON.stringify([last?.name, last?.item])}`);
      if (items.some((el, i) => el.position !== i + 1))
        offenders.push(`${s.relPath}: crumb positions not sequential`);
    }
    expect(offenders).toEqual([]);
  });

  it("every skill page links back to its own category page in the crumb and BreadcrumbList", () => {
    const offenders = [];
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      // The library's own category page — where this skill's siblings live — is
      // always generated at /ai-artifacts/<category>/, so every skill page must offer
      // a "back to category" step to it.
      const catPage = `${BASE}/${s.category}/`;
      // Visible breadcrumb crumb links to the category page…
      if (!html.includes(`<a href="${catPage}">`))
        offenders.push(`${s.relPath}: visible category crumb missing → ${catPage}`);
      // …and the BreadcrumbList lists it, right before the final skill crumb.
      const bc = nodeOf(html, "BreadcrumbList");
      const items = bc?.itemListElement || [];
      const secondToLast = items[items.length - 2];
      if (secondToLast?.item !== catPage)
        offenders.push(`${s.relPath}: category page not the parent crumb → ${secondToLast?.item}`);
    }
    expect(offenders).toEqual([]);
  });

  it("mapped skills still expose the SPA category hub as the SoftwareApplication isPartOf collection", () => {
    const offenders = [];
    let linked = 0;
    for (const s of allSkills()) {
      const html = readFileSync(pageFor(s), "utf8");
      // The hub is the SoftwareApplication's isPartOf.url — the clean, root-level
      // SPA category page URL (/<slug>), e.g. https://finchcontext.com/vat. This
      // is an SEO "collection this belongs to" signal, separate from the
      // breadcrumb's parent (the library's own /ai-artifacts/<category>/ page).
      const app = nodeOf(html, "SoftwareApplication");
      const hub = app?.isPartOf?.url;
      if (!hub) continue; // unmapped folder slug → no hub, nothing to assert
      linked += 1;
      // The hub is a clean root-level /<slug> URL, not the old /ai-skills/ path.
      if (!/^https:\/\/finchcontext\.com\/[a-z-]+$/.test(hub))
        offenders.push(`${s.relPath}: hub not a clean /<slug> URL → ${hub}`);
    }
    expect(offenders).toEqual([]);
    expect(linked).toBeGreaterThan(0); // the mapping actually links real skills
  });

  it("agent pages carry a BreadcrumbList (ending at the agent name) and no category-hub link", () => {
    const offenders = [];
    for (const a of allAgents()) {
      const html = readFileSync(join(out, a.htmlPath), "utf8");
      // An agent spans several categories, so its page links to no category hub:
      // the SoftwareApplication carries no isPartOf CollectionPage.
      const app = nodeOf(html, "SoftwareApplication");
      if (app?.isPartOf)
        offenders.push(`${a.htmlPath}: unexpected category-hub isPartOf (agents span categories)`);
      const bc = nodeOf(html, "BreadcrumbList");
      if (!bc) { offenders.push(`${a.htmlPath}: no BreadcrumbList`); continue; }
      const items = bc.itemListElement || [];
      if (items[items.length - 1]?.name !== a.name)
        offenders.push(`${a.htmlPath}: last crumb ≠ agent name`);
    }
    expect(offenders).toEqual([]);
  });
});

describe("sitemap.xml", () => {
  const sitemap = () => readFileSync(join(out, "sitemap.xml"), "utf8");

  it("is a well-formed urlset with an XML declaration", () => {
    const xml = sitemap();
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml.trimEnd().endsWith("</urlset>")).toBe(true);
    // Balanced <url> entries.
    const open = (xml.match(/<url>/g) || []).length;
    const close = (xml.match(/<\/url>/g) || []).length;
    expect(open).toBe(close);
  });

  it("includes the skills index, one entry per category, one per skill, and one per agent, each with lastmod & priority", () => {
    const xml = sitemap();
    // index (1) + one category page per category + one page per skill + one per agent.
    const total = 1 + categoryDirs().length + allSkills().length + allAgents().length;
    expect(xml).toContain(`<loc>${BASE}/</loc>`);
    for (const category of categoryDirs()) {
      expect(xml).toContain(`<loc>${BASE}/${category}/</loc>`);
    }
    for (const a of allAgents()) {
      expect(xml).toContain(`<loc>${BASE}/${a.htmlPath}</loc>`);
    }
    expect((xml.match(/<loc>/g) || []).length).toBe(total);
    expect((xml.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g) || []).length).toBe(total);
    expect((xml.match(/<priority>[\d.]+<\/priority>/g) || []).length).toBe(total);
  });
});

describe("llms.txt map", () => {
  it("has the header, a section per category, and a bullet per skill and per agent", () => {
    const txt = readFileSync(join(out, "llms.txt"), "utf8");
    expect(txt.startsWith("# FinchContext Skills")).toBe(true);

    // one "## <Category>" heading per category; one "- [name](url): desc" bullet
    // per skill and per agent (the header nav bullets have no ": description").
    const headings = (txt.match(/^## .+$/gm) || []).length;
    const bullets = (txt.match(/^- \[.+\]\([^)]*\): .+$/gm) || []).length;
    expect(headings).toBe(categoryDirs().length);
    expect(bullets).toBe(allSkills().length + allAgents().length);
  });

  it("carries the intro blockquote and the three nav links", () => {
    const txt = readFileSync(join(out, "llms.txt"), "utf8");
    expect(/^> .+/m.test(txt)).toBe(true);
    expect(txt).toContain(`- [All skills (index)](${BASE}/)`);
    expect(txt).toContain(`- [FinchContext home](${SITE}/)`);
    expect(txt).toContain(`- [For business / custom skills](${SITE}/business)`);
  });
});

describe("template/JSON-LD shape regression (snapshot)", () => {
  it("the MTD VAT page exposes the expected graph shape", () => {
    const html = readFileSync(
      join(out, "indirect-tax-trade", "skills", "build-mtd-vat-return-json.html"),
      "utf8"
    );
    const ld = jsonLd(html);
    const graph = ld["@graph"];
    const howTo = graph.find((n) => n["@type"] === "HowTo");
    const shape = {
      context: ld["@context"],
      types: graph.map((n) => n["@type"]),
      howToHasSteps: (howTo?.step?.length ?? 0) > 0,
    };
    expect(shape).toMatchInlineSnapshot(`
      {
        "context": "https://schema.org",
        "howToHasSteps": true,
        "types": [
          "TechArticle",
          "SoftwareApplication",
          "BreadcrumbList",
          "HowTo",
          "FAQPage",
        ],
      }
    `);
  });
});
