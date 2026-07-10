# Agent: United States Audit & Assurance Agent

Complex, multi-step Audit & Assurance process for United States: the audit & assurance cycle — produce the tax authority's standard audit files (SAF-T / FEC / e-audit data exports) and the statutory-audit support artifacts (PBC request lists, lead schedules, external confirmations, sampling plans and journal-entry testing), each reconciled back to the books. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Audit & Assurance  
**Skill steps:** 4  
**Agent ID:** `f532b410-2fe0-5ddb-85bb-1438e170ffed`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Audit & Assurance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Journal-Entry Testing Plan (AU-C 240); Build the Single Audit SF-SAC Submission; Build a SOX 404 ICFR Risk-Control Matrix (RCM); Build an IRS Information Document Request (IDR) Response Index.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Journal-Entry Testing Plan (AU-C 240)

**Type:** Skill  
**Region:** us  
**Skill ID:** `ad688229-319a-4a6c-9ec0-3ed17aa30968`

Convert a general-ledger journal export into a risk-scored journal-entry testing plan (CSV + JSON) — every entry scored against fraud-risk characteristics (manual, period-end, round, after-hours, seldom-used accounts, unusual pairings, backdating) with a transparent score, the selected entries and the rationale; AU-C 240 / ISA 240 aligned with a worked example


**Full skill instructions — Build a Journal-Entry Testing Plan (AU-C 240):**

# Build a Journal-Entry Testing Plan (AU-C 240 / ISA 240)

## Skill: Convert a general-ledger journal export into a risk-scored journal-entry testing selection

**Region:** United States
**Category:** Audit & Assurance — journal-entry testing (AU-C 240 fraud procedures)
**Does:** Takes a period general-ledger journal export and produces a **journal-entry testing plan** (CSV + JSON) — every journal scored against the standard fraud-risk characteristics (manual, period-end, round amount, unusual account combinations, unusual user/time, seldom-used accounts), with a transparent score, the entries selected for testing, and the rationale for each selection.
**Schema version:** Generic JE-testing schema (AU-C 240.32 / ISA 240 aligned); scoring weights are configurable.

> The AI scores and selects journal entries for testing; it does not conclude that any entry is fraudulent. Scoring criteria and thresholds must be confirmed by the engagement team. The AI recomputes every score and shows which characteristics triggered.

---

## When this applies

- Audit fieldwork performing the required tests of journal entries for management override of controls (AU-C 240 / ISA 240).
- Output is one testing plan: the scored population, the selection (threshold + targeted criteria), and a rationale per selected entry.
- Excluded: the substantive examination of the selected entries and the conclusion.

---

## Build procedure

