// Layer 1 — agent-catalogue integrity. Guards the two failure modes that let
// skills silently fall out of the agent layer (both surfaced by an earlier
// library review):
//
//   1. Override drift: a REGION_OVERRIDES file list not updated when a skill in
//      a replaced domain is authored — the skill ends up in no agent.
//   2. Bundle-threshold gaps: a skill whose domain bundle never reaches 3 skills
//      in its region — no agent exists to carry it.
//
// Like KNOWN_ORPHANS in manifest.test.mjs, the UNBUNDLED_BACKLOG below must
// match reality exactly: a NEW unbundled skill fails the suite (bundle it via
// build-agents.mjs or register it here with a reviewed justification), and a
// listed skill that gains an agent must be removed to lock in the coverage.
//
// It also pins the generated agent files to their generator: every skill step
// must mirror its manifest entry (so a skill edit that skipped
// `node build-agents.mjs` fails here instead of shipping a stale agent), ids stay
// deterministic, and the rendered docs keep their exact shape.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { ROOT, allSkills, allAgents } from "../lib/skills.mjs";

// Skills currently in no agent because their region's domain bundle sits below
// the 3-skill threshold (build-agents.mjs emits no agent for it and another
// bundle in the region reached 3, so no end-to-end fallback exists either).
// Grow a bundle to 3 skills — or add an override — to shrink this list.
const UNBUNDLED_BACKLOG = new Set([
  "australia/einvoicing/skills/build-peppol-a-nz-einvoice.md",
  "australia/legal/skills/build-default-document-protocol-load-file.md",
  "australia/payments-banking/skills/build-becs-aba-file.md",
  "australia/risk-compliance-privacy/skills/build-austrac-ifti-smr.md",
  "belgium/income-corporate-tax/skills/build-belgium-tax-optimization-plan.md",
  "brazil/payments-banking/skills/build-cnab240-file.md",
  "brazil/payroll/skills/build-efd-reinf-r2010-xml.md",
  "brazil/payroll/skills/build-esocial-event-xml.md",
  "canada/payments-banking/skills/build-cpa005-eft-file.md",
  "canada/payroll/skills/build-roe-web.md",
  "canada/payroll/skills/build-t4-t4a-xml.md",
  "china/income-corporate-tax/skills/build-cit-annual-reconciliation.md",
  "china/income-corporate-tax/skills/build-iit-withholding-filing.md",
  "china/payroll/skills/build-social-insurance-housing-fund.md",
  "czech/risk-compliance-privacy/skills/build-cnb-sdat-report.md",
  "european-union/industry-solutions/skills/build-ifrs17-esef-tagging.md",
  "european-union/industry-solutions/skills/build-solvency-ii-qrt-xbrl.md",
  "france/payroll/skills/build-dsn-mensuelle-neodes.md",
  "france/payroll/skills/build-pasrau-declaration.md",
  "france/risk-compliance-privacy/skills/build-rbe-declaration-inpi.md",
  "france/risk-compliance-privacy/skills/generate-acpr-ruba-xbrl.md",
  "greece/income-corporate-tax/skills/build-greece-tax-optimization-plan.md",
  "greece/payroll/skills/build-apd-efka-declaration.md",
  "hungary/payroll/skills/build-nav-08-xml.md",
  "hungary/payroll/skills/build-nav-t1041-xml.md",
  "hungary/risk-compliance-privacy/skills/build-mnb-supervisory-report.md",
  "india/legal/skills/build-ledes-1998b-billing-india.md",
  "india/payments-banking/skills/build-nach-mandate-file.md",
  "india/payroll/skills/build-epf-ecr-text.md",
  "india/payroll/skills/build-esic-return-csv.md",
  "india/risk-compliance-privacy/skills/build-fiu-ind-str-xml.md",
  "ireland/income-corporate-tax/skills/build-ct1-return.md",
  "ireland/income-corporate-tax/skills/build-ireland-tax-optimization-plan.md",
  "ireland/payroll/skills/build-paye-payroll-submission.md",
  "italy/payroll/skills/build-uniemens-xml.md",
  "japan/einvoicing/skills/generate-jp-pint-invoice-xml.md",
  "japan/industry-solutions/skills/build-iryo-receipt-uke.md",
  "malaysia/einvoicing/skills/build-myinvois-einvoice.md",
  "malaysia/indirect-tax-trade/skills/build-sst02-return.md",
  "mexico/payroll/skills/build-imss-sua-idse.md",
  "mexico/payroll/skills/generate-cfdi-nomina-xml.md",
  "mexico/reporting-audit/skills/build-contabilidad-electronica-xml.md",
  "norway/einvoicing/skills/build-saft-financial.md",
  "norway/indirect-tax-trade/skills/build-mva-melding.md",
  "norway/payroll/skills/build-a-melding.md",
  "poland/industry-solutions/skills/build-nfz-medical-event-cda.md",
  "poland/industry-solutions/skills/build-nfz-zla-record.md",
  "poland/risk-compliance-privacy/skills/file-crbr-ubo-xml.md",
  "singapore/einvoicing/skills/build-invoicenow-peppol-invoice.md",
  "singapore/payroll/skills/build-cpf-contribution-file.md",
  "singapore/payroll/skills/build-ir8a-ais.md",
  "slovakia/risk-compliance-privacy/skills/build-nbs-iscp-report.md",
  "slovakia/risk-compliance-privacy/skills/file-rpvs-ubo.md",
  "spain/payroll/skills/build-sistema-red-files.md",
  "sweden/indirect-tax-trade/skills/build-momsdeklaration.md",
  "sweden/indirect-tax-trade/skills/build-periodisk-sammanstallning.md",
  "sweden/payroll/skills/build-arbetsgivardeklaration-agi.md",
  "turkey/income-corporate-tax/skills/build-muhtasar-prim-hizmet-beyannamesi.md",
  "turkey/reporting-audit/skills/build-e-defter-gib.md",
  "uae/income-corporate-tax/skills/file-corporate-tax-emaratax.md",
  "uae/payroll/skills/build-gpssa-pension-file.md",
  "uae/payroll/skills/build-wps-sif.md",
  "uk/payments-banking/skills/build-bacs-standard18-file.md",
  "universal/indirect-tax-trade/skills/build-wco-sad-declaration.md",
  "us/reporting-audit/skills/build-irs-idr-response-index.md",
  "us/reporting-audit/skills/build-journal-entry-testing-plan.md",
  "us/reporting-audit/skills/build-sf-sac-single-audit.md",
  "us/reporting-audit/skills/build-sox-icfr-control-matrix.md",
]);

