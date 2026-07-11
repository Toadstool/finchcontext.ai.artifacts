// Layer 1 — agent-catalogue integrity. Guards the two failure modes that let
// skills silently fall out of the agent layer (found in SKILL-PROPOSALS-3.md §1):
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
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, allSkills, allAgents } from "../lib/skills.mjs";

// Skills currently in no agent because their region's domain bundle sits below
// the 3-skill threshold (build-agents.mjs emits no agent for it and another
// bundle in the region reached 3, so no end-to-end fallback exists either).
// Grow a bundle to 3 skills — or add an override — to shrink this list.
const UNBUNDLED_BACKLOG = new Set([
  "australia/einvoicing/skills/build-peppol-a-nz-einvoice.md",
  "australia/payments/skills/build-becs-aba-file.md",
  "australia/aml/skills/build-austrac-ifti-smr.md",
  "australia/legal-ediscovery/skills/build-default-document-protocol-load-file.md",
  "belgium/tax-optimization/skills/build-belgium-tax-optimization-plan.md",
  "brazil/payroll/skills/build-esocial-event-xml.md",
  "brazil/payroll/skills/build-efd-reinf-r2010-xml.md",
  "brazil/payments/skills/build-cnab240-file.md",
  "canada/payroll/skills/build-t4-t4a-xml.md",
  "canada/payroll/skills/build-roe-web.md",
  "canada/payments/skills/build-cpa005-eft-file.md",
  "china/tax/skills/build-iit-withholding-filing.md",
  "china/payroll/skills/build-social-insurance-housing-fund.md",
  "china/tax/skills/build-cit-annual-reconciliation.md",
  "czech/regulatory/skills/build-cnb-sdat-report.md",
  "france/social-security/skills/build-dsn-mensuelle-neodes.md",
  "france/ubo/skills/build-rbe-declaration-inpi.md",
  "france/social-security/skills/build-pasrau-declaration.md",
  "france/regulatory/skills/generate-acpr-ruba-xbrl.md",
  "germany/healthcare/skills/build-eau-anfrage.md",
  "germany/healthcare/skills/build-erezept-fhir-bundle.md",
  "universal/customs/skills/build-wco-sad-declaration.md",
  "greece/tax-optimization/skills/build-greece-tax-optimization-plan.md",
  "greece/payroll/skills/build-apd-efka-declaration.md",
  "hungary/social-security/skills/build-nav-08-xml.md",
  "hungary/social-security/skills/build-nav-t1041-xml.md",
  "hungary/regulatory/skills/build-mnb-supervisory-report.md",
  "india/payroll/skills/build-epf-ecr-text.md",
  "india/payroll/skills/build-esic-return-csv.md",
  "india/payments/skills/build-nach-mandate-file.md",
  "india/aml/skills/build-fiu-ind-str-xml.md",
  "india/legal-ediscovery/skills/build-ledes-1998b-billing-india.md",
  "india/tax-audit/skills/build-form-3cd-json.md",
  "ireland/payroll/skills/build-paye-payroll-submission.md",
  "ireland/tax-optimization/skills/build-ireland-tax-optimization-plan.md",
  "ireland/corporate-tax/skills/build-ct1-return.md",
  "italy/payroll/skills/build-uniemens-xml.md",
  "japan/qualified-invoice/skills/generate-jp-pint-invoice-xml.md",
  "japan/healthcare/skills/build-iryo-receipt-uke.md",
  "malaysia/einvoicing/skills/build-myinvois-einvoice.md",
  "malaysia/vat/skills/build-sst02-return.md",
  "mexico/payroll/skills/generate-cfdi-nomina-xml.md",
  "mexico/accounting/skills/build-contabilidad-electronica-xml.md",
  "mexico/payroll/skills/build-imss-sua-idse.md",
  "norway/vat/skills/build-mva-melding.md",
  "norway/payroll/skills/build-a-melding.md",
  "norway/saf-t/skills/build-saft-financial.md",
  "poland/ubo/skills/file-crbr-ubo-xml.md",
  "poland/healthcare/skills/build-nfz-medical-event-cda.md",
  "poland/healthcare/skills/build-nfz-zla-record.md",
  "portugal/payroll/skills/build-dmr-declaration.md",
  "portugal/tax-optimization/skills/build-portugal-tax-optimization-plan.md",
  "singapore/einvoicing/skills/build-invoicenow-peppol-invoice.md",
  "singapore/payroll/skills/build-cpf-contribution-file.md",
  "singapore/payroll/skills/build-ir8a-ais.md",
  "slovakia/ubo/skills/file-rpvs-ubo.md",
  "slovakia/regulatory/skills/build-nbs-iscp-report.md",
  "spain/payroll/skills/build-sistema-red-files.md",
  "sweden/vat/skills/build-momsdeklaration.md",
  "sweden/payroll/skills/build-arbetsgivardeklaration-agi.md",
  "sweden/vat/skills/build-periodisk-sammanstallning.md",
  "turkey/accounting/skills/build-e-defter-gib.md",
  "turkey/tax/skills/build-muhtasar-prim-hizmet-beyannamesi.md",
  "uae/payroll/skills/build-wps-sif.md",
  "uae/payroll/skills/build-gpssa-pension-file.md",
  "uae/corporate-tax/skills/file-corporate-tax-emaratax.md",
  "uk/healthcare/skills/build-nhs-eps-prescription-message.md",
  "uk/payments/skills/build-bacs-standard18-file.md",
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
