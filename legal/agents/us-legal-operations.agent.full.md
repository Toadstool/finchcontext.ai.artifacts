# Agent: United States Legal Operations, Billing & Spend Agent

Complex, multi-step Legal Operations, Billing & Spend process for United States: the legal-ops workflow — matter intake and conflicts triage, status reporting, LEDES e-billing, OCG exception review, UTBMS budgeting and spend analytics. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Legal Operations, Billing & Spend  
**Skill steps:** 6  
**Agent ID:** `dc2e788f-bb83-5e7e-9cd0-393269db0d1c`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Legal Operations, Billing & Spend cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Matter Intake & Conflicts-Triage Record; Build a Matter Status / Reporting Dataset; Build Legal E-Billing File (LEDES 1998B); Build an Outside-Counsel-Guidelines Billing Exception Report; Build a Phased Matter Budget (UTBMS); Build a Legal Spend Analytics Summary.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Matter Intake & Conflicts-Triage Record

**Type:** Skill  
**Region:** us  
**Skill ID:** `c2f24e68-193b-4f8f-b6e9-99ad6b843a49`

Convert an intake request into a structured matter record — matter metadata, requested scope, risk/value flags, conflicts-check party list and routing/approval, and a worked example

**Full skill instructions — Build a Matter Intake & Conflicts-Triage Record:**

# Build a Matter Intake & Conflicts-Triage Record

## Skill: Convert an intake request into a structured matter record

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (matter intake / triage)
**Does:** Takes a new-matter intake request and produces a structured **matter record** — matter metadata, requested scope, risk and value flags, **conflicts-check inputs** (parties and related entities), and routing/approval — to standardise legal intake and triage.
**Standard:** Legal Data Intelligence model (Business of Law — matter management) · legal-operations intake practice

> Standardised intake routes work to the right team, captures the data a **conflicts check** needs, and triages by risk/value. The AI structures the record and assembles the conflicts-check party list; it does **not** clear conflicts — that is run against the conflicts system and confirmed by the responsible attorney.

---

## When this applies

- A business unit requesting legal support, or a new client/matter being opened.
- Producing the intake record, the conflicts party list, and the routing decision.

---

## Input data required

| Group | Fields |
|---|---|
| Requester | name, business unit, date |
| Matter | type, description, desired outcome, urgency |
| Parties | our entity, counterparties, related entities/adverse parties (for conflicts) |
| Risk/value | estimated value, risk level, regulatory exposure |
| Routing | suggested practice group / owner; approval needed |

If a counterparty or related entity is unknown, **ask** — conflicts checks depend on a complete party list.

---

## Conversion procedure

1. **Read the source** — the intake request (form/pasted).
2. **Structure** the matter metadata and requested scope.
3. **Assemble the conflicts party list** — all entities to be checked.
4. **Triage** — risk/value flags and urgency.
5. **Route** — suggested practice group and approval.
6. **Emit the record** and **validate** completeness.

---

## Source → record field map

| From the source | → Field |
|---|---|
| Requester / BU | `requester{}` |
| Matter type/description | `matter{}` |
| Parties for conflicts | `conflictsCheck.parties[]` |
| Risk / value | `triage{}` |
| Routing / approval | `routing{}` |

---

## Calculation rules

- The **conflicts party list** includes our entity, all counterparties, and known related/adverse entities.
- Triage assigns a **risk level** and **value band**; high-risk/high-value matters flag for approval.
- The record is `conflictsCheck.status: pending` until the check is run; intake does not clear conflicts.

---

## Worked example (end-to-end)

### Input — intake request

```
Requester: Sales Ops (D. Marsh), 2026-02-20. Need: review and negotiate a reseller agreement with
Beacon LLC (and its parent Beacon Holdings) for the EMEA region. Our entity: Our Company Inc.
Desired outcome: signed reseller agreement. Est. value $1.2M/yr. Risk: medium; no regulatory
exposure. Urgency: 2 weeks. Known adverse: none. Suggested: Commercial Contracts team.
```

### Output — matter intake record (JSON)