1. **Read the source.** Accept a journal export (CSV/JSON: entry id, date, posting period, user, post time, source, account(s), debit, credit, description). Parse all lines and group lines into entries by `entryId`.
2. **Extract characteristics.** Per entry derive: `manual` (source = manual vs. sub-ledger), `periodEnd` (posted in the last N days of the period or after), `roundAmount` (amount ends in `000`), `afterHours` (post time outside business hours / weekend), `seldomAccount` (account used in fewer than k entries), `unusualPair` (debit/credit account combination not seen in routine entries), `backdated` (post date later than effective date). If a needed column is missing, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`; times → 24h `HH:MM`; amounts → 2 decimals; users as strings.
4. **Score.** `score` = Σ (weight × triggered characteristic). Use the default weights (code tables) unless the team overrides them.
5. **Select.** Select entries with `score ≥ threshold`, plus any mandatory targeted criteria the team specifies (e.g. all entries to revenue posted after period-end). Record the triggered characteristics as the rationale.
6. **Emit & validate.** Produce CSV + JSON per *Document structure*; run the *Validation checklist*.

---

## Source → JE plan field map

| From the source | → Target field |
|---|---|
| Entity / period | `meta.entity`, `meta.periodStart`, `meta.periodEnd` |
| Journal entry id | `entries[].entryId` |
| Effective / post date | `entries[].effectiveDate`, `entries[].postDate` |
| User / post time | `entries[].user`, `entries[].postTime` |
| Source (manual/auto) | `entries[].source` |
| Accounts touched | `entries[].accounts` |
| Debit / credit amount | `entries[].amount` |
| Triggered characteristics | `entries[].flags[]` |
| Risk score | `entries[].score` |
| Selected for testing | `entries[].selected` |

---

## Document structure

```
JETestingPlan
├── meta (entity, periodStart, periodEnd, threshold, weights, businessHours)
├── entries[]  (1..n)
│   ├── entryId / effectiveDate / postDate / user / postTime / source
│   ├── accounts[] / amount / description
│   ├── flags[]        (subset of the characteristic codes)
│   ├── score
│   └── selected       (true | false)
└── summary (population, selectedCount, byFlag{...})
```

---

## Code tables

### Fraud-risk characteristics and default weights

| Code | Characteristic | Default weight |
|---|---|---|
| `MANUAL` | Manual entry (not from a sub-ledger) | `2` |
| `PERIODEND` | Posted in last 3 days of period or after close | `2` |
| `ROUND` | Amount ends in `000` | `1` |
| `AFTERHOURS` | Posted outside business hours / weekend | `2` |
| `SELDOM` | Touches a seldom-used account (< k entries) | `2` |
| `UNUSUALPAIR` | Unusual debit/credit account combination | `3` |
| `BACKDATED` | Post date after effective date | `3` |

Default `threshold = 5`; default `k = 5`; default business hours `08:00`–`18:00`, Mon–Fri.

---

## Calculation rules

- **Entry amount** = Σ debit lines of the entry (= Σ credit lines; flag if debits ≠ credits — an unbalanced entry is itself suspicious).
- **Score** = Σ weights of triggered flags. Recompute from the flags — never accept a precomputed score.
- **Selection:** `selected = (score ≥ threshold)` OR entry meets a mandatory targeted criterion. Targeted selections are marked even if below threshold.
- **`byFlag` summary** = count of entries triggering each characteristic. Recompute.

---

## Worked example (end-to-end)

### Input — journal export (extract)

```
Entity: Meridian Manufacturing Inc | Period: 2025-01-01 .. 2025-12-31 | Business hours 08:00-18:00 Mon-Fri
EntryID, EffDate,    PostDate,   User,    PostTime, Source, Dr Acct, Cr Acct, Amount,    Memo
JE-5567, 2025-12-31, 2025-12-31, jdoe,    19:42,    Manual, 4000,    1200,    250000.00, "Year-end revenue accrual"
JE-5568, 2025-12-15, 2025-12-15, payroll, 02:10,    Auto,   6100,    2100,     48213.55, "Payroll run"
JE-5570, 2025-12-31, 2026-01-04, controller, 21:05, Manual, 1500,    7900,    100000.00, "Reclass to suspense 7900"
```

### After extraction + normalization (intermediate)

```json
{
  "threshold": 5, "weights": { "MANUAL": 2, "PERIODEND": 2, "ROUND": 1, "AFTERHOURS": 2, "SELDOM": 2, "UNUSUALPAIR": 3, "BACKDATED": 3 },
  "entries": [
    { "entryId": "JE-5567", "source": "Manual", "postTime": "19:42", "amount": 250000.00, "accounts": ["4000","1200"] },
    { "entryId": "JE-5568", "source": "Auto", "postTime": "02:10", "amount": 48213.55, "accounts": ["6100","2100"] },
    { "entryId": "JE-5570", "source": "Manual", "postTime": "21:05", "amount": 100000.00, "accounts": ["1500","7900"], "postAfterEffective": true }
  ]
}
```

### Output — JE testing plan (JSON)

```json
{
  "meta": { "entity": "Meridian Manufacturing Inc", "periodStart": "2025-01-01", "periodEnd": "2025-12-31",
            "threshold": 5, "businessHours": "08:00-18:00 Mon-Fri" },
  "entries": [
    { "entryId": "JE-5567", "effectiveDate": "2025-12-31", "postDate": "2025-12-31", "user": "jdoe",
      "postTime": "19:42", "source": "Manual", "accounts": ["4000","1200"], "amount": 250000.00,
      "description": "Year-end revenue accrual",
      "flags": ["MANUAL","PERIODEND","ROUND","AFTERHOURS"], "score": 7, "selected": true },
    { "entryId": "JE-5568", "effectiveDate": "2025-12-15", "postDate": "2025-12-15", "user": "payroll",
      "postTime": "02:10", "source": "Auto", "accounts": ["6100","2100"], "amount": 48213.55,
      "description": "Payroll run",
      "flags": ["AFTERHOURS"], "score": 2, "selected": false },
    { "entryId": "JE-5570", "effectiveDate": "2025-12-31", "postDate": "2026-01-04", "user": "controller",
      "postTime": "21:05", "source": "Manual", "accounts": ["1500","7900"], "amount": 100000.00,
      "description": "Reclass to suspense 7900",
      "flags": ["MANUAL","PERIODEND","ROUND","AFTERHOURS","BACKDATED","SELDOM"], "score": 12, "selected": true }
  ],
  "summary": { "population": 3, "selectedCount": 2,
               "byFlag": { "MANUAL": 2, "PERIODEND": 2, "ROUND": 2, "AFTERHOURS": 3, "SELDOM": 1, "BACKDATED": 1, "UNUSUALPAIR": 0 } }
}
```

Normalisations shown: times kept 24h; amounts 2dp. `JE-5567` flags MANUAL(2)+PERIODEND(2)+ROUND(1)+AFTERHOURS(2) = score 7 ≥ 5 → selected. `JE-5568` only AFTERHOURS(2) (sub-ledger payroll auto-run) = 2 → not selected. `JE-5570` posted `2026-01-04` after effective `2025-12-31` (BACKDATED), to seldom-used suspense 7900 (SELDOM), manual, period-end, round, after hours = score 12 → selected. `byFlag` counts recomputed across the population.

---

## Validation checklist

- [ ] All required columns present (id, dates, user, time, source, accounts, amount); AI asked if any missing
- [ ] Lines grouped into entries; each entry balances (debits = credits) or the imbalance is flagged
- [ ] Characteristics derived from the data (not assumed); weights = defaults unless team override recorded
- [ ] Score = Σ triggered weights, recomputed; selection = score ≥ threshold OR mandatory targeted criterion
- [ ] Targeted selections marked even when below threshold
- [ ] `byFlag` and `selectedCount` recomputed; dates `YYYY-MM-DD`, times `HH:MM`, amounts 2dp
- [ ] CSV and JSON agree; rationale (flags) shown for every selected entry

---

*Last updated: 2026-06-23 — verify the engagement's JE risk criteria, scoring weights and threshold, and the GL system's date/time/user fields before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Single Audit SF-SAC Submission

**Type:** Skill  
**Region:** us  
**Skill ID:** `1a52d0ec-253e-421c-a07a-0def760fe002`

Convert single-audit results into the fac.gov SF-SAC dataset — SEFA award rows with clusters and major-program checks, findings keyed to awards, and totals recomputed from the SEFA


**Full skill instructions — Build the Single Audit SF-SAC Submission:**

# Build the Single Audit SF-SAC Submission

## Skill: Convert single-audit results into the Federal Audit Clearinghouse SF-SAC dataset

**Region:** United States
**Category:** Audit Support — Single Audit Data Collection Form (SF-SAC, Federal Audit Clearinghouse)
**Does:** Takes the schedule of expenditures of federal awards (SEFA), the auditor's reports and the findings and produces the **SF-SAC dataset** for fac.gov — general info, federal-awards rows with ALN/cluster/major-program determinations, recomputed totals, audit-findings rows keyed to award lines, and the summary-schedule flags — ready to upload and certify.
**Standard:** SF-SAC via the Federal Audit Clearinghouse (fac.gov) submission workbooks/API; 2 CFR Part 200 Subpart F (Uniform Guidance)

> The AI assembles and recomputes; certification is by the auditee and auditor on fac.gov. A single audit is required when federal awards **expended** reach the Uniform Guidance threshold (**$1,000,000** for fiscal years beginning on/after Oct 1, 2024 — $750,000 before). Submission is due the earlier of **30 days after receiving the auditor's reports or 9 months after fiscal year end**. The SEFA is the spine: every SF-SAC total must recompute from it, and every finding must reference an award row that exists.

---

## When this applies

- Any non-federal entity (nonprofit, state/local government, university, tribe) expending federal awards past the threshold — the SF-SAC accompanies every single audit.
- Preparing the auditee side (SEFA + general info) or assembling the full joint submission with the auditor's results.
- Pairs with the PBC-list, lead-schedule and sampling skills: the SEFA reconciles to the books they work from.

---

## Conversion procedure

1. **Read the source.** Accept the SEFA (CSV/JSON: federal agency, ALN/Assistance Listing Number, program name, pass-through entity + ID, expenditure amount, subrecipient passthrough amount, loan/loan-guarantee flags), the auditor's report conclusions (opinions, GAGAS findings) and the findings detail. Ask for the auditee EIN/UEI and fiscal period if missing.
2. **Build the general-info block** — auditee identity (EIN, UEI), period, audit type (single/program-specific), auditor identity (EIN, firm).
3. **Build federal-awards rows** — one per award line: ALN split (agency prefix + program extension), cluster name (apply the current Compendium cluster definitions), direct vs pass-through (with PTE name/ID), expenditure, loan balances.
4. **Recompute totals and determinations** — total federal expended; **Type A threshold** (formula from total expended); major-program determination flags per the risk-based approach (carry the auditor's determination — recompute only the thresholds); percentage-of-coverage check (20%/40% per low-risk-auditee status).
5. **Build findings rows** — reference numbers (`YYYY-NNN`), the award row(s) each attaches to, compliance-requirement letter(s), type flags (material weakness / significant deficiency / material noncompliance / questioned costs with amount), repeat-finding references.
6. **Set the report-level answers** — opinion units, going-concern, low-risk-auditee status — exactly as the reports state.
7. **Emit the dataset** and run the checklist.

---

## Source → SF-SAC field map

| From the source | → SF-SAC part / field |
|---|---|
| Auditee EIN / UEI / period | Part I General Info |
| Auditor firm / EIN | Part I (auditor block) |
| SEFA rows | Part II Federal Awards (`aln`, `programName`, `clusterName`, `directAward`, `passThroughEntity`, `amountExpended`) |
| Subaward amounts | Part II `passThroughAmount` |
| Major-program flags + audit type | Part II `majorProgram`, `typeOfAudit` |
| Findings | Part III (`findingRefNumber`, `complianceRequirement`, `materialWeakness`, `questionedCosts`…) |
| Opinions / low-risk status | Part I/III report answers |
| CAP / summary schedule of prior findings | attachment flags |

---

## Worked example (end-to-end)

### Input — SEFA + audit results (extract)

```
Example Community Services Inc (EIN 41-2345678, UEI ABC123DEF456), FYE 2025-12-31.
SEFA: ALN 93.600 Head Start direct $2,400,000;
ALN 10.558 CACFP via Illinois State Board of Education (PTE ID IL-4471) $850,000,
of which $120,000 passed to subrecipients.
Auditor: Sample & Co CPAs (EIN 36-7654321). Unmodified opinions; not low-risk (first-year).
Finding 2025-001 on 93.600: significant deficiency, allowable costs (B), questioned costs $18,400.
Major programs: 93.600 (Type A, audited as major).
```

### Output — SF-SAC dataset

```json
{
  "generalInfo": {
    "auditee": { "name": "Example Community Services Inc", "ein": "412345678", "uei": "ABC123DEF456" },
    "period": { "fyEnd": "2025-12-31", "months": 12 },
    "auditType": "single-audit",
    "auditor": { "firm": "Sample & Co CPAs", "ein": "367654321" }
  },
  "federalAwards": [
    { "row": 1, "aln": "93.600", "programName": "Head Start", "cluster": "HEAD START CLUSTER", "direct": true, "amountExpended": 2400000, "passThroughAmount": 0, "majorProgram": true, "typeAB": "A" },
    { "row": 2, "aln": "10.558", "programName": "Child and Adult Care Food Program", "cluster": null, "direct": false, "passThroughEntity": { "name": "Illinois State Board of Education", "id": "IL-4471" }, "amountExpended": 850000, "passThroughAmount": 120000, "majorProgram": false, "typeAB": "B" }
  ],
  "totals": {
    "totalFederalExpended": 3250000,
    "typeAThreshold": 1000000,
    "coverage": { "majorProgramExpended": 2400000, "pct": 73.8, "requiredPct": 40, "lowRiskAuditee": false, "meets": true }
  },
  "findings": [
    { "ref": "2025-001", "awardRows": [1], "complianceRequirement": "B", "significantDeficiency": true, "materialWeakness": false, "materialNoncompliance": false, "questionedCosts": 18400, "repeatFinding": false }
  ],
  "reportAnswers": { "financialStatementOpinion": "unmodified", "majorProgramOpinion": "unmodified", "goingConcern": false, "lowRiskAuditee": false },
  "deadline": { "fyEnd": "2025-12-31", "dueNoLaterThan": "2026-09-30", "rule": "earlier of reports+30d or FYE+9 months" }
}
```

*Normalisation notes:* EIN/UEI unpunctuated; total expended **recomputed** 2,400,000 + 850,000 = 3,250,000; Type A threshold for totals in the lowest band of the sliding scale is the flat floor — **$1,000,000** under the current edition — so 93.600 ($2.4M) is Type A and 10.558 ($850k) is Type B; coverage 2,400,000 ÷ 3,250,000 = **73.8% ≥ 40%** (not low-risk) ✓; finding 2025-001 references award row 1, requirement letter `B` (allowable costs/cost principles).

---

## Dataset structure

```
SF-SAC
├── Part I  General info (auditee, auditor, period, audit type, report answers)
├── Part II Federal awards[] (ALN, cluster, direct/PTE, expended, subawards,
│          loan flags, Type A/B, major-program flags)
├── Part III Findings[] (ref no., award link, requirement letter, severity flags,
│          questioned costs, repeat refs)
└── Attachments (findings text, CAP, summary schedule of prior findings)
```

---

## Code tables

### Compliance requirement letters (selection)

| Letter | Requirement |
|---|---|
| `A` | Activities allowed / unallowed |
| `B` | Allowable costs / cost principles |
| `C` | Cash management |
| `E` | Eligibility |
| `F` | Equipment & real property |
| `G` | Matching, level of effort, earmarking |
| `H` | Period of performance |
| `I` | Procurement, suspension & debarment |
| `L` | Reporting |
| `M` | Subrecipient monitoring |
| `N` | Special tests & provisions |

### Finding severity flags

| Flag | Meaning |
|---|---|
| `materialWeakness` | ICFR material weakness |
| `significantDeficiency` | ICFR significant deficiency |
| `materialNoncompliance` | Material noncompliance with a requirement |
| `questionedCosts` | Known/likely questioned costs (amount ≥ $25,000 reportable) |

---

## Calculation rules

- **Single-audit trigger**: total federal **expended** ≥ $1,000,000 (FY beginning ≥ 2024-10-01).
- **Total expended** = Σ award rows (including loan-program values per the loan valuation rules); recompute from the SEFA.
- **Type A threshold**: from the Uniform Guidance sliding scale on total expended (base $1M band at the current edition ≤ $34M — verify).
- **Coverage**: major-program expenditures ÷ total ≥ 40% (20% if low-risk auditee).
- **Findings linkage**: every finding references ≥ 1 existing award row; questioned costs carried per finding, not netted.
- **Deadline** = earlier of (report date + 30 days, FYE + 9 months).

---

## Validation checklist

- [ ] Threshold check on recomputed total expended; audit type right for the period's edition
- [ ] Every SEFA line carried once — ALN format `NN.NNN`, clusters per the current Compendium
- [ ] Pass-through rows carry the PTE name/ID; subaward amounts ≤ line expenditures
- [ ] Type A/B, major-program flags and coverage recomputed against the auditor's determination
- [ ] Findings reference real award rows with requirement letters and severity flags matching the report text
- [ ] Report-level answers (opinions, low-risk, going concern) transcribed exactly
- [ ] Deadline computed; submission certified by both auditee and auditor on fac.gov

*Last updated: 2026-07-04 — verify the current fac.gov workbook/API layout, the Uniform Guidance edition's thresholds (Type A scale, questioned-costs floor) and the Compliance Supplement cluster list before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a SOX 404 ICFR Risk-Control Matrix (RCM)

**Type:** Skill  
**Region:** us  
**Skill ID:** `d19563d5-bdd0-4613-9fea-38bcbb014c3a`

Convert process narratives, risks and control descriptions into a SOX 404 risk-control matrix (CSV + JSON) — each control mapped to assertions and risks, with key/non-key, preventive/detective, manual/automated, frequency, COSO component and the planned test of design and operating-effectiveness sample size; COSO 2013 aligned with a worked example


**Full skill instructions — Build a SOX 404 ICFR Risk-Control Matrix (RCM):**

# Build a SOX 404 ICFR Risk-Control Matrix (RCM)

## Skill: Convert process and control narratives into a SOX 404 risk-control matrix

**Region:** United States
**Category:** Audit & Assurance — SOX 404 ICFR risk-control matrix (RCM)
**Does:** Takes process narratives, a risk list and control descriptions and produces a **SOX 404 risk-control matrix** (CSV + JSON) — one row per control mapped to the financial-statement assertion(s) and risk it addresses, with control attributes (key/non-key, preventive/detective, manual/automated, frequency), the COSO component, and the planned test of design and operating effectiveness.
**Schema version:** Generic SOX 404 RCM (COSO 2013 framework aligned); not an SEC-filed format.

> The AI structures the RCM from the descriptions provided; it does not assess whether controls actually operate effectively (that is the test result, recorded later). Key-control designation and assertion mapping must be confirmed by the control owner / SOX PMO.

---

## When this applies

- A SOX 404 (or internal-controls) program documenting ICFR over a significant process (revenue, procure-to-pay, payroll, financial close, etc.).
- Output is one RCM covering the process's risks and controls, ready to load into a GRC tool or testing workbook.
- Excluded: the test execution and the control-deficiency evaluation/aggregation.

---

## Build procedure

1. **Read the source.** Accept process narratives, a risk register and control descriptions (text/CSV/JSON). Parse process steps, risks (what could go wrong), and the controls that mitigate them.
2. **Map.** For each control, link the risk(s) it addresses and the FS assertion(s) (E/O, C, A/V, RO, P&D, cut-off). If a risk has no mapped control, record a `Control gap` row — do not omit it.
3. **Classify.** Set attributes: `keyControl` (true/false), `nature` (Preventive/Detective), `type` (Manual/Automated/ITDC), `frequency`, COSO component, and the owner.
4. **Normalize.** Stable ids: risks `R-NN`, controls `C-NN`. Dates `YYYY-MM-DD`.
5. **Plan testing.** For each key control, set the test of design (ToD) approach and the operating-effectiveness sample size by frequency (code tables).
6. **Emit & validate.** Produce CSV + JSON per *Document structure*; run the *Validation checklist*.

---

## Source → RCM field map

| From the source | → Target field |
|---|---|
| Process / sub-process | `meta.process`, `controls[].subProcess` |
| Risk statement | `risks[].statement`, `controls[].riskIds` |
| Assertion(s) | `controls[].assertions` |
| Control description | `controls[].description` |
| Key / non-key | `controls[].keyControl` |
| Preventive / detective | `controls[].nature` |
| Manual / automated / ITDC | `controls[].type` |
| Frequency | `controls[].frequency` |
| COSO component | `controls[].coso` |
| Owner | `controls[].owner` |
| Test approach / sample size | `controls[].testOfDesign`, `controls[].sampleSize` |

---

## Document structure

```
RiskControlMatrix
├── meta (entity, process, framework: "COSO 2013", period)
├── risks[]  (R-NN, statement, assertions[])
└── controls[]  (1..n)
    ├── controlId          (C-NN)
    ├── subProcess / description
    ├── riskIds[]          (the risks mitigated; ["GAP"] = unmitigated risk row)
    ├── assertions[]       (EO, C, AV, RO, PD, CO)
    ├── keyControl         (true | false)
    ├── nature             (Preventive | Detective)
    ├── type               (Manual | Automated | ITDC)
    ├── frequency          (see code tables)
    ├── coso               (COSO component)
    ├── owner
    ├── testOfDesign
    └── sampleSize         (operating-effectiveness sample, by frequency)
