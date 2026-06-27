# Agent Review & New-Agent Proposals

> A review of the generated FinchContext **agent** layer and a prioritized set of
> proposed new agents, chosen for **high business value** — agents that map onto a
> real, recurring compliance cycle, **reconcile across their outputs**, and sit at
> the right altitude for the single role that owns them.
>
> Scope: this is the design record for the agent-layer changes (the agent-side
> companion to `SKILL-PROPOSALS.md`). No agent files are ever hand-edited — the
> `agents/` tree, `agents.json`, and `AGENTS.md` are build artifacts of
> `build-agents.mjs`. Each change is expressed as an edit to that generator's
> bundling maps (`PROCESSES`, `SLUG_DOMAIN`, `REGION_OVERRIDES`) and regenerated
> deterministically with `node build-agents.mjs`.

> **Status — implemented.** Tiers 1 and the year-end close (§§3.1, 3.2, 4.2) are
> live in `build-agents.mjs`: the catalogue went from **77 → 81 agents** — the US
> 14-step bundle became three role-aligned agents, Global gained a dedicated
> Transfer Pricing & BEPS agent, and the UK and Germany each gained an Annual
> Statutory Close workflow agent. The TP *archetype generalization* (§4.1) remains
> forward-looking (it needs the BEPS skills re-foldered). All 3903 structural tests
> pass after regeneration.

---

## 1. What was reviewed

The generator currently emits **77 agents across 38 regions** from **7 process
archetypes**, plus the `end-to-end` fallback and the hand-curated US
`REGION_OVERRIDES`. Two regions are correctly skipped (greece = 2 skills,
malaysia = 1) — a skill gap, not an agent gap. The underlying library holds
**425 skills**; by domain:

| Domain | Skills | Domain | Skills |
|---|---|---|---|
| tax | 78 | compliance | 26 |
| payroll | 73 | healthcare | 21 |
| vat | 57 | customs | 15 |
| legal | 53 | audit | 15 |
| einvoicing | 41 | payments | 12 |
| reporting | 34 | | |

### Strengths (keep doing this)

- **The spine is right.** Every agent uses the same auditable shape — intake &
  scope → run each skill → cross-filing reconciliation → validate & submit — with a
  confirmation gate between steps. The reconciliation step is what makes an agent
  worth more than running its skills back-to-back, and it is present everywhere.
- **Generation is disciplined.** UUIDv5 ids, a ≥3-skill guard, and live `skillId`/
  `description` copied from each region manifest mean agents never drift from their
  skills and the catalogue is stable.
- **The US legal & audit split is exemplary.** `REGION_OVERRIDES` already breaks the
  40+-skill US legal library into eight role-aligned agents (preservation, review,
  production, investigations, contracts/M&A, legal-ops, info-requests). This is the
  pattern the rest of the catalogue should follow where a bundle grows too coarse.

### The core structural finding (distinct from the skill review)

`SKILL-PROPOSALS.md` covers the *thin* failure mode — regions with too few skills
that fall back to a single `end-to-end` agent. The fix there is **authoring skills**,
and that document already owns it; this review does not duplicate it.

The agent-specific failure mode is the opposite and is **not guarded mechanically**:
the `MIN_SKILL_STEPS` guard catches agents that are too *thin*, but nothing catches
agents that are too *coarse*. README criterion 3 (*right altitude — one process one
role owns, end to end*) is the bar, and a few default-bundle agents now miss it. When
a domain bundle quietly accumulates skills from **two or more roles that never
reconcile to each other**, the agent's reconciliation step becomes meaningless and
the workflow stops mapping onto anyone's real calendar. Those coarse outliers — not
the thin regions — are the highest-value place to improve the **agent** layer.

---

## 2. How "high agent value" was scored

A proposed agent (or split) scores high when it:

1. **Mirrors one real, recurring cycle** owned by one nameable role.
2. **Reconciles across its outputs** — its members share figures/identifiers that
   must tie out (the whole reason an agent beats running skills one by one).
3. **Sits at the right altitude** — not a single conversion wearing a spine, not so
   coarse the steps share no reconciliation surface.
4. **Is supported by skills that already exist** (so it ships today) — or it is
   flagged as gated on a named skill gap.
5. **Is distinct** — it is not a coarser bundle's contents relabelled.

---

## 3. Proposals — Tier 1: split coarse agents (no skill gap, ships today)

