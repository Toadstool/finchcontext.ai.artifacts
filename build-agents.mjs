// build-agents.mjs — Regional Agent generator.
//
// Reads every region's skills.json, groups skills by category (the first path
// segment of skill.file), and emits one *agent* per category per region. An
// agent is an ordered workflow that wraps a category's skill(s) in standard
// scaffolding steps (intake → run each skill → validate → package), using the
// same agent schema the web Agent Designer produces (schemaVersion 1, ordered
// skill/custom steps). See AGENTS-PLAN.md for the design rationale.
//
// Output per region:
//   <region>/agents.json                     ← manifest of the region's agents
//   <region>/agents/<category>.agent.json     ← agent definition (JSON)
//   <region>/agents/<category>.agent.md       ← human-readable workflow
// Plus a repo-root AGENTS.md index.
//
// Usage: node build-agents.mjs
//
// Deterministic: agent UUIDs are derived (UUIDv5) from region+category, so
// re-running is stable and idempotent.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const ROOT = process.cwd();
const SKILL_REPO_DESC = "FinchContext Regional Agent Builder";
const SCHEMA_VERSION = 1;

const REGION_NAMES = {
  poland: "Poland", us: "United States", uk: "United Kingdom", germany: "Germany",
  france: "France", japan: "Japan", uae: "United Arab Emirates", czech: "Czech Republic",
  slovakia: "Slovakia", hungary: "Hungary", india: "India", brazil: "Brazil",
  mexico: "Mexico", italy: "Italy", spain: "Spain", china: "China", korea: "South Korea",
  indonesia: "Indonesia", "saudi-arabia": "Saudi Arabia", turkey: "Türkiye",
  australia: "Australia", canada: "Canada", argentina: "Argentina",
  "south-africa": "South Africa", "european-union": "European Union", romania: "Romania",
  belgium: "Belgium", portugal: "Portugal", greece: "Greece", netherlands: "Netherlands",
  malaysia: "Malaysia", singapore: "Singapore", global: "Global",
};

// Category slug → display label. Acronyms and official system names are spelled
// the way they appear in skill titles; unknown slugs fall back to Title Case.
const CATEGORY_LABELS = {
  vat: "VAT", "sales-tax": "Sales & Use Tax", gst: "GST", mtd: "MTD VAT",
  tax: "Tax", "corporate-tax": "Corporate Tax", "corporation-tax": "Corporation Tax",
  "business-tax": "Business Tax", "local-tax": "Local Tax", "withholding-tax": "Withholding Tax",
  "financial-tax": "Financial Transaction Tax", "tax-optimization": "Tax Optimization",
  pit: "PIT", wht: "WHT", tds: "TDS", cis: "CIS", trusts: "Trusts",
  "information-returns": "Information Returns", einvoicing: "E-Invoicing", ksef: "KSeF",
  jpk: "JPK", mydata: "myDATA", "online-szamla": "Online Számla",
  "qualified-invoice": "Qualified Invoice", "saf-t": "SAF-T", sped: "SPED",
  payroll: "Payroll", "paye-rti": "PAYE RTI", "social-security": "Social Security",
  super: "Superannuation", pensions: "Pensions", zus: "ZUS",
  "health-insurance": "Health Insurance", healthcare: "Healthcare", "healthcare-edi": "Healthcare EDI",
  aml: "AML", sanctions: "Sanctions", fincen: "FinCEN", fatca: "FATCA", esr: "ESR",
  ubo: "UBO", dac7: "DAC7", "data-protection": "Data Protection",
  "legal-ediscovery": "Legal e-Discovery", "legal-disputes": "Legal Disputes",
  "legal-billing": "Legal Billing", "legal-corporate": "Legal Corporate", "legal-ops": "Legal Ops",
  "legal-arbitration": "Legal Arbitration", regulatory: "Regulatory Reporting",
  "financial-statements": "Financial Statements", "financial-reporting": "Financial Reporting",
  disclosure: "Disclosure", sec: "SEC Reporting", "companies-house": "Companies House",
  customs: "Customs", intrastat: "Intrastat", eway: "E-Way Bill", ekaer: "EKÁER",
  logistics: "Logistics", statistics: "Statistics", payments: "Payments", banking: "Banking",
  insurance: "Insurance", sustainability: "Sustainability", esrs: "ESRS", foia: "FOIA",
  accounting: "Accounting",
};

function titleCase(slug) {
  return slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}
const catLabel = (slug) => CATEGORY_LABELS[slug] || titleCase(slug);

