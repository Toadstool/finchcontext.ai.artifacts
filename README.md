# FinchContext — Skill & Agent Authoring Guide

> This is the repository README. It explains how a FinchContext **skill** is built,
> what it must contain, what input it accepts, and what outcome a user gets when they
> run it — and, one level up, how **agents** chain skills into complete compliance
> processes and what separates a genuinely useful agent from a thin one.

---

## What is a skill?

A skill is a **self-contained markdown document** that tells an AI assistant (Claude, ChatGPT) exactly how to convert ordinary source data into a specific structured output format. When a user runs a skill they paste the full markdown into their AI assistant together with their source data. The AI then follows the skill's instructions and produces the target file.

Skills do **one concrete thing**: they convert. They never require the user to install software, set up credentials, or write code. All processing happens inside the user's own AI assistant, so source data never leaves their control.

> **Skills vs. agents.** A *skill* is one conversion. An *agent* is a complex, multi-step
> process that chains **three or more skills** into an end-to-end compliance workflow
> (e.g. an indirect-tax cycle: e-invoices → VAT return → customs filings). You author
> skills by hand; agents are **generated** from them — see [Agents](#agents).

Examples of what a skill produces:

- An upload-ready KSeF FA(2) XML from a scanned Polish VAT invoice
- An IRS MeF XML from a firm's quarterly payroll figures
- An ASC X12 EDI transaction from a patient-encounter record
- A LEDES 1998B legal e-billing file from law-firm time entries

---

## Repository structure

The library is **category-first**: skills are organised by category, and **region
is a per-skill metadata field** (not a folder). All regions' skills of a category
live together in one folder.

```
<category>/
  skills.json              ← manifest of every skill in this category (all regions)
  skills/
    <skill-name>.md        ← the skill itself
  agents.json              ← manifest of the agents homed in this category (generated)
  agents/
    <region>-<process>.agent.json   ← an agent: a multi-step process over ≥3 skills (generated)
    <region>-<process>.agent.md     ← human-readable rendering of the agent (generated)
```

Each category folder holds its skills and agents in two sibling subfolders —
`skills/` (hand-authored `.md` skills) and `agents/` (generated) — with the
`skills.json` and `agents.json` manifests at the category root. A category
without a generated agent has no `agents/` folder.

- **Category** folders are the nine top-level categories (`income-corporate-tax`, `indirect-tax-trade`, `einvoicing`, `payroll`, `reporting-audit`, `risk-compliance-privacy`, `legal`, `industry-solutions`, `payments-banking`), mirroring the nine categories in `finchcontext.web/src/categories.js`. They are the library's primary axis and the URL segment for the published pages (`/ai-artifacts/<category>/skills/<skill>.html`).
- **Region** is a `region` field on every skill (and agent), whose valid values match the keys in `REGION_NAMES` in `build.mjs` (e.g. `us`, `poland`, `uk`). It drives page labels, the web app's markets, and agent grouping — but is never a path segment.
- **Skill file names** use lowercase kebab-case and describe the action: `generate-ksef-fa2-xml.md`, `build-941-mef-xml.md`. A skill's `file` in the manifest is the root-relative `<category>/skills/<skill-name>.md`. Where the same file name would collide across regions, the region slug is appended (`build-ledes-1998b-billing-canada.md`).
- **Agents** are not hand-authored — each category's `agents/` tree and `agents.json` are generated from the skills by `build-agents.mjs` (see [Agents](#agents)). An agent is homed under its **primary category** (the first, in sorted order, of the categories its skills touch) and named `<region>-<process>`. The repo-root `AGENTS.md` indexes them all.

---

## The skill file (`.md`)

### Required sections — in order

#### 1. H1 title

```markdown
# <Verb> <Source> into <Target Format>
```

Action-oriented. States what is converted into what. Used as the canonical skill title in SEO pages and the `llms.txt` index.

Examples:
- `# Convert an Invoice into KSeF FA(2) XML`
- `# Build IRS Form 941 E-File (94x MeF XML)`
- `# Build Health Care Claim EDI (X12 837)`

#### 2. Skill metadata block

Opens with an H2 restatement, then a short metadata block:

```markdown
## Skill: <one-line description>

**Region:** <Region name>
**Category:** <Category name and official system acronym>
**Does:** <One sentence — input → output, what the AI does>
**Schema version:** <version string, if applicable>
```

Follow the metadata with a short blockquote warning (if relevant) noting the AI's role, what to validate externally, and any version-drift risk.

#### 3. Procedure

A numbered list of steps titled `## Conversion procedure` (or a domain-appropriate equivalent such as `## Filing procedure`). Steps run in order:

1. **Read the source** — describe all accepted input formats (PDF, CSV, JSON, pasted text) and how to handle each.
2. **Extract fields** — enumerate every field the AI must find in the source. If a required field is missing or ambiguous, the AI must ask rather than guess.
3. **Normalize** — specify all normalisation rules (date format, number formatting, code mapping, identifier stripping).
4. **Compute** — define any derived values (totals, taxes, checksums). The AI must always recompute; never blindly copy a printed total.
5. **Emit the output** — reference the document structure section and the worked example as the template.
6. **Validate** — reference the validation checklist at the bottom.

Adapt step names and count to the skill's domain; the point is a deterministic, auditable procedure.

#### 4. Field mapping table

A markdown table mapping source fields to target fields:

```markdown
## Source → <Format> field map

| From the source | → Target element / field |
|---|---|
| Seller tax ID | `Podmiot1/.../NIP` |
| Invoice number | `Fa/P_2` |
```

Every required output field must appear in this table. Optional/conditional fields get a note.

#### 5. Worked example

```markdown
## Worked example (end-to-end)

### Input — <description of source>

<raw source data, e.g. extracted PDF text or a JSON snippet>

### After extraction + normalization (intermediate)

<structured representation, e.g. a JSON object>

### Output — <target format name>

<the complete output file, e.g. full XML>
```

The example must be complete and accurate. It serves as the AI's primary template. Show every normalisation transformation explicitly in a closing note (e.g. `123-45-6789` → `123456789`, `15.01.2024` → `2024-01-15`).

#### 6. Document / output structure

A tree diagram or annotated outline of the target format's top-level structure:

```markdown
## Document structure

```
RootElement
├── Header
├── Party (seller)
├── Party (buyer)
└── Body
    ├── LineItem ...
    ├── Totals
    └── Payment
```
```

Include brief inline notes on mandatory vs. optional blocks.

#### 7. Code tables

Lookup tables for every enumeration the AI must map (VAT rates, payment method codes, record type codes, adjustment reason codes, etc.):

```markdown
## Code tables

### <Enumeration name>

| Code | Meaning |
|---|---|
| `23` | 23% standard rate |
```

#### 8. Calculation rules

Explicit formulas, rounding rules, and reconciliation invariants. Use plain arithmetic notation:

```markdown
## Calculation rules

- **Line net** = quantity × net unit price, rounded to 2 decimals.
- **Line VAT** = line net × rate, rounded to 2 decimals.
- **Gross total** = net total + VAT total, rounded to 2 decimals.
- Recompute every total from line items; flag any mismatch with the source.
```

#### 9. Validation checklist

A Markdown task-list the AI must work through before returning output:

```markdown
## Validation checklist

- [ ] All required fields extracted; AI asked about anything missing or ambiguous
- [ ] Identifiers and dates normalised to the correct format
- [ ] Calculated totals reconcile with per-line sums
- [ ] Recomputed totals match the source (or discrepancy flagged)
- [ ] Output validated against the official schema / spec
```

Tailor the items to the skill's domain. The checklist is the last thing in the file.

---

## The manifest (`skills.json`)

Each category folder contains exactly one `skills.json`, listing that category's
skills across every region:

```json
{
  "category": "<category-slug>",
  "skills": [
    {
      "uuid": "<UUID v4>",
      "name": "<Display name — title case, ≤ 60 chars>",
      "description": "<One sentence: what input → what output, naming the target format>",
      "tags": ["<lowercase tag>", "..."],
      "region": "<region-key>",
      "file": "<category>/skills/<skill-name>.md"
    }
  ]
}
```

### Field rules

| Field | Rule |
|---|---|
| `uuid` | Generate a new UUID v4 for each skill. Never reuse. |
| `name` | Title case. Start with a strong verb (`Build`, `Convert`, `Generate`, `Parse`, `File`, `Screen`). Match the H1 closely. |
| `description` | One sentence. Lead with the conversion: "Convert X into Y — describe key aspects". It is shown in full on cards and pages, but the build clamps the `<meta name="description">` to about 160 characters on a word boundary, so the essential conversion must come first. |
| `tags` | Lowercase, trimmed and unique within the skill (the structural tests enforce this); prefer hyphens in multi-word tags. Include: target format/standard, region, topic area, and at least one action verb. Tags feed the site search and the page's keywords meta. |
| `region` | The market the skill targets — a key from `REGION_NAMES` in `build.mjs` (e.g. `us`, `germany`, `universal`). |
| `file` | Root-relative `<category>/skills/<skill-name>.md` (the category matches the containing folder). Use kebab-case. |

---

## Agents

An **agent** is a portable workflow that orchestrates several skills into one complex,
multi-step process the user runs in their own AI assistant — the same delivery model as a
skill, one level up. The web **Agent Designer** (`finchcontext.web → /agent-design`) lets
users build agents interactively; this repo also ships a **pre-built agent per process per
region**, generated from the skill library so every market has ready-made workflows.

### What makes something an agent (not a skill)

- It models a **real business process**, not a single conversion.
- It has **at least 3 skill steps** — fewer than that is just a skill, run directly.
- It **reconciles across** its outputs (e.g. invoice totals vs. the VAT return; gross pay
  vs. social-security bases) — the value an agent adds over running skills one by one.

### Criteria for the most useful agents

The bar for *"agent exists"* (≥3 skills in a bundle) is low on purpose — the generator
enforces it mechanically. The bar for a *genuinely useful* agent is higher. Use the
criteria below, in priority order, when deciding how to bundle skills, where to split a
bundle, and whether a new agent earns its place. They are also the rubric the
[Agent Designer](https://finchcontext.com/agent-design) hints at and that
`build-agents.mjs` is built to satisfy.

1. **Mirrors a real, recurring cycle.** The single most important test. A useful agent
   maps one-to-one onto a process a real role actually repeats on a calendar — the monthly
   indirect-tax close, the pay-run close, the annual statutory close, an e-discovery
   production. If you can't name the cycle and who owns it, it's a list of skills, not an
   agent.
2. **Reconciles across its outputs — this is the whole point.** Anyone can run skills
   back-to-back. The agent's reason to exist is the **cross-filing reconciliation** step:
   shared figures and identifiers must agree across the filings it produces (invoice totals
   vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts),
   with every derived total **recomputed, never trusted**. An agent that produces outputs
   nobody cross-checks adds little over the raw skills.
3. **Right altitude — one process one role owns, end to end.** Bundle the outputs a single
   cycle-owner produces *together* in one sitting. Not so thin it's a single conversion
   wearing a spine; not so coarse the steps share no reconciliation surface. When a bundle
   grows broad and multi-disciplinary (e.g. a 40-skill US legal library), **split it** into
   finer agents along the real sub-workflows — preservation, review, production,
   investigations, contracts/M&A, legal-ops — the way `REGION_OVERRIDES` does, rather than
   ship one agent too coarse to be actionable.
4. **Substantive depth, ordered deterministically.** ≥3 skill steps of genuine substance,
   ordered the way the process runs (by domain, then file). The skills *are* the substance;
   the spine just sequences and guards them. A region with too few skills gets **no** agent
   (a documented skill gap) — padding to reach three produces a weak agent, so close the gap
   by authoring skills instead.
5. **Wrapped in a standard, auditable spine.** Every agent uses the same four-part shape:
   **intake & scope → run each skill → cross-filing reconciliation → validate & submit**,
   with a **"Confirmation required"** gate between steps. Intake confirms entity,
   identifiers and period and which outputs are in scope; validation states each filing's
   submission channel and **statutory deadline** and the portal checks the user must do
   before filing. Predictable structure is what makes an agent auditable and trustworthy.
6. **Stays in lock-step with its skills.** Each skill step copies its `skillId` and
   `description` **live from the skill manifests**, so the agent never drifts from the
   skills it orchestrates. To change what an agent does, **edit the skills** (or the
   bundling maps) and regenerate — never hand-edit the generated agent.
7. **Portable and self-contained — like the skills it wraps.** It runs in the user's own AI
   assistant with no installs, credentials, or code; source data stays under the user's
   control; and the output is **production-ready**, not a draft. The agent inherits each
   skill's *"ask, don't guess"* and *"recompute every total"* discipline rather than
   relaxing it.
8. **Deterministic and idempotent to build.** Agent `uuid`s are UUIDv5 from
   `region/process`, generation is reproducible, and a guard throws if any emitted agent
   has fewer than 3 skill steps — so the catalogue is stable and every shipped agent
   provably clears the bar.

**Quick scorecard** — the strongest agents tick every box:

- [ ] Names a real, recurring compliance cycle and the role that owns it
- [ ] Produces outputs that **share figures/identifiers** worth reconciling
- [ ] Has a cross-filing reconciliation step that **recomputes** every shared total
- [ ] Sits at the right altitude — split if too coarse, dropped if too thin (<3 skills)
- [ ] ≥3 substantive skill steps, ordered the way the process actually runs
- [ ] Uses the intake → skills → reconcile → validate/submit spine with confirmation gates
- [ ] States each filing's submission channel and statutory deadline
- [ ] Skill steps are sourced live from the manifest (generated, never hand-edited)
- [ ] Runs entirely in the user's own AI assistant; output is production-ready

### Process grouping

Each category folder maps to one agent-generation **domain** (`SLUG_DOMAIN` in
`build-agents.mjs`): tax, vat, einvoicing, payroll, reporting, compliance, legal,
healthcare, payments. The nine-category grouping folded audit into reporting and
customs into vat, so those two areas are chained inside the reporting and
indirect-tax agents rather than as standalone domains. The domains are
partitioned into six **processes** — each skill belongs to exactly one:

| Process (`key`) | Domains bundled | The cycle it runs |
|---|---|---|
| Indirect Tax & E-Invoicing (`indirect-tax`) | einvoicing + vat | e-invoices → VAT/sales-tax return & control statements → customs / trade-statistics filings |
| Payroll & Workforce Compliance (`payroll-workforce`) | payroll | payroll-tax returns → social-security / pension contributions → year-end wage statements |
| Corporate Tax & Statutory Reporting (`direct-tax-reporting`) | tax + reporting | corporate/income-tax & withholding → statutory accounts, disclosures, statistics, and audit-support files (SAF-T / FEC / e-audit exports, PBC lists, confirmations) |
| Risk, Compliance & Legal (`risk-compliance-legal`) | compliance + legal | AML/sanctions & regulatory → UBO / information-exchange → legal & e-discovery |
| Healthcare Data Exchange (`healthcare`) | healthcare | claims, eligibility, prescriptions, enrolment |
| Payments & Treasury (`payments-treasury`) | payments | bank-ready payment / collection files |

**Emission rules:**

- A process agent is generated **only when its bundle has ≥3 skills** in that region.
- If a region has **no** bundle reaching 3 but **≥3 skills overall**, it gets one
  region-wide **End-to-End Compliance** agent (`end-to-end`) over all its skills.
- A region with **<3 skills total** gets **no agent** (a skill gap — adding skills is how
  you unlock its first agent).
- Where a default bundle is too coarse for a deep, multi-disciplinary library (e.g. the US
  legal practice), `REGION_OVERRIDES` in `build-agents.mjs` swaps it for finer-grained,
  hand-curated agents — see criterion 3 above.

### Workflow spine

Every agent wraps its ≥3 skill steps in a standard, auditable spine:

1. **Intake & scope** *(custom step)* — gather source data; confirm entity, identifiers
   and period; confirm which outputs are in scope this cycle.
2. **Run each skill** *(≥3 skill steps, ordered by domain then file)* — the conversions.
3. **Cross-filing reconciliation** *(custom step)* — reconcile shared figures/identifiers
   across the outputs; recompute every derived total.
4. **Validate & submit** *(custom step)* — per-output validation checklist, submission
   channel and statutory deadline, confirm before filing.

### The agent file (`<process>.agent.json`)

Agents reuse the Agent Designer's schema (`schemaVersion: 1`, ordered `skill`/`custom`
steps), plus catalogue fields (`uuid`, `region`, `process`, `skillStepCount`):

```jsonc
{
  "schemaVersion": 1,
  "generatedBy": "FinchContext Regional Agent Builder",
  "uuid": "<UUID v5 derived from region/process>",
  "region": "germany",
  "process": "indirect-tax",
  "name": "Germany Indirect Tax & E-Invoicing Agent",
  "description": "Complex, multi-step Indirect Tax & E-Invoicing process for Germany …",
  "skillStepCount": 5,
  "steps": [
    { "order": 1, "type": "custom", "title": "Intake & scope", "instruction": "…" },
    { "order": 2, "type": "skill",  "name": "…", "skillId": "<skill uuid>", "region": "germany", "skillFile": "<category>/skills/<skill>.md", "description": "…" },
    /* … ≥3 skill steps … */
    { "order": 7, "type": "custom", "title": "Cross-filing reconciliation", "instruction": "…" },
    { "order": 8, "type": "custom", "title": "Validate & submit", "instruction": "…" }
  ]
}
```

Each `skill` step's `name`, `skillId`, `skillFile` and `description` are copied live from
the skill's `skills.json` entry, so agents stay in sync with their skills (a structural test
fails if a committed agent has drifted from its manifests). The `<process>.agent.md` sibling renders the same
agent for humans, with a **"Confirmation required"** gate between every step.

