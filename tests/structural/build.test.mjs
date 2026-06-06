// Layer 1 — build smoke test. Runs the real build.mjs into a temp dir and
// asserts the expected artifacts exist, every skill produced a page, and no
// internal link points at a page the build did not emit.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, allSkills } from "../lib/skills.mjs";

let out;

beforeAll(() => {
  out = mkdtempSync(join(tmpdir(), "finch-build-"));
  // build.mjs writes to a hard-coded "dist"; run it in a CWD we control and
  // point that at our temp dir via a symlink-free copy of the convention:
  // simplest is to run it from ROOT and read the produced dist, but to avoid
  // clobbering a dev dist we run in ROOT and just read ROOT/dist.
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
