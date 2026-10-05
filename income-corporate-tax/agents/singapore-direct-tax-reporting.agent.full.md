# Agent: Singapore Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Singapore: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Singapore  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 3  
**Agent ID:** `80c347a1-5441-5c73-a975-2da83ef67dd9`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Singapore Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the Form C-S Corporate Income Tax Return; Build the GST F5 Return; Build ACRA Simplified XBRL Financial Statements.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the Form C-S Corporate Income Tax Return

**Type:** Skill  
**Region:** singapore  
**Skill ID:** `f800ea2d-8894-4824-bbfd-16b50a852b2c`

Convert accounts and tax adjustments into the IRAS Form C-S return — chargeable income, partial exemption and 17% tax payable — for myTax Portal e-Filing

**Full skill instructions — Build the Form C-S Corporate Income Tax Return:**

# Build the Form C-S Corporate Income Tax Return

## Skill: Convert accounts and tax adjustments into the IRAS Form C-S dataset

**Region:** Singapore
**Category:** Corporate Tax — IRAS Form C-S (simplified Corporate Income Tax return)
**Does:** Takes a company's financial statements and tax adjustments and produces the **Form C-S** return dataset — revenue, adjusted profit/loss, the chargeable income computation, exempt amount, and tax payable — ready to e-File on **myTax Portal**.
**Standard:** IRAS Form C-S (companies with annual revenue ≤ S$5 million meeting the qualifying conditions)

> The AI computes the tax figures from the data you provide; it does **not** file. e-File Form C-S on **myTax Portal** by **30 November** of the Year of Assessment. Confirm the company qualifies for Form C-S (revenue ≤ S$5m, only Singapore-dollar income taxed at 17%, no claims for carry-back/group relief/investment allowance/foreign tax credit); otherwise file Form C (Form C-S (Lite) is only the shorter variant of Form C-S for qualifying companies with revenue ≤ S$200,000). Validate the computation against IRAS guidance before filing.

---

## When this applies

- A Singapore-incorporated company (or tax-resident company) filing its annual Corporate Income Tax return and meeting the Form C-S qualifying conditions.
- Use it to produce the chargeable income computation and tax payable for the Year of Assessment (YA), based on the preceding financial year.
- Not for companies that must file the full Form C, and not for the Estimated Chargeable Income (ECI) filing.

---

## Conversion procedure

1. **Read the source.** Accept financial statements (P&L, balance sheet) as CSV/JSON/PDF text, plus a tax-adjustment schedule. Identify the YA and the financial year-end.
2. **Confirm eligibility** for Form C-S (revenue ≤ S$5m and the other qualifying conditions). If not met, stop and tell the user to use Form C.
3. **Start from net profit per accounts**; add back non-deductible expenses; deduct non-taxable income and further deductions; apply capital allowances.
4. **Arrive at adjusted profit / chargeable income before exempt amount.**
5. **Apply the partial tax exemption** (or the start-up exemption if eligible), then the **17%** rate, then any rebate, to get tax payable.
6. **Emit** the structured return dataset.
7. **Validate** with the checklist.

---

## Source → Form C-S field map

| From the source | → Form C-S field |
|---|---|
| Company UEN / tax reference | `company.taxRef` |
| Year of Assessment | `yearOfAssessment` |
| — constant — | `formType` (`"C-S"`) |
| Revenue | `revenue` |
| Net profit/(loss) per accounts | `netProfitPerAccounts` |
| Non-deductible expenses | `addBacks[]` |
| Non-taxable income | `lessIncome[]` |
| Capital allowances | `capitalAllowances` |
| — computed — | `chargeableIncomeBeforeExemption` |
| — computed — | `exemptAmount`, `chargeableIncome`, `taxRate` (0.17), `taxPayable` |

---

## Worked example (end-to-end)

### Input — accounts + adjustments

```
Revenue: 4,200,000
Net profit per accounts: 600,000
Add back: depreciation 80,000; private-car expense 12,000
Less: capital allowances 95,000
Less: Singapore one-tier dividend income (non-taxable) 20,000
```

### After computation (intermediate)

```json
{
  "company": { "taxRef": "200512345C" },
  "yearOfAssessment": 2026,
  "formType": "C-S",
  "revenue": 4200000.00,
  "netProfitPerAccounts": 600000.00,
  "addBacks": [
    { "label": "Depreciation", "amount": 80000.00 },
    { "label": "Private car expense", "amount": 12000.00 }
  ],
  "lessIncome": [
    { "label": "One-tier dividend (exempt)", "amount": 20000.00 }
  ],
  "capitalAllowances": 95000.00,
  "chargeableIncomeBeforeExemption": 577000.00,
  "exemptAmount": 102500.00,
  "chargeableIncome": 474500.00,
  "taxRate": 0.17,
  "taxPayable": 80665.00
}
```