### Generation (don't hand-edit)

Each category's `agents/` tree and `agents.json` are **build artifacts** — never edit them by hand:

```bash
node build-agents.mjs        # regenerate every category's agents, agents.json, and AGENTS.md
```

`build-agents.mjs` reconstructs the per-region view from the category-first manifests, then
is deterministic and idempotent: agent `uuid`s are UUIDv5 from `region/process`, and a guard
throws if any emitted agent has fewer than 3 skill steps. Each agent is written under its
**primary category** folder as `<category>/agents/<region>-<process>.agent.{json,md,full.md}`.
To change which skills an agent contains, **edit the skills** (or the `SLUG_DOMAIN` /
`PROCESSES` maps in `build-agents.mjs`) and re-run it. The structural test suite excludes the
`agents/` trees from skill orphan detection because agents are catalogued in each category's
`agents.json`, not `skills.json`.

---

## Input

A skill accepts any of the following source formats. The procedure section must state which apply and how each is handled:

| Source type | Notes |
|---|---|
| PDF (text layer) | User extracts text (e.g. `pdftotext`); AI reads the text output. |
| PDF (scanned) | User OCRs it first; treat result as plain text. |
| CSV / TSV | AI parses column headers and rows directly. |
| JSON / XML | AI parses structure directly. |
| Pasted text | Any unstructured or semi-structured text pasted into the chat. |
| Form data | Named fields provided by the user as key-value pairs. |