```

---

## Code tables

### Assertion codes (`assertions`)

| Code | Assertion |
|---|---|
| `EO` | Existence / occurrence |
| `C` | Completeness |
| `AV` | Accuracy / valuation |
| `RO` | Rights & obligations |
| `PD` | Presentation & disclosure |
| `CO` | Cut-off |

### Operating-effectiveness sample size by frequency (typical)

| Frequency | Population/yr | Test sample |
|---|---|---|
| `Annual` | 1 | `1` |
| `Quarterly` | 4 | `2` |
| `Monthly` | 12 | `2–5` |
| `Weekly` | 52 | `5–15` |
| `Daily` | ~250 | `25–40` |
| `Multiple/day` | many | `25–60` |

### COSO 2013 components

| Code | Component |
|---|---|
| `CE` | Control environment |
| `RA` | Risk assessment |
| `CA` | Control activities |
| `IC` | Information & communication |
| `MA` | Monitoring activities |

---

## Calculation rules

- **Coverage:** every risk in `risks[]` must be referenced by at least one control's `riskIds`; any unmitigated risk produces a control row with `riskIds: ["GAP"]` and `description: "Control gap — no control identified"`.
- **Sample size** is set from `frequency` per the table (use the firm's exact sizes); only `keyControl = true` rows get an operating-effectiveness sample.
- **Key-control count** and **automated-control count** in the summary are recomputed from the rows.

---

## Worked example (end-to-end)

### Input — process narrative + risks + controls

```
Entity: Meridian Manufacturing Inc | Process: Revenue (order-to-cash) | FY2025
Risks:
  - Revenue recorded for goods not shipped (occurrence).
  - Sales invoices priced incorrectly (accuracy).
