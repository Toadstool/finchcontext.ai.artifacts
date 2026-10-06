# Agent: United Kingdom Healthcare Data Exchange Agent

Complex, multi-step Healthcare Data Exchange process for United Kingdom: healthcare transaction processing — claims, eligibility, prescriptions and enrolment in the market's mandated formats. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Kingdom  
**Process:** Healthcare Data Exchange  
**Skill steps:** 3  
**Agent ID:** `cfa7794f-ca44-5a01-973d-6a8b7816d60d`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Kingdom Healthcare Data Exchange cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the Insurance Premium Tax Return (IPT100); Build NHS EPS Prescription Message (HL7/FHIR); Build a Solvency UK Return (PRA XBRL Instance).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the Insurance Premium Tax Return (IPT100)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `f733bdd5-4f26-41ad-8b83-7c9133962206`

Convert premium ledgers into the HMRC Insurance Premium Tax return (IPT100) — standard (12%) and higher (20%) rate splits, exempt premiums, cash vs special accounting scheme, adjustments, net IPT payable, and a worked example

**Full skill instructions — Build the Insurance Premium Tax Return (IPT100):**

# Build the Insurance Premium Tax Return (IPT100)

## Skill: Convert premium ledgers into the HMRC Insurance Premium Tax return figures

**Region:** United Kingdom
**Category:** Insurance — Insurance Premium Tax (HMRC)
**Does:** Takes an insurer's (or IPT-registered intermediary's) booked premium data for a tax period and produces the **Insurance Premium Tax** return (**IPT100**) figures — taxable premiums split by standard and higher rate, tax due, adjustments, and the net payable — ready to enter into the HMRC IPT return.
**Standard:** Finance Act 1994 Part III · IPT Regulations 1994 · HMRC IPT Notice IPT1

> **Insurance Premium Tax** is a tax on general insurance premiums (not VAT, and separate from life/long-term insurance which is exempt). Two rates apply: the **standard rate (12%)** and the **higher rate (20%)** for specific risks (e.g. travel, and insurance sold with certain vehicles/appliances). Insurers register and file periodic IPT returns (normally **quarterly**) and choose an accounting basis — the **cash basis** or the **special accounting scheme** (accruals/written). Rates and higher-rate scope are set by statute and **can change at a Budget** — confirm the current rate and scope before filing.

---

## When this applies

- Insurers and IPT-registered persons writing **taxable general insurance** risks located in the UK.
- Periodic IPT returns (default **quarterly**), with the return and payment due by the statutory deadline after the period end.
- Excludes **exempt** insurance (e.g. life/long-term, certain commercial ships/aircraft, reinsurance, risks outside the UK).

---

## Input data required

| Group | Fields |
|---|---|
| Registration | IPT registration number, business name, accounting period (from/to) |
| Accounting basis | cash receipts vs special accounting scheme (written/accruals) |
| Standard-rate premiums | taxable premiums subject to **12%** for the period |
| Higher-rate premiums | taxable premiums subject to **20%** for the period |
| Adjustments | refunds/cancellations, credits, bad-debt relief, prior-period corrections |
| Exempt/excluded | premiums not subject to IPT (for reconciliation, not taxed) |

If the rate split or accounting basis is unclear, **ask** — do not assume all premiums are standard-rated, and do not tax exempt premiums.

---

## Conversion procedure

1. **Read the source** — premium ledger / bordereaux as CSV, JSON or pasted figures.
2. **Filter to taxable premiums** — exclude exempt and out-of-scope (non-UK risk) premiums.
3. **Split by rate** — standard-rate (12%) vs higher-rate (20%) premiums per the higher-rate scope.
4. **Apply the accounting basis** — recognise premiums on the cash basis or the special accounting scheme consistently.
5. **Compute tax and adjustments** — tax per rate, less credits/refunds and prior-period corrections, to net IPT payable.
6. **Emit the return dataset** and **validate** the arithmetic and reconciliation.

---

## Source → IPT100 field map