```json
{
  "requester": { "name": "D. Marsh", "businessUnit": "Sales Operations", "date": "2026-02-20" },
  "matter": {
    "type": "commercial-contract",
    "description": "Review and negotiate an EMEA reseller agreement",
    "desiredOutcome": "Signed reseller agreement",
    "urgency": "2 weeks"
  },
  "conflictsCheck": {
    "parties": ["Our Company Inc.", "Beacon LLC", "Beacon Holdings (parent)"],
    "status": "pending"
  },
  "triage": { "estimatedAnnualValue": 1200000, "valueBand": "high", "riskLevel": "medium", "regulatoryExposure": false },
  "routing": { "suggestedGroup": "Commercial Contracts", "approvalRequired": true }
}
```

Checks shown: the conflicts party list includes our entity, the counterparty **and its parent** (related entity); `conflictsCheck.status` is `pending` (intake does not clear conflicts); the $1.2M value lands in the `high` band and flags `approvalRequired`; routing suggests the Commercial Contracts team.

---

## Validation checklist

- [ ] Requester, matter type/description and desired outcome captured
- [ ] **Conflicts party list** includes our entity, counterparties and related/adverse entities
- [ ] `conflictsCheck.status: pending` — intake does **not** clear conflicts
- [ ] Risk level and value band assigned; high-risk/high-value flagged for approval
- [ ] Routing suggested; output is valid JSON
- [ ] Missing parties flagged (conflicts depend on a complete list)

---

*Last updated: 2026-06-20 — intake and conflicts processes are organisation-specific; confirm the conflicts-check is run in the firm's system and cleared by the responsible attorney, and align routing/approval thresholds to the legal-operations model before opening the matter.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Matter Status / Reporting Dataset

**Type:** Skill  
**Region:** us  
**Skill ID:** `daf1b959-c319-4107-bd07-efcd1845c3c5`

Convert matter records into a status reporting dataset — status, phase, budget vs actual, next key dates and risk per matter, feeding a legal-ops dashboard, and a worked example

**Full skill instructions — Build a Matter Status / Reporting Dataset:**

# Build a Matter Status / Reporting Dataset

## Skill: Convert matter records into a status reporting dataset

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (matter reporting)
**Does:** Takes a portfolio of matter records and produces a structured **status reporting dataset** — per matter: status, phase, budget vs actual, key upcoming dates, and risk — that feeds a legal-operations dashboard or management report.
**Standard:** Legal Data Intelligence model (Business of Law — matter management / analytics) · legal-operations reporting practice

> Management reporting needs a clean, consistent dataset across matters. The AI normalises the records into a reporting table and computes budget variance; it does **not** invent status or dates. Figures tie back to the matter and budget data supplied.

---

## When this applies

- Periodic matter-portfolio reporting for the GC/management or a practice group.
- Producing the dataset behind a legal-ops dashboard.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | id, name, type, owner, status, phase |
| Financials | budget, actual-to-date |
| Dates | next key date / milestone |
| Risk | risk level; flags |

If a matter lacks a status or owner, **ask** — a report row needs accountability and state.

---

## Conversion procedure

1. **Read the source** — matter records (CSV/JSON/pasted).
2. **Normalise** — one row per matter; consistent status/phase vocab.
3. **Compute** budget variance = actual − budget.
4. **Surface** the next key date and risk.
5. **Emit the CSV dataset** and **validate** consistency.

---

## Source → dataset column map

| From the source | → Column |
|---|---|
| Matter id / name | `MATTER` / `NAME` |
| Owner | `OWNER` |
| Status / phase | `STATUS` / `PHASE` |
| Budget / actual | `BUDGET` / `ACTUAL` |
| Variance | `VARIANCE` |
| Next key date | `NEXT_DATE` |
| Risk | `RISK` |

---

## Calculation rules

- **One row per matter**; the header column count is fixed and every row matches it.
- **Variance** = actual − budget; dates `YYYY-MM-DD`.
- Status/phase use a consistent controlled vocabulary; fields with commas are quoted.

---

## Worked example (end-to-end)

### Input — matter records

```
M-44 "EMEA pricing dispute" — owner J.Okafor — status active, phase Discovery — budget 255,000 actual 112,000 — next 2026-04-15 (doc production) — risk high
M-61 "Beacon reseller agreement" — owner L.Sims — status active, phase Negotiation — budget 40,000 actual 18,500 — next 2026-03-10 (markup due) — risk medium
M-50 "Vendor IP claim" — owner P.Rao — status on-hold, phase Assessment — budget 60,000 actual 5,000 — next 2026-03-20 (decision) — risk medium
```