### Output — Form C-S e-File dataset

The intermediate is the return payload, keyed into the Form C-S e-Filing screens on myTax Portal.

*Normalisation notes:* `chargeableIncomeBeforeExemption` = 600,000 + 80,000 + 12,000 − 20,000 − 95,000 = **577,000**; the partial exemption (75% of first $10k + 50% of next $190k = $7,500 + $95,000 = **$102,500**, the maximum, because 577,000 exceeds $200,000) gives `chargeableIncome` = 577,000 − 102,500 = **474,500**; `taxPayable` = 474,500 × 17% = **80,665.00** (before any CIT rebate).

---

## Document structure

```
Form C-S return
├── company (taxRef)
├── yearOfAssessment
├── formType
├── revenue
├── netProfitPerAccounts
├── addBacks[] / lessIncome[]
├── capitalAllowances
├── chargeableIncomeBeforeExemption
├── exemptAmount
├── chargeableIncome
├── taxRate
└── taxPayable
```

---

## Code tables

### Partial tax exemption (companies, normal)

| Band of chargeable income | Exempt portion |
|---|---|
| First S$10,000 | 75% exempt |
| Next S$190,000 | 50% exempt |

### Start-up tax exemption (first 3 YAs, if eligible)

| Band of chargeable income | Exempt portion |
|---|---|
| First S$100,000 | 75% exempt |
| Next S$100,000 | 50% exempt |

---

## Calculation rules

- **Chargeable income before exemption** = net profit per accounts + non-deductible add-backs − non-taxable income − capital allowances − further deductions.
- **Exempt amount** = the partial (or start-up) exemption applied to the lowest bands of chargeable income.
- **Chargeable income** = chargeable income before exemption − exempt amount.
- **Tax payable** = chargeable income × 17%, less any CIT rebate announced for the YA.
- Recompute every line; never copy a printed tax figure. Flag if revenue > S$5m (Form C-S not allowed).

---

## Validation checklist

- [ ] Form C-S eligibility confirmed (revenue ≤ S$5m and qualifying conditions)
- [ ] YA and financial year-end correct
- [ ] Add-backs and deductions itemised; capital allowances applied
- [ ] Chargeable income before exemption recomputed from components
- [ ] Partial/start-up exemption applied to the correct bands
- [ ] Tax payable recomputed at 17% and any CIT rebate applied
- [ ] Computation reconciles to the financial statements and is validated before e-Filing by 30 November

*Last updated: 2026-09-27 — verify the Form C-S qualifying conditions, exemption bands, CIT rebate and 17% rate for the Year of Assessment against iras.gov.sg before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the GST F5 Return

**Type:** Skill  
**Region:** singapore  
**Skill ID:** `728cf1b7-65f2-448f-abba-5b35b2200e84`

Convert sales and purchase data into the IRAS GST F5 return boxes (JSON) — standard/zero-rated/exempt supplies, taxable purchases, output and input tax, net GST, imports under schemes, and reverse charge

**Full skill instructions — Build the GST F5 Return:**

# Build the GST F5 Return from Sales and Purchase Data

## Skill: Convert sales/purchase data into the IRAS GST F5 return boxes

**Region:** Singapore
**Category:** Tax — GST (IRAS Form GST F5)
**Does:** Takes a period's sales and purchase data (CSV/JSON/ledger) and produces the **GST F5 return** box values (Boxes 1–15) as a structured JSON dataset ready to key into myTax Portal.
**Standard:** IRAS Form GST F5 — Return of Goods and Services Tax

> The AI computes the box figures from the data you provide; it does not file. File through **myTax Portal** within **one month** after the end of each prescribed accounting period. GST is **9%** (from 1 Jan 2024). Validate the boxes against your accounting records and IRAS guidance before submitting; an F5 once filed can only be corrected via a GST F7.

---

## When this applies

- A GST-registered business files its periodic **GST F5** (usually quarterly; some file monthly).
- Use it to consolidate output tax on supplies and input tax on purchases into the 15 prescribed boxes.
- Not for the e-invoice document itself (see `einvoicing/skills/build-invoicenow-peppol-invoice.md`); not for GST F7 (correction) or F8 (final) — those reuse the same boxes with different context.

---

## Conversion procedure

