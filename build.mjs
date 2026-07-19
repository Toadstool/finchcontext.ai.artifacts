import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, statSync, copyFileSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { createHash } from "node:crypto";
import { marked } from "marked";

const SITE = "https://finchcontext.com";
const BASE = `${SITE}/ai-artifacts`;
const OUT = "dist";
const TODAY = new Date().toISOString().slice(0, 10);

// Cache-busting version for the stylesheet. The file name (skill.css) is stable,
// so without a version query a browser/CDN keeps serving a cached copy after a
// deploy — which leaves the new HTML (e.g. the .header / .site-footer markup)
// styled by an old stylesheet that lacks those rules. A short content hash makes
// the URL change whenever the CSS changes, forcing a fresh fetch. Mirrors the web
// app's asset versioning (favicon.ico?v=3).
const CSS_VERSION = createHash("sha256").update(readFileSync("skill.css")).digest("hex").slice(0, 8);
const CSS_HREF = `${BASE}/skill.css?v=${CSS_VERSION}`;

// Feedback widget script, cache-busted the same way as the stylesheet.
// Fingerprint the filename itself (feedback.<hash>.js) rather than appending a
// ?v= query. The FTP host serves assets from a path-keyed cache that ignores
// query strings, so a query-busted feedback.js can be shadowed by a stale copy
// after deploy — the same failure that left the widget unstyled. A content hash
// in the filename changes the path whenever the script changes, guaranteeing
// browsers fetch the current version.
const FEEDBACK_JS_VERSION = createHash("sha256").update(readFileSync("feedback.js")).digest("hex").slice(0, 8);
const FEEDBACK_JS_NAME = `feedback.${FEEDBACK_JS_VERSION}.js`;
const FEEDBACK_JS_HREF = `${BASE}/${FEEDBACK_JS_NAME}`;

// EmailJS configuration for the feedback widget. These are the same public
// client-side keys the web app ships (see finchcontext.web/.env — VITE_* vars,
// which Vite inlines into the browser bundle), so the static skill/agent pages
// deliver feedback through the identical EmailJS service and business template.
// They are public by design; overridable via env for other deployments.
const EMAILJS_SERVICE_ID = process.env.VITE_EMAILJS_SERVICE_ID || "service_qaakndi";
const EMAILJS_TEMPLATE_ID = process.env.VITE_EMAILJS_BUSINESS_TEMPLATE_ID || "template_dwpx3c8";
const EMAILJS_PUBLIC_KEY = process.env.VITE_EMAILJS_PUBLIC_KEY || "Rr68cHDtkGNKxB07g";
const CONTACT_EMAIL = process.env.VITE_CONTACT_EMAIL || "finch.krk@gmail.com";

// Regions that map to a selectable market in the web app. Mirrors ALL_REGIONS
// (including the cross-border "universal") in the finchcontext.web repo; keep in
// sync. The market is the region slug itself.
const APP_MARKET_REGIONS = new Set([
  "universal",
  "poland", "us", "uk", "germany", "france", "japan", "uae", "czech", "slovakia",
  "hungary", "india", "brazil", "mexico", "italy", "spain", "china", "korea",
  "indonesia", "saudi-arabia", "turkey", "australia", "canada", "argentina",
  "south-africa", "european-union", "romania", "belgium", "portugal", "greece",
  "netherlands", "malaysia", "singapore", "switzerland", "taiwan", "sweden",
  "ireland", "thailand", "norway", "israel",
]);

// The web-app URL prefix for a region: /en-<region>, or "" when the region maps
// to no selectable market (an unknown slug). Skill pages link into the app in
// English (the app reads the market from this prefix — see parseLocaleRegion /
// resolveRegionOnLoad in finchcontext.web), so the user lands on the English UI
// with the right market already selected. "universal" is a selectable market too
// (/en-universal → the cross-border library), so universal skill pages carry it.
function appPrefix(region) {
  return APP_MARKET_REGIONS.has(region) ? `/en-${region}` : "";
}

// Region-aware "Home" link into the web app (SPA): pointing the brand and
// breadcrumb "Home" links at /<lang>-<region> makes the home page open with that
// market already selected. Regions with no single market fall back to the
// unprefixed home, which shows the full library.
function appHome(region) {
  return `${SITE}${appPrefix(region)}/`;
}

// The site header — identical markup/styling to the web app's <Header> (logo +
// primary nav). Rendered on every static skills page so the whole site shares
// one header. Mirrors the web app's <Header> nav exactly (Home / Case Studies /
// Contact / Blog): the links carry the region prefix into the SPA so navigating
// in keeps the active market (e.g. /en-poland/blog).
function siteHeader(region) {
  const base = `${SITE}${appPrefix(region)}`;
  return `    <header class="header">
      <div class="header__inner">
        <a class="header__logo" href="${esc(appHome(region))}">
          <img src="${SITE}/finch-logo.png" alt="" height="52" class="header__logo-img" aria-hidden="true" />
          <span class="header__logo-text">
            <span class="header__logo-name">Finch</span>
            <span class="header__logo-sub">context</span>
          </span>
        </a>
        <nav class="header__nav" aria-label="Main navigation">
          <a class="header__link" href="${esc(appHome(region))}">Home</a>
          <a class="header__link" href="${esc(base)}/case-studies">Case Studies</a>
          <a class="header__link" href="${esc(base)}/business">Contact</a>
          <a class="header__link" href="${esc(base)}/blog">Blog</a>
        </nav>
      </div>
    </header>`;
}

