# Agent: India Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for India: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** India  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 3  
**Agent ID:** `e5113039-88e0-5224-9460-f6a61f637b48`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the India Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the MCA AOC-4 XBRL Financial Statements; Build Form 16 Part B From Payroll Data; Build TDS Return (Form 24Q/26Q) FVU File.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the MCA AOC-4 XBRL Financial Statements

**Type:** Skill  
**Region:** india  
**Skill ID:** `8acd97b8-9e67-4bde-b119-fc3a4698f4b1`

Convert annual accounts into the MCA AOC-4 XBRL instance (C&I or Ind-AS taxonomy) for the Indian Registrar of Companies — balance sheet/P&L/notes tagging, CIN context, balance-sheet reconciliation, MCA21 validation, and a worked example


**Full skill instructions — Build the MCA AOC-4 XBRL Financial Statements:**

# Build the MCA AOC-4 XBRL Financial Statements

## Skill: Convert annual accounts into the MCA AOC-4 XBRL instance (C&I taxonomy)

**Region:** India
**Category:** Finance — MCA financial-statement filing (AOC-4 XBRL)
**Does:** Takes a company's annual financial statements and produces the **AOC-4 XBRL** instance tagged with the **MCA Commercial & Industrial (C&I) taxonomy**, for filing the financial statements with the Indian **Registrar of Companies (RoC)** under the Companies Act, 2013.
**Standard:** Companies Act, 2013 (s.137) · Companies (Filing of Documents and Forms in XBRL) Rules, 2015 · MCA C&I / Ind-AS taxonomy · MCA21 validation tool

> Certain companies must file their financial statements with the RoC in **XBRL** via form **AOC-4 XBRL** (others file AOC-4 / AOC-4 CFS). XBRL filing applies to listed companies and their subsidiaries, companies with paid-up capital ≥ ₹5 crore or turnover ≥ ₹100 crore, and companies required to prepare statements under the **Ind-AS** rules. Each statement line is tagged to an MCA taxonomy element; the instance must pass the **MCA21 XBRL validation tool** and be pre-scrutinised before upload. Taxonomies (C&I vs Ind-AS) and the validation tool are **versioned** — confirm the applicable taxonomy and tool version before generating.

---

## When this applies

- Companies in the XBRL-filing class (listed + subsidiaries; capital/turnover thresholds; Ind-AS companies), excluding banking, insurance, power and NBFC companies governed by their own rules.
- Annual filing of audited financial statements with the RoC within the statutory period after the AGM.
- Choose the **C&I** taxonomy (AS) or the **Ind-AS** taxonomy per the company's accounting framework.

---

## Input data required

| Group | Fields |
|---|---|
| Company | CIN, name, CIN-based RoC, financial year (from/to), currency, level of rounding |
| Balance Sheet | equity & liabilities, assets (Schedule III, Division I/II) line values |
| Statement of P&L | revenue, expenses, tax, profit for the period |
| Notes | mandatory tagged disclosures (share capital, borrowings, related party, etc.) |
| Audit | auditor details, audit report, board report references |
| Taxonomy mapping | the MCA element for each line; context (entity CIN, period, unit ₹) |

If a mandatory tagged element (e.g. total assets, profit for the year) is missing or unmapped, **ask** — do not omit a required tag or invent a value.

---

## Conversion procedure

1. **Read the source** — audited financials (Schedule III format) as CSV/JSON/pasted figures.
2. **Select the taxonomy** — C&I (AS) or Ind-AS, per the company's framework.
3. **Map each line to an MCA element** — balance sheet, P&L, and mandatory notes.
4. **Build contexts and the unit** — entity = CIN; instant for balance sheet, duration for P&L; unit INR with the rounding level.
5. **Emit the XBRL instance** and run **pre-scrutiny**.
6. **Validate** — well-formedness, then the MCA21 XBRL validation tool (business rules + pre-scrutiny).

---

## Source → AOC-4 element map (representative)

