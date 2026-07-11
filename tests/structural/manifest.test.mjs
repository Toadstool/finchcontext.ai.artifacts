// Layer 1 — manifest integrity. Cheap, deterministic checks that protect the
// build and the published site from the most common breakages.
import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  ROOT,
  categoryDirs,
  readManifest,
  allSkills,
  allMarkdownOnDisk,
  KNOWN_ORPHANS,
} from "../lib/skills.mjs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe("category manifests", () => {
  for (const category of categoryDirs()) {
    describe(category, () => {
      const manifest = readManifest(category);

      it("declares a non-empty category and skills array", () => {
        expect(manifest.category, "category field").toBeTruthy();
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
          it("carries a region", () => {
            expect(skill.region?.length).toBeGreaterThan(0);
          });
          it("points at a file that exists on disk", () => {
            expect(existsSync(join(ROOT, skill.file))).toBe(true);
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

  it("manifest.category matches the containing folder and the skill's file prefix", () => {
    const mismatches = skills
      .filter((s) => s.manifestCategory !== s.category || s.file.split("/")[0] !== s.category)
      .map((s) => `${s.relPath}: folder=${s.category} manifest=${s.manifestCategory} file=${s.file}`);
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

// Hygiene: not just "present and unique" but well-shaped — the things that
// quietly degrade the published site / search payload if they drift.
const ALLOWED_SKILL_KEYS = new Set(["uuid", "name", "description", "tags", "region", "file"]);
const KEBAB_PATH_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*\/skills\/[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

describe("manifest hygiene", () => {
  const skills = allSkills();

  it("skills carry no keys beyond the known set", () => {
    const offenders = [];
    for (const s of skills) {
      const extra = Object.keys(s).filter(
        (k) =>
          !ALLOWED_SKILL_KEYS.has(k) &&
          // loader-added fields, not part of the on-disk manifest
          !["category", "manifestCategory", "absPath", "relPath"].includes(k)
      );
      if (extra.length) offenders.push(`${s.relPath}: ${extra.join(", ")}`);
    }
    expect(offenders).toEqual([]);
  });

  it("file paths are kebab-case 'category/skills/name.md'", () => {
    const bad = skills.filter((s) => !KEBAB_PATH_RE.test(s.file)).map((s) => s.relPath);
    expect(bad).toEqual([]);
  });

  it("tags are lowercase, trimmed, and unique within a skill", () => {
    const offenders = [];
    for (const s of skills) {
      const tags = s.tags || [];
      const dup = tags.filter((t, i) => tags.indexOf(t) !== i);
      const untrimmed = tags.filter((t) => t !== t.trim());
      const upper = tags.filter((t) => t !== t.toLowerCase());
      if (dup.length || untrimmed.length || upper.length) {
        offenders.push(
          `${s.relPath}: dup=${JSON.stringify([...new Set(dup)])} untrimmed=${JSON.stringify(untrimmed)} upper=${JSON.stringify(upper)}`
        );
      }
    }
    expect(offenders).toEqual([]);
  });

  it("skill names are unique within their region", () => {
    const byRegion = new Map();
    for (const s of skills) {
      const key = `${s.region} ${s.name}`;
      byRegion.set(key, (byRegion.get(key) || 0) + 1);
    }
    const dups = [...byRegion].filter(([, n]) => n > 1).map(([k]) => k.replace(" ", " :: "));
    expect(dups).toEqual([]);
  });
});
