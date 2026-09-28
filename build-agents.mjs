// build-agents.mjs — Regional process-Agent generator.
//
// An *agent* here models a COMPLEX, MULTI-STEP business process, not a thin
// wrapper around a single skill. Each agent chains **at least 3 skill steps**
// (the substance of the process) inside a standard workflow spine
// (intake → run skills → reconcile → validate/submit), using the same agent
// schema the web Agent Designer produces (schemaVersion 1, ordered skill/custom
// steps). See the "Agents" section of README.md for the design rationale.
//
// Skills are grouped into process bundles (a partition of the domains the nine
// category folders map to; see src/categories.js in the web app). An agent is emitted
// for a bundle only when it has >= 3 skills. Regions where no single bundle
// reaches 3 — but that have >= 3 skills overall — get one region-wide
// "End-to-End Compliance" agent instead, so the whole compliance calendar still
// forms a genuine multi-step process. Regions with < 3 skills total get no agent
// (a skill gap, listed at the end of the generated AGENTS.md).
//
// Output — each agent is homed under its primary category folder (the first, in
// sorted order, of the category folders its skills live in):
//   <category>/agents.json                               ← manifest of the agents
//                                                          homed in that category
//   <category>/agents/<region>-<process>.agent.json      ← agent definition (JSON)
//   <category>/agents/<region>-<process>.agent.md        ← human-readable workflow
//                                                          (short: skill references
//                                                          + detail links)
//   <category>/agents/<region>-<process>.agent.full.md   ← self-contained copy: the
//                                                          same workflow with every
//                                                          skill's full body inlined
//                                                          (what "Copy agent" hands
//                                                          to the user's assistant)
// Plus a repo-root AGENTS.md index (git-ignored; regenerated on every run).
//
// Usage: node build-agents.mjs   (deterministic & idempotent; UUIDv5 ids).

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const ROOT = process.cwd();
const GENERATED_BY = "FinchContext Regional Agent Builder";
const SCHEMA_VERSION = 1;
const MIN_SKILL_STEPS = 3;

// Display names per region key. Keep in sync with REGION_NAMES in build.mjs.
const REGION_NAMES = {
  poland: "Poland", us: "United States", uk: "United Kingdom", germany: "Germany",
  france: "France", japan: "Japan", uae: "United Arab Emirates", czech: "Czech Republic",
  slovakia: "Slovakia", hungary: "Hungary", india: "India", brazil: "Brazil",
  mexico: "Mexico", italy: "Italy", spain: "Spain", china: "China", korea: "South Korea",
  indonesia: "Indonesia", "saudi-arabia": "Saudi Arabia", turkey: "Türkiye",
  australia: "Australia", canada: "Canada", argentina: "Argentina",
  "south-africa": "South Africa", "european-union": "European Union", romania: "Romania",
  belgium: "Belgium", portugal: "Portugal", greece: "Greece", netherlands: "Netherlands",
  malaysia: "Malaysia", singapore: "Singapore", switzerland: "Switzerland",
  taiwan: "Taiwan", sweden: "Sweden", ireland: "Ireland", thailand: "Thailand",
  norway: "Norway", israel: "Israel", universal: "Universal",
};