// The site footer — legal links, shared across every static page. The language
// picker that used to live here was removed when the web app deprecated its
// language switcher; the legal links carry the region prefix like the header nav.
function siteFooter(region) {
  const base = `${SITE}${appPrefix(region)}`;
  return `    <footer class="site-footer">
      <div class="site-footer__inner">
        <nav class="site-footer__legal" aria-label="Legal">
          <a class="site-footer__link" href="${esc(base)}/privacy">Privacy Policy</a>
          <a class="site-footer__link" href="${esc(base)}/terms">Terms</a>
          <a class="site-footer__link" href="${esc(base)}/refund">Refunds</a>
          <a class="site-footer__link" href="${esc(base)}/imprint">Legal Notice</a>
        </nav>
      </div>
    </footer>
${feedbackWidget()}`;
}

// Self-contained styles for the feedback widget, inlined into every page next
// to the widget markup. Kept independent of skill.css (with literal colours, not
// CSS variables) on purpose: the stylesheet is cache-busted by a filename query
// (skill.css?v=hash), but the FTP host serves it from a path-keyed cache that
// ignores the query string, so a freshly deployed skill.css can be shadowed by a
// stale copy — which would leave this widget unstyled. Shipping its CSS with the
// (always-fresh) HTML makes the widget render correctly regardless of that.
function feedbackStyles() {
  return `    <style>
      .feedback-widget { position: fixed; right: 1.25rem; bottom: 1.25rem; z-index: 999; }
      .feedback-widget [hidden] { display: none !important; }
      .feedback-widget__fab { display: inline-flex; align-items: center; gap: 0.5rem; border: none; border-radius: 999px; padding: 0.7rem 1.2rem; background: linear-gradient(135deg, #2ecac4 0%, #ff8c6b 100%); color: #fff; font: inherit; font-weight: 600; cursor: pointer; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1); transition: transform 0.12s ease, box-shadow 0.12s ease; }
      .feedback-widget__fab:hover { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(0, 0, 0, 0.16); }
      .feedback-widget__fab svg { width: 20px; height: 20px; flex-shrink: 0; }
      .feedback-widget__panel { width: min(360px, calc(100vw - 2.5rem)); background: #fff; border-radius: 16px; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.18); border: 1px solid #d8ecea; overflow: hidden; }
      .feedback-widget__header { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 1rem 1.1rem; background: linear-gradient(135deg, #2ecac4 0%, #ff8c6b 100%); color: #fff; }
      .feedback-widget__title { margin: 0; font-size: 1.05rem; font-weight: 700; }
      .feedback-widget__close { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border: none; border-radius: 50%; background: rgba(255, 255, 255, 0.18); color: #fff; cursor: pointer; transition: background 0.12s ease; }
      .feedback-widget__close:hover { background: rgba(255, 255, 255, 0.32); }
      .feedback-widget__close svg { width: 18px; height: 18px; }
      .feedback-widget__body, .feedback-widget__success { padding: 1.1rem; }
      .feedback-widget__sub { margin: 0 0 0.9rem; font-size: 0.88rem; line-height: 1.5; color: #3a5e5c; }
      .feedback-widget__label { display: block; margin-bottom: 0.35rem; font-size: 0.82rem; font-weight: 600; color: #0d2e2c; }
      .feedback-widget__textarea, .feedback-widget__input { width: 100%; border: 1px solid #d8ecea; border-radius: 10px; padding: 0.65rem 0.8rem; font: inherit; font-size: 0.9rem; color: #0d2e2c; background: #f2fafa; resize: vertical; transition: border-color 0.12s ease, box-shadow 0.12s ease; }
      .feedback-widget__textarea { margin-bottom: 0.9rem; }
      .feedback-widget__input { margin-bottom: 1rem; }
      .feedback-widget__textarea:focus, .feedback-widget__input:focus { outline: none; border-color: #2ecac4; box-shadow: 0 0 0 3px rgba(46, 202, 196, 0.18); }
      .feedback-widget__error { margin: 0 0 0.8rem; font-size: 0.85rem; color: #c0392b; }
      .feedback-widget__submit { width: 100%; border: none; border-radius: 999px; padding: 0.7rem 1.4rem; background: linear-gradient(135deg, #2ecac4 0%, #ff8c6b 100%); color: #fff; font: inherit; font-weight: 600; cursor: pointer; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07); transition: transform 0.12s ease, box-shadow 0.12s ease, opacity 0.12s ease; }
      .feedback-widget__submit:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1); }
      .feedback-widget__submit:disabled { opacity: 0.55; cursor: not-allowed; }
      .feedback-widget__success { text-align: center; }
      .feedback-widget__success svg { width: 56px; height: 56px; margin-bottom: 0.6rem; }
      .feedback-widget__success-text { margin: 0; font-size: 0.92rem; line-height: 1.5; color: #3a5e5c; }
      @media (max-width: 600px) {
        .feedback-widget { right: 1rem; bottom: 1rem; }
        .feedback-widget__fab-label { display: none; }
        .feedback-widget__fab { padding: 0.8rem; }
      }
    </style>`;
}

