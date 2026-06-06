// Layer 1 — manifest integrity. Cheap, deterministic checks that protect the
// build and the published site from the most common breakages.
import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT,
  regionDirs,
  readManifest,
  allSkills,
  allMarkdownOnDisk,
  KNOWN_ORPHANS,
} from "../lib/skills.mjs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe("region manifests", () => {
  for (const region of regionDirs()) {
    describe(region, () => {
      const manifest = readManifest(region);

      it("declares a non-empty region and skills array", () => {
        expect(manifest.region, "region field").toBeTruthy();
        expect(Array.isArray(manifest.skills)).toBe(true);
        expect(manifest.skills.length).toBeGreaterThan(0);
      });

      for (const skill of manifest.skills) {
        describe(skill.file, () => {
          it("has a well-formed uuid", () => {
            expect(skill.uuid).toMatch(UUID_RE);
          });
          it("has a name, description and at least one tag", () => {
            expect(skill.name?.length).toBeGreaterThan(0);
            expect(skill.description?.length).toBeGreaterThan(0);
            expect(skill.tags?.length).toBeGreaterThan(0);
          });
          it("points at a file that exists on disk", () => {
            expect(existsSync(join(ROOT, region, skill.file))).toBe(true);
          });
        });
      }
    });
  }
});

describe("cross-manifest invariants", () => {
  const skills = allSkills();

  it("uuids are globally unique", () => {
    const seen = new Map();
    const dups = [];
    for (const s of skills) {
      if (seen.has(s.uuid)) dups.push(`${s.uuid}: ${seen.get(s.uuid)} & ${s.relPath}`);
      else seen.set(s.uuid, s.relPath);
    }
    expect(dups).toEqual([]);
  });

  it("manifest.region matches the containing folder", () => {
    const mismatches = skills
      .filter((s) => s.manifestRegion !== s.region)
      .map((s) => `${s.relPath}: folder=${s.region} manifest=${s.manifestRegion}`);
    expect(mismatches).toEqual([]);
  });

  it("every skill file is referenced exactly once", () => {
    const counts = new Map();
    for (const s of skills) counts.set(s.relPath, (counts.get(s.relPath) || 0) + 1);
    const doubled = [...counts].filter(([, n]) => n > 1).map(([p]) => p);
    expect(doubled).toEqual([]);
  });

  it("has no NEW orphan .md files beyond the known triage backlog", () => {
    const referenced = new Set(skills.map((s) => s.relPath.split(/[\\/]/).join("/")));
    const orphans = allMarkdownOnDisk()
      .map((p) => p.split(/[\\/]/).join("/"))
      .filter((p) => !referenced.has(p));
    // Assert the on-disk orphan set equals the KNOWN_ORPHANS backlog exactly:
    // a NEW orphan or a stale backlog entry both fail. See TESTING.md.
    expect(new Set(orphans)).toEqual(KNOWN_ORPHANS);
  });
});