// Category folder slug → agent-generation domain. The library is now organised
// into the nine top-level category folders (mirroring the nine categories in
// finchcontext.web/src/categories.js); each folder maps to the process domain
// its skills feed. "audit" folds into "reporting" and "customs" into "vat" — the
// nine-category grouping merged those areas — so the audit process draws no
// skills and audit/customs work is chained inside the reporting/indirect-tax
// agents. Unknown slugs default to "tax".
const SLUG_DOMAIN = {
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

// Process bundles — a partition of the domains into coherent, real-world
// compliance processes. `domains` is order-significant (drives step order).
const PROCESSES = [
  {
    key: "indirect-tax",
    title: "Indirect Tax & E-Invoicing",
    domains: ["einvoicing", "vat"],
    blurb:
      "the recurring indirect-tax cycle — issue/convert structured e-invoices, " +
      "build the VAT/sales-tax return and control statements, and file the " +
      "related customs / trade-statistics declarations",
  },
  {
    key: "payroll-workforce",
    title: "Payroll & Workforce Compliance",
    domains: ["payroll"],
    blurb:
      "the pay-cycle close — payroll tax returns, social-security / pension " +
      "contributions and year-end wage statements",
  },
  {
    key: "direct-tax-reporting",
    title: "Corporate Tax & Statutory Reporting",
    domains: ["tax", "reporting"],
    blurb:
      "the annual close — corporate/income-tax returns and withholding, plus " +
      "statutory financial statements, disclosures and statistics filings",
  },
  {
    key: "risk-compliance-legal",
    title: "Risk, Compliance & Legal",
    domains: ["compliance", "legal"],
    blurb:
      "the risk & integrity workflow — AML/sanctions and regulatory reporting, " +
      "beneficial-ownership and information-exchange filings, and legal / " +
      "e-discovery production",
  },
  {
    key: "healthcare",
    title: "Healthcare Data Exchange",
    domains: ["healthcare"],
    blurb:
      "healthcare transaction processing — claims, eligibility, prescriptions " +
      "and enrolment in the market's mandated formats",
  },
  {
    key: "payments-treasury",
    title: "Payments & Treasury",
    domains: ["payments"],
    blurb:
      "treasury disbursement — building bank-ready payment and collection files " +
      "in the market's clearing formats",
  },
];
const PROCESS_BY_KEY = Object.fromEntries(PROCESSES.map((p) => [p.key, p]));

function titleCase(slug) {
  return slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

// Deterministic UUIDv5 in a fixed FinchContext-agents namespace.
const NS = "6f1b3d4e-7c2a-4a9f-9b6d-3e0a5c8d2f10";
function uuidv5(name) {
  const nsBytes = NS.replace(/-/g, "").match(/.{2}/g).map((h) => parseInt(h, 16));
  const h = createHash("sha1");
  h.update(Buffer.from(nsBytes));
  h.update(Buffer.from(name, "utf8"));
  const b = h.digest();
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = b.toString("hex").slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function buildAgent(region, proc, skills) {
  const regionName = REGION_NAMES[region] || titleCase(region);
  const name = `${regionName} ${proc.title} Agent`;
  const skillNames = skills.map((s) => s.name);
  const description =
    `Complex, multi-step ${proc.title} process for ${regionName}: ${proc.blurb}. ` +
    `Orchestrates ${skills.length} skills end to end with intake, cross-filing ` +
    `reconciliation and submission gates.`;

  const steps = [];
  let order = 1;
  steps.push({
    order: order++,
    type: "custom",
    title: "Intake & scope",
    instruction:
      `Collect the source data for the ${regionName} ${proc.title} cycle (PDFs, CSVs, ` +
      `ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / ` +
      `registration numbers) and the period in scope, then confirm which of these ` +
      `outputs are required this cycle: ${skillNames.join("; ")}.`,
  });
  for (const s of skills) {
    steps.push({
      order: order++,
      type: "skill",
      name: s.name,
      skillId: s.uuid,
      region,
      // Root-relative path of the skill's source markdown (skills.json `file`,
      // "<category>/skills/<skill>.md"). The web app and the doc builders turn it
      // into the skill's dedicated page URL (/ai-artifacts/<category>/skills/<skill>.html)
      // so every skill step deep-links to detail.
      skillFile: s.file,
      description: s.description,
    });
  }
  steps.push({
    order: order++,
    type: "custom",
    title: "Cross-filing reconciliation",
    instruction:
      `Reconcile shared figures and identifiers across every output produced above so ` +
      `the ${proc.title} filings agree with one another (e.g. invoice totals vs. the VAT ` +
      `return, gross pay vs. social-security bases, ledger vs. statutory accounts). ` +
      `Recompute every derived total — never trust a printed figure. Surface any ` +
      `discrepancy to the user before continuing.`,
  });
  steps.push({
    order: order++,
    type: "custom",
    title: "Validate & submit",
    instruction:
      `Run each output through its skill's own validation checklist. For each filing, ` +
      `state the submission channel and statutory deadline, list the pre-submission ` +
      `checks the user must perform in the official portal, and confirm with the user ` +
      `before they file.`,
  });

  return {
    schemaVersion: SCHEMA_VERSION,
    generatedBy: GENERATED_BY,
    uuid: uuidv5(`${region}/${proc.key}`),
    region,
    process: proc.key,
    name,
    description,
    skillStepCount: skills.length,
    steps,
  };
}

// Root-relative URL of a skill's dedicated, statically-rendered page — mirrors
// htmlPathFor() in build.mjs (skills.json `file` with .md → .html). The library
// is category-first (region is metadata, not a path segment), so the page lives
// at /ai-artifacts/<category>/skills/<skill>.html. Kept as an absolute /ai-artifacts/
// path so the link resolves both from the agent's static page and the in-app
// detail view.
function skillPageHref(skillFile) {
  return `/ai-artifacts/${skillFile.replace(/\.md$/, ".html")}`;
}

// Short, human-readable workflow: skill steps carry a one-line description plus a
// link to the skill's own detail page. This is what the agent's static detail
// page renders and what the in-app detail view mirrors.
function agentMarkdown(agent, proc) {
  const L = [];
  L.push(`# Agent: ${agent.name}`, "");
  L.push(agent.description, "");
  L.push(`**Region:** ${REGION_NAMES[agent.region] || agent.region}  `);
  L.push(`**Process:** ${proc.title}  `);
  L.push(`**Skill steps:** ${agent.skillStepCount}  `);
  L.push(`**Agent ID:** \`${agent.uuid}\``, "");
  L.push("---", "", "## Steps", "");
  agent.steps.forEach((step, idx) => {
    const isLast = idx === agent.steps.length - 1;
    if (step.type === "skill") {
      L.push(`### Step ${step.order}: ${step.name}`, "");
      L.push("**Type:** Skill  ");
      L.push(`**Region:** ${step.region}  `);
      L.push(`**Skill ID:** \`${step.skillId}\``, "");
      if (step.description) L.push(step.description, "");
      if (step.skillFile) {
        L.push(`[View skill details →](${skillPageHref(step.skillFile)})`, "");
      }
    } else {
      L.push(`### Step ${step.order}: ${step.title}`, "");
      L.push("**Type:** Custom", "");
      if (step.instruction) L.push(step.instruction, "");
    }
    if (!isLast) {
      L.push("> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.", "");
    }
    L.push("---", "");
  });
  L.push(`*Generated by ${GENERATED_BY} · Schema version ${agent.schemaVersion}*`);
  return L.join("\n");
}

// Self-contained copy of the agent: the same workflow spine, but each skill step
// inlines that skill's *entire* body (read from its source markdown) so the whole
// thing can be pasted into an AI assistant and run without fetching anything else.
// `skillBodies` maps skillId → the skill's full markdown. This is what the web
// "Copy agent" action and the static page's copy button hand to the user.
function agentFullMarkdown(agent, proc, skillBodies) {
  const L = [];
  L.push(`# Agent: ${agent.name}`, "");
  L.push(agent.description, "");
  L.push(`**Region:** ${REGION_NAMES[agent.region] || agent.region}  `);
  L.push(`**Process:** ${proc.title}  `);
  L.push(`**Skill steps:** ${agent.skillStepCount}  `);
  L.push(`**Agent ID:** \`${agent.uuid}\``, "");
  L.push(
    "This is the complete, self-contained agent: every skill step below includes " +
      "the skill's full instructions inline, so you can paste this whole document " +
      "into Claude or ChatGPT, add your data, and run the process end to end.",
    ""
  );
  L.push("---", "", "## Steps", "");
  agent.steps.forEach((step, idx) => {
    const isLast = idx === agent.steps.length - 1;
    if (step.type === "skill") {
      L.push(`### Step ${step.order}: ${step.name}`, "");
      L.push("**Type:** Skill  ");
      L.push(`**Region:** ${step.region}  `);
      L.push(`**Skill ID:** \`${step.skillId}\``, "");
      if (step.description) L.push(step.description, "");
      const body = skillBodies.get(step.skillId);
      if (body) {
        L.push(`**Full skill instructions — ${step.name}:**`, "");
        L.push(body.trim(), "");
      }
    } else {
      L.push(`### Step ${step.order}: ${step.title}`, "");
      L.push("**Type:** Custom", "");
      if (step.instruction) L.push(step.instruction, "");
    }
    if (!isLast) {
      L.push("> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.", "");
    }
    L.push("---", "");
  });
  L.push(`*Generated by ${GENERATED_BY} · Schema version ${agent.schemaVersion}*`);
  return L.join("\n");
}

// The region-wide fallback process (only used when no themed bundle reaches 3).
const ENDTOEND = {
  key: "end-to-end",
  title: "End-to-End Compliance",
  domains: null,
  blurb:
    "the whole-of-entity compliance calendar — every mandated filing the market " +
    "requires, run as one coordinated, cross-checked process",
};

// Region-specific, hand-curated agents that override the default domain bundles.
// For markets with a deep, multi-disciplinary practice (e.g. the US legal
// library), one "Risk, Compliance & Legal" agent over 40+ skills is too coarse,
// so the bundle in `replaces` is swapped for the finer-grained agents below.
// Each agent lists its skills by root-relative file path (skills.json `file`,
// "<category>/skills/<skill>.md"), in the order they should run. Skills may appear in more than one agent — these
// are workflows, not a partition.
const REGION_OVERRIDES = {
  us: {
    // The default tax+reporting bundle (14 skills, four unrelated owners) is too
    // coarse — split it the way the legal library is split, into role-aligned agents.
    replaces: ["risk-compliance-legal", "direct-tax-reporting"],
    agents: [
      {
        key: "federal-business-income-tax",
        title: "Federal Business Income Tax",
        blurb:
          "the annual entity-return cycle — partnership, corporate and exempt-" +
          "organization e-files (1065, 1120, 1120-S, 990) built from the books, " +
          "K-1 data extraction on the investor side, and the Delaware franchise " +
          "report that closes the entity's annual state duty",
        files: [
          "income-corporate-tax/skills/build-1065-mef-xml.md",
          "income-corporate-tax/skills/parse-schedule-k1.md",
          "income-corporate-tax/skills/build-1120-mef-xml.md",
          "income-corporate-tax/skills/build-1120s-mef-xml.md",
          "income-corporate-tax/skills/build-990-mef-xml.md",
          "income-corporate-tax/skills/build-delaware-franchise-report.md",
        ],
      },
      {
        key: "information-returns-withholding",
        title: "Information Returns & Withholding",
        blurb:
          "the January information-return run — W-9/W-8 payee validation up front, " +
          "then 1099 and 1042-S e-files, state CF/SF, corrections, bulk TIN matching " +
          "and IRIS TCC onboarding, all reconciled to the ledger's vendor and " +
          "payment totals",
        files: [
          "income-corporate-tax/skills/validate-w8-w9-withholding.md",
          "income-corporate-tax/skills/build-iris-tcc-application-worksheet.md",
          "income-corporate-tax/skills/build-bulk-tin-matching-request.md",
          "income-corporate-tax/skills/build-1099-iris-csv.md",
          "income-corporate-tax/skills/build-cfsf-state-1099-csv.md",
          "income-corporate-tax/skills/correct-1099-iris-csv.md",
          "income-corporate-tax/skills/migrate-publication-1220-to-iris-csv.md",
          "income-corporate-tax/skills/build-1042-s-iris.md",
          "income-corporate-tax/skills/build-1042-s-xml.md",
        ],
      },
      {
        key: "statutory-securities-reporting",
        title: "Statutory & Securities Reporting",
        blurb:
          "the regulated-filer reporting cycle — NAIC statutory annual statement, " +
          "ACORD P&C data message, SEC EDGAR inline XBRL, the high-frequency " +
          "EDGAR XML filings (Section 16 ownership forms, 13F holdings, Form D " +
          "offering notices), and the item-keyed brief of the filing once made",
        files: [
          "industry-solutions/skills/build-naic-annual-statement.md",
          "industry-solutions/skills/build-acord-xml.md",
          "reporting-audit/skills/build-edgar-ixbrl.md",
          "reporting-audit/skills/build-section16-forms-345-xml.md",
          "reporting-audit/skills/build-13f-information-table-xml.md",
          "reporting-audit/skills/build-form-d-xml.md",
          "reporting-audit/skills/build-sec-filing-brief.md",
        ],
      },
      {
        key: "risk-compliance",
        title: "Risk & Compliance",
        blurb:
          "the financial-crime & regulatory watch — sanctions screening, the full " +
          "BSA filing set (SAR, CTR, 8300, FBAR, beneficial ownership), FATCA " +
          "information reporting, prudential call reports and the annual " +
          "unclaimed-property (escheat) cycle from due diligence to the NAUPA II " +
          "report",
        files: [
          "risk-compliance-privacy/skills/screen-ofac-sdn.md",
          "risk-compliance-privacy/skills/build-sar-bsa-xml.md",
          "risk-compliance-privacy/skills/build-ctr-bsa-xml.md",
          "risk-compliance-privacy/skills/build-8300-bsa-efile.md",
          "risk-compliance-privacy/skills/build-fbar-114-batch-xml.md",
          "risk-compliance-privacy/skills/build-boi-foreign-fincen.md",
          "risk-compliance-privacy/skills/build-fatca-8966-xml.md",
          "risk-compliance-privacy/skills/build-ffiec-call-report.md",
          "risk-compliance-privacy/skills/build-escheat-due-diligence-batch.md",
          "risk-compliance-privacy/skills/build-naupa2-unclaimed-property.md",
        ],
      },
      {
        key: "legal-ediscovery-preservation",
        title: "Legal E-Discovery — Preservation & Collection",
        blurb:
          "the duty-to-preserve phase — issue and track the litigation hold, map " +
          "custodian ESI sources, set the FRCP 26(f) protocol, run early data " +
          "assessment and close collection with a hash-verified chain-of-custody " +
          "manifest",
        files: [
          "legal/skills/generate-legal-hold-notice.md",
          "legal/skills/build-legal-hold-notice-schema.md",
          "legal/skills/build-hold-compliance-report.md",
          "legal/skills/build-custodian-esi-source-map.md",
          "legal/skills/build-frcp-26f-esi-protocol.md",
          "legal/skills/build-early-data-assessment-report.md",
          "legal/skills/build-collection-chain-of-custody-log.md",
        ],
      },
      {
        key: "legal-review-privilege",
        title: "Legal Document Review & Privilege",
        blurb:
          "the review phase — the search-term hit report that defines the review " +
          "population, coding protocol, PII/PHI and cross-border privacy " +
          "screening, redaction instructions and the privilege log",
        files: [
          "legal/skills/build-search-term-hit-report.md",
          "legal/skills/generate-review-coding-protocol.md",
          "legal/skills/detect-pii-phi-in-document.md",
          "legal/skills/build-privacy-review-log.md",
          "legal/skills/build-redaction-instruction-set.md",
          "legal/skills/build-privilege-log.md",
        ],
      },
      {
        key: "legal-ediscovery-production",
        title: "Legal E-Discovery — Production & Delivery",
        blurb:
          "the production phase — Bates numbering, TAR validation, production QC, the " +
          "transmittal letter, the EDRM / Concordance-Relativity load files and the " +
          "FRCP 34 request-by-request production log",
        files: [
          "legal/skills/generate-bates-number-plan.md",
          "legal/skills/build-tar-validation-report.md",
          "legal/skills/build-production-qc-report.md",
          "legal/skills/build-production-transmittal-letter.md",
          "legal/skills/build-edrm-xml-package.md",
          "legal/skills/build-concordance-dat-load-file.md",
          "legal/skills/build-rfp-response-production-log.md",
        ],
      },
      {
        key: "legal-investigations",
        title: "Internal Investigations & Regulatory Response",
        blurb:
          "the investigation workflow — scoping memo, chronology, Upjohn interview " +
          "memos, and second-request / subpoena response tracking",
        files: [
          "legal/skills/build-investigation-plan.md",
          "legal/skills/build-investigation-chronology.md",
          "legal/skills/build-interview-memo.md",
          "legal/skills/build-second-request-compliance-tracker.md",
          "legal/skills/build-subpoena-response-index.md",
        ],
      },
      {
        key: "legal-contracts-ma",
        title: "Contracts & M&A",
        blurb:
          "the transactional workflow — contract abstraction and playbook review, " +
          "obligation tracking, and M&A due-diligence index and disclosure schedules",
        files: [
          "legal/skills/build-contract-abstract.md",
          "legal/skills/build-contract-review-issues-list.md",
          "legal/skills/build-obligation-register.md",
          "legal/skills/build-ma-due-diligence-index.md",
          "legal/skills/build-disclosure-schedules.md",
        ],
      },
      {
        key: "legal-operations",
        title: "Legal Operations, Billing & Spend",
        blurb:
          "the legal-ops workflow — matter intake and conflicts triage, status " +
          "reporting, LEDES e-billing, OCG exception review, UTBMS budgeting and " +
          "spend analytics",
        files: [
          "legal/skills/build-matter-intake-record.md",
          "legal/skills/build-matter-status-report.md",
          "legal/skills/build-ledes-1998b-invoice.md",
          "legal/skills/build-ocg-billing-exception-report.md",
          "legal/skills/build-matter-budget.md",
          "legal/skills/build-legal-spend-analytics.md",
        ],
      },
      {
        key: "legal-info-requests",
        title: "Information Requests & Disclosure",
        blurb:
          "the records & privacy-request workflow — FOIA requests, state-privacy " +
          "consumer-rights logging, and regulatory RFI / subpoena response tracking",
        files: [
          "legal/skills/foia-request-guide.md",
          "risk-compliance-privacy/skills/build-consumer-rights-request-log.md",
          "legal/skills/build-rfi-response-tracker.md",
          "legal/skills/build-subpoena-response-index.md",
        ],
      },
      {
        key: "litigation-support",
        title: "Litigation Support & Case Summaries",
        blurb:
          "the live-matter record workflow — page:line deposition summaries, " +
          "structured court-filing and opinion summaries with counsel-confirmed " +
          "deadline registers, and the master chronology they feed",
        files: [
          "legal/skills/summarize-deposition-transcript.md",
          "legal/skills/summarize-court-filing.md",
          "legal/skills/build-investigation-chronology.md",
        ],
      },
    ],
  },
  // Universal: the default tax+reporting bundle mixes two unrelated cycles —
  // international corporate income tax (transfer pricing + Pillar Two) and the
  // AEOI automatic exchange of information. Split into a dedicated BEPS
  // documentation agent and — now that the OECD CbC report and the CRS status-
  // message parser exist — a Global Information Exchange (AEOI) agent, so the CRS
  // report is no longer left without an agent.
  universal: {
    // risk-compliance-legal is also replaced: universal's only legal-domain skills
    // are the document-intelligence library, which deserves its own named agent
    // rather than the generic risk/compliance/legal label.
    // payments-treasury is replaced too: the cross-border cash cycle is three
    // distinct cycles with three different owners (the treasury analyst positions
    // cash, the AP manager runs the disbursement, the AR/cash-application team
    // clears receipts and reconciles the ledger). One 16-skill bundle would sit at
    // the wrong altitude; these three each reconcile their own outputs.
    replaces: ["direct-tax-reporting", "risk-compliance-legal", "payments-treasury"],
    agents: [
      {
        key: "document-intelligence",
        title: "Document Intelligence & Briefings",
        blurb:
          "the document-to-reader workflow — a layered, citation-anchored summary " +
          "of the source document, the version delta against the prior draft, a " +
          "one-page BLUF executive summary or agenda-keyed board pre-read for the " +
          "named decision-maker, a contextual review of the draft against its " +
          "intended audience, purpose and rule set, plain-language rewrites, the " +
          "decisions-and-actions register the meeting produces, and the " +
          "regulatory-change impact brief that starts the next cycle",
        files: [
          "industry-solutions/skills/build-document-summary.md",
          "industry-solutions/skills/build-document-delta-summary.md",
          "industry-solutions/skills/build-executive-summary.md",
          "industry-solutions/skills/build-board-briefing-pack.md",
          "industry-solutions/skills/build-contextual-document-review.md",
          "industry-solutions/skills/build-plain-language-rewrite-plan.md",
          "industry-solutions/skills/build-minutes-decisions-actions-register.md",
          "industry-solutions/skills/build-regulatory-change-impact-brief.md",
        ],
      },
      {
        key: "corpus-intelligence",
        title: "Corpus Summarization & Q&A",
        blurb:
          "the corpus-scale document-intelligence pipeline — inventory a large " +
          "document corpus (thousands to millions of files) and cut the map-reduce " +
          "plan, digest every batch into fixed-schema per-document records, roll " +
          "the shards up into a corpus synthesis whose coverage reconciles to the " +
          "plan ledger, and answer any question over the corpus with cited, " +
          "coverage-qualified answer briefs",
        files: [
          "industry-solutions/skills/build-corpus-inventory-plan.md",
          "industry-solutions/skills/build-corpus-document-digests.md",
          "industry-solutions/skills/build-corpus-rollup-synthesis.md",
          "industry-solutions/skills/build-corpus-qa-brief.md",
        ],
      },
      {
        key: "audit-fieldwork",
        title: "Audit & Assurance Fieldwork",
        blurb:
          "the external-audit fieldwork cycle — the PBC request list that opens the " +
          "engagement, the ISA 320 materiality memo, lead schedules tied to the " +
          "trial balance, the ISA 530 monetary-unit sampling plan, ISA 505 external " +
          "confirmations, and the ISA 450 summary of uncorrected misstatements " +
          "evaluated against the materiality the cycle started with",
        files: [
          "reporting-audit/skills/build-pbc-request-list.md",
          "reporting-audit/skills/build-materiality-calculation-memo.md",
          "reporting-audit/skills/build-audit-lead-schedule.md",
          "reporting-audit/skills/build-audit-sampling-plan.md",
          "reporting-audit/skills/build-external-confirmation-request.md",
          "reporting-audit/skills/build-uncorrected-misstatements-summary.md",
        ],
      },
      {
        key: "transfer-pricing",
        title: "Transfer Pricing & BEPS Documentation",
        blurb:
          "the annual transfer-pricing file — the BEPS Action 13 Master File and " +
          "Local File and the Pillar Two GloBE figures they feed, reconciled so the " +
          "arm's-length results tie across all three tiers",
        files: [
          "income-corporate-tax/skills/build-tp-master-file.md",
          "income-corporate-tax/skills/build-tp-local-file.md",
          "income-corporate-tax/skills/build-pillar2-globe-information-return.md",
        ],
      },
      {
        key: "information-exchange",
        title: "Global Information Exchange (AEOI)",
        blurb:
          "the automatic-exchange reporting loop — the CRS report, the OECD " +
          "country-by-country XML, and the status-message triage that turns " +
          "authority feedback into OECD2/OECD3 corrections",
        files: [
          "income-corporate-tax/skills/build-crs-oecd-xml.md",
          "income-corporate-tax/skills/build-cbc-oecd-xml.md",
          "income-corporate-tax/skills/parse-crs-status-message.md",
        ],
      },
      {
        key: "cash-position-forecasting",
        title: "Cash Positioning & Liquidity Forecasting",
        blurb:
          "the treasury analyst's daily and weekly liquidity cycle — the intraday " +
          "bank report that opens the day, the consolidated FX-converted group cash " +
          "position with its funding and sweep actions, and the 13-week rolling " +
          "forecast whose opening balance is that same position",
        files: [
          "payments-banking/skills/parse-camt052-intraday.md",
          "payments-banking/skills/build-daily-cash-position.md",
          "payments-banking/skills/build-13-week-cash-forecast.md",
        ],
      },
      {
        key: "payments-treasury",
        title: "Payment Run & Disbursement Controls",
        blurb:
          "the accounts-payable disbursement cycle — the payment proposal built from " +
          "the AP open items, beneficiary bank details screened for checksum and " +
          "bank-change fraud before anything is released, the credit-transfer and " +
          "direct-debit files in the market's clearing formats, the status report " +
          "that says what the bank accepted, and the exception register that turns " +
          "the rejects into repairs and master-data changes",
        files: [
          "payments-banking/skills/build-payment-run-proposal.md",
          "payments-banking/skills/validate-payee-bank-details.md",
          "payments-banking/skills/build-iso20022-pain001.md",
          "payments-banking/skills/build-sepa-direct-debit-pain008.md",
          "payments-banking/skills/parse-pain002-status.md",
          "payments-banking/skills/build-payment-exception-register.md",
        ],
      },
      {
        key: "cash-application-reconciliation",
        title: "Cash Application & Bank Reconciliation",
        blurb:
          "the receipts half of the cash cycle — end-of-day statements and " +
          "debit/credit notifications parsed into postable entries, the customer's " +
          "remittance advice normalised into invoice allocations, receipts matched " +
          "to open AR through a deterministic rule ladder, the book-to-bank " +
          "reconciliation that must agree without a plug line, and the bank fee " +
          "analysis that checks what the bank charged for all of it",
        files: [
          "payments-banking/skills/parse-camt053-statement.md",
          "payments-banking/skills/parse-mt940-statement.md",
          "payments-banking/skills/parse-camt054-notification.md",
          "payments-banking/skills/parse-remittance-advice.md",
          "payments-banking/skills/build-cash-application-matching.md",
          "payments-banking/skills/build-bank-reconciliation-statement.md",
          "payments-banking/skills/build-bank-fee-analysis.md",
        ],
      },
    ],
  },
  // UK & Germany: add a cross-domain Annual Statutory Close *workflow* agent on top
  // of the default partition agents (replaces nothing). Its whole reason to exist is
  // the year-end tie-out that the per-domain agents cannot express — payroll year-end
  // -> statutory accounts -> the income/trade-tax return, reconciled and co-filed.
  uk: {
    replaces: [],
    agents: [
      {
        key: "annual-statutory-close",
        title: "Annual Statutory Close",
        blurb:
          "the UK year-end close — PAYE year-end (final FPS, EPS) and P11D benefits, " +
          "the iXBRL statutory accounts, the CT600 corporation-tax return built from " +
          "those accounts, and the Companies House accounts and confirmation statement, " +
          "all reconciled to one set of figures",
        files: [
          "payroll/skills/build-rti-fps-xml.md",
          "payroll/skills/build-rti-eps-xml.md",
          "payroll/skills/build-p11d-expenses-benefits.md",
          "reporting-audit/skills/file-companies-house-ixbrl-accounts.md",
          "income-corporate-tax/skills/generate-ct600-and-ixbrl-accounts.md",
          "reporting-audit/skills/file-companies-house-confirmation-statement.md",
        ],
      },
    ],
  },
  germany: {
    replaces: [],
    agents: [
      {
        key: "annual-statutory-close",
        title: "Annual Statutory Close",
        blurb:
          "the German Jahresabschluss close — the Lohnsteuer-Anmeldung wage-tax leg, " +
          "the E-Bilanz tax balance sheet, the Gewerbesteuer trade-tax return computed " +
          "from it, and the Bundesanzeiger publication of the statutory accounts, all " +
          "reconciled to one set of figures",
        files: [
          "payroll/skills/generate-lohnsteuer-anmeldung-xml.md",
          "reporting-audit/skills/generate-e-bilanz-xbrl.md",
          "income-corporate-tax/skills/build-gewerbesteuer-xml.md",
          "reporting-audit/skills/generate-bundesanzeiger-offenlegung-xbrl.md",
        ],
      },
    ],
  },
  // Italy & Spain: same Annual Statutory Close workflow archetype as UK/Germany —
  // possible now that each region has all three legs (payroll year-end ↔
  // statutory accounts ↔ tax settlement). Added on top of the default partition
  // agents (replaces nothing).
  italy: {
    replaces: [],
    agents: [
      {
        key: "annual-statutory-close",
        title: "Annual Statutory Close",
        blurb:
          "the Italian year-end close — the Certificazione Unica certifications, the " +
          "Modello 770 reconciliation of every ritenuta to its F24 payment, and the " +
          "bilancio XBRL filed at the Registro delle Imprese, all tied to one set of " +
          "payroll and ledger figures",
        files: [
          "payroll/skills/build-certificazione-unica-xml.md",
          "income-corporate-tax/skills/build-modello-770.md",
          "income-corporate-tax/skills/build-f24-delega-pagamento.md",
          "reporting-audit/skills/build-bilancio-xbrl.md",
        ],
      },
    ],
  },
  // Belgium: the employer year cycle — quarterly DmfA wage bases roll up into the
  // annual 281.10 fiches and into the personnel costs of the CBSO accounts. The
  // three legs sit in different domains (payroll ×2, reporting ×1), so no default
  // bundle reaches the threshold; the workflow override is what makes them an agent.
  belgium: {
    replaces: [],
    agents: [
      {
        key: "annual-statutory-close",
        title: "Annual Statutory Close",
        blurb:
          "the Belgian employer year-end — four DmfA quarters, the Belcotax 281.10/" +
          "281.50 fiches reconciled to them and to the précompte payments, and the " +
          "NBB/CBSO annual accounts whose personnel costs tie to the same wage base",
        files: [
          "payroll/skills/build-dmfa-declaration.md",
          "payroll/skills/build-belcotax-281-xml.md",
          "reporting-audit/skills/build-nbb-cbso-annual-accounts.md",
        ],
      },
    ],
  },
  spain: {
    replaces: [],
    agents: [
      {
        key: "annual-statutory-close",
        title: "Annual Statutory Close",
        blurb:
          "the Spanish year-end close — the Modelo 190 annual withholding summary " +
          "reconciled to the four Modelo 111 quarters, the cuentas anuales XBRL, and " +
          "the Modelo 200 corporate-tax return built from the same accounts",
        files: [
          "income-corporate-tax/skills/build-modelo-111.md",
          "income-corporate-tax/skills/build-modelo-190.md",
          "reporting-audit/skills/build-cuentas-anuales-xbrl.md",
          "income-corporate-tax/skills/build-modelo-200.md",
        ],
      },
    ],
  },
};

// ── Reconstruct a per-region skill view from the category-first source ───────
// The library is organised by category now: each <category>/skills.json lists
// skills that carry their own `region` field, and `file` is the root-relative
// "<category>/skills/<skill>.md". The generator still reasons per region, so rebuild the
// region→skills grouping it has always worked from.
function categoryDirs() {
  return readdirSync(ROOT)
    .filter(
      (d) =>
        !d.startsWith(".") &&
        d !== "node_modules" &&
        d !== "dist" &&
        d !== "tests" &&
        statSync(join(ROOT, d)).isDirectory() &&
        existsSync(join(ROOT, d, "skills.json"))
    )
    .sort();
}

const categories = categoryDirs();
const regionSkills = new Map(); // region -> [skill]
for (const cat of categories) {
  const manifest = JSON.parse(readFileSync(join(ROOT, cat, "skills.json"), "utf8"));
  for (const s of manifest.skills) {
    if (!regionSkills.has(s.region)) regionSkills.set(s.region, []);
    regionSkills.get(s.region).push(s);
  }
}
const regions = [...regionSkills.keys()].sort();

// Agents are homed under their PRIMARY category folder — the first, in sorted
// order, of the categories their skills touch — so a category's agents/ tree
// holds every region's agents whose primary category is that one, kept distinct
// by a "<region>-<process>" filename. Clear stale agents/ trees up front so the
// build is idempotent.
for (const cat of categories) rmSync(join(ROOT, cat, "agents"), { recursive: true, force: true });
const catAgents = new Map(); // category -> [agent manifest entry]

const indexRows = [];
const skipped = [];
let agentCount = 0;

for (const region of regions) {
  const regionSkillList = regionSkills.get(region);
  // group skills by domain
  const byDomain = new Map();
  for (const s of regionSkillList) {
    const slug = s.file.split("/")[0];
    const dom = SLUG_DOMAIN[slug] || "tax";
    if (!byDomain.has(dom)) byDomain.set(dom, []);
    byDomain.get(dom).push(s);
  }

  // Build themed process agents where the bundle has >= MIN_SKILL_STEPS skills.
  // Steps run in the process's domain order, then by file within each domain —
  // a global sort by file would put e.g. legal/ before risk-compliance-privacy/
  // and run the e-discovery steps ahead of the AML/regulatory ones.
  const built = [];
  for (const proc of PROCESSES) {
    const skills = proc.domains.flatMap((d) =>
      (byDomain.get(d) || []).slice().sort((a, b) => a.file.localeCompare(b.file))
    );
    if (skills.length >= MIN_SKILL_STEPS) built.push({ proc, skills });
  }

  // Fallback: no themed agent but >= MIN_SKILL_STEPS skills overall → one
  // region-wide End-to-End Compliance agent over every skill.
  if (built.length === 0) {
    const all = regionSkillList.slice().sort((a, b) => a.file.localeCompare(b.file));
    if (all.length >= MIN_SKILL_STEPS) built.push({ proc: ENDTOEND, skills: all });
  }

  // Apply region-specific overrides: drop the replaced default bundles and add
  // the hand-curated agents in their place.
  const override = REGION_OVERRIDES[region];
  if (override) {
    const byFile = new Map(regionSkillList.map((s) => [s.file, s]));
    const replaced = new Set(override.replaces);
    for (let i = built.length - 1; i >= 0; i--) {
      if (replaced.has(built[i].proc.key)) built.splice(i, 1);
    }
    for (const def of override.agents) {
      const skills = def.files.map((f) => {
        const s = byFile.get(f);
        if (!s) throw new Error(`override ${region}/${def.key}: no skill at ${f}`);
        return s;
      });
      built.push({ proc: { key: def.key, title: def.title, blurb: def.blurb, domains: null }, skills });
    }
  }

  if (built.length === 0) {
    skipped.push({ region, skills: regionSkillList.length });
    continue;
  }

  for (const { proc, skills } of built) {
    const agent = buildAgent(region, proc, skills);
    if (agent.skillStepCount < MIN_SKILL_STEPS) throw new Error(`agent ${region}/${proc.key} has < ${MIN_SKILL_STEPS} skill steps`);
    // Load each skill's full body once so the self-contained copy can inline it.
    const skillBodies = new Map(
      skills.map((s) => [s.uuid, readFileSync(join(ROOT, s.file), "utf8")])
    );
    // The folder slugs of the agent's skill steps (first path segment of each
    // skill's `file`, e.g. "indirect-tax-trade/skills/…md" → "indirect-tax-trade").
    // The web app maps these to its
    // top-level categories (categories.js) so a category page can list every
    // agent that touches that category — an agent chains skills across several
    // categories, so this is a multi-valued signal, not a single "process". The
    // first slug (sorted) is the agent's home/primary category folder.
    const categorySlugs = [
      ...new Set(skills.map((s) => (s.file || "").split("/")[0]).filter(Boolean)),
    ].sort();
    const primaryCat = categorySlugs[0];
    const base = `${primaryCat}/agents/${region}-${proc.key}`;
    const jsonFile = `${base}.agent.json`;
    const mdFile = `${base}.agent.md`;
    const fullMdFile = `${base}.agent.full.md`;
    mkdirSync(join(ROOT, primaryCat, "agents"), { recursive: true });
    writeFileSync(join(ROOT, jsonFile), JSON.stringify(agent, null, 2) + "\n");
    writeFileSync(join(ROOT, mdFile), agentMarkdown(agent, proc) + "\n");
    writeFileSync(join(ROOT, fullMdFile), agentFullMarkdown(agent, proc, skillBodies) + "\n");
    if (!catAgents.has(primaryCat)) catAgents.set(primaryCat, []);
    catAgents.get(primaryCat).push({
      uuid: agent.uuid,
      process: proc.key,
      region,
      name: agent.name,
      description: agent.description,
      skillStepCount: agent.skillStepCount,
      stepCount: agent.steps.length,
      categorySlugs,
      file: jsonFile,
      doc: mdFile,
      fullDoc: fullMdFile,
    });
    indexRows.push({ region, regionName: REGION_NAMES[region] || region, proc: proc.title, key: proc.key, name: agent.name, skillSteps: agent.skillStepCount, jsonFile });
    agentCount++;
  }
}

// Write one agents.json per category (the source manifest build.mjs reads),
// sorted for stable, deterministic output.
for (const [cat, agents] of [...catAgents].sort((a, b) => a[0].localeCompare(b[0]))) {
  agents.sort((a, b) => a.region.localeCompare(b.region) || a.process.localeCompare(b.process));
  writeFileSync(join(ROOT, cat, "agents.json"), JSON.stringify({ category: cat, agents }, null, 2) + "\n");
}

// ── Root AGENTS.md index ────────────────────────────────────────────────────
const idx = [];
idx.push("# Regional Agents Index", "");
idx.push(`Auto-generated by \`build-agents.mjs\`. **${agentCount} agents** across **${new Set(indexRows.map((r) => r.region)).size} regions** — each a complex, multi-step process with **at least ${MIN_SKILL_STEPS} skill steps**.`, "");
idx.push("Skills are grouped into process bundles (a partition of the nine agent-generation domains, one per top-level category in the web app's `categories.js`); an agent is emitted only when a bundle has ≥3 skills. Regions where no bundle reaches 3 but that have ≥3 skills get one region-wide *End-to-End Compliance* agent, and `REGION_OVERRIDES` swaps in finer, hand-curated agents where a default bundle is too coarse. The library is category-first, so each agent is stored under its primary category folder (`<category>/agents/<region>-<process>.agent.json`). See the [Agents section of README.md](README.md#agents).");
let cur = null;
for (const r of indexRows) {
  if (r.region !== cur) {
    cur = r.region;
    idx.push("", `## ${r.regionName} (\`${r.region}\`)`, "");
    idx.push("| Agent | Process | Skill steps | Definition |", "|---|---|---|---|");
  }
  idx.push(`| ${r.name} | ${r.proc} | ${r.skillSteps} | [\`${r.jsonFile}\`](${r.jsonFile}) |`);
}
if (skipped.length) {
  idx.push("", "## Regions without an agent (insufficient skills)", "");
  idx.push("These markets have fewer than 3 skills total, so no complex multi-step agent can be formed yet; authoring more skills for a market is what unlocks its first agent.", "");
  idx.push("| Region | Skills |", "|---|---|");
  for (const s of skipped) idx.push(`| ${REGION_NAMES[s.region] || s.region} (\`${s.region}\`) | ${s.skills} |`);
}
idx.push("");
writeFileSync(join(ROOT, "AGENTS.md"), idx.join("\n"));

console.log(`Generated ${agentCount} agents across ${new Set(indexRows.map((r) => r.region)).size} regions; skipped ${skipped.length} (${skipped.map((s) => s.region).join(", ") || "none"}).`);