// Floating feedback widget, rendered on every static page (skill, agent,
// category and index). The button opens a popup where a visitor can write a
// message and optionally leave their email; feedback.js sends it through the
// same EmailJS service/business template the web app uses, and automatically
// includes the URL of the page the feedback was given on. Config travels on
// data- attributes so the logic can live in one cached external script. Styles
// are inlined (feedbackStyles) so the widget never depends on skill.css caching.
function feedbackWidget() {
  return `${feedbackStyles()}
    <div class="feedback-widget"
      data-service="${esc(EMAILJS_SERVICE_ID)}"
      data-template="${esc(EMAILJS_TEMPLATE_ID)}"
      data-user="${esc(EMAILJS_PUBLIC_KEY)}"
      data-to="${esc(CONTACT_EMAIL)}">
      <button type="button" class="feedback-widget__fab" aria-label="Give feedback" title="Give feedback">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span class="feedback-widget__fab-label">Feedback</span>
      </button>
      <div class="feedback-widget__panel" role="dialog" aria-label="Share your feedback" hidden>
        <div class="feedback-widget__header">
          <h2 class="feedback-widget__title">Share your feedback</h2>
          <button type="button" class="feedback-widget__close" aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </div>
        <div class="feedback-widget__body">
          <form class="feedback-widget__form">
            <p class="feedback-widget__sub">Found a bug, have an idea, or just want to tell us something? We read every message.</p>
            <label class="feedback-widget__label" for="feedback-message">Your feedback</label>
            <textarea id="feedback-message" class="feedback-widget__textarea" rows="4" required placeholder="Tell us what's on your mind…"></textarea>
            <label class="feedback-widget__label" for="feedback-email">Email (optional)</label>
            <input id="feedback-email" type="email" class="feedback-widget__input" placeholder="you@example.com — so we can reply" />
            <p class="feedback-widget__error" role="alert" hidden>Something went wrong. Please try again.</p>
            <button type="submit" class="feedback-widget__submit">Send feedback</button>
          </form>
        </div>
        <div class="feedback-widget__success" hidden>
          <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <circle cx="32" cy="32" r="30" fill="#e6faf9" />
            <path d="M20 32l10 10 14-16" stroke="#2ecac4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <p class="feedback-widget__success-text">Thanks for your feedback! We really appreciate you taking the time.</p>
        </div>
      </div>
    </div>
    <script src="${FEEDBACK_JS_HREF}" defer></script>`;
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
  switzerland: "Switzerland",
  taiwan: "Taiwan",
  sweden: "Sweden",
  ireland: "Ireland",
  thailand: "Thailand",
  norway: "Norway",
  israel: "Israel",
  universal: "Universal",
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

// Clamp a description to a SERP-friendly length for the <meta name="description">
// and og:description tags. Search engines truncate the snippet around 155–160
// characters, so a long source description is cut on a word boundary (with an
// ellipsis) rather than mid-word. The full description is still used for the
// visible page copy, the index listings and the structured data — this only
// trims what a results page actually shows.
function metaDescription(text, max = 160) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/\s+\S*$/, "").trim() + "…";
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

// The library is category-first: a skill's `file` is already the root-relative
// "<category>/skills/<skill>.md", so its page is that path with .md → .html (no
// region segment). Region is metadata, not part of the URL.
function htmlPathFor(file) {
  return file.replace(/\.md$/, ".html");
}

// Folder slug → top-level category key, mirroring CATEGORY_BY_SLUG in
// finchcontext.web/src/categories.js. Used only to name the category in each
// page's visible "free AI <category> skill" tagline and its metadata; keep in
// sync with the web app so the label a visitor sees on the SPA card matches the
// static page it links to.
const CATEGORY_BY_SLUG = {
  "income-corporate-tax": "tax",
  "indirect-tax-trade": "vat",
  einvoicing: "einvoicing",
  payroll: "payroll",
  "reporting-audit": "reporting",
  "risk-compliance-privacy": "compliance",
  legal: "legal",
  "industry-solutions": "healthcare",
  "payments-banking": "payments",
};

// English category labels, mirroring the `en` bundle in the web app's
// categories.js LABELS.
const CATEGORY_LABELS = {
  tax: "Income & Corporate Tax",
  vat: "Indirect Tax & Trade",
  einvoicing: "E-Invoicing & Digital Filing",
  payroll: "Payroll & Social",
  reporting: "Reporting & Audit",
  compliance: "Risk, Compliance & Privacy",
  healthcare: "Industry Solutions",
  legal: "Legal & eDiscovery",
  payments: "Payments & Banking",
};