1. **Read the source.** Accept CSV/JSON ledgers or a trial balance of output and input tax. Identify the prescribed accounting period (start/end).
2. **Classify supplies.** Split sales into standard-rated, zero-rated, and exempt; classify purchases as taxable (with claimable input tax). Identify imports (and whether under a scheme such as MES) and reverse-charge / customer-accounting items.
3. **Normalize.** All amounts to whole or 2-dp dollars per IRAS convention (Boxes report dollar amounts; output/input tax to the cent). Period dates `YYYY-MM-DD`.
4. **Compute the boxes** using the calculation rules. Recompute Box 4, 6, 7, 8 from their components; never copy a printed total.
5. **Emit the JSON** dataset of boxes.
6. **Validate** with the checklist.

---

## Source → GST F5 box map

| From the source | → Box / field |
|---|---|
| GST registration number / UEN | `registration` |
| Prescribed accounting period (start and end dates) | `period.start`, `period.end` |
| Total standard-rated supplies (value, excl. GST) | `box1_standard_rated_supplies` |
| Total zero-rated supplies | `box2_zero_rated_supplies` |
| Total exempt supplies | `box3_exempt_supplies` |
| Total of Boxes 1+2+3 | `box4_total_supplies` |
| Total taxable purchases (value, excl. GST) | `box5_taxable_purchases` |
| Output tax due | `box6_output_tax_due` |
| Input tax and refunds claimed | `box7_input_tax_claimed` |
| Net GST (Box 6 − Box 7) | `box8_net_gst` |
| Total value of goods imported under MES/A3PL/other approved schemes | `box9_imports_under_schemes` |
| Did you make bad-debt relief claims? | `box11_bad_debt_relief` |
| Pre-registration input tax | `box12_pre_registration_claims` |
| Revenue | `box13_revenue` |
| Reverse charge / imported services | `box14_imported_services_reverse_charge` |
| Customer accounting (prescribed goods) | `box15_customer_accounting` |

---

## Document structure

```
gst_f5
├── registration            (GST reg no / UEN)
├── period                  (start, end)
├── box1..box5              (supply / purchase values)
├── box6, box7, box8        (output tax, input tax, net GST)
├── box9                    (imports under approved schemes)
├── box11..box12            (bad-debt relief, pre-registration)
├── box13                   (revenue)
└── box14, box15            (reverse charge, customer accounting)
```

---

## Code tables

### Box meanings (IRAS GST F5)

| Box | Label |
|---|---|
| 1 | Total value of standard-rated supplies |
| 2 | Total value of zero-rated supplies |
| 3 | Total value of exempt supplies |
| 4 | Total value of (1) + (2) + (3) |
| 5 | Total value of taxable purchases |
| 6 | Output tax due |
| 7 | Input tax and refunds claimed |
| 8 | Net GST to be paid (+) / claimed (−) |
| 9 | Total value of goods imported under MES / A3PL / other schemes |
| 11 | Bad-debt relief claimed |
| 12 | Pre-registration claims |
| 13 | Revenue |
| 14 | Imported services subject to reverse charge |
| 15 | Customer accounting supplies (prescribed goods) |

(Box 10 — "Did you claim refunds under Tourist Refund Scheme" — applies to retailers; include when relevant.)

---

## Calculation rules

- **Box 4** = `Box 1 + Box 2 + Box 3` (supply values, GST-exclusive).
- **Box 6 (output tax)** = standard-rated supplies × **9%** + GST accounted under reverse charge / customer accounting, to the cent.
- **Box 7 (input tax)** = claimable input tax on taxable purchases + bad-debt relief, subject to apportionment for partially-exempt businesses.
- **Box 8** = `Box 6 − Box 7`; positive = payable to IRAS, negative = refund.
- **Box 13 (revenue)** is the main-income figure for the period (may differ from Box 4).
- Recompute Box 4/6/7/8 from components; flag mismatches with the source.

---

## Worked example (end-to-end)

### Input — quarterly ledger summary

```
GST reg / UEN: 201912345A
Period: 1 Apr 2026 – 30 Jun 2026
Standard-rated supplies: 500,000.00  (output tax 45,000.00)
Zero-rated supplies (exports): 80,000.00
Exempt supplies: 0
Taxable purchases: 200,000.00  (input tax 18,000.00)
Revenue: 580,000.00
```

### After classification + computation (intermediate)

```
Box1 500000.00 ; Box2 80000.00 ; Box3 0.00 ; Box4 580000.00
Box5 200000.00 ; Box6 45000.00 ; Box7 18000.00 ; Box8 27000.00 ; Box13 580000.00
```

### Output — GST F5 dataset

