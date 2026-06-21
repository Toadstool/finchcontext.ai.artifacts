# Regional Agents — Design & Build Plan

**Date:** 2026-06-21
**Scope:** Analyze the skill library and design **complex, multi-step process agents** —
each chaining **at least 3 skills** — one per process per region, plus the skill gaps
that block the processes that can't yet reach three.
**Status:** Plan + generated agents on branch `claude/skills-regional-agents-design-32hzex`.

---

## 1. What is an "agent" here?

The web app already ships an **Agent Designer** (`finchcontext.web → /agent-design`,
`src/components/AgentDesignPage.jsx`). An *agent* is a portable workflow the user runs in
their own AI assistant — the same delivery model as a skill, one level up. It chains
**ordered steps**, each either a **skill** step (references an existing skill by `uuid` +
`region`) or a **custom** step (free-text instruction).

This plan reuses that exact schema so anything generated here is interchangeable with the
designer's output and consumable by the same front-end.

```jsonc
{
  "schemaVersion": 1,
  "generatedBy": "FinchContext Regional Agent Builder",
  "uuid": "<deterministic uuid v5 from region/process>",
  "region": "germany",
  "process": "indirect-tax",
  "name": "Germany Indirect Tax & E-Invoicing Agent",
  "description": "Complex, multi-step Indirect Tax & E-Invoicing process for Germany …",
  "skillStepCount": 5,
  "steps": [
    { "order": 1, "type": "custom", "title": "Intake & scope", "instruction": "…" },
    { "order": 2, "type": "skill",  "name": "…", "skillId": "<uuid>", "region": "germany", "description": "…" },
    /* … ≥3 skill steps … */
    { "order": 7, "type": "custom", "title": "Cross-filing reconciliation", "instruction": "…" },
    { "order": 8, "type": "custom", "title": "Validate & submit", "instruction": "…" }
  ]
}
```

> Additions to the designer's runtime shape (`uuid`, `region`, `process`,
> `skillStepCount`) are needed because these agents are *catalogued* in the repo; they are
> additive and ignored by the existing front-end.

---

## 2. Library analysis (what exists today)

Inventoried from every `<region>/skills.json`:

- **33 regions**, **222 categories** (folder slugs), **365 skills**.
- **146 of 222 categories hold exactly one skill** — so "one agent per category" would
  mostly produce one-step pass-throughs. **An agent must model a complex, multi-step
  process, so it needs ≥3 skill steps** — which means grouping skills across categories.

---

## 3. Design — process bundles, ≥3 skill steps

### Grouping

The web app already collapses the 222 folder slugs into **ten top-level domains**
(`finchcontext.web/src/categories.js`: tax, vat, einvoicing, payroll, customs, reporting,
compliance, healthcare, legal, payments). This plan groups those domains into **six
real-world compliance processes** (a partition — every skill belongs to exactly one):

| Process | Domains bundled | The business cycle it runs |
|---|---|---|
| **Indirect Tax & E-Invoicing** | einvoicing + vat + customs | issue/convert e-invoices → VAT/sales-tax return & control statements → customs / trade-statistics filings |
| **Payroll & Workforce Compliance** | payroll | payroll-tax returns → social-security / pension contributions → year-end wage statements |
| **Corporate Tax & Statutory Reporting** | tax + reporting | corporate/income-tax & withholding → statutory accounts, disclosures, statistics |
| **Risk, Compliance & Legal** | compliance + legal | AML/sanctions & regulatory → UBO / information-exchange → legal & e-discovery production |
| **Healthcare Data Exchange** | healthcare | claims, eligibility, prescriptions, enrolment in mandated formats |
| **Payments & Treasury** | payments | bank-ready payment / collection files in clearing formats |

### The ≥3 rule

- A process agent is emitted **only when its bundle has ≥3 skills** in that region.
- **Fallback:** if a region has **no** themed bundle reaching 3 but **≥3 skills overall**,
  it gets one region-wide **End-to-End Compliance** agent over all its skills — the whole
  compliance calendar as a single coordinated process.
- A region with **<3 skills total** gets **no agent** (skill gap — §6).