| From the source | → IPT return box |
|---|---|
| Standard-rate taxable premiums | Standard-rate premiums |
| Standard-rate premiums × 12% | Standard-rate tax due |
| Higher-rate taxable premiums | Higher-rate premiums |
| Higher-rate premiums × 20% | Higher-rate tax due |
| Refunds / cancellations / bad-debt relief | Adjustments / credits |
| (computed) | Net IPT payable |

---

## Document structure (return dataset)

```
IPTReturn
├── registration   (IPT number, business name)
├── period         (from, to, accounting basis)
├── standardRate   (premiums, rate, tax)
├── higherRate     (premiums, rate, tax)
├── adjustments    (credits, refunds, prior-period)
├── exemptPremiumsForReconciliation   (not taxed)
└── netTaxPayable
```

---

## Code tables

### Rates

| Rate | Value | Applies to |
|---|---|---|
| Standard | **12%** | General insurance not at the higher rate |
| Higher | **20%** | Travel insurance; insurance sold with certain vehicles/appliances; some warranties |

### Accounting basis

| Basis | Recognition |
|---|---|
| Cash | Premium taxed when received |
| Special accounting scheme | Premium taxed when written/entered (accruals) |

---

## Calculation rules

- **Standard-rate tax** = standard-rate taxable premiums × 12%.
- **Higher-rate tax** = higher-rate taxable premiums × 20%.
- **Net IPT payable** = (standard-rate tax + higher-rate tax) − adjustments/credits (refunds, cancellations, bad-debt relief, prior-period corrections).
- Exempt and non-UK-risk premiums are **not** taxed; carry them only for reconciliation.
- Round per HMRC IPT conventions; recompute every figure rather than copying a ledger total.

---

## Worked example (quarterly, end-to-end)

### Input — premium ledger summary

```
IPT reg 123 4567 89, Acme Insurance Ltd, period 2026-01-01 to 2026-03-31, cash basis
  Motor & property premiums (standard rate)      = 4,000,000.00
  Travel premiums (higher rate)                  =   250,000.00
  Life/long-term premiums (exempt)               =   900,000.00   (not taxed)
  Cancellations/refunds (standard-rate premium)  =    50,000.00  → IPT credit
```

### Output — return dataset

```json
{
  "registration": { "iptNumber": "123 4567 89", "businessName": "Acme Insurance Ltd" },
  "period": { "from": "2026-01-01", "to": "2026-03-31", "basis": "cash" },
  "standardRate": { "premiums": 4000000.00, "rate": 0.12, "taxDue": 480000.00 },
  "higherRate": { "premiums": 250000.00, "rate": 0.20, "taxDue": 50000.00 },
  "adjustments": { "refundedPremiums": 50000.00, "iptCredit": 6000.00, "priorPeriod": 0.00 },
  "exemptPremiumsForReconciliation": 900000.00,
  "netTaxPayable": 524000.00
}
```

Checks shown: standard-rate tax 4,000,000 × 12% = 480,000; higher-rate tax 250,000 × 20% = 50,000; cancellation credit 50,000 × 12% = 6,000; net payable = 480,000 + 50,000 − 6,000 = 524,000. The 900,000 exempt life premiums are excluded from tax.

---

## Validation checklist

- [ ] **Current IPT rates** (standard 12% / higher 20%) and higher-rate scope confirmed
- [ ] Premiums correctly split between standard and higher rate; **exempt and non-UK** premiums excluded from tax
- [ ] Accounting basis (cash vs special accounting scheme) applied consistently
- [ ] Standard-rate tax = premiums × 12%; higher-rate tax = premiums × 20%
- [ ] Adjustments/credits (refunds, cancellations, bad-debt relief, prior-period) applied to **tax**, not just premium
- [ ] **Net IPT payable** recomputed and reconciles to the ledger; figures match the source or discrepancies flagged

---

*Last updated: 2026-06-20 — IPT rates and higher-rate scope are set by statute and can change at a Budget; confirm the current rates, higher-rate scope, exemptions, accounting basis and filing deadline against HMRC Notice IPT1 before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build NHS EPS Prescription Message (HL7/FHIR)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `aa953634-13b2-4dc9-87f6-52a592495d78`