// region -> Set(skillId referenced by any of that region's agents). Agents are
// stored under their primary category folder now, so gather them across every
// category from the combined agent catalogue.
function agentSkillIdsByRegion() {
  const map = new Map();
  for (const a of allAgents()) {
    const agent = JSON.parse(readFileSync(join(ROOT, a.file), "utf8"));
    if (!map.has(a.region)) map.set(a.region, new Set());
    const ids = map.get(a.region);
    for (const step of agent.steps || []) {
      if (step.type === "skill") ids.add(step.skillId);
    }
  }
  return map;
}

// region -> [skill] from the (category-first) skill manifests.
function skillsByRegion() {
  const map = new Map();
  for (const s of allSkills()) {
    if (!map.has(s.region)) map.set(s.region, []);
    map.get(s.region).push(s);
  }
  return map;
}

describe("agent catalogue integrity", () => {
  const agentIds = agentSkillIdsByRegion();
  const regionSkills = skillsByRegion();
  const agentRegions = [...agentIds.keys()];

  it("every agent skill step references a skill in its region", () => {
    const dangling = [];
    for (const region of agentRegions) {
      const known = new Set((regionSkills.get(region) || []).map((s) => s.uuid));
      for (const id of agentIds.get(region)) {
        if (!known.has(id)) dangling.push(`${region}: ${id}`);
      }
    }
    expect(dangling).toEqual([]);
  });

  it("every skill in a region with agents is bundled, or tracked in UNBUNDLED_BACKLOG", () => {
    const unbundled = new Set();
    for (const region of agentRegions) {
      const inAgents = agentIds.get(region);
      for (const s of regionSkills.get(region) || []) {
        if (!inAgents.has(s.uuid)) unbundled.add(`${region}/${s.file}`);
      }
    }
    // Exact-set equality: a NEW unbundled skill fails (bundle it or register it
    // here), and a backlog entry that gained coverage must be removed.
    expect([...unbundled].sort()).toEqual([...UNBUNDLED_BACKLOG].sort());
  });
});