// Deterministic UUIDv5 (SHA-1 based) in the FinchContext agents namespace.
const NS = "6f1b3d4e-7c2a-4a9f-9b6d-3e0a5c8d2f10"; // fixed namespace for agents
function uuidv5(name) {
  const nsBytes = NS.replace(/-/g, "").match(/.{2}/g).map((h) => parseInt(h, 16));
  const nameBytes = Buffer.from(name, "utf8");
  const h = createHash("sha1");
  h.update(Buffer.from(nsBytes));
  h.update(nameBytes);
  const b = h.digest();
  b[6] = (b[6] & 0x0f) | 0x50; // version 5
  b[8] = (b[8] & 0x3f) | 0x80; // variant
  const hex = b.toString("hex").slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function buildAgent(region, category, skills) {
  const regionName = REGION_NAMES[region] || titleCase(region);
  const label = catLabel(category);
  const name = `${regionName} ${label} Agent`;
  const skillNames = skills.map((s) => s.name);
  const description =
    `End-to-end ${label} workflow for ${regionName}. Intakes source data, runs ` +
    `${skills.length === 1 ? "the" : `each of the ${skills.length}`} ` +
    `${label} skill${skills.length === 1 ? "" : "s"} in order, then validates, reconciles ` +
    `and packages the output${skills.length === 1 ? "" : "s"} for submission. ` +
    `Wraps: ${skillNames.join("; ")}.`;

  const steps = [];
  let order = 1;

  steps.push({
    order: order++,
    type: "custom",
    title: "Intake & scope",
    instruction:
      `Collect the source data needed for ${regionName} ${label} (PDFs, CSVs, ledger ` +
      `exports, JSON). Confirm the legal entity, identifiers (tax/registration numbers) ` +
      `and the filing period in scope, and confirm which of the following outputs are ` +
      `required this cycle: ${skillNames.join("; ")}.`,
  });

  for (const s of skills) {
    steps.push({
      order: order++,
      type: "skill",
      name: s.name,
      skillId: s.uuid,
      region,
      description: s.description,
    });
  }

  steps.push({
    order: order++,
    type: "custom",
    title: "Validate & reconcile",
    instruction:
      `Run each generated output through its skill's own validation checklist. ` +
      `Reconcile shared figures and identifiers across the outputs (e.g. totals, tax ` +
      `IDs, period) so the ${label} submissions are mutually consistent. Recompute — do ` +
      `not trust printed totals. Flag anything ambiguous to the user before continuing.`,
  });

  steps.push({
    order: order++,
    type: "custom",
    title: "Package & submit",
    instruction:
      `Assemble the validated ${label} output(s) for ${regionName}. State the submission ` +
      `channel and statutory deadline for each, list any pre-submission checks the user ` +
      `must perform in the official portal, and confirm with the user before they file.`,
  });

  return {
    schemaVersion: SCHEMA_VERSION,
    generatedBy: SKILL_REPO_DESC,
    uuid: uuidv5(`${region}/${category}`),
    region,
    category,
    name,
    description,
    steps,
  };
}

function agentMarkdown(agent) {
  const L = [];
  L.push(`# Agent: ${agent.name}`, "");
  L.push(agent.description, "");
  L.push(`**Region:** ${REGION_NAMES[agent.region] || agent.region}  `);
  L.push(`**Category:** ${catLabel(agent.category)}  `);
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
  L.push(`*Generated by ${SKILL_REPO_DESC} · Schema version ${agent.schemaVersion}*`);
  return L.join("\n");
}

// ── Drive over all regions ──────────────────────────────────────────────────
const regions = readdirSync(ROOT).filter((d) => {
  if (d.startsWith(".")) return false;
  const p = join(ROOT, d);
  return statSync(p).isDirectory() && existsSync(join(p, "skills.json"));
}).sort();

const indexRows = [];
let agentCount = 0;

for (const region of regions) {
  const manifest = JSON.parse(readFileSync(join(ROOT, region, "skills.json"), "utf8"));
  const byCat = new Map();
  for (const s of manifest.skills) {
    const cat = s.file.split("/")[0];
    if (!byCat.has(cat)) byCat.set(cat, []);
    byCat.get(cat).push(s);
  }
  const cats = [...byCat.keys()].sort();
  const agentsDir = join(ROOT, region, "agents");
  mkdirSync(agentsDir, { recursive: true });

  const regionManifest = { region, agents: [] };
  for (const cat of cats) {
    const skills = byCat.get(cat).slice().sort((a, b) => a.file.localeCompare(b.file));
    const agent = buildAgent(region, cat, skills);
    const jsonFile = `agents/${cat}.agent.json`;
    const mdFile = `agents/${cat}.agent.md`;
    writeFileSync(join(ROOT, region, jsonFile), JSON.stringify(agent, null, 2) + "\n");
    writeFileSync(join(ROOT, region, mdFile), agentMarkdown(agent) + "\n");
    regionManifest.agents.push({
      uuid: agent.uuid,
      category: cat,
      name: agent.name,
      description: agent.description,
      skillCount: skills.length,
      stepCount: agent.steps.length,
      file: jsonFile,
      doc: mdFile,
    });
    indexRows.push({ region, regionName: REGION_NAMES[region] || region, cat, label: catLabel(cat), name: agent.name, skillCount: skills.length });
    agentCount++;
  }
  writeFileSync(join(ROOT, region, "agents.json"), JSON.stringify(regionManifest, null, 2) + "\n");
}

// ── Root AGENTS.md index ────────────────────────────────────────────────────
const idx = [];
idx.push("# Regional Agents Index", "");
idx.push(`Auto-generated by \`build-agents.mjs\`. **${agentCount} agents** — one per category per region — across **${regions.length} regions**.`, "");
idx.push("Each agent is an ordered workflow (intake → run each skill → validate → package) built on the region's existing skills, using the same schema as the web Agent Designer. See [AGENTS-PLAN.md](AGENTS-PLAN.md) for design and [AUTHORING.md](AUTHORING.md) for skills.", "");
let curRegion = null;
for (const r of indexRows) {
  if (r.region !== curRegion) {
    curRegion = r.region;
    idx.push("", `## ${r.regionName} (\`${r.region}\`)`, "");
    idx.push("| Agent | Category | Skills | Definition |", "|---|---|---|---|");
  }
  idx.push(`| ${r.name} | \`${r.cat}\` | ${r.skillCount} | [\`${r.region}/agents/${r.cat}.agent.json\`](${r.region}/agents/${r.cat}.agent.json) |`);
}
idx.push("");
writeFileSync(join(ROOT, "AGENTS.md"), idx.join("\n"));

console.log(`Generated ${agentCount} agents across ${regions.length} regions.`);