Assemble a prescriber's medication order into an Electronic Prescription Service (EPS) message for submission to the NHS Spine — dm+d medicine coding, prescriber/patient/dispenser routing, HL7 V3 / FHIR R4 resources under SCCI0052, with a worked example.

**Full skill instructions — Build NHS EPS Prescription Message (HL7/FHIR):**

# Build NHS EPS Prescription Message (HL7/FHIR)

## Skill: Assemble a prescription into an EPS message for the NHS Spine

**Region:** United Kingdom
**Category:** Health care
**Does:** Takes a prescriber's medication order and assembles the **Electronic Prescription Service (EPS) prescription message** for submission to the **NHS Spine**, coding medicines against the **dm+d** dictionary and carrying prescriber, patient and dispenser routing.
**Spec:** **NHS England EPS** — HL7 V3 / **FHIR R4** prescription messages, dm+d coding, **SCCI0052** (Information Standard for EPS)

> Sends a prescription electronically from a prescribing system to a nominated dispenser via the Spine. EPS is moving from HL7 V3 to the **FHIR-based Electronic Prescription Service API**. Element names follow the EPS message / FHIR resources, not a verbatim schema.

---
## When this applies
- A GP, prescriber or hospital system issues an **acute or repeatable/repeat-dispensing** prescription to be routed electronically.
- The patient has a **nominated pharmacy** (or a one-off token via barcode for non-nominated dispensing).
- Items are **prescribable** and coded in **dm+d** (Dictionary of Medicines and Devices).

---
## Structure (prescription → EPS message)
```
MessageHeader: messageId, sender (prescribing system, ODS code), Spine endpoint
Patient: NHS Number (10-digit), name, DOB
PractitionerRole: prescriber (GMC/professional code), organisation (ODS), prescribing site
MedicationRequest (per line item):
  - medication coded to dm+d (VMP/AMP SNOMED code)
  - dosageInstruction, quantity + unit, course/duration
  - prescriptionType (acute / repeat / eRD), repeats authorised/issued
  - nominated dispenser (ODS code) or token
Provenance / digital signature (Smartcard / advanced electronic signature)
```

---
## Data rules
- **dm+d coding** — every item carries a valid **dm+d (SNOMED CT) code** for the VMP/AMP; free-text-only items are rejected.
- **NHS Number** — 10 digits passing the **Modulus 11** check digit; PDS-traced where required.
- **ODS codes** — prescribing organisation and nominated dispenser identified by **ODS** codes; prescriber by professional registration.
- **Signature** — prescriptions are signed (Smartcard / advanced electronic signature); controlled drugs follow Schedule-specific rules.
- **eRD** — electronic Repeat Dispensing carries authorised issue count and review date.

---
## Worked example (outline)
```
Acute prescription, prescriber GMC 1234567 at GP practice ODS A12345
  Patient NHS 943 476 5919, Amoxicillin 500mg capsules (dm+d VMP code), qty 21
  Dosage: 1 capsule three times a day for 7 days
  Nominated dispenser ODS FA123 (community pharmacy)
  Signed via Smartcard -> sent to Spine EPS endpoint
```
Submitted to the NHS Spine via the EPS (FHIR) API; the dispenser downloads it at the nominated pharmacy.

---
## Validation checklist
- [ ] Each item coded to a valid **dm+d (VMP/AMP)** code
- [ ] **NHS Number** valid (10 digits, Modulus 11)
- [ ] Prescriber **professional code** and **ODS** organisation present
- [ ] **Nominated dispenser** ODS code (or token) set
- [ ] Dosage, quantity, course and prescription type complete
- [ ] **Digital signature** applied; controlled-drug rules met
- [ ] Message conforms to **SCCI0052** / current EPS FHIR profile

---
*Last updated: 2026-09-27 — confirm the current schema/version, identifiers, coding and standards against current authority (nhs.uk / NHS England EPS API) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a Solvency UK Return (PRA XBRL Instance)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `0a1b8368-306d-47e0-aa1f-5925039fa09f`