### Output — matter status dataset (CSV)

```csv
MATTER,NAME,OWNER,STATUS,PHASE,BUDGET,ACTUAL,VARIANCE,NEXT_DATE,RISK
M-44,"EMEA pricing dispute",J.Okafor,active,Discovery,255000,112000,-143000,2026-04-15,high
M-61,"Beacon reseller agreement",L.Sims,active,Negotiation,40000,18500,-21500,2026-03-10,medium
M-50,"Vendor IP claim",P.Rao,on-hold,Assessment,60000,5000,-55000,2026-03-20,medium
```

Checks shown: one row per matter; variance = actual − budget (e.g. 112,000 − 255,000 = −143,000, i.e. under budget to date); consistent status/phase vocabulary; comma-bearing names quoted; dates `YYYY-MM-DD`; every row has the same 10 columns.

---

## Validation checklist

- [ ] **One row per matter**; every row matches the header column count
- [ ] Status/phase from a consistent vocabulary; owner present
- [ ] **Variance = actual − budget**; dates `YYYY-MM-DD`
- [ ] Next key date and risk captured
- [ ] Comma-bearing fields quoted; valid CSV
- [ ] No status/date invented; figures tie to the matter/budget data

---

*Last updated: 2026-06-20 — reporting fields and status vocabularies are organisation-specific; confirm the matter data, status definitions and budget figures with legal operations before publishing the report.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Legal E-Billing File (LEDES 1998B)

**Type:** Skill  
**Region:** us  
**Skill ID:** `b02b9765-54af-40f9-b087-9e3778f0751d`

Convert law-firm time & expense records into a LEDES 1998B pipe-delimited e-billing file — the 24-field layout, UTBMS task/activity/expense codes, fee vs expense vs adjustment lines, line-total and invoice-total reconciliation, and a worked example for corporate e-billing intake (TyMetrix/Legal Tracker)

**Full skill instructions — Build Legal E-Billing File (LEDES 1998B):**

# Build Legal E-Billing File (LEDES 1998B)

## Skill: Convert legal time & expense records into a LEDES 1998B invoice

**Region:** United States
**Category:** Legal / eDiscovery
**Does:** Takes a law firm's matter time and expense entries and assembles a **LEDES 1998B** electronic billing file — the pipe-delimited standard corporate legal departments require for e-billing intake (TyMetrix 360, Legal Tracker, BillerXpert, CounselLink, Onit).
**Spec:** LEDES 1998B (Legal Electronic Data Exchange Standard, LEDES Oversight Committee) + UTBMS codes

> LEDES 1998B is maintained by the **LEDES Oversight Committee (LOC)**. It is a strict **pipe-delimited (`|`)** flat format with a fixed field order; most e-billing systems also enforce client-specific **billing guidelines** (required UTBMS codes, timekeeper rate caps, block-billing rules) on top of the format. Validate against the LOC spec **and** the client's billing guidelines before submission.

---

## File structure

```
Line 1:  LEDES1998B[]                              (format identifier)
Line 2:  <pipe-delimited header row of field names ending in []>
Line 3+: <one pipe-delimited data row per LINE ITEM, ending in []>
```

Each record line ends with `[]`. One file can carry multiple invoices; rows are grouped by `INVOICE_NUMBER`. Each **line item** is either a **fee** (timekeeper work) or an **expense**.

---

## Field order (24 fields, 1998B)

```
INVOICE_DATE | INVOICE_NUMBER | CLIENT_ID | LAW_FIRM_MATTER_ID | INVOICE_TOTAL |
BILLING_START_DATE | BILLING_END_DATE | INVOICE_DESCRIPTION | LINE_ITEM_NUMBER |
EXP/FEE/INV_ADJ_TYPE | LINE_ITEM_NUMBER_OF_UNITS | LINE_ITEM_ADJUSTMENT_AMOUNT |
LINE_ITEM_TOTAL | LINE_ITEM_DATE | LINE_ITEM_TASK_CODE | LINE_ITEM_EXPENSE_CODE |
LINE_ITEM_ACTIVITY_CODE | TIMEKEEPER_ID | LINE_ITEM_DESCRIPTION | LAW_FIRM_ID |
LINE_ITEM_UNIT_COST | TIMEKEEPER_NAME | TIMEKEEPER_CLASSIFICATION | CLIENT_MATTER_ID[]
```