Controls:
  - System matches each invoice to a shipping document before posting; no match blocks posting (automated, each transaction).
  - Pricing pulled from the approved price master; master changes need CFO approval (manual review, monthly).
```

### After extraction + normalization (intermediate)

```json
{
  "process": "Revenue (order-to-cash)",
  "risks": [
    { "id": "R-01", "statement": "Revenue recorded for goods not shipped", "assertions": ["EO"] },
    { "id": "R-02", "statement": "Sales invoices priced incorrectly", "assertions": ["AV"] }
  ],
  "controls": [
    { "id": "C-01", "riskIds": ["R-01"], "type": "Automated", "frequency": "Multiple/day" },
    { "id": "C-02", "riskIds": ["R-02"], "type": "Manual", "frequency": "Monthly" }
  ]
}
```

### Output — risk-control matrix (JSON)

```json
{
  "meta": { "entity": "Meridian Manufacturing Inc", "process": "Revenue (order-to-cash)",
            "framework": "COSO 2013", "period": "FY2025" },
  "risks": [
    { "id": "R-01", "statement": "Revenue recorded for goods not shipped", "assertions": ["EO"] },
    { "id": "R-02", "statement": "Sales invoices priced incorrectly", "assertions": ["AV"] }
  ],
  "controls": [
    { "controlId": "C-01", "subProcess": "Invoicing",
      "description": "System three-way matches invoice to shipping document before posting; no match blocks the post",
      "riskIds": ["R-01"], "assertions": ["EO","CO"], "keyControl": true, "nature": "Preventive",
      "type": "Automated", "frequency": "Multiple/day", "coso": "CA", "owner": "Controller",
      "testOfDesign": "Inspect configuration and attempt to post an unmatched invoice", "sampleSize": 25 },
    { "controlId": "C-02", "subProcess": "Pricing",
      "description": "Invoice pricing drawn from approved price master; master changes require CFO approval",
      "riskIds": ["R-02"], "assertions": ["AV"], "keyControl": true, "nature": "Preventive",
      "type": "Manual", "frequency": "Monthly", "coso": "CA", "owner": "Sales Operations",
      "testOfDesign": "Inspect price-master change log and CFO approvals", "sampleSize": 2 }
  ],
  "summary": { "riskCount": 2, "controlCount": 2, "keyControlCount": 2, "automatedCount": 1, "gaps": 0 }
}
```

Normalisations shown: ids assigned (`R-01/R-02`, `C-01/C-02`); each risk mapped to a control (no gaps → `gaps: 0`); assertions tagged (`C-01` adds `CO` cut-off); automated multiple/day control gets sample `25`, monthly manual control gets `2` (per the frequency table); key-control and automated counts recomputed.

---

## Validation checklist

- [ ] Every risk mapped to ≥1 control; unmitigated risks shown as `GAP` rows (never dropped)
- [ ] Each control has assertion(s), key/non-key, nature, type, frequency, COSO component and owner
- [ ] Sample size set from frequency for key controls only; firm's sizes used
- [ ] Stable ids (`R-NN`, `C-NN`); dates `YYYY-MM-DD`
- [ ] Summary counts (risks, controls, key, automated, gaps) recomputed
- [ ] CSV and JSON agree; ToD approach stated for each key control
- [ ] Effectiveness conclusions NOT asserted here (test results recorded separately)

---

*Last updated: 2026-06-23 — verify the COSO mapping, key-control designations and the firm's sample-size table; assertion mapping is the control owner's to confirm.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build an IRS Information Document Request (IDR) Response Index

**Type:** Skill  
**Region:** us  
**Skill ID:** `67a0c2e2-9c6f-4b30-93f9-75e7eb36b7ec`

Convert an IRS Form 4564 IDR and a document set into a structured response index (CSV + JSON) — each numbered IDR item mapped to responsive documents, Bates ranges, privilege/withheld status and page counts, plus a privilege log and a transmittal summary; LB&I / IRM 4.46 aligned with a worked example


**Full skill instructions — Build an IRS Information Document Request (IDR) Response Index:**

# Build an IRS Information Document Request (IDR) Response Index

## Skill: Convert an IRS Form 4564 IDR and a document set into a structured response index

**Region:** United States
**Category:** Audit & Assurance — IRS examination / LB&I IDR (Form 4564)
**Does:** Takes an IRS **Information Document Request** (Form 4564) and the taxpayer's document set and produces a structured **response index** (CSV + JSON) — one row per IDR line item mapped to the responsive documents, Bates ranges, privilege/withheld status, page counts and a delivery tracker that ties the production back to each numbered request.
**Schema version:** Generic IDR-response index (aligns with IRS LB&I IDR enforcement process and IRM 4.46); not an e-filed format.

> The AI organizes and indexes the response to an IRS IDR; it does not give legal advice or decide privilege. Privilege/withheld calls must be confirmed by counsel. Respond by the IDR due date and through the channel the examiner specifies; the AI flags missing or undated requests.

---

## When this applies

- A taxpayer under IRS examination responding to one or more Form 4564 IDRs (LB&I or other).
- Output is one index covering every numbered IDR line item, the responsive documents and their Bates ranges, and the production cover/transmittal summary.
- Excluded: substantive tax positions, the documents' content review, and any privilege determination (counsel decides; the AI records the flag).

---

## Response procedure

1. **Read the source.** Accept the IDR (PDF/text of Form 4564: IDR number, date issued, response due date, examiner, numbered requests) and a document inventory (CSV/JSON: doc id, title, pages, source). Parse both.
2. **Map requests to documents.** For each numbered IDR item, list the responsive document ids. If an item has no responsive document, mark `status = No responsive documents` with a note — do not leave it blank.
3. **Normalize.** Dates → `YYYY-MM-DD`. Assign Bates ranges sequentially per the production prefix (`PREFIX000001`). Page counts as integers.
4. **Flag handling.** Mark each document `Produced`, `Withheld-Privilege` (with privilege basis to be confirmed by counsel), `Redacted`, or `Provided separately`. Withheld items roll into a privilege summary.
5. **Build the index & transmittal.** One row per IDR item × document; plus a transmittal summary (IDR number, due date, total documents, total pages, withheld count).
6. **Validate.** Run the *Validation checklist*; confirm every IDR item is addressed and Bates ranges are contiguous and non-overlapping.

---

## Source → response index field map

| From the source | → Target field |
|---|---|
| IDR number | `meta.idrNumber` |
| Date issued / due date | `meta.dateIssued`, `meta.dueDate` |
| Examiner / agent | `meta.examiner` |
| IDR line item number | `rows[].itemNo` |
| IDR item text | `rows[].request` |
| Responsive document id / title | `rows[].docId`, `rows[].docTitle` |
| Bates range | `rows[].batesStart`, `rows[].batesEnd` |
| Page count | `rows[].pages` |
| Status / privilege basis | `rows[].status`, `rows[].privilegeBasis` |
| Totals | `summary.docCount`, `summary.pageCount`, `summary.withheldCount` |

---

## Document structure

```
IDRResponse
├── meta (idrNumber, dateIssued, dueDate, examiner, taxpayer, taxPeriods, batesPrefix)
├── rows[]  (one per IDR item × responsive doc)
│   ├── itemNo / request
│   ├── docId / docTitle / pages
│   ├── batesStart / batesEnd
│   ├── status            (Produced | Withheld-Privilege | Redacted | Provided separately | No responsive documents)
│   └── privilegeBasis    ("" unless withheld)
├── privilegeLog[]        (withheld docs: docId, basis, description)
└── summary (docCount, pageCount, withheldCount, itemsAddressed, itemsTotal)
```

---

## Code tables

### Document status (`status`)

| Status | Meaning |
|---|---|
| `Produced` | Provided in full |
| `Redacted` | Provided with redactions (note basis) |
| `Withheld-Privilege` | Withheld; appears in privilege log |
| `Provided separately` | Large/native file delivered outside the package |
| `No responsive documents` | None exist for this IDR item |

---

## Calculation rules

- **Bates assignment:** sequential, zero-padded, `batesPrefix + counter`; `batesEnd = batesStart + pages − 1`; ranges must be contiguous and non-overlapping across the production.
- **Coverage:** `itemsAddressed` = distinct IDR item numbers with at least one row; must equal `itemsTotal` (the count of numbered requests) — flag any gap.
- **Totals:** `docCount` = distinct produced/redacted doc ids; `pageCount` = Σ pages of produced/redacted docs; `withheldCount` = rows with `Withheld-Privilege`. Recompute — do not copy a stated total.

---

## Worked example (end-to-end)

### Input — IDR + document inventory

```
Form 4564 — IDR No. LBI-2026-014, issued 2026-02-02, response due 2026-03-04
Examiner: RA J. Okafor | Taxpayer: Meridian Manufacturing Inc | Tax period: 2023
Requests:
  1. Trial balance and general ledger for FY2023.
  2. All intercompany service agreements in effect during FY2023.
  3. Transfer pricing documentation (if any) for FY2023.