### Workflow spine

Every agent wraps its ≥3 skill steps in a standard, auditable spine:

1. **Intake & scope** *(custom)* — gather data; confirm entity, identifiers, period;
   confirm which outputs are in scope this cycle.
2. **Run each skill** *(≥3 skill steps, ordered by domain then file)* — the conversions.
3. **Cross-filing reconciliation** *(custom)* — reconcile shared figures/identifiers
   *across* outputs (invoice totals vs. VAT return; gross pay vs. SV bases; ledger vs.
   statutory accounts). Recompute; never trust printed totals.
4. **Validate & submit** *(custom)* — per-output validation checklist, submission channel
   and statutory deadline, confirm before filing.

Between every pair of steps the markdown inserts the designer's **"Confirmation
required"** gate (matching `buildAgentMarkdown` in the web app).

---

## 4. What was generated

**66 agents across 31 regions**, every one with **≥3 skill steps**:

| Process | Agents |
|---|---|
| Indirect Tax & E-Invoicing | 18 |
| Corporate Tax & Statutory Reporting | 14 |
| Payroll & Workforce Compliance | 8 |
| End-to-End Compliance *(fallback)* | 8 |
| Risk, Compliance & Legal | 5 |
| Healthcare Data Exchange | 4 |
| Payments & Treasury | 1 |
| US legal & risk overrides *(see §4a)* | 8 |
| **Total** | **66** |

- **Fallback (End-to-End) regions:** argentina, indonesia, korea, netherlands, portugal,
  saudi-arabia, singapore, south-africa.
- **No agent yet (\<3 skills total):** greece (2), malaysia (1) — see §6.

The full per-region list is in [AGENTS.md](AGENTS.md).

### 4a. Region overrides — US legal practice

The default `Risk, Compliance & Legal` bundle works for most markets, but the **US**
legal library is 36 skills deep — one agent over 40+ steps is too coarse to be useful.
So for the US the combined bundle is replaced (via `REGION_OVERRIDES` in
`build-agents.mjs`) by **8 hand-curated, focused agents** that mirror how legal teams
actually work:

| Agent | Skills | Covers |
|---|---|---|
| Risk & Compliance | 5 | OFAC screening, FBAR, BOIR, FATCA 8966, FFIEC call report |
| Legal E-Discovery — Preservation & Collection | 6 | litigation hold, hold schema & compliance report, custodian ESI map, FRCP 26(f), EDA |
| Legal Document Review & Privilege | 5 | review coding protocol, PII/PHI detection, privacy review log, redaction set, privilege log |
| Legal E-Discovery — Production & Delivery | 6 | Bates plan, TAR validation, production QC, transmittal letter, EDRM + Concordance/Relativity load files |
| Internal Investigations & Regulatory Response | 5 | investigation plan, chronology, Upjohn interview memo, HSR second-request & subpoena tracking |
| Contracts & M&A | 5 | contract abstract, playbook review, obligation register, M&A diligence index, disclosure schedules |
| Legal Operations, Billing & Spend | 6 | matter intake/conflicts, status reporting, LEDES e-billing, OCG exceptions, UTBMS budget, spend analytics |
| Information Requests & Disclosure | 4 | FOIA, state-privacy consumer-rights log, regulatory RFI & subpoena response tracking |

Every US legal skill lands in at least one agent (some — EDA, subpoena index — sensibly
appear in two; agents are workflows, not a partition). Other markets keep the single
combined bundle until their legal library is deep enough to warrant the same treatment.

---

## 5. Repository layout & generation

```
<region>/
  skills.json                          ← existing
  agents.json                          ← NEW  manifest of this region's agents
  agents/
    <process>.agent.json               ← NEW  agent definition (runtime schema)
    <process>.agent.md                 ← NEW  human-readable workflow
AGENTS.md                              ← NEW  repo-wide index
AGENTS-PLAN.md                         ← this document
build-agents.mjs                       ← NEW  deterministic generator
```