These are the highest-value agent changes: every required skill already exists, so
they are pure `REGION_OVERRIDES` edits plus a regenerate. They convert two
incoherent mega-bundles into agents that each map onto one role's calendar.

### 3.1 United States — split `direct-tax-reporting` (14 steps) into three

The US Corporate Tax & Statutory Reporting agent currently chains **14** skills
spanning four unrelated owners that never tie out together: entity income-tax
returns, the January 1099/1042-S information-return run, insurer statutory
statements, and SEC reporting. It is the catalogue's clearest right-altitude
violation — the exact situation `REGION_OVERRIDES` was built for. Split it into:

| New agent | Skills (region files) | Owner / cycle |
|---|---|---|
| **US Federal Business Income Tax** | `business-tax/build-1065-mef-xml.md`, `business-tax/build-1120-mef-xml.md`, `business-tax/build-1120s-mef-xml.md` | Tax dept — annual entity returns (1065/1120/1120-S) |
| **US Information Returns & Withholding** | `information-returns/build-1099-iris-csv.md`, `information-returns/correct-1099-iris-csv.md`, `information-returns/build-cfsf-state-1099-csv.md`, `information-returns/build-1042-s-iris.md`, `information-returns/build-1042-s-xml.md`, `information-returns/build-bulk-tin-matching-request.md`, `information-returns/build-iris-tcc-application-worksheet.md`, `information-returns/migrate-publication-1220-to-iris-csv.md` | AP / tax-ops — the **January 1099/1042-S run**; reconciles to GL vendor & payment totals |
| **US Statutory & Securities Reporting** | `insurance/build-naic-annual-statement.md`, `insurance/build-acord-xml.md`, `sec/build-edgar-ixbrl.md` | Statutory-reporting / SEC reporting team |

Each lands at 3 / 8 / 3 skill steps — all clear the ≥3 guard. The
information-returns agent is the standout: an 8-step, genuinely difficult, mandatory
annual run that is presently buried inside an unrelated corporate-tax agent and that
has a real reconciliation surface (every payee total ties to the GL and to bulk
TIN-match results before transmission).

Concrete generator change — extend `REGION_OVERRIDES.us`:

```js
us: {
  replaces: ["risk-compliance-legal", "direct-tax-reporting"],   // add the bundle
  agents: [
    /* …existing eight legal/risk agents… */
    {
      key: "federal-business-income-tax",
      title: "Federal Business Income Tax",
      blurb: "the annual entity-return cycle — partnership and corporate income-tax " +
             "e-files (1065, 1120, 1120-S) built from the books and reconciled to the " +
             "trial balance",
      files: [
        "business-tax/build-1065-mef-xml.md",
        "business-tax/build-1120-mef-xml.md",
        "business-tax/build-1120s-mef-xml.md",
      ],
    },
    {
      key: "information-returns-withholding",
      title: "Information Returns & Withholding",
      blurb: "the January information-return run — 1099 and 1042-S e-files, state " +
             "CF/SF, corrections, bulk TIN matching and the IRIS TCC onboarding, all " +
             "reconciled to the GL's vendor and payment totals",
      files: [
        "information-returns/build-iris-tcc-application-worksheet.md",
        "information-returns/build-bulk-tin-matching-request.md",
        "information-returns/build-1099-iris-csv.md",
        "information-returns/build-cfsf-state-1099-csv.md",
        "information-returns/correct-1099-iris-csv.md",
        "information-returns/migrate-publication-1220-to-iris-csv.md",
        "information-returns/build-1042-s-iris.md",
        "information-returns/build-1042-s-xml.md",
      ],
    },
    {
      key: "statutory-securities-reporting",
      title: "Statutory & Securities Reporting",
      blurb: "the regulated-filer reporting cycle — NAIC statutory annual statement, " +
             "ACORD P&C data message and SEC EDGAR inline XBRL",
      files: [
        "insurance/build-naic-annual-statement.md",
        "insurance/build-acord-xml.md",
        "sec/build-edgar-ixbrl.md",
      ],
    },
  ],
}
```

> Note: `replaces` already drops the default bundle's skills from the override
> mechanism; adding `"direct-tax-reporting"` there removes the 14-step agent so the
> three sharper ones take its place.

### 3.2 Global — split `direct-tax-reporting` (4 steps) by cycle