| Field | Notes |
|---|---|
| `EXP/FEE/INV_ADJ_TYPE` | **`F`** fee, **`E`** expense, **`IF`/`IE`** invoice-level adjustment |
| `LINE_ITEM_TASK_CODE` | **UTBMS task** code (e.g. `L330` Depositions, `L120` Analysis/Strategy) — fees only |
| `LINE_ITEM_ACTIVITY_CODE` | **UTBMS activity** code (e.g. `A101` Plan and prepare for) — fees only |
| `LINE_ITEM_EXPENSE_CODE` | **UTBMS expense** code (e.g. `E101` Copying) — expenses only |
| `LINE_ITEM_NUMBER_OF_UNITS` | hours (fees) or quantity (expenses) |
| `LINE_ITEM_UNIT_COST` | hourly rate (fees) or per-unit cost (expenses) |
| `TIMEKEEPER_CLASSIFICATION` | UTBMS timekeeper level (e.g. `PT` partner, `AS` associate, `PL` paralegal) |

---

## Calculation rules

- **`LINE_ITEM_TOTAL` = (NUMBER_OF_UNITS × UNIT_COST) + LINE_ITEM_ADJUSTMENT_AMOUNT.** Adjustments are negative for write-downs.
- **`INVOICE_TOTAL` must equal the sum of all `LINE_ITEM_TOTAL` values** for that `INVOICE_NUMBER` (including expense and adjustment lines). E-billing systems reject on any mismatch.
- **Dates** are typically `YYYYMMDD`; line-item dates must fall within `BILLING_START_DATE`…`BILLING_END_DATE`.
- **UTBMS codes are conditional by type:** fee lines carry task + activity codes (no expense code); expense lines carry an expense code (no task/activity). Many client guidelines **require** UTBMS coding and reject uncoded lines.
- Amounts are decimal; do not include currency symbols or thousands separators. Currency itself is client-dependent (USD typical; the same format serves other currencies).

---

## Worked example

One fee line (3.5 hrs partner @ $500) + one expense (200 copies @ $0.10), one invoice:

```
LEDES1998B[]
INVOICE_DATE|INVOICE_NUMBER|CLIENT_ID|LAW_FIRM_MATTER_ID|INVOICE_TOTAL|BILLING_START_DATE|BILLING_END_DATE|INVOICE_DESCRIPTION|LINE_ITEM_NUMBER|EXP/FEE/INV_ADJ_TYPE|LINE_ITEM_NUMBER_OF_UNITS|LINE_ITEM_ADJUSTMENT_AMOUNT|LINE_ITEM_TOTAL|LINE_ITEM_DATE|LINE_ITEM_TASK_CODE|LINE_ITEM_EXPENSE_CODE|LINE_ITEM_ACTIVITY_CODE|TIMEKEEPER_ID|LINE_ITEM_DESCRIPTION|LAW_FIRM_ID|LINE_ITEM_UNIT_COST|TIMEKEEPER_NAME|TIMEKEEPER_CLASSIFICATION|CLIENT_MATTER_ID[]
20250131|INV-1001|CLIENT01|MAT-2025-07|1770.00|20250101|20250131|January fees and costs|1|F|3.50|0.00|1750.00|20250115|L120||A104|TK001|Review and analyze discovery responses|FIRM01|500.00|Jane Doe|PT|CM-2025-07[]
20250131|INV-1001|CLIENT01|MAT-2025-07|1770.00|20250101|20250131|January fees and costs|2|E|200|0.00|20.00|20250116||E101||TK001|Photocopying|FIRM01|0.10|Jane Doe|PT|CM-2025-07[]
```

(Fee line total 3.5 × 500 = 1750.00; expense 200 × 0.10 = 20.00; INVOICE_TOTAL = 1770.00 = Σ line totals.)

---

## Validation checklist