Convert a UK insurer's balance sheet, own funds and capital figures into a Solvency UK / National Specific Template XBRL return (Bank of England taxonomy) for BEEDS/RegData — retained QRTs plus NS.xx templates, SCR/MCR reconciliation, and a worked example

**Full skill instructions — Build a Solvency UK Return (PRA XBRL Instance):**

# Build a Solvency UK Return (PRA XBRL Instance)

## Skill: Convert a UK insurer's prudential figures into a Solvency UK / National Specific Template XBRL return

**Region:** United Kingdom
**Category:** Insurance — Solvency UK prudential reporting (PRA / Bank of England)
**Does:** Takes a UK (re)insurer's balance sheet, own funds and capital figures and produces the **Solvency UK** regulatory return as a valid **XBRL instance** tagged with the **Bank of England Insurance (Solvency UK) taxonomy** — the retained-EU QRTs plus the PRA **National Specific Templates (NSTs)** — for submission via **BEEDS / RegData**.
**Standard:** Financial Services and Markets Act 2000 · PRA Rulebook (Solvency II Firms / Reporting) · Solvency UK reforms (2024 onward) · Bank of England Insurance XBRL taxonomy (versioned)

> After Brexit the UK runs its **own** insurance reporting framework: the familiar QRTs (S.02.01, S.23.01, S.25/S.28…) are retained but maintained by the **PRA**, augmented by **National Specific Templates (NS.xx)** and reshaped by the **Solvency UK** reforms (e.g. changes to the risk margin and reporting burden). Filing is to the **Bank of England** through BEEDS, with RegData used for some returns. The PRA taxonomy is **separate from EIOPA's and versioned** — generate against the BoE Insurance taxonomy version currently in force and validate before submission.

---

## When this applies

- UK Solvency II firms (and, where relevant, groups) reporting to the PRA.
- Quarterly and annual returns; **NSTs** (e.g. NS.00–NS.10 covering business model, with-profits, financial stability) filed at the PRA-specified frequency.
- Branches of third-country insurers per their PRA reporting requirements.

---

## Input data required

| Group | Fields |
|---|---|
| Firm | LEI / Firm Reference Number (FRN), firm name, reporting reference date, currency (GBP), solo vs group |
| Balance sheet (S.02.01) | Solvency UK values of assets and liabilities by line |
| Own funds (S.23.01) | basic/ancillary own funds by tier; eligible own funds for SCR/MCR |
| Capital (S.25/S.28) | SCR by module (standard formula or internal model); MCR (linear, combined) |
| National Specific Templates | the NS.xx data points the firm is in scope for (business model analysis, with-profits, etc.) |
| Dimensions | line of business, currency, tier, valuation basis as required per template |

If a required cell or addressing dimension is missing, **ask** — never default or omit a mandatory data point.

---

## Conversion procedure

1. **Read the source** — trial balance, own-funds and SCR/MCR workings, and NST source data (CSV/JSON/pasted).
2. **Select the entry point** — solo vs group, quarterly vs annual; this fixes the QRT + NST scope.
3. **Map values to data points** — each QRT/NST cell is a metric concept plus its dimensional members in the BoE taxonomy.
4. **Build contexts** — one per entity + period + dimensional combination; FRN/LEI as the entity identifier.
5. **Emit the instance** — `xbrli:xbrl`, `schemaRef` to the BoE Insurance entry point, GBP unit, one fact per cell.
6. **Validate** — well-formedness, then BoE taxonomy + PRA validation rules, then BEEDS pre-submission checks.

---

## Source → return field map (representative)

