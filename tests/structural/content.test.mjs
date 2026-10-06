// Layer 1 — skill content shape. Each converter skill should follow the house
// template so the build (HowTo steps, FAQ, copy-to-clipboard) works and readers
// get a consistent document.
import { describe, it, expect } from "vitest";
import { marked } from "marked";
import { allSkills, readSkillBody, SECTION_EXCEPTIONS } from "../lib/skills.mjs";

// A line of text directly above a `---` (or `===`) line is a setext heading in
// Markdown, so a closing sentence written right above a section rule renders
// as an H2. Skills use ATX headings only.
const SETEXT_RAW = /\n {0,3}(?:=+|-+)[ \t]*\n*$/;

const skills = allSkills();

describe("skill document structure", () => {
  for (const skill of skills) {
    const md = readSkillBody(skill);
    const rel = skill.relPath.split(/[\\/]/).join("/");

    describe(rel, () => {
      it("starts with an H1 title", () => {
        expect(/^#\s+\S+/m.test(md)).toBe(true);
      });

      it("has a '## Skill:' restatement (drives the build's step extraction)", () => {
        expect(/^##\s+Skill:/m.test(md)).toBe(true);
      });

      it("has no setext heading (text directly above a `---` rule renders as an H2)", () => {
        const setext = marked
          .lexer(md, { gfm: true })
          .filter((t) => t.type === "heading" && SETEXT_RAW.test(t.raw))
          .map((t) => t.text.slice(0, 80));
        expect(setext).toEqual([]);
      });

      const wantCode = !SECTION_EXCEPTIONS.codeBlock.has(rel);
      it.skipIf(!wantCode)("contains at least one fenced code block (the output artifact)", () => {
        expect(/^```/m.test(md)).toBe(true);
      });

      const wantWorked = !SECTION_EXCEPTIONS.workedExample.has(rel);
      it.skipIf(!wantWorked)("has a worked-example section", () => {
        expect(/^#+\s+.*worked example/im.test(md)).toBe(true);
      });

      const wantValidation = !SECTION_EXCEPTIONS.validationChecklist.has(rel);
      it.skipIf(!wantValidation)("has a validation checklist", () => {
        expect(/^#+\s+.*validation/im.test(md)).toBe(true);
      });

      const wantUpdated = !SECTION_EXCEPTIONS.lastUpdated.has(rel);
      it.skipIf(!wantUpdated)("has a 'Last updated' footer", () => {
        expect(/last updated/i.test(md)).toBe(true);
      });
    });
  }
});