Documents:
  D-100 FY2023 Trial Balance (PDF, 4 pages)
  D-101 FY2023 General Ledger (PDF, 220 pages)
  D-110 Intercompany Services Agreement - ParentCo (PDF, 12 pages)
  D-120 TP study memo - draft (PDF, 30 pages) [counsel: privileged]
```

### After extraction + normalization (intermediate)

```json
{
  "idrNumber": "LBI-2026-014",
  "dueDate": "2026-03-04",
  "items": [
    { "itemNo": 1, "docs": ["D-100", "D-101"] },
    { "itemNo": 2, "docs": ["D-110"] },
    { "itemNo": 3, "docs": ["D-120"], "withheld": ["D-120"] }
  ]
}
```

### Output — response index (JSON)

```json
{
  "meta": { "idrNumber": "LBI-2026-014", "dateIssued": "2026-02-02", "dueDate": "2026-03-04",
            "examiner": "RA J. Okafor", "taxpayer": "Meridian Manufacturing Inc",
            "taxPeriods": ["2023"], "batesPrefix": "MERID" },
  "rows": [
    { "itemNo": 1, "request": "Trial balance and general ledger for FY2023",
      "docId": "D-100", "docTitle": "FY2023 Trial Balance", "pages": 4,
      "batesStart": "MERID000001", "batesEnd": "MERID000004", "status": "Produced", "privilegeBasis": "" },
    { "itemNo": 1, "request": "Trial balance and general ledger for FY2023",
      "docId": "D-101", "docTitle": "FY2023 General Ledger", "pages": 220,
      "batesStart": "MERID000005", "batesEnd": "MERID000224", "status": "Produced", "privilegeBasis": "" },
    { "itemNo": 2, "request": "Intercompany service agreements in effect during FY2023",
      "docId": "D-110", "docTitle": "Intercompany Services Agreement - ParentCo", "pages": 12,
      "batesStart": "MERID000225", "batesEnd": "MERID000236", "status": "Produced", "privilegeBasis": "" },
    { "itemNo": 3, "request": "Transfer pricing documentation for FY2023",
      "docId": "D-120", "docTitle": "TP study memo - draft", "pages": 30,
      "batesStart": "", "batesEnd": "", "status": "Withheld-Privilege",
      "privilegeBasis": "Attorney work product (confirm with counsel)" }
  ],
  "privilegeLog": [
    { "docId": "D-120", "basis": "Attorney work product (confirm with counsel)", "description": "Draft transfer-pricing study memo" }
  ],
  "summary": { "docCount": 3, "pageCount": 236, "withheldCount": 1, "itemsAddressed": 3, "itemsTotal": 3 }
}
```

Normalisations shown: dates ISO (`2026-03-04`); Bates contiguous (`MERID000001`–`MERID000236`; `batesEnd = start + pages − 1`); withheld document `D-120` carries no Bates and rolls into `privilegeLog`; totals recomputed (`pageCount = 4 + 220 + 12 = 236`; produced docs only); `itemsAddressed (3) = itemsTotal (3)` — full coverage.

---

## Validation checklist

- [ ] IDR number, date issued and due date extracted (AI flagged if the IDR is undated)
- [ ] Every numbered IDR item appears in at least one row (no responsive docs marked explicitly, not blank)
- [ ] Bates ranges contiguous, non-overlapping, `batesEnd = batesStart + pages − 1`
- [ ] Withheld documents excluded from production Bates and listed in the privilege log (basis flagged for counsel)
- [ ] `docCount`, `pageCount`, `withheldCount` recomputed; `itemsAddressed = itemsTotal`
- [ ] Dates `YYYY-MM-DD`; CSV and JSON agree row-for-row
- [ ] Response prepared for delivery by the due date through the examiner's specified channel

---

*Last updated: 2026-06-23 — verify the IDR's specific instructions, due date and delivery channel; privilege and redaction calls are counsel's, not the AI's.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Audit & Assurance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
