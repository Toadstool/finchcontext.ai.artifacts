# Regional Agents — Design & Build Plan

**Date:** 2026-06-21
**Scope:** Analyze the skill library, design **one agent per category per region**, generate the agent definitions, and stage the skill gaps that each agent surfaces.
**Status:** Plan + generated agents landed on branch `claude/skills-regional-agents-design-32hzex`.

---

## 1. What is an "agent" here?

The web app already ships an **Agent Designer** (`finchcontext.web` → `/agent-design`,
`src/components/AgentDesignPage.jsx`). An *agent* is a portable workflow definition the
user runs in their own AI assistant — the same delivery model as a skill, one level up.
It chains **ordered steps**, where each step is either:

- a **skill** step (references an existing skill by `uuid` + `region`), or
- a **custom** step (a free-text instruction — intake, validation, hand-off, etc.).

This plan reuses that exact schema so anything generated here is interchangeable with
what the designer produces and consumable by the same front-end.

```jsonc
{
  "schemaVersion": 1,
  "generatedBy": "FinchContext Regional Agent Builder",
  "uuid": "<deterministic uuid v5 from region/category>",
  "region": "germany",
  "category": "vat",
  "name": "Germany VAT Agent",
  "description": "End-to-end VAT workflow for Germany. …",
  "steps": [
    { "order": 1, "type": "custom", "title": "Intake & scope", "instruction": "…" },
    { "order": 2, "type": "skill",  "name": "…", "skillId": "<uuid>", "region": "germany", "description": "…" },
    { "order": 3, "type": "custom", "title": "Validate & reconcile", "instruction": "…" },
    { "order": 4, "type": "custom", "title": "Package & submit", "instruction": "…" }
  ]
}
```

