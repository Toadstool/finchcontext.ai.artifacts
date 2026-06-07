// Shared helpers for the structural (Layer 1) test suite.
// Discovers every region manifest and the skills it references, so tests can
// iterate the canonical set of skills rather than guessing from the filesystem.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export const ROOT = new URL("../../", import.meta.url).pathname;

// A region is any top-level dir (not dotfile / node_modules / dist) that has a skills.json.
export function regionDirs() {
  return readdirSync(ROOT, { withFileTypes: true })
    .filter(
      (e) =>
        e.isDirectory() &&
        !e.name.startsWith(".") &&
        e.name !== "node_modules" &&
        e.name !== "dist"
    )
    .map((e) => e.name)
    .filter((name) => {
      try {
        return statSync(join(ROOT, name, "skills.json")).isFile();
      } catch {
        return false;
      }
    })
    .sort();
}

export function readManifest(region) {
  return JSON.parse(readFileSync(join(ROOT, region, "skills.json"), "utf8"));
}

// Flat list of every skill across every region, with resolved paths.
export function allSkills() {
  const out = [];
  for (const region of regionDirs()) {
    const manifest = readManifest(region);
    for (const skill of manifest.skills) {
      out.push({
        ...skill,
        region,
        manifestRegion: manifest.region,
        absPath: join(ROOT, region, skill.file),
        relPath: join(region, skill.file),
      });
    }
  }
  return out;
}

export function readSkillBody(skill) {
  return readFileSync(skill.absPath, "utf8");
}

// All .md files on disk under region folders (used for orphan detection).
export function allMarkdownOnDisk() {
  const out = [];
  const walk = (dir, rel) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const abs = join(dir, e.name);
      const r = rel ? join(rel, e.name) : e.name;
      if (e.isDirectory()) walk(abs, r);
      else if (e.name.endsWith(".md")) out.push(r);
    }
  };
  for (const region of regionDirs()) walk(join(ROOT, region), region);
  return out;
}

// Skills that legitimately deviate from the "converter skill" template
// (e.g. narrative guides rather than data->format converters). Keep this list
// SMALL and justified; every entry is a known, reviewed exception.
export const SECTION_EXCEPTIONS = {
  workedExample: new Set([
    "us/foia/foia-request-guide.md", // narrative guide, no single output artifact
    "poland/ksef/generate-ksef-fa2-xml.md", // example embedded under a differently-named heading
  ]),
  validationChecklist: new Set([
    "us/foia/foia-request-guide.md", // narrative guide
  ]),
  codeBlock: new Set([
    "us/foia/foia-request-guide.md", // narrative guide, no output artifact
  ]),
  lastUpdated: new Set([
    "poland/jpk/build-jpk-v7m-xml.md", // TODO: add the standard footer
  ]),
};

// Markdown files present on disk but intentionally NOT (yet) in any manifest.
// This is a TRIAGE BACKLOG, not an approval: each file should either be added
// to its region's skills.json or deleted. The orphan test asserts the on-disk
// set equals exactly this list, so it fails when a NEW orphan appears or a
// listed one is resolved — keeping the backlog honest. See TESTING.md.
//
// Currently empty: all previously-orphaned skills have been registered in
// their region manifests and are now published.
export const KNOWN_ORPHANS = new Set([]);