| From the source | → MCA element |
|---|---|
| Total equity and liabilities | `in-capmkt:EquityAndLiabilities` |
| Total assets | `in-capmkt:Assets` |
| Revenue from operations | `in-capmkt:RevenueFromOperations` |
| Profit before tax | `in-capmkt:ProfitBeforeTax` |
| Profit (loss) for the period | `in-capmkt:ProfitLossForPeriod` |
| Paid-up share capital | `in-capmkt:IssuedCapital` |

*(Element names are illustrative; use the active MCA taxonomy's concepts.)*

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef       → MCA C&I (or Ind-AS) taxonomy entry point
├── xbrli:context        → entity (CIN) + period (instant=BS, duration=P&L)
├── xbrli:unit           → iso4217:INR ; pure (ratios/shares as appropriate)
└── facts (1..n)         → <in-capmkt:Assets contextRef unitRef decimals>value</…>
```

---

## Code tables

### Taxonomy selection

| Taxonomy | Use |
|---|---|
| C&I (Commercial & Industrial) | Companies on Accounting Standards (AS), Schedule III Division I |
| Ind-AS | Companies on Ind-AS, Schedule III Division II |

### Level of rounding

| Value | Meaning |
|---|---|
| `Actual` | Figures in absolute rupees |
| `Thousands` / `Lakhs` / `Millions` / `Crores` | Reported scale |

---

## Calculation rules

- **Balance-sheet identity:** total equity and liabilities = total assets.
- **Profit for the period** = revenue − expenses − tax (continuing + discontinued as applicable).
- Unit/scale consistent across the instance; tagged values reconcile to the audited face statements.
- Recompute totals from components; flag any mismatch with the audited statements.

---

## Worked example (balance sheet + P&L — end-to-end)

### Input — audited financials (₹, in lakhs)

```
CIN L17110MH1973PLC019786, Sample Industries Ltd, FY 2025-04-01 to 2026-03-31, INR, Lakhs, Ind-AS
  Equity 8,500 ; Non-current liabilities 3,200 ; Current liabilities 2,300 → Equity & liabilities 14,000
  Non-current assets 9,000 ; Current assets 5,000 → Assets 14,000
  Revenue from operations 22,000 ; Total expenses 18,500 ; Profit before tax 3,500 ;
  Tax 900 → Profit for the period 2,600
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:in-capmkt="http://www.mca.gov.in/XBRL/2025/IndAS/CnI">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.mca.gov.in/XBRL/2025/IndAS/CnI/IndAS-CnI-entry.xsd"/>
  <xbrli:context id="iBS">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.mca.gov.in/CIN">L17110MH1973PLC019786</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2026-03-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:context id="dPL">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.mca.gov.in/CIN">L17110MH1973PLC019786</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:startDate>2025-04-01</xbrli:startDate><xbrli:endDate>2026-03-31</xbrli:endDate></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="INR"><xbrli:measure>iso4217:INR</xbrli:measure></xbrli:unit>
  <in-capmkt:EquityAndLiabilities contextRef="iBS" unitRef="INR" decimals="-5">1400000000</in-capmkt:EquityAndLiabilities>
  <in-capmkt:Assets contextRef="iBS" unitRef="INR" decimals="-5">1400000000</in-capmkt:Assets>
  <in-capmkt:RevenueFromOperations contextRef="dPL" unitRef="INR" decimals="-5">2200000000</in-capmkt:RevenueFromOperations>
  <in-capmkt:ProfitLossForPeriod contextRef="dPL" unitRef="INR" decimals="-5">260000000</in-capmkt:ProfitLossForPeriod>
</xbrli:xbrl>
```

Checks shown: figures converted from lakhs to absolute rupees (14,000 lakh → 1,400,000,000) and tagged at `decimals="-5"`; balance sheet balances (Equity & Liabilities = Assets); balance-sheet items use an **instant** context, P&L items a **duration** context.

---

## Validation checklist

- [ ] Correct **taxonomy** (C&I vs Ind-AS) and **current MCA taxonomy/tool version**
- [ ] **CIN** used as the entity identifier; financial year and rounding correct
- [ ] All mandatory balance-sheet, P&L and note elements tagged; **total equity & liabilities = total assets**
- [ ] Instant vs duration contexts correct; INR unit and scale consistent
- [ ] Tagged values reconcile to the audited face statements
- [ ] Instance well-formed and passes the **MCA21 XBRL validation tool** + pre-scrutiny
- [ ] Recomputed totals match the audited statements, or discrepancies flagged

---

*Last updated: 2026-06-20 — the MCA XBRL taxonomies (C&I / Ind-AS), the AOC-4 XBRL filing class and the MCA21 validation tool are updated periodically; confirm the applicable taxonomy, filing applicability and tool version against MCA21 guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Form 16 Part B From Payroll Data

**Type:** Skill  
**Region:** india  
**Skill ID:** `3bb936a7-f44a-49b6-bf95-5dbe618c9c9f`

Convert annual payroll and investment-proof data into Form 16 Part B figures (JSON) — gross salary 17(1)/(2)/(3), section 10 exemptions, Chapter VI-A deductions, old vs new regime tax, and TDS reconciliation with Form 24Q


**Full skill instructions — Build Form 16 Part B From Payroll Data:**

# Build Form 16 Part B from Payroll Data

## Skill: Convert annual payroll and investment-proof data into Form 16 Part B figures

**Region:** India
**Category:** Income Tax — Form 16 Part B (salary TDS certificate)
**Does:** Takes a year's payroll and investment-proof data and produces the **Form 16 Part B** line-item figures (JSON) — gross salary, section 10 exemptions, deductions, regime-specific tax, and the TDS reconciliation that ties to Form 24Q Annexure II.
**Standard:** Form 16 Part B (Rule 31, Income-tax Act); Part A is generated from TRACES.

> The AI computes the Part B figures from the data you supply; **Part A** (with the TRACES digital signature and quarterly TDS receipts) must be downloaded from the TRACES portal — the AI does not produce it. Confirm the applicable assessment year's slabs, the default regime (new regime u/s 115BAC is default unless old is opted), and current limits before issuing.

---

## When this applies

- An employer (deductor) prepares the annual salary TDS certificate (Form 16) for an employee for a financial year.
- Use for the **Part B** computation; reconcile the TDS deducted/deposited against **Form 24Q Annexure II**.
- Choose **old vs new regime** per the employee's declaration; the new regime is the default.

---

## Conversion procedure

1. **Read the source.** Accept payroll CSV/JSON (monthly salary heads), the investment-proof/declaration, and the regime choice. Identify employer TAN, employee PAN, and the financial/assessment year.
2. **Extract fields.** Salary u/s 17(1), perquisites u/s 17(2), profits in lieu u/s 17(3), exempt allowances u/s 10 (HRA, LTA, etc.), and Chapter VI-A investment data. If **PAN**, **TAN**, gross salary, or **TDS deposited** is missing, stop and ask.
3. **Normalize.** Amounts in whole rupees. Dates `DD-MMM-YYYY` or `YYYY-MM-DD` consistently.
4. **Compute** per regime: gross salary → exemptions → standard deduction → income under "Salaries" → Chapter VI-A (old regime) → total income → tax on slabs → rebate 87A → cess; then reconcile to TDS.
5. **Emit the JSON** Part B dataset.
6. **Validate** with the checklist and against 24Q.

---

## Source → Form 16 Part B field map

| From the source | → Part B field |
|---|---|
| Basic + allowances taxable | `salary_17_1` |
| Perquisites value | `perquisites_17_2` |
| Profits in lieu of salary | `profits_17_3` |
| HRA / LTA / other s.10 exemptions | `exemptions_section_10[]` |
| Standard deduction | `standard_deduction` |
| Income chargeable under Salaries | `income_under_salaries` |
| 80C / 80CCD(1B) / 80D etc. (old regime) | `chapter_via[]` |
| Total taxable income | `total_income` |
| Tax on total income | `tax_on_income` |
| Rebate u/s 87A | `rebate_87a` |
| Health & education cess (4%) | `cess` |
| Total tax payable | `total_tax_payable` |
| TDS deducted/deposited (24Q) | `tds_deducted` |

---

## Document structure

```
form16_part_b
├── deductor (TAN, name) / employee (PAN, name)
├── financial_year / assessment_year / regime
├── salary_17_1 / perquisites_17_2 / profits_17_3 / gross_salary
├── exemptions_section_10[]
├── standard_deduction
├── income_under_salaries
├── chapter_via[]            (old regime only)
├── total_income
├── tax_on_income / rebate_87a / cess / total_tax_payable
└── tds_deducted             (reconciles to 24Q Annexure II)
```

---

## Code tables

### Section 10 exemptions (selected)

| Section | Meaning |
|---|---|
| `10(13A)` | House Rent Allowance |
| `10(5)` | Leave Travel Allowance |
| `10(10)` | Gratuity |
| `10(10AA)` | Leave encashment |

### Chapter VI-A deductions (old regime)

| Section | Limit (verify) | Meaning |
|---|---|---|
| `80C` | ₹1,50,000 | LIC, PF, ELSS, principal, tuition |
| `80CCD(1B)` | ₹50,000 | NPS additional |
| `80D` | ₹25k/50k | Health insurance premium |
| `80TTA` | ₹10,000 | Savings interest |

### Regime

| Code | Meaning |
|---|---|
| `new` | Section 115BAC default; concessional slabs; most exemptions/deductions not allowed; standard deduction allowed |
| `old` | Slabs with full Chapter VI-A and section 10 exemptions |

---

## Calculation rules

- **Gross salary** = `salary_17_1 + perquisites_17_2 + profits_17_3`.
- **Income under Salaries** = gross salary − Σ section 10 exemptions − standard deduction.
- **Old regime total income** = income under salaries − Σ Chapter VI-A (each capped at its limit); **new regime** disallows most of these.
- **Tax** = slab tax on total income for the chosen regime; apply **rebate 87A** if total income ≤ the threshold; **cess** = 4% of (tax − rebate).
- **TDS reconciliation**: `tds_deducted` must equal the sum of quarterly TDS in Form 24Q Annexure II; flag any difference.
- Recompute all totals; never copy a printed figure.

---

## Worked example (end-to-end)

### Input — annual payroll (new regime)

```
Deductor TAN: BLRA12345B, Employer: Acme India Pvt Ltd
Employee PAN: ABCPK1234L, FY 2025-26 (AY 2026-27), regime: new
Gross salary (17(1)): 12,00,000 ; perquisites: 0
Standard deduction: 75,000 (new regime)
TDS deposited (24Q): as computed
```

### After computation (intermediate, new regime)

```
gross_salary = 1200000
income_under_salaries = 1200000 - 75000 = 1125000
total_income = 1125000
tax (new-regime slabs, illustrative) = 64500 ; rebate 87A = 0 ; cess 4% = 2580
total_tax_payable = 67080
```

### Output — Form 16 Part B dataset

```json
{
  "deductor": { "tan": "BLRA12345B", "name": "Acme India Pvt Ltd" },
  "employee": { "pan": "ABCPK1234L", "name": "R. Kumar" },
  "financial_year": "2025-26",
  "assessment_year": "2026-27",
  "regime": "new",
  "salary_17_1": 1200000,
  "perquisites_17_2": 0,
  "profits_17_3": 0,
  "gross_salary": 1200000,
  "exemptions_section_10": [],
  "standard_deduction": 75000,
  "income_under_salaries": 1125000,
  "chapter_via": [],
  "total_income": 1125000,
  "tax_on_income": 64500,
  "rebate_87a": 0,
  "cess": 2580,
  "total_tax_payable": 67080,
  "tds_deducted": 67080
}
```

Normalisations shown: gross salary summed `1200000 + 0 + 0`; new-regime standard deduction `75000` applied; income under salaries `1200000 − 75000 = 1125000`; cess `4% × 64500 = 2580`; total tax `64500 + 2580 = 67080`; `tds_deducted` reconciled to 24Q. (Slab tax is illustrative — recompute against the AY 2026-27 slabs.)

---

## Validation checklist

- [ ] TAN, PAN, FY/AY, and regime captured; AI asked about anything missing (nothing invented)
- [ ] Gross salary = 17(1) + 17(2) + 17(3)
- [ ] Section 10 exemptions and standard deduction applied per the chosen regime
- [ ] Chapter VI-A applied only under the old regime, each within its statutory limit
- [ ] Tax computed on the correct AY slabs; rebate 87A applied if eligible; cess = 4%
- [ ] `tds_deducted` reconciles to Form 24Q Annexure II; difference flagged
- [ ] Part A (TRACES) obtained separately and attached before issuing

---

*Last updated: 2026-06-13 — verify the assessment year's tax slabs, default-regime rules (115BAC), standard deduction, rebate 87A threshold, and Chapter VI-A limits before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build TDS Return (Form 24Q/26Q) FVU File

**Type:** Skill  
**Region:** india  
**Skill ID:** `b3c2775a-c17e-4163-818d-9c6fb092652d`

Convert a quarter's TDS deduction data into the quarterly TDS return (Form 24Q salaries / 26Q non-salary) prepared in the RPU and validated through the FVU to produce the uploadable .fvu file filed at Protean/TIN — TAN and deductor details, challan (CD) records with BSR code and deposit date, deductee (DD) records with PAN, section codes and TDS, Section 206AA higher rate for missing PAN, challan-to-deductee reconciliation, and a worked example


**Full skill instructions — Build TDS Return (Form 24Q/26Q) FVU File:**

# Build TDS Return (Form 24Q / 26Q) FVU File

## Skill: Convert TDS deduction data into the quarterly TDS return FVU

**Region:** India
**Category:** Tax — TDS (withholding) returns
**Does:** Takes a quarter's tax-deducted-at-source data and produces the quarterly **TDS return** — **Form 24Q** (TDS on salaries) or **Form 26Q** (TDS on non-salary payments to residents) — prepared in the **RPU** (Return Preparation Utility), validated through the **FVU** (File Validation Utility) to produce the uploadable **.fvu** file filed at the **TIN/Protean (NSDL)** facilitation centre or e-filing portal.
**System:** Protean (NSDL) TIN — RPU + FVU; fixed/pipe-delimited text

> TDS returns are filed **quarterly** by every deductor with a valid **TAN**. The RPU produces a delimited text file; the **FVU** validates it against the current File Format and emits the `.fvu` upload file plus a statistics/error report. The return has a **File Header (FH)**, **Batch Header (BH)**, **Challan detail (CD)** records (with **BSR code**, challan serial, deposit date), and **Deductee detail (DD)** records (PAN, amount paid, TDS, section). PANs that are invalid/absent attract **higher TDS (Section 206AA)**. File formats and section codes change every financial year — generate against the **current** RPU/FVU file format and re-validate before upload.

---

## When this applies

- Any deductor (employer, business) holding a **TAN** who deducted TDS in the quarter.
- **Form 24Q** for salary TDS (Section 192); **Form 26Q** for non-salary resident payments (192A, 194A interest, 194C contractors, 194H commission, 194I rent, 194J professional/technical, 194Q purchase of goods, etc.).
- Due (broadly): Q1 **31 Jul**, Q2 **31 Oct**, Q3 **31 Jan**, Q4 **31 May**; Form 24Q **Annexure II** (salary breakup) is filed with Q4.

---

## Input data required

| Group | Fields |
|---|---|
| Deductor | **TAN**, name, address, deductor type, PAN, responsible person & designation, financial year, quarter, form type (24Q/26Q) |
| Challan (CD) | **BSR code** (7-digit bank branch), challan serial number, date of deposit, TDS/surcharge/cess/interest/fee, total deposited, mode (e-payment) |
| Deductee (DD) | **PAN**, name, section code, date of payment/credit, amount paid/credited, TDS deducted, rate, date of deduction; mapped to its challan |
| Salary (24Q Annexure II) | gross salary, exemptions, deductions (Chapter VI-A), taxable income, tax payable, regime (old/new) — Q4 only |

---

## File structure (RPU → FVU text)

Pipe-delimited (`^`/`\t` in raw export) record types, in order:

```
FH | File Header        — record type, file count, upload type, FVU version
BH | Batch Header        — TAN, form (24Q/26Q), FY, quarter, deductor name/address,
                           responsible person, PAN, batch totals
CD | Challan detail      — challan serial, BSR code, deposit date,
                           TDS/surcharge/edu-cess/interest/fee, total amount,
                           section, count of deductee rows
DD | Deductee detail     — deductee serial, PAN, name, section code,
                           amount paid/credited, TDS, rate, date of payment,
                           date of deduction, certificate/remark code, ref to challan
```

Each **DD** row references the **CD** challan it is paid under; the sum of DD TDS under a challan must equal the challan's TDS amount. Remark codes (e.g. `A` lower deduction u/s 197, `B` no deduction, `C` higher rate 206AA, `T` transporter 194C declaration) drive validation.

---

## Calculation rules

- Per deductee: `TDS = amount paid × applicable rate` for the section; **no/invalid PAN → 206AA higher rate** (flag remark `C`).
- **Challan total** = TDS + surcharge + education cess + interest + fee deposited under that BSR/serial/date.
- Sum of deductee TDS mapped to a challan must **reconcile** to that challan's TDS; total deducted across the return must equal the total deposited (else short/late and **Section 234E** late-filing fee / interest).
- Form 24Q **Annexure II** (Q4) must reconcile salary-wise tax to the TDS reported across all four quarters.

---

## Worked example (Form 26Q, one challan with two 194J deductees — RPU export outline)

```
FH ^ HD ^ 1 ^ R ^ ... ^ FVU_8.x
BH ^ BH ^ 1 ^ 26Q ^ AABC12345D (TAN: BLRA12345B) ^ 2025-26 ^ Q1 ^
     Acme Components Pvt Ltd ^ 12 Industrial Layout, Bengaluru, 560058 ^
     Ramesh Kumar ^ Finance Manager ^ AABCU9603R
CD ^ CD ^ 1 ^ 0240001 ^ 0510308 ^ 07/05/2025 ^ 5000.00 ^ 0.00 ^ 0.00 ^ 0.00 ^ 0.00 ^ 5000.00 ^ 194J ^ 2
DD ^ DD ^ 1 ^ 1 ^ ABCDE1234F ^ Suresh Rao        ^ 194J ^ 25000.00 ^ 2500.00 ^ 10.00 ^ 30/04/2025 ^ 30/04/2025 ^   ^ 1
DD ^ DD ^ 1 ^ 2 ^ PQRSX6789L ^ Lata Consulting   ^ 194J ^ 25000.00 ^ 2500.00 ^ 10.00 ^ 30/04/2025 ^ 30/04/2025 ^   ^ 1
```

Run the file through the **FVU**; on success it produces `<TAN>_<FY>_<Q>_26Q.fvu` plus a statement statistics report (Form 27A). Upload the `.fvu` at the TIN-FC / income-tax e-filing portal with the signed/DSC acknowledgement.

---

## Validation checklist

- [ ] Current **RPU/FVU file format** (FVU version) for the financial year used
- [ ] Correct **TAN**, form type (**24Q** salary / **26Q** non-salary), FY and quarter
- [ ] Every **CD** challan has BSR code, serial, deposit date and reconciles to its deductee TDS
- [ ] Every **DD** has a valid **PAN** and **section code**; missing/invalid PAN flagged for **206AA** (remark `C`)
- [ ] Lower-deduction (197) / nil / transporter declarations carry the correct remark code and certificate number
- [ ] Total deducted = total deposited; interest / **234E** late fee included if applicable
- [ ] Form 24Q **Annexure II** (salary breakup) included with Q4 and reconciles to all quarters
- [ ] FVU validation passes (no errors in the statistics report); `.fvu` + Form 27A uploaded by the due date

---

*Last updated: 2026-06-04 — confirm the active RPU/FVU file format version, section codes, rates, and filing/portal requirements against the current Protean (NSDL/TIN) and Income Tax Department specifications before use.*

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