// Prettify an unmapped folder slug ("qualified-invoice" → "Qualified Invoice"),
// matching the web app's last-resort category label.
function prettySlug(slug = "") {
  return String(slug)
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

// The human category label for a skill, derived from its file's folder slug
// (e.g. "vat/generate-….md" → "VAT & Sales Tax").
function skillCategoryLabel(file = "") {
  const slug = String(file).split("/")[0];
  const key = CATEGORY_BY_SLUG[slug];
  return key ? CATEGORY_LABELS[key] : prettySlug(slug);
}

// Category key → the web app's category landing-page URL slug. Mirrors the
// slugs in finchcontext.web/src/categorySeo.js so every skill can link to
// /<slug> — the category page, which presents that category's skills and agents
// together — tying each skill page to its category from an SEO/internal-link
// view. (These slugs are the clean root-level category URLs; the old
// /ai-skills/<slug> and /ai-agents/<slug> URLs now redirect to them.)
const CATEGORY_PAGE_SLUG = {
  tax: "tax",
  vat: "vat",
  einvoicing: "e-invoicing",
  payroll: "payroll",
  customs: "customs",
  reporting: "financial-reporting",
  compliance: "compliance-aml",
  healthcare: "healthcare",
  legal: "legal-ediscovery",
  payments: "payments",
};

// The category key for a skill's folder slug (or "" when the slug is unmapped).
function skillCategoryKey(file = "") {
  return CATEGORY_BY_SLUG[String(file).split("/")[0]] || "";
}

// Absolute URL of the category landing page for a category key, or "" when the
// key has no dedicated hub page. The web app serves these at the clean root path
// /<slug> (e.g. /vat), so link straight there rather than through the old
// /ai-skills/<slug> redirect.
function categoryHubUrl(key = "") {
  const slug = CATEGORY_PAGE_SLUG[key];
  return slug ? `${SITE}/${slug}` : "";
}

// The human category label for an agent. Agent names are built as
// "<Region> <Category> Agent" (see build-agents.mjs), so stripping the region
// prefix and the trailing " Agent" recovers the process category
// (e.g. "Belgium Indirect Tax & E-Invoicing Agent" → "Indirect Tax & E-Invoicing").
function agentCategoryLabel(name = "", regionName = "") {
  let label = String(name).trim();
  if (regionName && label.toLowerCase().startsWith(regionName.toLowerCase())) {
    label = label.slice(regionName.length).trim();
  }
  label = label.replace(/\s*Agent$/i, "").trim();
  return label || "Business Process Automation";
}

// The "how to use it" copy that closes every hero — the copy-and-run workflow a
// first-time visitor needs before reading the detailed steps below.
const INTRO_COPY = {
  skill: {
    how: "Copy it into Claude or ChatGPT, add your own data, and run it. No sign-up and no cost — everything stays in your own account.",
  },
  agent: {
    how: "Copy it into Claude or ChatGPT, provide your data, and it runs each step end to end. No sign-up and no cost — everything stays in your own account.",
  },
};

// The page hero every skill/agent page leads with: a designed header block (not a
// note callout) that presents the same three facts, in the same order, on every
// page — the structure search and answer engines index best:
//   1. Category — a badge row + lead sentence stating this is a free AI
//      skill/agent *for <category>* (and <region>), part of FinchContext's
//      library for that category.
//   2. Name — the specific skill/agent by name, plus what it does (its
//      description), anchoring the page to the exact tool it documents.
//   3. How to use it — the copy-into-Claude/ChatGPT-and-run workflow.
function introBlock(kind, { name, categoryLabel, description, regionName } = {}) {
  const noun = kind === "agent" ? "agent" : "skill";
  const kindLabel = kind === "agent" ? "AI Agent" : "AI Skill";
  const c = INTRO_COPY[kind] || INTRO_COPY.skill;
  const category = categoryLabel || "";

  // 1. Category — the page's dominant header: "AI Skill for <category>", with a
  //    small region eyebrow above it, so the very first thing a reader (and a
  //    crawler) sees is that this is an AI skill/agent *for that category*.
  const eyebrow = regionName
    ? `        <p class="skill-hero__eyebrow">${esc(regionName)}</p>\n`
    : "";
  const titleText = category ? `${kindLabel} for ${esc(category)}` : `Free ${kindLabel}`;
  const titleLine = `        <h2 class="skill-hero__title">${titleText}</h2>\n`;

  // 2. Name — a second line of the main title, only a little smaller, so the
  //    specific skill/agent is highly visible alongside the category header.
  const nameLine = name
    ? `        <p class="skill-hero__name">${esc(name)}</p>\n`
    : "";

  const leadText = category
    ? `Free and ready to use — one of FinchContext's AI ${noun}s for ${esc(category)} workflows, built to run in Claude or ChatGPT.`
    : `Free and ready to use — copy it into Claude or ChatGPT and run it.`;
  const leadLine = `        <p class="skill-hero__lead">${leadText}</p>\n`;

  // Supporting detail — what this specific skill/agent does.
  const aboutLine = description
    ? `        <p class="skill-hero__about">${esc(description)}</p>\n`
    : "";

  // 3. How to use it — the smallest, labelled section.
  const howLine = `        <div class="skill-hero__how">
          <span class="skill-hero__how-label">How to use it</span>
          <p>${esc(c.how)}</p>
        </div>`;

  return `      <header class="skill-hero" aria-label="About this ${kind} and how to use it">
${eyebrow}${titleLine}${nameLine}${leadLine}${aboutLine}${howLine}
      </header>`;
}

function pageTemplate({ title, description, keywords, canonical, region, regionName, bodyHtml, source, h1, steps, uuid, kind = "skill", categoryLabel = "", categoryHref = "", categoryPageLabel = "", categoryPageHref = "", copyLabel = "Copy & use skill" }) {
  const noun = kind === "agent" ? "agent" : "skill";
  // Use the manifest name (the card-facing title) for the visible tagline, the
  // <title> and the FAQ — agent doc H1s carry an "Agent: " prefix we don't want
  // there. `h1` still feeds the HowTo schema below.
  const name = title;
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

  // Expose the skill/agent itself as a free SoftwareApplication so search and
  // answer engines index this page as a distributable, zero-cost AI tool — the
  // structured-data counterpart of the visible "free AI <category>" tagline, and
  // the signal that marks FinchContext as a source of ready-to-use skills/agents.
  const softwareApp = {
    "@type": "SoftwareApplication",
    "@id": `${canonical}#app`,
    name: title,
    description,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: categoryLabel || undefined,
    // Tie the skill to its category hub ("AI Skills for <category>") so search/
    // answer engines see it as part of that collection.
    isPartOf: categoryHref
      ? { "@type": "CollectionPage", name: `AI Skills for ${categoryLabel}`, url: categoryHref }
      : undefined,
    operatingSystem: "Web (Claude, ChatGPT)",
    url: canonical,
    keywords,
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    provider: {
      "@type": "Organization",
      name: "FinchContext",
      url: `${SITE}/`,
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
        name: `Is the ${name} ${noun} free?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Yes. ${name} is a free AI ${categoryLabel || regionName} ${noun} — copy it into your own Claude or ChatGPT and run it. No sign-up, no subscription and no cost.`,
        },
      },
      {
        "@type": "Question",
        name: `What does the ${name} ${noun} do?`,
        acceptedAnswer: { "@type": "Answer", text: description },
      },
      {
        "@type": "Question",
        name: `How do I run the ${name} ${noun}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text:
            `Copy the ${noun} and paste it into your own Claude or ChatGPT, then provide your source data. FinchContext ${noun}s run inside your own AI assistant, so your financial data never leaves your control.`,
        },
      },
      {
        "@type": "Question",
        name: `Which region does the ${name} ${noun} cover?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${regionName}. It targets the local tax authority / e-invoicing format described on this page.`,
        },
      },
    ],
  };

  // Breadcrumb trail (mirrors the visible nav) → BreadcrumbList, so search
  // engines get the page's place in the hierarchy. The trail is
  // Home › <category> › <skill/agent name>: the category crumb links to the page
  // that lists this item's siblings (/ai-artifacts/<category>/, which also lists
  // the category's agents), then the item name. Every skill and agent page is
  // homed under a generated category page, so every "back to category" step
  // resolves. (The full category index lives at /ai-artifacts/ and is reachable
  // from the header "Skills" nav; the SPA marketing hub, /<slug>, is still
  // exposed separately as the SoftwareApplication's isPartOf collection.)
  const crumbTrail = [
    { name: "Home", item: appHome(region) },
    ...(categoryPageHref
      ? [{ name: categoryPageLabel, item: categoryPageHref }]
      : []),
    { name: title, item: canonical },
  ];
  const breadcrumbList = {
    "@type": "BreadcrumbList",
    "@id": `${canonical}#breadcrumb`,
    itemListElement: crumbTrail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.item,
    })),
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [techArticle, softwareApp, breadcrumbList, ...(howTo ? [howTo] : []), faq],
  };

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)} — Free AI ${esc(kind === "agent" || !categoryLabel ? "" : `${categoryLabel} `)}${noun === "agent" ? "Agent" : "Skill"} — FinchContext</title>
    <meta name="description" content="${esc(metaDescription(description))}" />
    <meta name="keywords" content="${esc(keywords)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${esc(canonical)}" />
    <link rel="icon" type="image/x-icon" href="${SITE}/favicon.ico" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="${CSS_HREF}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="FinchContext" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(metaDescription(description))}" />
    <meta property="og:url" content="${esc(canonical)}" />
    <meta property="og:image" content="${SITE}/finch-logo.png" />
    <meta name="twitter:card" content="summary" />
    <script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)}
    </script>
  </head>
  <body>