**Missing required fields:** the AI must stop and ask the user. It must not invent, default, or guess required values.

---

## Output (execution outcome)

When a user runs a skill the AI produces:

1. **The target file** — a complete, copy-ready structured document in the required format (XML, JSON, EDI, fixed-width text, pipe-delimited, etc.). Nothing else is needed before submission except schema validation.
2. **Flagged discrepancies** — if the AI detects a mismatch between a printed total in the source and its own recomputed value, it reports the discrepancy inline rather than silently accepting either figure.
3. **Clarification requests** — if the source is missing a required field, the AI asks before proceeding.

The user gets a production-ready output, not a draft. The output must be directly usable in the target system (KSeF gateway, IRS MeF, BSA E-Filing, etc.) after the user validates it against the official schema.

---

## Build pipeline

The `build.mjs` script generates the static `/ai-artifacts/` website from the skill files:

1. Reads every category directory that contains a `skills.json`.
2. For each skill, parses the `.md` file and renders HTML with `marked`.
3. Embeds the raw markdown as a JavaScript string (`window.__SKILL_SOURCE__`) so the page's **Copy Skill**, **Run in Claude**, and **Run in ChatGPT** buttons work without a server.
4. Extracts the H1 (for `HowTo` schema), H2 steps (for `HowToStep` schema), and the `description` from `skills.json` (for `TechArticle` schema).
5. Emits `dist/<category>/skills/<skill-name>.html`, `dist/<category>/index.html`, `dist/index.html`, `dist/sitemap.xml`, `dist/llms.txt`, and a single combined `dist/catalog.json` — every skill and agent (each tagged with its `region`), lean-fielded and minified — which the web app fetches once.
6. Emits `dist/.htaccess` with **301 redirects from the old region-first URLs** (`/ai-artifacts/<region>/<category>/<skill>.html`) to the new category-first ones, so existing links and search results keep resolving.