```json
{
  "registration": "201912345A",
  "period": { "start": "2026-04-01", "end": "2026-06-30" },
  "box1_standard_rated_supplies": 500000.00,
  "box2_zero_rated_supplies": 80000.00,
  "box3_exempt_supplies": 0.00,
  "box4_total_supplies": 580000.00,
  "box5_taxable_purchases": 200000.00,
  "box6_output_tax_due": 45000.00,
  "box7_input_tax_claimed": 18000.00,
  "box8_net_gst": 27000.00,
  "box9_imports_under_schemes": 0.00,
  "box11_bad_debt_relief": 0.00,
  "box12_pre_registration_claims": 0.00,
  "box13_revenue": 580000.00,
  "box14_imported_services_reverse_charge": 0.00,
  "box15_customer_accounting": 0.00
}
```

Normalisations shown: dates to `YYYY-MM-DD`; Box 4 recomputed `500000 + 80000 + 0 = 580000`; Box 6 recomputed `500000 × 9% = 45000`; Box 8 recomputed `45000 − 18000 = 27000` (net GST payable).

---

## Validation checklist

- [ ] All required figures extracted; AI asked about anything missing or ambiguous (nothing invented)
- [ ] Box 4 = Box 1 + Box 2 + Box 3
- [ ] Box 6 reconciles to standard-rated supplies × 9% plus any reverse-charge/customer-accounting output tax
- [ ] Box 7 reflects only claimable input tax (apportioned if partially exempt)
- [ ] Box 8 = Box 6 − Box 7, sign correct (payable vs refund)
- [ ] Boxes 9, 14, 15 completed where imports/reverse charge/customer accounting apply
- [ ] Box 13 revenue populated; period dates within the prescribed accounting period
- [ ] Figures reconcile to the GST ledger before filing on myTax Portal (within 1 month of period end)

---

*Last updated: 2026-06-13 — verify the current GST rate, F5 box definitions, and IRAS filing deadlines before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build ACRA Simplified XBRL Financial Statements

**Type:** Skill  
**Region:** singapore  
**Skill ID:** `839a6b37-62ed-41d2-a467-fc13009a9b5f`

Convert financial statements into the ACRA Simplified/Full XBRL format (BizFinx/Seamless Filing) for ACRA — minimum required elements, UEN context, balance-sheet reconciliation, validation, and a worked example

**Full skill instructions — Build ACRA Simplified XBRL Financial Statements:**

# Build ACRA Simplified XBRL Financial Statements

## Skill: Convert financial statements into the ACRA Simplified/Full XBRL format

**Region:** Singapore
**Category:** Finance — ACRA financial-statement filing (XBRL)
**Does:** Takes a Singapore company's financial statements and produces the **ACRA XBRL** instance (**Simplified XBRL** or **Full XBRL**) using the **ACRA Taxonomy**, for filing with the **Accounting and Corporate Regulatory Authority (ACRA)** via **BizFinx / the Seamless Filing tools** alongside the annual return.
**Standard:** Companies Act 1967 · ACRA Filing Requirements & Data Elements · ACRA Taxonomy (versioned) · BizFinx preparation tool / Seamless Filing (SFCP)

> Singapore-incorporated companies (unless exempt, e.g. certain solvent EPCs or those filing under specific frameworks) must file financial statements with ACRA in **XBRL**. Most non-publicly-accountable smaller companies file **Simplified XBRL** (a reduced data set plus the full statements as PDF); larger/publicly-accountable companies file **Full XBRL**. Statements are prepared under **SFRS / SFRS for SE / IFRS**, tagged to the ACRA taxonomy, and validated in **BizFinx** before submission. The taxonomy and tool are **versioned** — confirm the current ACRA taxonomy and filing scope before generating.

---

## When this applies