- [ ] First line is exactly `LEDES1998B[]`; header row matches the 24-field order; every row ends in `[]`
- [ ] Pipe-delimited; field count consistent on every line; no stray pipes in descriptions
- [ ] `EXP/FEE/INV_ADJ_TYPE` correct per line (`F`/`E`/`IF`/`IE`)
- [ ] **Fee lines** carry UTBMS **task + activity** codes; **expense lines** carry an **expense** code (per client guidelines)
- [ ] `LINE_ITEM_TOTAL` = units × unit cost + adjustment; **`INVOICE_TOTAL` = Σ line totals**
- [ ] Line-item dates fall within the billing period; dates in the agreed format (`YYYYMMDD`)
- [ ] Timekeeper IDs, names, and UTBMS classifications populated; rates within any client caps
- [ ] Validated against the LOC spec **and** the client's e-billing guidelines before upload

---

*Last updated: 2026-05-31 — confirm the field order, UTBMS code requirements, date format, and currency against the current LEDES 1998B specification (LEDES Oversight Committee) and the client's e-billing system guidelines before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build an Outside-Counsel-Guidelines Billing Exception Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `658ed181-dad7-4eaf-b3a7-d51f21e8447f`

Convert a LEDES invoice and OCG ruleset into a billing exception report — block-billing, rate-cap and timekeeper violations, no-charge tasks and UTBMS misuse, with a proposed adjustment per line, and a worked example

**Full skill instructions — Build an Outside-Counsel-Guidelines Billing Exception Report:**

# Build an Outside-Counsel-Guidelines Billing Exception Report

## Skill: Convert a LEDES invoice and OCG ruleset into a billing exception report

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (e-billing / invoice review)
**Does:** Takes a law-firm invoice (LEDES line items) and an **Outside Counsel Guidelines (OCG)** ruleset and produces a structured **billing exception report** — flagging block-billing, rate-cap and timekeeper violations, non-billable tasks, and UTBMS misuse, with a proposed adjustment per line — used by a legal department to review and approve outside-counsel spend.
**Standard:** Legal Data Intelligence model (Business of Law — pricing / outside-counsel management) · LEDES 1998B · UTBMS · organisation OCG

> Legal departments enforce billing discipline through **OCGs**: approved rates, staffing limits, no-charge task types, and timekeeping rules. This skill pairs with the **LEDES e-billing** skill — it audits the invoice the firm produced against the client's rules. The AI applies the **provided OCG ruleset** and flags exceptions; the final allow/reduce decision rests with the reviewer.

---

## When this applies

- A legal department (or e-billing analyst) reviewing an outside-counsel invoice against OCGs.
- Producing exceptions and proposed adjustments before approval/payment.

---

## Input data required

| Group | Fields |
|---|---|
| Invoice | invoice id, firm, matter, lines (date, timekeeper, task/activity code, hours, rate, amount, narrative) |
| OCG rates | approved rate per timekeeper/level; rate caps |
| OCG rules | no-charge tasks (e.g. admin, conflicts), staffing limits, block-billing/increment rules |
| Adjustment policy | how to compute reductions |

If an approved rate or a rule is missing, **ask** — do not assume a cap or a no-charge category.

---

## Conversion procedure

1. **Read the source** — the LEDES invoice and the OCG ruleset (CSV/JSON/pasted).
2. **Check each line** — rate vs approved rate/cap; task code vs no-charge list; block-billing; increments.
3. **Flag exceptions** with the rule violated.
4. **Compute the proposed adjustment** per flagged line.
5. **Total** the proposed reductions.
6. **Emit the report** and **validate** the arithmetic.

---

## Source → report field map

| From the source | → Field |
|---|---|
| Invoice id / firm / matter | `invoice{}` |
| Invoice line | `lines[]` |
| Rule violated | `lines[].exception` |
| Billed amount | `lines[].billed` |
| Proposed adjustment | `lines[].adjustment` |
| Net allowed | `lines[].allowed` |
| Totals | `summary{}` |

---

## Calculation rules

- **Rate exception:** billed rate > approved rate ⇒ adjustment = hours × (billed rate − approved rate).
- **No-charge task:** full line amount disallowed.
- **Block-billing / increment:** flagged per the OCG (e.g. proportional reduction).
- **Net allowed** = billed − adjustment; **summary.totalAdjustment** = Σ adjustments; recompute every figure.

---

## Worked example (end-to-end)

### Input — invoice vs OCG