| From the source | → Return cell |
|---|---|
| Total assets (Solvency UK value) | S.02.01 R0500 |
| Technical provisions | S.02.01 R0510/R0600 |
| Total eligible own funds to meet SCR | S.23.01 R0540 (by tier) |
| Solvency Capital Requirement | S.25.01 R0220 |
| Minimum Capital Requirement | S.28.01 |
| Business model / with-profits data | NS.00 … NS.07 (as in scope) |

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef        → BoE Insurance entry point (Solvency UK solo/group, quarterly/annual)
├── xbrli:context (1..n)  → entity (LEI/FRN) + period + dimensional scenario/segment
├── xbrli:unit            → iso4217:GBP (pure for ratios)
└── facts (1..n)          → <met:mNNNN contextRef unitRef decimals>value</…>  (QRT + NST cells)
```

---

## Code tables (illustrative — confirm against the active BoE taxonomy)

### Own-funds tiers

| Member | Meaning |
|---|---|
| Tier 1 unrestricted | highest-quality capital |
| Tier 1 restricted | subject to the restricted T1 limit |
| Tier 2 | ancillary / subordinated within limits |
| Tier 3 | lowest-quality eligible capital |

### Filing channels

| Channel | Use |
|---|---|
| BEEDS | insurance regulatory returns (QRTs, NSTs) |
| RegData | certain firm returns / data collections |

---

## Calculation rules

- **Excess of assets over liabilities** = total assets − total liabilities (Solvency UK values); ties to basic own funds (S.23.01).
- **SCR ratio** = eligible own funds to meet SCR ÷ SCR; **MCR ratio** = eligible own funds to meet MCR ÷ MCR (report the components).
- **MCR** = min(max(linear MCR, 25% SCR), 45% SCR), subject to the absolute floor for the firm type.
- Recompute totals from components; flag any mismatch with the source.

---

## Worked example (S.28.01 MCR — end-to-end)

### Input — capital working

```
Firm LEI 213800LBM6PT85IGM996 (FRN 123456), reference date 2025-12-31, currency GBP
  Linear MCR = 3,100,000 ; SCR = 11,000,000
  MCR floor (25% SCR) = 2,750,000 ; MCR cap (45% SCR) = 4,950,000 ; AMCR = 4,000,000 (non-life)
  → Combined MCR = max(min(3,100,000 ; 4,950,000) ; 2,750,000) = 3,100,000
  → MCR = max(Combined MCR ; AMCR) = 4,000,000
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:met="http://www.bankofengland.co.uk/xbrl/insurance/dict/met">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.bankofengland.co.uk/xbrl/insurance/solvency2/mod/qrs.xsd"/>
  <xbrli:context id="c1">
    <xbrli:entity>
      <xbrli:identifier scheme="http://standards.iso.org/iso/17442">213800LBM6PT85IGM996</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="GBP"><xbrli:measure>iso4217:GBP</xbrli:measure></xbrli:unit>
  <met:LinearMCR contextRef="c1" unitRef="GBP" decimals="-3">3100000</met:LinearMCR>
  <met:CombinedMCR contextRef="c1" unitRef="GBP" decimals="-3">3100000</met:CombinedMCR>
  <met:MinimumCapitalRequirement contextRef="c1" unitRef="GBP" decimals="-3">4000000</met:MinimumCapitalRequirement>
</xbrli:xbrl>
```

Normalisation shown: LEI as the `iso/17442` identifier (FRN held in firm reference data); amounts in whole GBP at `decimals="-3"`; MCR floored at the AMCR (4,000,000) because the combined MCR (3,100,000) falls below it.

---

## Validation checklist

- [ ] Correct **BoE Insurance (Solvency UK) taxonomy version** and entry point (solo/group, quarterly/annual)
- [ ] Firm **LEI / FRN** used as the entity identifier; reference date correct
- [ ] All in-scope **QRT and NST** cells emitted with correct metrics and dimensions
- [ ] GBP units; instant vs duration contexts correct
- [ ] Own funds ↔ excess of assets over liabilities reconcile; **MCR** respects floor/cap/AMCR
- [ ] Instance well-formed and passes PRA validation rules; BEEDS pre-submission checks clear
- [ ] Recomputed totals match the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — the PRA Bank of England Insurance taxonomy, the NST set and the Solvency UK rules are evolving (post-2024 reforms); confirm the current taxonomy version, template scope, BEEDS/RegData channel and validation rules against the PRA Rulebook and Bank of England guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Healthcare Data Exchange filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
