// Layer 1 — build output. Runs the real build.mjs once, then asserts the
// emitted artifacts, the per-page SEO/JSON-LD payload, and the llms.txt map are
// structurally sound. All build-dependent assertions live in this one file so
// the site is built exactly once per run (no cross-worker races on dist/).
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, allSkills, regionDirs } from "../lib/skills.mjs";

let out;

// Pull the JSON-LD graph out of a built page.
function jsonLd(html) {
  const m = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
  if (!m) return null;
  return JSON.parse(m[1]);
}

beforeAll(() => {
  // build.mjs writes to a hard-coded "dist" relative to its CWD; run it from
  // ROOT and read ROOT/dist (gitignored).
  execFileSync("node", ["build.mjs"], { cwd: ROOT, stdio: "pipe" });
  out = join(ROOT, "dist");
}, 60_000);

describe("static site build", () => {
  it("emits the top-level artifacts", () => {
    for (const f of ["index.html", "sitemap.xml", "llms.txt", "skill.css"]) {
      expect(existsSync(join(out, f)), f).toBe(true);
    }
  });

  it("emits an HTML page for every skill", () => {
    const missing = allSkills()
      .map((s) => join(s.region, s.file.replace(/\.md$/, ".html")))
      .filter((p) => !existsSync(join(out, p)));
    expect(missing).toEqual([]);
  });

  it("lists every skill in the sitemap", () => {
    const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
    const missing = allSkills()
      .map((s) => `${s.region}/${s.file.replace(/\.md$/, ".html")}`)
      .filter((p) => !sitemap.includes(p));
    expect(missing).toEqual([]);
  });
});

describe("per-page SEO payload", () => {
  const pageFor = (s) => join(out, s.region, s.file.replace(/\.md$/, ".html"));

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
});

describe("llms.txt map", () => {
  it("has the header, a section per region, and a bullet per skill", () => {
    const txt = readFileSync(join(out, "llms.txt"), "utf8");
    expect(txt.startsWith("# FinchContext Skills")).toBe(true);

    // one "## <Region>" heading per region; one "- [name](url): desc" bullet
    // per skill (the header nav bullets have no ": description" suffix).
    const headings = (txt.match(/^## .+$/gm) || []).length;
    const bullets = (txt.match(/^- \[.+\]\([^)]*\): .+$/gm) || []).length;
    expect(headings).toBe(regionDirs().length);
    expect(bullets).toBe(allSkills().length);
  });
});

describe("template/JSON-LD shape regression (snapshot)", () => {
  it("the MTD VAT page exposes the expected graph shape", () => {
    const html = readFileSync(
      join(out, "uk", "mtd", "build-mtd-vat-return-json.html"),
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
          "HowTo",
          "FAQPage",
        ],
      }
    `);
  });
});