${siteHeader(region)}
    <main class="skill-main">
      <nav class="skill-breadcrumb" aria-label="Breadcrumb">
        <a href="${esc(appHome(region))}">Home</a>
        <span aria-hidden="true">›</span>
        ${categoryPageHref
          ? `<a href="${esc(categoryPageHref)}">${esc(categoryPageLabel)}</a>
        <span aria-hidden="true">›</span>
        `
          : ""}<span class="skill-breadcrumb__current">${esc(title)}</span>
      </nav>
${introBlock(kind, { name, categoryLabel, description, regionName })}
      <div class="skill-actions">
        <button type="button" class="skill-btn" id="copy-btn">${esc(copyLabel)}</button>
      </div>
      <p class="skill-note"><strong>What's below is the ${noun} itself</strong> — the exact instructions Claude or ChatGPT follows when you run it. Copy it with the button above, paste it into your AI assistant, and add your own data. You can also read through it first to see exactly what it will do.</p>
      <article class="skill-content">
${bodyHtml}
      </article>
    </main>
${siteFooter(region)}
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
      })();
    </script>
  </body>
</html>
`;
}

// Main landing page: a plain list of categories, each linking to its own
// category page. Individual skills live on the category pages, not here.
function indexTemplate(groups) {
  const totalSkills = groups.reduce((n, g) => n + g.skills.length, 0);
  const totalAgents = groups.reduce((n, g) => n + (g.agents?.length || 0), 0);
  const description = metaDescription(
    `Browse ${totalSkills} free AI skills and ${totalAgents} multi-step agents for tax, VAT, e-invoicing, payroll and compliance — copy any into Claude or ChatGPT and run it.`
  );
  const items = groups
    .map((g) => {
      const count = g.skills.length;
      const label = `${count} skill${count === 1 ? "" : "s"}`;
      return `          <li class="index-item">
            <a class="index-item__link" href="${BASE}/${esc(g.category)}/">${esc(g.categoryLabel)}</a>
            <p class="index-item__desc">${esc(label)}</p>
          </li>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Library — FinchContext</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${BASE}/" />
    <link rel="icon" type="image/x-icon" href="${SITE}/favicon.ico" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="${CSS_HREF}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="FinchContext" />
    <meta property="og:title" content="AI Library — FinchContext" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${BASE}/" />
    <meta property="og:image" content="${SITE}/finch-logo.png" />
  </head>
  <body>