```
OCG: Partner approved rate $700 (cap); Associate approved rate $450 (cap). No-charge tasks: A111 "other" admin/clerical.
Invoice INV-908, firm 12345, matter M-44:
 L1 2026-02-03 Partner 8801 L120/A104 review 2.0h @ $750 = $1,500
 L2 2026-02-04 Partner 8801 A111 "update internal tracker" 1.0h @ $700 = $700
 L3 2026-02-05 Assoc 8809 L110/A102 research 3.0h @ $400 = $1,200
```

### Output — billing exception report (JSON)

```json
{
  "invoice": { "id": "INV-908", "firm": "12345", "matter": "M-44" },
  "lines": [
    { "line": "L1", "billed": 1500.00, "exception": "Rate $750 exceeds approved partner rate $700", "adjustment": 100.00, "allowed": 1400.00 },
    { "line": "L2", "billed": 700.00, "exception": "No-charge activity code A111 (administrative)", "adjustment": 700.00, "allowed": 0.00 },
    { "line": "L3", "billed": 1200.00, "exception": null, "adjustment": 0.00, "allowed": 1200.00 }
  ],
  "summary": { "totalBilled": 3400.00, "totalAdjustment": 800.00, "totalAllowed": 2600.00 }
}
```

Checks shown: L1 rate adjustment = 2.0h × ($750 − $700) = $100; L2 fully disallowed as a no-charge A111 activity = $700; L3 compliant ($400 is within the $450 Associate cap); total adjustment $800 = 100 + 700; total allowed $2,600 = 3,400 − 800.

---

## Validation checklist

- [ ] Every line checked against approved **rates/caps**, the **no-charge** list, and block-billing/increment rules
- [ ] Each exception names the **OCG rule** violated
- [ ] Adjustment computed per the policy; **net allowed = billed − adjustment**
- [ ] **Total adjustment = Σ line adjustments**; totals reconcile to the invoice
- [ ] No rule or cap assumed where the OCG is silent
- [ ] Output is valid JSON; final allow/reduce decision left to the reviewer

---

*Last updated: 2026-06-20 — OCG rates, no-charge categories and billing rules are organisation-specific; confirm the approved rates, rules and adjustment policy against the current OCGs, and pair with the LEDES e-billing skill, before issuing reductions.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build a Phased Matter Budget (UTBMS)

**Type:** Skill  
**Region:** us  
**Skill ID:** `95efe3e4-b708-4287-845c-5d1b275df06a`

Convert a matter plan into a phased budget on the ABA/UTBMS code set — budgeted fees/hours by phase, actuals-to-date, estimate-at-completion and variance flags, and a worked example

**Full skill instructions — Build a Phased Matter Budget (UTBMS):**

# Build a Phased Matter Budget (UTBMS)