// UUIDv5 in the fixed FinchContext-agents namespace — mirrors uuidv5() in
// build-agents.mjs. Pinned here on purpose: agent ids are public (page URLs,
// catalogue, saved designs), so a changed namespace must fail loudly.
const AGENT_NS = "6f1b3d4e-7c2a-4a9f-9b6d-3e0a5c8d2f10";
function uuidv5(name) {
  const h = createHash("sha1");
  h.update(Buffer.from(AGENT_NS.replace(/-/g, ""), "hex"));
  h.update(Buffer.from(name, "utf8"));
  const b = h.digest();
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const x = b.toString("hex").slice(0, 32);
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}

// REGION_NAMES object literal from a builder script, as { key: displayName }.
function regionNames(file) {
  const src = readFileSync(join(ROOT, file), "utf8");
  const body = src.match(/const REGION_NAMES = \{([\s\S]*?)\n\};/)[1];
  return Object.fromEntries(
    [...body.matchAll(/"?([\w-]+)"?:\s*"([^"]+)"/g)].map((m) => [m[1], m[2]])
  );
}

describe("generated agents mirror their sources", () => {
  const byUuid = new Map(allSkills().map((s) => [s.uuid, s]));
  const agents = allAgents().map((a) => ({
    entry: a,
    def: JSON.parse(readFileSync(join(ROOT, a.file), "utf8")),
  }));

  it("every skill step mirrors its manifest entry (regenerate with `node build-agents.mjs`)", () => {
    const drift = [];
    for (const { entry, def } of agents) {
      for (const step of def.steps.filter((s) => s.type === "skill")) {
        const s = byUuid.get(step.skillId);
        if (!s) continue; // dangling ids are reported by the catalogue test above
        for (const [field, want] of [
          ["name", s.name],
          ["description", s.description],
          ["skillFile", s.file],
          ["region", def.region],
        ]) {
          if (step[field] !== want) drift.push(`${entry.file} step ${step.order}: ${field}`);
        }
      }
    }
    expect(drift).toEqual([]);
  });

  it("agent ids are UUIDv5 of region/process, and the catalogue entry matches the definition", () => {
    const bad = [];
    for (const { entry, def } of agents) {
      if (def.uuid !== uuidv5(`${def.region}/${def.process}`)) bad.push(`${entry.file}: uuid`);
      for (const f of ["uuid", "region", "process", "name", "description", "skillStepCount"]) {
        if (entry[f] !== def[f]) bad.push(`${entry.file}: agents.json ${f}`);
      }
      if (entry.stepCount !== def.steps.length) bad.push(`${entry.file}: agents.json stepCount`);
    }
    expect(bad).toEqual([]);
  });

  it("steps are numbered 1..n, wrap >= 3 skill steps in the intake/reconcile/validate spine", () => {
    const bad = [];
    for (const { entry, def } of agents) {
      const { steps } = def;
      const skillSteps = steps.filter((s) => s.type === "skill");
      if (steps.some((s, i) => s.order !== i + 1)) bad.push(`${entry.file}: step order`);
      if (skillSteps.length < 3 || skillSteps.length !== def.skillStepCount) {
        bad.push(`${entry.file}: skillStepCount`);
      }
      const titles = [steps[0], ...steps.slice(-2)].map((s) => s.title);
      if (titles.join(" | ") !== "Intake & scope | Cross-filing reconciliation | Validate & submit") {
        bad.push(`${entry.file}: spine`);
      }
      if (new Set(skillSteps.map((s) => s.skillId)).size !== skillSteps.length) {
        bad.push(`${entry.file}: duplicate skill step`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("the short agent docs contain no runs of blank lines", () => {
    const bad = allAgents()
      .filter((a) => /\n\n\n/.test(readFileSync(join(ROOT, a.doc), "utf8")))
      .map((a) => a.doc);
    expect(bad).toEqual([]);
  });

  it("build-agents.mjs and build.mjs agree on every region's display name", () => {
    const site = regionNames("build.mjs");
    const agentsMap = regionNames("build-agents.mjs");
    expect(agentsMap).toEqual(site);
    const unknown = [...new Set(allSkills().map((s) => s.region))].filter((r) => !(r in site));
    expect(unknown).toEqual([]);
  });
});