${siteHeader(null)}
    <main class="skill-main">
      <nav class="skill-breadcrumb" aria-label="Breadcrumb">
        <a href="${SITE}/">Home</a>
        <span aria-hidden="true">›</span>
        <span class="skill-breadcrumb__current">AI Library</span>
      </nav>
      <h1 class="index-title">AI Library</h1>
      <p class="index-sub">${totalSkills} ready-to-use skills across ${groups.length} categories. Choose a category to browse its skills.</p>
      <ul class="index-list">
${items}
      </ul>
    </main>
${siteFooter(null)}
  </body>
</html>
`;
}

// Category page: lists every skill in a single category (across all regions),
// each linking to its own skill page. One is emitted at dist/<category>/index.html.
function categoryTemplate(group) {
  const { category, categoryLabel, skills, agents = [] } = group;
  const canonical = `${BASE}/${category}/`;
  const count = skills.length;
  const description = `Browse ${count} ready-to-use AI skill${count === 1 ? "" : "s"}${agents.length ? ` and ${agents.length} multi-step agent${agents.length === 1 ? "" : "s"}` : ""} for ${categoryLabel} regulatory, tax, and e-invoicing workflows across every region. Copy any skill or run it instantly in Claude or ChatGPT.`;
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
      <h2 class="index-title index-title--agents">${esc(categoryLabel)} agents</h2>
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
    <title>${esc(categoryLabel)} AI Skills — FinchContext</title>
    <meta name="description" content="${esc(metaDescription(description))}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${esc(canonical)}" />
    <link rel="icon" type="image/x-icon" href="${SITE}/favicon.ico" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="${CSS_HREF}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="FinchContext" />
    <meta property="og:title" content="${esc(categoryLabel)} AI Skills — FinchContext" />
    <meta property="og:description" content="${esc(metaDescription(description))}" />
    <meta property="og:url" content="${esc(canonical)}" />
    <meta property="og:image" content="${SITE}/finch-logo.png" />
  </head>
  <body>
${siteHeader(null)}
    <main class="skill-main">
      <nav class="skill-breadcrumb" aria-label="Breadcrumb">
        <a href="${SITE}/">Home</a>
        <span aria-hidden="true">›</span>
        <span class="skill-breadcrumb__current">${esc(categoryLabel)}</span>
      </nav>
      <h1 class="index-title">${esc(categoryLabel)} skills</h1>
      <p class="index-sub">${count} ready-to-use skill${count === 1 ? "" : "s"} for ${esc(categoryLabel)}. Open a skill to read it, copy it, or run it in Claude or ChatGPT.</p>
      <ul class="index-list">
${items}
      </ul>${agentsSection}
    </main>
${siteFooter(null)}
  </body>
</html>
`;
}