## Skill: Convert a matter plan into a phased budget on the UTBMS code set

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (matter budgeting)
**Does:** Takes a matter plan and produces a structured **phased budget** on the ABA/**UTBMS** litigation (or transactional) code set — budgeted fees and hours by phase/task, with actuals-to-date, estimate-at-completion (EAC), and variance flags — for legal-spend management and outside-counsel budgeting.
**Standard:** Legal Data Intelligence model (Business of Law — matter management / pricing) · ABA/UTBMS phase-task code set · LEDES

> Phased budgeting maps planned work to **UTBMS** phases (e.g. L100 Case Assessment, L200 Pre-Trial Pleadings, L300 Discovery, L400 Trial Preparation) so budget-vs-actual can be tracked against the same codes that appear on LEDES invoices. The AI builds and tracks the budget from the inputs; rate and scope assumptions are confirmed by the matter owner.

---

## When this applies

- Setting and tracking a matter budget with outside counsel (or in-house).
- Reporting budget-vs-actual on the same UTBMS phases used in e-billing.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter id, type, currency |
| Phases | UTBMS phase code, planned hours, blended/role rates |
| Actuals | fees billed to date per phase (from LEDES) |
| Estimates | estimate-to-complete per phase |
| Tolerance | variance threshold for flagging |

If a phase's planned hours or rate is missing, **ask** — do not assume effort or rates.

---

## Conversion procedure

1. **Read the source** — the matter plan and any actuals (CSV/JSON/pasted).
2. **Map work to UTBMS phases** with planned hours and rates.
3. **Compute budgeted fees** per phase and the total.
4. **Add actuals and ETC** → EAC per phase.
5. **Flag variances** beyond tolerance.
6. **Emit the budget** and **validate** the arithmetic.

---

## Source → budget field map

| From the source | → Field |
|---|---|
| UTBMS phase | `phases[].code` |
| Planned hours × rate | `phases[].budgetedFees` |
| Billed to date | `phases[].actualToDate` |
| Estimate-to-complete | `phases[].etc` |
| EAC | `phases[].eac` |
| Variance (EAC − budget) and flag | `phases[].variance` / `phases[].flagged` |

---

## Calculation rules

- **Budgeted fees (phase)** = planned hours × rate.
- **EAC (phase)** = actual-to-date + estimate-to-complete; **variance** = EAC − budget.
- A phase is **flagged** when |variance| ÷ phase budget exceeds the tolerance (e.g. 10%); a variance exactly at the tolerance is not flagged.
- **Total budget** = Σ phase budgets; recompute every figure.

---

## Worked example (end-to-end)

### Input — matter plan

```
Matter M-44 (litigation), USD, tolerance 10%.
 L100 Case Assessment: 40h @ $500 ; billed 22,000 ; ETC 0
 L300 Discovery: 300h @ $450 ; billed 90,000 ; ETC 60,000
 L400 Trial Prep: 200h @ $500 ; billed 0 ; ETC 100,000
```

### Output — phased budget (JSON)

```json
{
  "matter": { "id": "M-44", "type": "litigation", "currency": "USD", "tolerancePct": 10 },
  "phases": [
    { "code": "L100", "name": "Case Assessment", "budgetedFees": 20000, "actualToDate": 22000, "etc": 0, "eac": 22000, "variance": 2000, "flagged": false },
    { "code": "L300", "name": "Discovery", "budgetedFees": 135000, "actualToDate": 90000, "etc": 60000, "eac": 150000, "variance": 15000, "flagged": true },
    { "code": "L400", "name": "Trial Preparation", "budgetedFees": 100000, "actualToDate": 0, "etc": 100000, "eac": 100000, "variance": 0, "flagged": false }
  ],
  "summary": { "totalBudget": 255000, "totalEAC": 272000, "totalVariance": 17000 }
}
```

Checks shown: L100 budget 40×$500 = $20,000, EAC $22,000, variance +$2,000 (= 10.0% of budget, not above the 10% tolerance, so not flagged); L300 budget 300×$450 = $135,000, EAC = 90,000 + 60,000 = $150,000, variance +$15,000 (11.1% of budget, >10%, flagged); total budget $255,000 = 20k+135k+100k; total EAC $272,000.

---

## Validation checklist

- [ ] Work mapped to **UTBMS phases** matching the e-billing codes
- [ ] Budgeted fees = planned hours × rate per phase
- [ ] **EAC = actual-to-date + ETC**; variance = EAC − budget
- [ ] Phases flagged when |variance| exceeds tolerance
- [ ] **Total budget = Σ phase budgets**; totals reconcile
- [ ] Output is valid JSON; rate/scope assumptions confirmed with the matter owner

---

*Last updated: 2026-09-27 — UTBMS phase sets and rate/scope assumptions are matter-specific; confirm the code set, planned hours and rates with the matter owner and outside counsel, and reconcile actuals to the LEDES invoices before relying on the budget.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Legal Spend Analytics Summary

**Type:** Skill  
**Region:** us  
**Skill ID:** `c8419860-65cc-49ae-8f1e-9662bfbebd3b`

Convert e-billing data into a legal spend analytics summary — spend by matter/firm/practice/timekeeper, blended rates, AFA-vs-hourly mix and budget variance, and a worked example

**Full skill instructions — Build a Legal Spend Analytics Summary:**

# Build a Legal Spend Analytics Summary

## Skill: Convert e-billing data into a legal spend analytics summary

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (spend analytics)
**Does:** Takes a legal department's e-billing data and produces a structured **spend analytics summary** — spend by matter, firm, practice area and timekeeper level, blended rates, alternative-fee vs hourly mix, and budget variance — to surface trends, savings opportunities, and outside-counsel performance.
**Standard:** Legal Data Intelligence model (Business of Law — analytics / pricing) · LEDES / UTBMS · legal-operations reporting practice

> Legal-operations value comes from turning e-billing data into **actionable analytics**. The AI aggregates and computes the metrics from the supplied invoice data; it does **not** fabricate spend the data does not contain. Period, scope and any rate benchmarks are supplied by the user.

---

## When this applies

- Periodic legal-spend reporting for a legal department or law-firm client.
- Identifying rate trends, firm concentration, AFA adoption, and budget variance.

---

## Input data required

| Group | Fields |
|---|---|
| Period | reporting period; currency |
| Invoices | per invoice/line: matter, firm, practice area, timekeeper level, fees, hours, fee type (hourly/AFA) |
| Budgets | matter budgets (optional, for variance) |
| Dimensions | the breakdowns required (firm, practice, level) |

If the period or scope is unclear, **ask** — totals must tie to a defined period and population.

---

## Conversion procedure

1. **Read the source** — e-billing data (CSV/JSON/pasted).
2. **Aggregate** — total spend; by matter, firm, practice, timekeeper level.
3. **Compute rates** — blended rate = hourly fees ÷ hours per dimension (AFA fees are excluded from the rate base).
4. **Mix** — hourly vs AFA share.
5. **Variance** — actual vs budget where budgets supplied.
6. **Emit the summary** and **validate** that breakdowns reconcile to the total.

---

## Source → summary field map

| From the source | → Field |
|---|---|
| Total fees | `totalSpend` |
| By firm | `byFirm[]` |
| By practice | `byPractice[]` |
| Blended rate | `*.blendedRate` |
| AFA vs hourly | `feeTypeMix{}` |
| Budget variance | `budgetVariance{}` |

---

## Calculation rules

- **Blended rate** = hourly fees ÷ hours (per dimension); AFA fees are excluded from the rate base — state this methodology.
- Each breakdown's amounts **sum to the total spend** (within rounding).
- **AFA share** = AFA fees ÷ total fees; **budget variance** = actual − budget.
- Recompute every figure; flag any breakdown that does not reconcile.

---

## Worked example (end-to-end)

### Input — e-billing data

```
Period 2026-Q1, USD.
 Firm A: matter M-44 (litigation) hourly fees $260,000 / 560h ; matter M-50 (litigation, AFA) $90,000
 Firm B: matter M-61 (corporate) hourly fees $150,000 / 300h
 Budgets: litigation $300,000 ; corporate $140,000
```

### Output — spend analytics summary (JSON)

```json
{
  "period": "2026-Q1",
  "currency": "USD",
  "totalSpend": 500000,
  "byFirm": [
    { "firm": "Firm A", "spend": 350000, "hours": 560, "blendedRate": 464.29 },
    { "firm": "Firm B", "spend": 150000, "hours": 300, "blendedRate": 500.00 }
  ],
  "byPractice": [
    { "practice": "litigation", "spend": 350000 },
    { "practice": "corporate", "spend": 150000 }
  ],
  "feeTypeMix": { "hourly": 410000, "afa": 90000, "afaSharePct": 18.0 },
  "budgetVariance": [
    { "practice": "litigation", "budget": 300000, "actual": 350000, "variance": 50000 },
    { "practice": "corporate", "budget": 140000, "actual": 150000, "variance": 10000 }
  ]
}
```

Checks shown: total spend $500,000 = byFirm (350k + 150k) = byPractice (350k + 150k); Firm A blended rate excludes the AFA matter from the hourly-rate base (260,000 ÷ 560 = $464.29 hourly; firm spend includes the $90k AFA) — note blended rate here uses the firm's hourly fees over hours; AFA share = 90,000 ÷ 500,000 = 18.0%; litigation variance = 350,000 − 300,000 = +$50,000.

---

## Validation checklist

- [ ] Totals tie to a **defined period and population**; nothing fabricated
- [ ] Each breakdown (firm, practice, level) **sums to total spend** within rounding
- [ ] Blended rates = hourly fees ÷ hours; AFA share computed
- [ ] Budget variance = actual − budget where budgets supplied
- [ ] Output is valid JSON; methodology (e.g. AFA exclusion from rate base) stated
- [ ] Discrepancies flagged rather than smoothed

---

*Last updated: 2026-09-27 — spend metrics depend on the completeness of the e-billing data and the chosen methodology (rate base, AFA treatment); confirm the period, scope and definitions with legal operations before relying on the analytics.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Legal Operations, Billing & Spend filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