`build-agents.mjs` reads every `skills.json`, groups by domain, bundles into processes,
and emits the files above. It is **deterministic and idempotent**: agent `uuid`s are
UUIDv5 from `region/process`; skill steps carry the live skill `uuid` + `description`
straight from the manifest, so agents resync with `node build-agents.mjs` whenever skills
change. A guard throws if any emitted agent has fewer than 3 skill steps.

`agents.json` is fetchable exactly like `skills.json` (`/skills/<region>/agents.json`), so
the front-end can later offer **"Start from a ready-made regional agent"** with no schema
work.

---

## 6. Skill-gap backlog — what blocks more complex agents

A process can't become an agent until it has 3 skills. These are the highest-value skills
to author next so that under-filled processes cross the threshold. (Authored through the
repo's reviewed proposal process — `PROPOSED-SKILLS.md` — not bulk-fabricated, because
each skill is a precise regulator-specific recipe.)

**P0 — unlock a region that has NO agent at all**
- **greece** (2 skills): add a 3rd e-invoicing/VAT skill (e.g. myDATA *income/expense
  classifications* or the *VAT return (Φ2)*) → unlocks an Indirect Tax agent.
- **malaysia** (1 skill): add MyInvois *consolidated e-invoice* + an *SST return* → unlocks
  an Indirect Tax agent.

**P1 — turn a fallback End-to-End region into focused themed agents** (each is 1 skill short)
- **korea** indirect-tax (2→3): add the *VAT annual return* or *e-invoice summary*.
- **saudi-arabia** indirect-tax (2→3): add the *annual VAT adjustment* or *e-invoice
  reporting (Phase-2 clearance summary)*.
- **indonesia** indirect-tax (2→3): add *SPT Masa PPh* withholding or *unifikasi* e-bupot.
- **netherlands / portugal / singapore**: add a 3rd skill in their strongest domain
  (NL VAT *ICP/EC sales list*; PT *IES annual*; SG *Form C-S* corporate tax) to split the
  End-to-End agent into a focused themed one.

**P2 — add a second themed agent to single-agent regions**
- **australia** has only Payroll; add *BAS/GST* + Peppol + an AML companion → Indirect Tax
  & Risk agents.
- **belgium / china / brazil / mexico / romania / turkey** have only Indirect Tax; add 3
  payroll or direct-tax skills → a second process agent.
- **india / japan / spain / italy** payroll (2/1→3): add year-end wage statements
  (Form 16 Part A; CU/770; Modelo 190; UniEmens companions) → a Payroll agent.

**P3 — depth in already-covered processes**
- Healthcare for **germany** (2→3), **japan**/**poland** (companions); Risk &
  Compliance for **hungary**/**poland**/**slovakia**/**india** (each 1–2 → 3).

Reproducible gap snapshot: `node build-agents.mjs` prints `skipped N (…)` for regions
with no agent; bundles that fell one or two skills short are visible by diffing each
region's domains against the ≥3 threshold (see `SLUG_DOMAIN` / `PROCESSES` in
`build-agents.mjs`).

---

## 7. Web integration (follow-up, `finchcontext.web`)

No code change is required for the agents to exist. To surface them later:

1. Fetch `/skills/<region>/agents.json` in `AgentDesignPage` → a **"Load a ready-made
   regional agent"** picker that seeds `name`/`description`/`steps`.
2. Optional `/agents/<region>` index pages for SEO — each agent an indexable
   "<Region> <Process> Agent" URL.

Out of scope for this branch, which only adds the agent catalogue to the skill repo.

---

## 8. How to regenerate / verify

```bash
node build-agents.mjs        # regenerate all agents + manifests + AGENTS.md
npx vitest run               # 3350 structural/content tests (agents/ excluded from skill orphan check)
```

---

## 9. Deliverables on this branch

- `build-agents.mjs` — reproducible generator (≥3-skill-step guard).
- `<region>/agents/<process>.agent.{json,md}` — **66 agents** across 31 regions.
- `<region>/agents.json` — 31 region manifests.
- `AGENTS.md` — repo-wide index (incl. the 2 regions with no agent yet).
- `AGENTS-PLAN.md` — this plan + skill-gap backlog (§6).