// llms.txt — a plain-Markdown map of the skill library for LLMs / answer
// engines (https://llmstxt.org). Auto-generated so it never drifts. Organised
// by category (the library's primary axis); each bullet notes the skill's region.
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
      return `## ${g.categoryLabel}\n\n` + skillLines + (agentLines ? "\n" + agentLines : "");
    })
    .join("\n\n");

  return `# FinchContext Skills

> ${total} ready-to-use regulatory, tax and e-invoicing skills — plus ${totalAgents} multi-step agents that chain them into complete compliance workflows — across ${groups.length} categories and 40+ regions. Each skill converts ordinary invoice, payroll or return data into the exact structured file (XML/JSON/EDI) a country's tax authority or e-invoicing system requires. Skills and agents run inside the user's own Claude or ChatGPT, so source data never leaves their control.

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

// The human category label for a folder slug. The 76 category folders are
// fine-grained; the canonical top-level slugs get their friendly web-app label,
// the rest are prettified so every folder has a distinct, readable heading.
function categoryLabelForSlug(slug) {
  const key = CATEGORY_BY_SLUG[slug];
  if (key && key === slug && CATEGORY_LABELS[key]) return CATEGORY_LABELS[key];
  return prettySlug(slug);
}

// The old region-first URLs (/ai-artifacts/<region>/…) are gone. Generate
// .htaccess 301s so existing links and search results keep resolving to the new
// category-first pages. Agents need explicit rules (their new path can't be
// derived by stripping a segment); every other region-first skill URL just
// drops its leading region segment.
function htaccessRedirects(agents) {
  const regionAlt = Object.keys(REGION_NAMES).sort().join("|");
  const L = [];
  L.push("  # ── Category-first migration redirects ─────────────────────────────────");
  L.push("  # The library moved from region-first (/ai-artifacts/<region>/<category>/<skill>.html)");
  L.push("  # to category-first (/ai-artifacts/<category>/<skill>.html); region is metadata now.");
  L.push("  # Agents moved to <primary-category>/agents/<region>-<process>.html, so redirect");
  L.push("  # each old per-region agent URL explicitly first.");
  for (const a of agents) {
    L.push(`  RewriteRule ^${a.region}/agents/${a.process}\\.html$ /ai-artifacts/${a.htmlPath} [R=301,L]`);
  }
  L.push("  # Every other old region-first skill URL: drop the leading region segment.");
  L.push(`  RewriteRule ^(${regionAlt})/(.+\\.html)$ /ai-artifacts/$2 [R=301,L]`);
  L.push("  # Old region landing pages now resolve to the library home.");
  L.push(`  RewriteRule ^(${regionAlt})/?$ /ai-artifacts/ [R=301,L]`);
  L.push("  # ── Skills-subfolder migration redirects ──────────────────────────────");
  L.push("  # Skill pages moved from /ai-artifacts/<category>/<skill>.html to");
  L.push("  # /ai-artifacts/<category>/<skill>s-subfolder (<category>/skills/<skill>.html).");
  L.push("  # Only the old flat path (one segment before the file, and no such file on");
  L.push("  # disk anymore) is rewritten; the category landing (index.html, a real file)");
  L.push("  # and the already-nested new paths (two segments) are left untouched.");
  L.push("  RewriteCond %{REQUEST_FILENAME} !-f");
  L.push("  RewriteCond %{REQUEST_FILENAME} !-d");
  L.push("  RewriteRule ^([^/]+)/([^/]+\\.html)$ /ai-artifacts/$1/skills/$2 [R=301,L]");
  return L.join("\n");
}

// --- main ---------------------------------------------------------------

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// Every category directory (one holding a skills.json). The library is
// category-first; region is a per-skill field inside each manifest.
const categoryDirs = readdirSync(".", { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith(".") && e.name !== OUT && e.name !== "node_modules" && e.name !== "tests")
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

for (const category of categoryDirs) {
  const manifest = JSON.parse(readFileSync(join(category, "skills.json"), "utf8"));
  const categoryLabel = categoryLabelForSlug(category);

  // Copy the category folder verbatim (skills.json, agents.json + .md files are
  // still fetched at runtime by the web app), then render an HTML page next to
  // each .md.
  copyDirSync(category, join(OUT, category));

  const groupSkills = [];
  for (const skill of manifest.skills) {
    const region = skill.region;
    const regionName = REGION_NAMES[region] || region;
    const md = readFileSync(join(skill.file), "utf8");
    const bodyHtml = marked.parse(md);
    const htmlPath = htmlPathFor(skill.file);
    const canonical = `${BASE}/${htmlPath}`;
    const h1 = extractH1(md) || skill.name;
    const steps = extractSteps(md);

    const html = pageTemplate({
      title: skill.name,
      description: skill.description,
      keywords: (skill.tags || []).join(", "),
      canonical,
      region,
      regionName,
      bodyHtml,
      source: jsString(md),
      h1,
      steps,
      uuid: skill.uuid,
      kind: "skill",
      categoryLabel: skillCategoryLabel(skill.file),
      categoryHref: categoryHubUrl(skillCategoryKey(skill.file)),
      // The library's own category page — where this skill's siblings live —
      // so the breadcrumb can navigate back to it (always generated).
      categoryPageLabel: categoryLabelForSlug(category),
      categoryPageHref: `${BASE}/${category}/`,
    });

    const outFile = join(OUT, htmlPath);
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, html);
    pageCount += 1;

    groupSkills.push({ ...skill, htmlPath, h1 });
    sitemapUrls.push({ loc: canonical, priority: "0.6" });
  }

  // Render an indexable HTML page for each pre-built agent homed in this
  // category (from its agents.json), so search / answer engines discover the
  // agents the same way they discover skills.
  const groupAgents = [];
  let agentsManifest = null;
  try {
    agentsManifest = JSON.parse(readFileSync(join(category, "agents.json"), "utf8"));
  } catch {
    agentsManifest = null;
  }
  for (const a of agentsManifest?.agents || []) {
    const region = a.region;
    const regionName = REGION_NAMES[region] || region;
    let md;
    try {
      md = readFileSync(join(a.doc), "utf8");
    } catch {
      continue;
    }
    const bodyHtml = marked.parse(md);
    // The page renders the short workflow (skill references + links to each
    // skill's detail page), but the copy button hands over the self-contained
    // full doc — every skill's body inlined — so a paste runs without fetching
    // anything. Fall back to the short doc if the full one is unavailable.
    let copySource = md;
    if (a.fullDoc) {
      try {
        copySource = readFileSync(join(a.fullDoc), "utf8");
      } catch {
        copySource = md;
      }
    }
    // Category-first agent page: <primary-category>/agents/<region>-<process>.html
    const htmlPath = a.doc.replace(/\.agent\.md$/, ".html");
    const canonical = `${BASE}/${htmlPath}`;
    const h1 = extractH1(md) || a.name;
    const steps = extractAgentSteps(md);
    const keywords = [
      region,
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
      region,
      regionName,
      bodyHtml,
      source: jsString(copySource),
      h1,
      steps,
      kind: "agent",
      categoryLabel: agentCategoryLabel(a.name, regionName),
      // The agent is homed under this category folder, so its breadcrumb links
      // back to the same /ai-artifacts/<category>/ page that lists it (the page
      // presents the category's skills and agents together).
      categoryPageLabel: categoryLabelForSlug(category),
      categoryPageHref: `${BASE}/${category}/`,
      copyLabel: "Copy & use agent",
    });

    const outFile = join(OUT, htmlPath);
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, html);
    pageCount += 1;

    groupAgents.push({ ...a, htmlPath, h1 });
    sitemapUrls.push({ loc: canonical, priority: "0.6" });
  }

  groups.push({ category, categoryLabel, skills: groupSkills, agents: groupAgents });
}

// One landing page per category (dist/<category>/index.html), plus the main
// index that links out to them.
for (const group of groups) {
  writeFileSync(join(OUT, group.category, "index.html"), categoryTemplate(group));
  sitemapUrls.push({ loc: `${BASE}/${group.category}/`, priority: "0.65" });
}

// One combined, all-categories catalogue of every skill and every agent, each
// item tagged with its `region`. The web app fetches this SINGLE file once to
// build the whole category-first browser (home, category pages and the agent
// designer), instead of two separate indexes. Kept lean and minified: only the
// exact fields the web UI reads, so it's the smallest possible payload.
//   - skills: uuid, name, description, tags, file, region
//   - agents: uuid, name, description, region, process, categorySlugs, doc,
//             skillStepCount   (agent `file`/`stepCount` are unused by the web)
// `file`/`doc` stay root-relative "<category>/…" paths, so the web derives page
// + raw-markdown URLs directly.
const catalog = {
  skills: groups.flatMap((g) =>
    g.skills.map((s) => ({
      uuid: s.uuid,
      name: s.name,
      description: s.description,
      tags: s.tags || [],
      file: s.file,
      region: s.region,
    }))
  ),
  agents: groups.flatMap((g) =>
    g.agents.map((a) => ({
      uuid: a.uuid,
      name: a.name,
      description: a.description,
      region: a.region,
      process: a.process,
      categorySlugs: a.categorySlugs || [],
      doc: a.doc,
      skillStepCount: a.skillStepCount,
    }))
  ),
};
// Minified (no pretty-print) — this file is machine-read, and every byte counts
// on the client's initial catalogue fetch.
writeFileSync(join(OUT, "catalog.json"), JSON.stringify(catalog) + "\n");

writeFileSync(join(OUT, "index.html"), indexTemplate(groups));
writeFileSync(join(OUT, "sitemap.xml"), sitemapXml(sitemapUrls));
writeFileSync(join(OUT, "llms.txt"), llmsTxt(groups));
copyFileSync("skill.css", join(OUT, "skill.css"));
copyFileSync("feedback.js", join(OUT, FEEDBACK_JS_NAME));
// Apache rules for the static skill library. Inject the region→category 301
// redirects (generated from the built agents) before the "serve real files"
// block so old region-first URLs keep resolving.
const htaccessSrc = readFileSync(".htaccess", "utf8");
const htaccessOut = htaccessSrc.replace(
  "\n  # Serve real files and directories as-is",
  `\n${htaccessRedirects(catalog.agents.map((a) => ({ region: a.region, process: a.process, htmlPath: a.doc.replace(/\.agent\.md$/, ".html") })))}\n\n  # Serve real files and directories as-is`
);
writeFileSync(join(OUT, ".htaccess"), htaccessOut);

const agentPageCount = groups.reduce((n, g) => n + (g.agents?.length || 0), 0);
console.log(`Generated ${pageCount} page(s) (incl. ${agentPageCount} agent page(s)) across ${groups.length} categor(y/ies) into ${OUT}/`);
console.log(`Index: ${OUT}/index.html  Sitemap: ${OUT}/sitemap.xml (${sitemapUrls.length} URLs)`);