> The only additions to the designer's runtime shape are the top-level `uuid`,
> `region`, and `category` keys — needed because these agents are *catalogued* in the
> repo (the designer's in-browser agents are ephemeral). They are additive and ignored
> by the existing front-end.

---

## 2. Library analysis (what exists today)

Inventoried from every `<region>/skills.json` manifest:

- **33 regions**, **222 categories**, **365 skills**.
- A *category* is the first path segment of a skill's `file` (`vat/generate-…md` → `vat`) —
  the stable, language-independent grouping signal the web app already uses
  (`finchcontext.web/src/categories.js`).
- Coverage is dense in **e-invoicing, VAT/sales-tax, payroll/social-security,
  financial statements, legal e-discovery/billing, and customs/intrastat**; the US is by
  far the deepest region (20 categories, 68 skills).

**Key finding for agent design:** **146 of 222 categories contain exactly one skill.** A
naïve "agent = the list of skills in a category" would therefore produce 146
single-step "workflows" that add nothing over running the skill directly. The design
below solves this without fabricating regulatory content (see §3, §6).

---

## 3. Design decision — agents wrap skills in a standard workflow

Every agent follows the same four-phase spine, so even a single-skill category becomes a
genuine, auditable workflow:

1. **Intake & scope** *(custom)* — collect source data; confirm legal entity,
   identifiers, and filing period; confirm which outputs are in scope this cycle.
2. **Run each skill** *(one skill step per skill in the category, ordered by file name)* —
   the actual conversions.
3. **Validate & reconcile** *(custom)* — run each output through its skill's own
   validation checklist; reconcile shared figures/identifiers *across* outputs;
   recompute, never trust printed totals.
4. **Package & submit** *(custom)* — assemble outputs; state submission channel and
   statutory deadline; confirm with the user before filing.

Between every pair of steps the generated markdown inserts the designer's standard
**"Confirmation required"** gate, matching `buildAgentMarkdown` in the web app.

This means: multi-skill categories get a real orchestration (e.g. Germany VAT chains
UStVA + Jahreserklärung + ZM and reconciles them); single-skill categories still get a
sound intake/validate/submit scaffold around their one conversion.

---

## 4. Repository layout

```
<region>/
  skills.json                         ← existing
  agents.json                         ← NEW  manifest of this region's agents
  agents/
    <category>.agent.json             ← NEW  agent definition (runtime schema)
    <category>.agent.md               ← NEW  human-readable workflow
AGENTS.md                             ← NEW  repo-wide index of all 222 agents
AGENTS-PLAN.md                        ← this document
build-agents.mjs                      ← NEW  deterministic generator
```

`agents.json` is fetchable exactly like `skills.json`
(`/skills/<region>/agents.json`), so the front-end can later offer **"Start from a
ready-made regional agent"** in the designer with zero schema work.

---

## 5. Generation (reproducible)

`build-agents.mjs` reads every `skills.json`, groups by category, and emits the files
above. It is **deterministic and idempotent**:

- Agent `uuid`s are **UUIDv5** derived from `region/category` in a fixed namespace, so
  re-running never churns IDs.
- Skill steps carry the live skill `uuid` + `description` straight from the manifest, so
  agents stay in sync when skills change — just re-run `node build-agents.mjs`.

Region display names mirror `REGION_NAMES` in `build.mjs`; category labels resolve
through a small acronym map (VAT, AML, UBO, KSeF, SAF-T, myDATA, EKÁER, FinCEN…) with a
Title-Case fallback.

---

## 6. Skill-gap analysis — "missing skills"

An agent is only as complete as the skills it can call. The single-skill categories are
where the category's real-world compliance workflow is **broader than one filing**. These
are the genuine "missing skills."

**Why these are staged as reviewed proposals, not bulk-authored now:** every skill in this
library is a precise, regulator-specific recipe (exact schema paths, code maps, worked
example) — the repo's established process authors them through reviewed proposals
(`PROPOSED-SKILLS.md`, `PROPOSED-SKILLS-FINANCE-LEGAL-INSURANCE.md`), not in bulk.
Auto-generating 146 regulatory documents would fabricate schema detail that can't be
trusted. So the gaps are enumerated here for authoring; the agents already include the
custom scaffolding so they are useful **today** and absorb each new skill automatically on
the next `build-agents.mjs` run.

### Single-skill categories by region (agent = scaffold + 1 skill today)

| Region | Categories | Skills | Single-skill categories |
|---|---|---|---|
| argentina | 5 | 5 | 5 |
| australia | 7 | 9 | 5 |
| belgium | 3 | 4 | 2 |
| brazil | 5 | 8 | 2 |
| canada | 5 | 9 | 2 |
| china | 5 | 5 | 5 |
| czech | 9 | 16 | 6 |
| european-union | 9 | 17 | 5 |
| france | 10 | 16 | 6 |
| germany | 12 | 19 | 6 |
| global | 4 | 7 | 1 |
| greece | 2 | 2 | 2 |
| hungary | 9 | 16 | 5 |
| india | 10 | 14 | 8 |
| indonesia | 4 | 5 | 3 |
| italy | 7 | 9 | 5 |
| japan | 9 | 12 | 7 |
| korea | 4 | 5 | 3 |
| malaysia | 1 | 1 | 1 |
| mexico | 5 | 6 | 4 |
| netherlands | 3 | 3 | 3 |
| poland | 11 | 18 | 7 |
| portugal | 3 | 3 | 3 |
| romania | 4 | 4 | 4 |
| saudi-arabia | 4 | 5 | 3 |
| singapore | 3 | 3 | 3 |
| slovakia | 10 | 16 | 6 |
| south-africa | 5 | 6 | 4 |
| spain | 6 | 11 | 4 |
| turkey | 4 | 5 | 3 |
| uae | 9 | 14 | 5 |
| uk | 15 | 24 | 10 |
| us | 20 | 68 | 8 |
| **Total** | **222** | **365** | **146** |

### Highest-value skills to author next (turn single-step agents into real chains)

Prioritized by mandate pressure and how much they complete an agent's workflow:

**P1 — completes a high-traffic agent's core chain**
- `korea/vat` → add the VAT **annual** return + **fixed-asset/credit schedules** to pair with the periodic return; `korea/payroll` → add **year-end settlement (연말정산)**.
- `china/vat` → add **VAT prepayment** + **input-VAT verification**; `china/payroll` → split IIT withholding vs. social-insurance into reconciling steps.
- `netherlands/vat` → add the **ICP (EC sales list)** declaration to pair with the BTW return; `netherlands/payroll` → add the **wage-tax year-end (jaaropgaaf)**.
- `saudi-arabia/vat` → add the **annual VAT adjustment**; `saudi-arabia/payroll` → split GOSI vs. WPS.
- `singapore/tax` → add **Form C-S / C corporate income tax** alongside GST F5.

**P2 — strong steady volume**
- `romania` (e-Factura / SAF-T D406 / e-Transport / D300) → add **D394 (informative declaration)** and a **VAT register** companion.
- `india/tax` → add **Form 16 Part A**, **Form 26AS reconciliation**; `india/gst` already multi-skill — leave.
- `italy/payroll` → add **CU (Certificazione Unica)** and **770**; `italy/tax` → add **F24 reconciliation / ravvedimento**.
- `poland/vat` (VAT-UE) → add **VAT-7/JPK_V7 reconciliation** companion; `poland/pit` → add **PIT-11 vs. PIT-4R cross-check**.
- `spain/payroll` (RED/SILTRA) → add **Modelo 111 / 190 withholding** companions.

**P3 — topical-authority builders (single-filing categories that benefit from a prep/validation companion skill)**
- Tax-optimization categories (`belgium`, `greece`, `france`, `germany`, `italy`, `netherlands`, `portugal`, `spain`, `japan`) → add a **document-checklist / evidence-pack** companion skill so the optimization plan has an intake artifact.
- UBO categories (`france`, `poland`, `slovakia`, `uae`) → add a **beneficial-owner evidence index** companion.
- Statistics/regulatory single filings (`czech`, `hungary`, `slovakia`, `uk`, `france`) → add the **second most common return** for that regulator.

The full machine-readable list of all 146 single-skill categories is reproducible at any
time with the inventory snippet in §8.

---

## 7. Web integration (follow-up, `finchcontext.web`)

No code change is required for the agents to exist, but to surface them:

1. Fetch `/skills/<region>/agents.json` in `AgentDesignPage` and offer a **"Load a
   ready-made regional agent"** picker that seeds `name`/`description`/`steps`.
2. Optional: a `/agents/<region>` index page (mirrors the region skills hub) for SEO —
   each agent becomes an indexable "<Region> <Category> Agent" URL.

These are listed for a future PR and are **out of scope for this branch**, which only
adds the agent catalogue to the skill repo.

---

## 8. How to regenerate / verify

```bash
node build-agents.mjs        # regenerate all 222 agents + manifests + AGENTS.md
```

Inventory + gap snapshot:

```bash
python3 - <<'PY'
import json, os
for r in sorted(d for d in os.listdir('.') if os.path.isdir(d) and os.path.exists(f"{d}/skills.json")):
    cats={}
    for s in json.load(open(f"{r}/skills.json"))['skills']:
        cats.setdefault(s['file'].split('/')[0],[]).append(s)
    singles=[c for c,v in cats.items() if len(v)==1]
    print(r, "cats",len(cats),"skills",sum(len(v) for v in cats.values()),"single",singles)
PY
```

---

## 9. Deliverables on this branch

- `build-agents.mjs` — reproducible generator.
- `<region>/agents/<category>.agent.{json,md}` — **222 agents** across 33 regions.
- `<region>/agents.json` — 33 region manifests.
- `AGENTS.md` — repo-wide index.
- `AGENTS-PLAN.md` — this plan, including the skill-gap backlog (§6).