- Singapore-incorporated companies required to file FS in XBRL with ACRA (with the annual return).
- **Simplified XBRL** — companies that are *not* publicly accountable and are smaller (meeting ACRA's "smaller company" test); **Full XBRL** — others.
- Solvent EPCs and certain companies may be exempt or file FS as PDF — confirm scope first.

---

## Input data required

| Group | Fields |
|---|---|
| Company | UEN, name, period (from/to), presentation currency, accounting standard (SFRS/SFRS for SE/IFRS) |
| Statement of financial position | current/non-current assets and liabilities, equity |
| Income statement | revenue, profit before tax, income tax, profit/loss |
| Disclosures | the ACRA-required data elements for the chosen template (Simplified vs Full) |
| Filing meta | whether consolidated, audited/unaudited, scope of XBRL |

If a mandatory ACRA data element is missing, **ask** — do not omit a required element or guess the filing scope.

---

## Conversion procedure

1. **Read the source** — the financial statements (CSV/JSON/pasted).
2. **Determine scope** — Simplified vs Full XBRL per the company's profile.
3. **Map each value to an ACRA element** — the minimum required elements (Simplified) or the full set.
4. **Build context and unit** — entity = UEN; instant for position, duration for income; presentation currency unit.
5. **Emit the XBRL instance** and prepare in BizFinx.
6. **Validate** — well-formedness, then ACRA/BizFinx validation rules; attach the PDF statements where required.

---

## Source → ACRA element map (representative)

| From the source | → ACRA element |
|---|---|
| Revenue | `Revenue` |
| Profit before tax | `ProfitLossBeforeTaxation` |
| Income tax expense | `TaxExpenseBenefit` |
| Profit/loss for the period | `ProfitLoss` |
| Total assets | `Assets` |
| Total equity | `Equity` |

*(Element names are illustrative; use the active ACRA taxonomy concepts.)*

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef       → ACRA taxonomy entry point (Simplified or Full)
├── xbrli:context        → entity (UEN) + period (instant=SFP, duration=income)
├── xbrli:unit           → iso4217:SGD (or presentation currency)
└── facts (1..n)         → <acra:Revenue contextRef unitRef decimals>value</…>
```

---

## Code tables

### Filing scope

| Scope | Use |
|---|---|
| Simplified XBRL | Smaller, non-publicly-accountable companies (reduced element set + PDF FS) |
| Full XBRL | Larger / publicly-accountable companies (full element set) |

### Accounting standard

| Value | Meaning |
|---|---|
| `SFRS` | Singapore Financial Reporting Standards |
| `SFRS for SE` | SFRS for Small Entities |
| `IFRS` | IFRS as issued by the IASB |

---

## Calculation rules

- **SFP identity:** total assets = total liabilities + total equity.
- **Profit/loss** = revenue − expenses − tax (continuing + discontinued as applicable).
- Currency and scale consistent; tagged values reconcile to the signed financial statements.
- Recompute totals from components; flag any mismatch.

---

## Worked example (Simplified XBRL — end-to-end)

### Input — financial statements (SGD)

```
UEN 201912345A, Sample Pte Ltd, FY 2025-01-01 to 2025-12-31, SGD, SFRS for SE, unaudited
  Revenue 4,800,000 ; Profit before tax 620,000 ; Income tax 105,400 ; Profit 514,600
  Total assets 3,200,000 ; Total liabilities 1,500,000 ; Total equity 1,700,000
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:acra="http://www.acra.gov.sg/taxonomy/2025/sg-fr">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.acra.gov.sg/taxonomy/2025/sg-fr/simplified-entry.xsd"/>
  <xbrli:context id="iSFP">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.acra.gov.sg/UEN">201912345A</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:context id="dInc">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.acra.gov.sg/UEN">201912345A</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:startDate>2025-01-01</xbrli:startDate><xbrli:endDate>2025-12-31</xbrli:endDate></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="SGD"><xbrli:measure>iso4217:SGD</xbrli:measure></xbrli:unit>
  <acra:Revenue contextRef="dInc" unitRef="SGD" decimals="0">4800000</acra:Revenue>
  <acra:ProfitLoss contextRef="dInc" unitRef="SGD" decimals="0">514600</acra:ProfitLoss>
  <acra:Assets contextRef="iSFP" unitRef="SGD" decimals="0">3200000</acra:Assets>
  <acra:Equity contextRef="iSFP" unitRef="SGD" decimals="0">1700000</acra:Equity>
</xbrli:xbrl>
```

Checks shown: UEN as the entity identifier; total assets 3,200,000 = liabilities 1,500,000 + equity 1,700,000; income items on a **duration** context, SFP items on an **instant** context; amounts in absolute SGD (`decimals="0"`).

---

## Validation checklist

- [ ] Correct **filing scope** (Simplified vs Full XBRL) and **current ACRA taxonomy version**
- [ ] **UEN** used as the entity identifier; period and currency correct
- [ ] All required ACRA data elements tagged; **total assets = total liabilities + total equity**
- [ ] Instant vs duration contexts correct; currency/scale consistent
- [ ] Tagged values reconcile to the signed financial statements; PDF FS attached where required
- [ ] Instance well-formed and passes **BizFinx / ACRA validation** before submission
- [ ] Recomputed totals match the statements, or discrepancies flagged

---

*Last updated: 2026-06-20 — the ACRA Taxonomy, the Simplified/Full XBRL filing scope and the BizFinx/Seamless Filing tools are updated periodically; confirm the current taxonomy version, filing applicability and data elements against ACRA guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