The Global Corporate Tax & Statutory Reporting agent bundles **Pillar 2 GloBE GIR +
TP Local File + TP Master File** (one cycle: international corporate income tax) with
**a CRS Report** (a completely different cycle: automatic exchange of *financial
account* information, owned by a bank/FI's AEOI team). They share no reconciliation
surface. Split out the BEPS documentation set — now that the two transfer-pricing
skills exist (authored per `SKILL-PROPOSALS.md` Tier 2), this is a clean, high-value
agent:

| New agent | Skills | Why it reconciles |
|---|---|---|
| **Global Transfer Pricing & BEPS Documentation** | `transfer-pricing/build-tp-master-file.md`, `transfer-pricing/build-tp-local-file.md`, `tax/build-pillar2-globe-information-return.md` | The Master/Local File arm's-length results must tie to the per-jurisdiction figures the Pillar 2 GloBE ETR computation consumes — a genuine cross-filing tie-out, recomputed |

The CRS report is then an orphan in `global` (the only AEOI skill there). That is a
**documented skill gap**, not a reason to keep the coarse bundle: authoring a global
**FATCA 8966 XML** and a **DAC2/CRS XML companion** would stand up a proper *Global
Information Exchange (AEOI)* agent. Until then CRS ships as a standalone skill.

**Mechanism — a `REGION_OVERRIDES.global` entry, verified to build.** The clean
domain route does *not* work here: the Pillar 2 GloBE GIR lives under the shared
`tax/` folder slug, so it cannot be moved into a `transfer-pricing` domain without
dragging every other `tax` skill with it — and the two `transfer-pricing/` files
alone are below the ≥3 threshold, so a pure domain remap emits **no** TP agent. The
override mechanism is the right tool because it references skills by file path across
folders (exactly how the US legal override pulls `ledes-1998b` from another folder):

```js
global: {
  replaces: ["direct-tax-reporting"],
  agents: [
    {
      key: "transfer-pricing",
      title: "Transfer Pricing & BEPS Documentation",
      blurb: "the annual transfer-pricing file — the BEPS Action 13 Master File and " +
             "Local File and the Pillar Two GloBE figures they feed, reconciled so the " +
             "arm's-length results tie across all three tiers",
      files: [
        "transfer-pricing/build-tp-master-file.md",
        "transfer-pricing/build-tp-local-file.md",
        "tax/build-pillar2-globe-information-return.md",
      ],
    },
  ],
}
```

This was prototyped against the live library: it emits a clean **3-step** *Global
Transfer Pricing & BEPS Documentation* agent and leaves CRS as the documented orphan
above. (For the longer term, see the archetype note in §4.1.)

---

## 4. Proposals — Tier 2: forward-looking archetypes

### 4.1 Promote `transfer-pricing` to a first-class archetype (once it scales)

The §3.2 override ships the first BEPS agent today. The *general* form — promoting
transfer-pricing to its own process so a dedicated agent appears in **every** region
that reaches ≥3 TP-domain skills — is the right end state, but it cannot be expressed
purely through `SLUG_DOMAIN` while the Pillar 2 GloBE GIR and CbCR live under the
shared `tax/` and EU `tax/` folder slugs (a folder-slug remap would drag unrelated
`tax` skills along, and the two `transfer-pricing/` files alone are below threshold).

So the archetype lands cleanly only after the BEPS skills are foldered as their own
slugs. Recommended path:

1. As Local/Master File, CbCR and Pillar 2 skills are authored per region, place them
   under a dedicated folder (e.g. `transfer-pricing/` / `beps/`).
2. Then add the archetype to `PROCESSES`:

```js
{
  key: "transfer-pricing",
  title: "Transfer Pricing & BEPS Documentation",
  domains: ["transfer-pricing"],
  blurb:
    "the annual transfer-pricing file — the BEPS Action 13 Master File and Local " +
    "File and the country-by-country / Pillar Two figures they feed, reconciled so " +
    "the arm's-length results tie across all three tiers",
}
```

Until then, replicate the §3.2 override per region that has ≥3 BEPS skills (e.g. the
EU, which already ships `build-cbcr-dac4-xml`). Gated on skill foldering, not on new
skills.

### 4.2 Year-End / Annual Statutory Close (implemented — UK & Germany)

The highest-value finance cycle of all — the annual close — was **invisible to the
catalogue** because it spans three domains the partition keeps apart: payroll
year-end, the income/trade-tax return, and the statutory financial statements. Its
entire reason to exist is the cross-domain tie-out: payroll cost on the year-end
returns = the payroll expense in the statutory accounts = the basis the income/trade
-tax computation starts from.

This is a *workflow* agent (it reuses skills that also belong to their home process
agents — exactly as the US legal overrides do), so it is added via the override
mechanism with `replaces: []` (it sits **on top of** the default partition agents
rather than replacing them). It is only worth generating where a region actually has
all three legs already authored, which on inspection of the live library is **UK and
Germany** — both now ship one:

| Region | Annual Statutory Close agent (steps) | The tie-out |
|---|---|---|
| **UK** (6) | final FPS + EPS + P11D → Companies House iXBRL accounts → CT600 (+ tax accounts) → CS01 confirmation statement | the CT600 is built *from* the iXBRL accounts and co-filed; director pay/benefits tie across PAYE and the accounts |
| **Germany** (4) | Lohnsteuer-Anmeldung → E-Bilanz (§5b tax balance sheet) → Gewerbesteuer return → Bundesanzeiger publication | the Gewerbesteuer profit ties to the E-Bilanz, which ties to the published Bundesanzeiger accounts |

The **US was deliberately excluded**: its only filed "statutory accounts" leg is SEC
iXBRL (public companies only), which now lives in the §3.1 *Statutory & Securities
Reporting* agent, and its payroll year-end (W-2 + 94x reconciliation) already forms a
coherent `payroll-workforce` agent — a US close agent would only duplicate those
without a genuine private-company accounts leg to reconcile against. The pattern
extends to any other region once it has all three legs (see `SKILL-PROPOSALS.md` for
the year-end wage-statement and statutory-accounts gaps that would unlock more).

---

## 5. Agent impact summary (implemented)

| Change | Before | After |
|---|---|---|
| US `direct-tax-reporting` split (3.1) | 1 coarse agent, 14 steps | 3 role-aligned agents (3 / 8 / 3) |
| Global TP split via override (3.2) | TP buried in a 4-step mixed bundle | dedicated 3-step **Transfer Pricing & BEPS** agent; CRS gap documented |
| UK Annual Statutory Close (4.2) | annual close invisible | +1 cross-domain workflow agent (6 steps) |
| Germany Annual Statutory Close (4.2) | annual close invisible | +1 cross-domain workflow agent (4 steps) |

Net: **+4 agents (77 → 81)**, each clearing all eight README criteria, with the
catalogue's two coarsest bundles retired. No agent files were hand-edited — the
`build-agents.mjs` map changes were applied and the catalogue regenerated.

---

## 6. Sequencing (status)

1. **Wave 1 — US split (3.1).** ✅ Done — `REGION_OVERRIDES.us` now drops the 14-step
   bundle and ships the three role-aligned agents, including the 8-step
   information-returns agent that was buried.
2. **Wave 2 — Transfer Pricing split (3.2).** ✅ Done — `REGION_OVERRIDES.global`
   ships the 3-step BEPS agent and leaves CRS as the documented AEOI gap. The
   first-class archetype (4.1) stays open until the BEPS skills are re-foldered.
3. **Wave 3 — Year-end close (4.2).** ✅ Done for UK & Germany (the regions whose
   three legs already exist); extends to more regions as `SKILL-PROPOSALS.md` closes
   the year-end wage-statement / statutory-accounts gaps.

---

## 7. Verification (done)

- [x] Re-ran `node build-agents.mjs`: 77 → 81 agents; every new agent reports ≥3 skill
      steps; the retired US and Global `direct-tax-reporting` bundles no longer appear.
- [x] Every `REGION_OVERRIDES` file path resolves against the live `skills.json`
      (the generator throws on a missing path; it did not).
- [x] The `REGION_OVERRIDES.global` TP entry resolves all three file paths; removing
      `direct-tax-reporting` from `global` strands no region below 3 (CRS is the
      expected documented orphan).
- [x] Ran the structural test suite (`npm test`): **3903 tests pass**; the build
      renders 81 agent pages across 40 regions.
- [x] Spot-checked the regenerated `*.agent.md` files for the intake → skills →
      reconcile → validate spine and the confirmation gates.

---

*Design record for the agent-layer changes. The agents themselves are generated by
`build-agents.mjs`; the §4.1 transfer-pricing archetype generalization remains the
one open follow-up, gated on re-foldering the BEPS skills under their own slug.*