The static HTML pages are the canonical public URLs for each skill (`https://finchcontext.com/ai-artifacts/<category>/skills/<skill-name>.html`). The raw `.md` files are also served at `/ai-artifacts/<category>/skills/<file>` and fetched at runtime by the web app.

---

## Web app integration

The web app (`finchcontext.web`) fetches `skills.json` at runtime and renders skill cards. Each card exposes:

- **Copy** — fetches the `.md` file and copies the full markdown to the clipboard.
- **Run in Claude** — opens `https://claude.ai/new?q=<url-encoded-markdown>`.
- **Run in ChatGPT** — opens `https://chatgpt.com/?q=<url-encoded-markdown>`.

The skill's raw markdown is what gets copied or URL-encoded. The user's source data is added by the user after the skill opens in the AI assistant.

The web app fetches a single combined catalogue once — `/ai-artifacts/catalog.json` (every skill and agent, each tagged with its `region`) — and filters it client-side by category (and, optionally, by region). The home page, category pages, the Agent Designer (`/agent-design`) and the Agents gallery (`/agents`) all share that one fetch.

---

## Style guidelines

- **Be specific, not generic.** Every field name, code value, schema path, and formula should be exact and match the official spec.
- **Prefer tables over prose** for mappings, code lists, and rules.
- **Show, don't tell.** The worked example is the most important section. A complete, accurate end-to-end example is worth more than three paragraphs of explanation.
- **No guessing.** If a required field could be missing, the skill must instruct the AI to ask.
- **Validation last.** The checklist closes the file so the AI can use it as a final gate.
- **Date the file.** Add a `*Last updated: YYYY-MM-DD — verify ...*` line at the very end to flag version drift.
