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
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT, regionDirs, readManifest } from "../lib/skills.mjs";

// Skills currently in no agent because their region's domain bundle sits below
// the 3-skill threshold (build-agents.mjs emits no agent for it and another
// bundle in the region reached 3, so no end-to-end fallback exists either).
// Grow a bundle to 3 skills — or add an override — to shrink this list.
const UNBUNDLED_BACKLOG = new Set([
  "australia/einvoicing/build-peppol-a-nz-einvoice.md",
  "australia/payments/build-becs-aba-file.md",
  "australia/aml/build-austrac-ifti-smr.md",
  "australia/legal-ediscovery/build-default-document-protocol-load-file.md",
  "belgium/tax-optimization/build-belgium-tax-optimization-plan.md",
  "brazil/payroll/build-esocial-event-xml.md",
  "brazil/payroll/build-efd-reinf-r2010-xml.md",
  "brazil/payments/build-cnab240-file.md",
  "canada/payroll/build-t4-t4a-xml.md",
  "canada/payroll/build-roe-web.md",
  "canada/payments/build-cpa005-eft-file.md",
  "china/tax/build-iit-withholding-filing.md",
  "china/payroll/build-social-insurance-housing-fund.md",
  "china/tax/build-cit-annual-reconciliation.md",
  "czech/regulatory/build-cnb-sdat-report.md",
  "france/social-security/build-dsn-mensuelle-neodes.md",
  "france/ubo/build-rbe-declaration-inpi.md",
  "france/social-security/build-pasrau-declaration.md",
  "france/regulatory/generate-acpr-ruba-xbrl.md",
  "germany/healthcare/build-eau-anfrage.md",
  "germany/healthcare/build-erezept-fhir-bundle.md",
  "universal/customs/build-wco-sad-declaration.md",
  "greece/tax-optimization/build-greece-tax-optimization-plan.md",
  "greece/payroll/build-apd-efka-declaration.md",
  "hungary/social-security/build-nav-08-xml.md",
  "hungary/social-security/build-nav-t1041-xml.md",
  "hungary/regulatory/build-mnb-supervisory-report.md",
  "india/payroll/build-epf-ecr-text.md",
  "india/payroll/build-esic-return-csv.md",
  "india/payments/build-nach-mandate-file.md",
  "india/aml/build-fiu-ind-str-xml.md",
  "india/legal-ediscovery/build-ledes-1998b-billing.md",
  "india/tax-audit/build-form-3cd-json.md",
  "ireland/payroll/build-paye-payroll-submission.md",
  "ireland/tax-optimization/build-ireland-tax-optimization-plan.md",
  "ireland/corporate-tax/build-ct1-return.md",
  "italy/payroll/build-uniemens-xml.md",
  "japan/qualified-invoice/generate-jp-pint-invoice-xml.md",
  "japan/healthcare/build-iryo-receipt-uke.md",
  "malaysia/einvoicing/build-myinvois-einvoice.md",
  "malaysia/vat/build-sst02-return.md",
  "mexico/payroll/generate-cfdi-nomina-xml.md",
  "mexico/accounting/build-contabilidad-electronica-xml.md",
  "mexico/payroll/build-imss-sua-idse.md",
  "norway/vat/build-mva-melding.md",
  "norway/payroll/build-a-melding.md",
  "norway/saf-t/build-saft-financial.md",
  "poland/ubo/file-crbr-ubo-xml.md",
  "poland/healthcare/build-nfz-medical-event-cda.md",
  "poland/healthcare/build-nfz-zla-record.md",
  "portugal/payroll/build-dmr-declaration.md",
  "portugal/tax-optimization/build-portugal-tax-optimization-plan.md",
  "singapore/einvoicing/build-invoicenow-peppol-invoice.md",
  "singapore/payroll/build-cpf-contribution-file.md",
  "singapore/payroll/build-ir8a-ais.md",
  "slovakia/ubo/file-rpvs-ubo.md",
  "slovakia/regulatory/build-nbs-iscp-report.md",
  "spain/payroll/build-sistema-red-files.md",
  "sweden/vat/build-momsdeklaration.md",
  "sweden/payroll/build-arbetsgivardeklaration-agi.md",
  "sweden/vat/build-periodisk-sammanstallning.md",
  "turkey/accounting/build-e-defter-gib.md",
  "turkey/tax/build-muhtasar-prim-hizmet-beyannamesi.md",
  "uae/payroll/build-wps-sif.md",
  "uae/payroll/build-gpssa-pension-file.md",
  "uae/corporate-tax/file-corporate-tax-emaratax.md",
  "uk/healthcare/build-nhs-eps-prescription-message.md",
  "uk/payments/build-bacs-standard18-file.md",
]);

function agentRegions() {
  return regionDirs().filter((r) => existsSync(join(ROOT, r, "agents.json")));
}

function agentSkillIds(region) {
  const ids = new Set();
  const dir = join(ROOT, region, "agents");
  if (!existsSync(dir)) return ids;
  for (const f of readdirSync(dir)) {
    if (!f.endsWith(".agent.json")) continue;
    const agent = JSON.parse(readFileSync(join(dir, f), "utf8"));
    for (const step of agent.steps || []) {
      if (step.type === "skill") ids.add(step.skillId);
    }
  }
  return ids;
}

describe("agent catalogue integrity", () => {
  it("every agent skill step references a skill in its region manifest", () => {
    const dangling = [];
    for (const region of agentRegions()) {
      const known = new Set(readManifest(region).skills.map((s) => s.uuid));
      for (const id of agentSkillIds(region)) {
        if (!known.has(id)) dangling.push(`${region}: ${id}`);
      }
    }
    expect(dangling).toEqual([]);
  });

  it("every skill in a region with agents is bundled, or tracked in UNBUNDLED_BACKLOG", () => {
    const unbundled = new Set();
    for (const region of agentRegions()) {
      const inAgents = agentSkillIds(region);
      for (const s of readManifest(region).skills) {
        if (!inAgents.has(s.uuid)) unbundled.add(`${region}/${s.file}`);
      }
    }
    // Exact-set equality: a NEW unbundled skill fails (bundle it or register it
    // here), and a backlog entry that gained coverage must be removed.
    expect([...unbundled].sort()).toEqual([...UNBUNDLED_BACKLOG].sort());
  });
});
