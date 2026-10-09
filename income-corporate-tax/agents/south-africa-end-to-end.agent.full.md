# Agent: South Africa End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for South Africa: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** South Africa  
**Process:** End-to-End Compliance  
**Skill steps:** 6  
**Agent ID:** `98fdcc9c-caa7-5632-84b3-e9102597c6e1`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the South Africa End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build an ITR14 Company Income Tax Return (SARS eFiling); Build a SARS Customs Declaration (SAD500 / CCD); Build the VAT201 Return (SARS eFiling); Build the Monthly EMP201 Declaration (PAYE / UIF / SDL); Build the EMP501 Reconciliation with IRP5 / IT3(a) Certificates; Build a FIC Suspicious Transaction Report (goAML XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an ITR14 Company Income Tax Return (SARS eFiling)

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `94abdcdd-4815-463e-8b47-be6539b7caca`

Convert company financial statements into the ITR14 corporate income tax return on SARS eFiling — company particulars, the tax computation reconciling accounting profit to taxable income (capital allowances, the 80% assessed-loss limitation) and normal tax

**Full skill instructions — Build an ITR14 Company Income Tax Return (SARS eFiling):**

# Build an ITR14 Company Income Tax Return (SARS eFiling)

## Skill: Convert company financials into the ITR14 corporate income tax return

**Region:** South Africa
**Category:** Tax — Corporate income tax (SARS)
**Does:** Takes a company's financial statements and tax data and produces the **ITR14** Company Income Tax Return submitted via **SARS eFiling** — the company particulars, the tax computation (accounting profit reconciled to taxable income), and the supporting financial-data fields.
**System:** SARS eFiling — ITR14 (dynamic return; the "wizard" determines required sections)

> The ITR14 is filed **within 12 months** of the financial year-end. It is a **dynamic** return: answers to the wizard (company type, turnover, IFRS basis) determine which sections appear (e.g. small business corporations, micro, dormant, or full). Taxable income is the accounting profit adjusted for tax. Confirm the current ITR14 form and corporate rate before generating.

---

## When this applies

- Companies and close corporations resident or carrying on business in South Africa.
- Annual return due within 12 months of year-end; provisional tax (IRP6) paid during the year.

---

## Input data required

| Group | Fields |
|---|---|
| Company particulars | income tax reference number, registration number, year of assessment, company type, financial year-end |
| Financial statements | balance sheet and income statement totals (assets, liabilities, equity, gross profit, expenses) |
| Tax computation | net profit/loss per accounts; **add-backs** (non-deductible) and **allowances** (s11(e)/s12C/s13 capital allowances, s24C) |
| Assessed loss | balance brought forward, current-year set-off (subject to the 80% limitation) |
| Tax & credits | taxable income, normal tax, foreign tax credits, provisional tax paid |

---

## Structure (ITR14)

```
ITR14
├── CompanyParticulars (TaxRef, RegNo, YearOfAssessment, CompanyType, FYE)
├── FinancialData (Balance sheet + Income statement totals)
├── TaxComputation
│   ├── NetProfitLossPerAccounts
│   ├── Add-backs (non-deductible expenses, accounting depreciation)
│   ├── Allowances (wear-and-tear s11(e), s12C, s13quin, etc.)
│   └── AssessedLoss (b/f, set-off subject to 80% rule, c/f)
└── TaxLiability (TaxableIncome, NormalTax, Credits, ProvisionalTaxPaid, Net)
```

---

## Calculation rules

- **Taxable income** = net profit per accounts + non-deductible add-backs − tax allowances (capital allowances replace accounting depreciation).
- **Assessed loss** set-off is limited to the greater of R1m or **80% of taxable income** (companies); the balance carries forward.
- **Normal tax** = taxable income × the company rate (27% — confirm the rate for the year of assessment); small business corporations use the graduated SBC table.
- Reconcile to provisional tax (IRP6) already paid to determine the balance payable/refundable.

---

## Worked example (summary, outline)

```
Tax ref: 9123456789   Year of assessment: 2026   FYE: 2026-02-28
Net profit per accounts:               2,000,000
Add: accounting depreciation:           +300,000
Less: s12C/s11(e) allowances:           -450,000
Taxable income (before loss):          1,850,000
Assessed loss b/f set-off (80% cap):    -1,480,000
Taxable income:                          370,000
Normal tax @ 27%:                         99,900
Less provisional tax paid:               -90,000
Balance payable:                           9,900
```

---

## Validation checklist

- [ ] Company particulars, year of assessment and company type drive the correct ITR14 sections
- [ ] Financial-data totals tie to the annual financial statements
- [ ] Add-backs and capital allowances applied; accounting depreciation added back
- [ ] Assessed-loss set-off respects the **80%** limitation; balance carried forward
- [ ] Normal tax at the correct rate (or SBC table); provisional tax reconciled
- [ ] Submitted via SARS eFiling within 12 months of year-end

---

*Last updated: 2026-06-04 — confirm the active ITR14 form, the corporate tax rate, assessed-loss and capital-allowance rules against the current South African Revenue Service specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a SARS Customs Declaration (SAD500 / CCD)

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `e2182dde-469f-4440-8235-763bb2f6407b`

Convert import/export shipment data into the SARS Customs Clearance Declaration (SAD500 and continuation sheets) submitted via SARS EDI — Customs Procedure Code, tariff (HS) classification, customs value, duties and import VAT (15% on the ATV)

**Full skill instructions — Build a SARS Customs Declaration (SAD500 / CCD):**

# Build a SARS Customs Declaration (SAD500 / CCD)

## Skill: Convert shipment data into the SARS customs clearance declaration

**Region:** South Africa
**Category:** Customs — Customs Clearance Declaration (SARS)
**Does:** Takes import/export shipment data and produces the **Customs Clearance Declaration (CCD)** — the **SAD500** declaration and its continuation sheets — submitted to **SARS Customs** via the EDI / Registration, Licensing and Accreditation (RLA) channel, with the tariff (HS) classification, customs value and procedure codes.
**System:** SARS — Customs Clearance Declaration (SAD500 / SAD500A continuation; EDI submission)

> Importers/exporters (or their clearing agents) must lodge a **CCD** for goods entering or leaving South Africa. The declaration carries the **Customs Procedure Code (CPC)**, **tariff heading (HS code)**, **customs value** (transaction value + adjustments), origin, and the duties/VAT payable. Submission is electronic (EDI) under the Customs and Excise Act. Confirm the current declaration layout, CPCs and tariff before generating.

---

## When this applies

- Importing goods for home use, warehousing, transit, or temporary admission; or exporting goods.
- Per consignment, before/at clearance; a deferment or cash account settles duties/VAT.

---

## Input data required

| Group | Fields |
|---|---|
| Parties | importer/exporter customs code, clearing agent, supplier/consignee |
| Transport | mode, vessel/flight, ports of loading/discharge, container, bill of lading/AWB |
| Procedure | **Customs Procedure Code (CPC)**, purpose of declaration |
| Per line item | **tariff heading (HS code)**, description, country of origin, statistical quantity, mass |
| Valuation | customs value (transaction value + freight/insurance per valuation method), currency, exchange rate |
| Duties/VAT | duty rate, ad valorem/specific, **import VAT** (15% on ATV), rebates |

---

## Structure (SAD500 / CCD)

```
CustomsDeclaration (SAD500)
├── Header (CPC, importer/exporter code, agent, transport, ports, MRN)
├── ValuationDeclaration (method, currency, exchange rate, freight/insurance)
└── LineItem ...  (SAD500A continuation)
    ├── TariffHeading (HS code) / Description / CountryOfOrigin
    ├── CustomsValue / StatisticalQuantity / Mass
    └── Duties (DutyRate, DutyAmount, ImportVAT)
```

---

## Calculation rules

- **Customs value** is generally the transaction value adjusted to the valuation basis (include dutiable freight/insurance per method); convert foreign currency at the prescribed customs exchange rate.
- **Customs duty** = customs value × ad valorem rate (or specific rate × quantity) per the tariff for the HS heading.
- **Added Tax Value (ATV)** for VAT = customs value + 10% (uplift) + non-rebated duty; **import VAT** = ATV × 15%.
- Line totals aggregate to the declaration; rebates/refunds per the applicable rebate item.

---

## Worked example (one import line, outline)

```
CPC: A11-00 (home use)   Importer code: 12345678   Currency: USD  Rate: 18.50
Line 1: HS 8471.30  Portable computers  Origin: CN
  Customs value (ZAR):     185,000.00
  Duty @ 0%:                     0.00
  ATV = 185,000 + 18,500 + 0 = 203,500.00
  Import VAT @ 15% = 30,525.00
```

---

## Validation checklist

- [ ] Importer/exporter customs code and agent details correct; valid **CPC**
- [ ] Each line: **HS tariff heading**, description, country of origin, quantity/mass
- [ ] Customs value per the valuation method; foreign currency at the prescribed rate
- [ ] Duty computed per the tariff; **ATV** and **import VAT (15%)** correct
- [ ] Declaration totals reconcile; submitted via SARS EDI under the Customs and Excise Act

---

*Last updated: 2026-06-04 — confirm the active SAD500/CCD layout, Customs Procedure Codes, tariff and valuation rules against the current South African Revenue Service specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the VAT201 Return (SARS eFiling)

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `64d097f9-c53d-465f-9551-63b6df941c07`

Convert sales and purchase data into the VAT201 return submitted via SARS eFiling — output tax, input tax, the standard/zero-rated/exempt fields at VAT 15% and the diesel refund where applicable

**Full skill instructions — Build the VAT201 Return (SARS eFiling):**

# Build the VAT201 Return (SARS eFiling)

## Skill: Convert sales and purchase data into the VAT201 return field values

**Region:** South Africa
**Category:** VAT — Value-Added Tax return
**Does:** Takes ordinary sales and purchase ledger data and maps it onto the numbered fields of the VAT201 Vendor Declaration, captured and submitted electronically through SARS eFiling, computing output tax, input tax, the net VAT payable/refundable, and the diesel refund where applicable.
**System:** SARS eFiling (VAT201 Vendor Declaration)

> South Africa has no e-invoicing mandate and no machine invoice schema. The VAT201 is captured field-by-field on the SARS eFiling portal (or pushed via the eFiling API/connected accounting software); there is no public XML invoice format. This skill produces the field values you key into VAT201, not an invoice document. The standard VAT rate is 15%.

---

## When this applies

- You are a VAT-registered vendor (compulsory registration once taxable supplies exceed R1 million in any 12 months; voluntary above R50 000).
- A tax period has closed — most vendors file every two months (Category A/B); larger vendors monthly (Category C); some farmers six-monthly (D) or annually (E).
- The return is due by the **25th** of the month after the period end (or the **last business day** of that month for eFiling/electronic payment).

---

## Input data required

| Input | Used for |
|---|---|
| Standard-rated sales (incl. VAT) and output VAT at 15% | Field 1 / 4 |
| Zero-rated supplies (exports, certain foodstuffs, fuel) | Field 2 / 2A |
| Exempt and non-supplies (e.g. residential rent, financial services) | Field 3 |
| Capital goods sold / change in use adjustments | Field 1A / 4A |
| Standard-rated purchases & expenses with valid tax invoices | Field 14A / 15A |
| Capital goods acquired (input VAT) | Field 14 / 15 |
| Imports + VAT paid to Customs (with valid documents) | Field 15A |
| Adjustments (bad debts recovered/written off, apportionment) | Field 4A / 16 |
| Eligible diesel litres purchased (qualifying activities) | Field 5 / 5A |

---

## Field mapping (VAT201)

```
OUTPUT TAX
  Field 1   Standard rate (excl. capital goods) — supplies value
  Field 1A  Standard rate (only capital goods) — supplies value
  Field 2   Zero rate (excl. goods exported)
  Field 2A  Zero rate (only goods exported)
  Field 3   Exempt and non-supplies
  Field 4   Output tax = (Field 1 + 1A) x 15/115   [calculated]
  Field 4A  Output adjustments
  Field 13  TOTAL OUTPUT TAX (4 + 4A)

INPUT TAX
  Field 14  Capital goods supplied to you (value)
  Field 14A Other goods/services supplied to you (value)
  Field 15  Input tax on capital goods
  Field 15A Input tax on other goods/services + imports
  Field 16  Adjustments (e.g. bad debts written off)
  Field 17  Diesel refund (see Field 5/5A litres)
  Field 18  TOTAL INPUT TAX (15 + 15A + 16 + 17)

NET
  Field 19  VAT PAYABLE / (REFUNDABLE) = Field 13 - Field 18

DIESEL
  Field 5   Litres eligible (e.g. farming, mining, rail, fishing)
  Field 5A  Diesel refund claimed (Rand)
```

---

## Calculation rules

- Output tax on tax-inclusive amounts: VAT = consideration x 15/115; on tax-exclusive amounts: VAT = value x 15%.
- Only claim input tax backed by a **valid tax invoice** (full tax invoice required for supplies over R5 000; abridged allowed at R50–R5 000).
- Zero-rated (Field 2/2A) carries 0% output tax but the input tax on related costs is still claimable; exempt supplies (Field 3) carry no output tax and block related input tax.
- Net result: Field 19 = Total output tax (13) − Total input tax (18). A negative figure is a refund.
- Diesel refund: eligible litres x the gazetted refund rate for the activity; entered at Field 5A and rolled into total input tax. Only the qualifying portion (e.g. 80% on-land farming) counts.
- Round to whole Rand on the declaration.

---

## Worked example (two-month period, standard-rated trader)

```
VAT201 — Vendor Declaration
Vendor: Acme Trading (Pty) Ltd      VAT reg no: 4123456789
Tax period: 2026/02 (Jan–Feb 2026)   Category: B

OUTPUT TAX
  Field 1   Standard-rated supplies (excl. capital).......  1 150 000.00
  Field 1A  Capital goods supplied.........................        0.00
  Field 2   Zero-rated supplies............................   200 000.00
  Field 3   Exempt / non-supplies..........................        0.00
  Field 4   Output tax (1 150 000 x 15/115)................   150 000.00
  Field 4A  Output adjustments.............................        0.00
  Field 13  TOTAL OUTPUT TAX...............................   150 000.00

INPUT TAX
  Field 14A Other goods & services (value, incl. VAT)......   690 000.00
  Field 15  Input tax — capital goods......................        0.00
  Field 15A Input tax — other goods/services + imports.....    90 000.00
  Field 16  Input adjustments (bad debt written off).......     1 304.35
  Field 17  Diesel refund (from Field 5A)..................        0.00
  Field 18  TOTAL INPUT TAX................................    91 304.35

  Field 19  VAT PAYABLE (13 - 18).......................... R  58 695.65
```

Payment uses the VAT Payment Reference Number (PRN) shown on the eFiling assessment; pay by the last business day of the month following period end.

---

## Validation checklist

- [ ] Correct tax period and category (A/B two-monthly, C monthly) selected
- [ ] Output tax Field 4 = (Field 1 + 1A) x 15/115, to whole Rand
- [ ] Zero-rated (Field 2/2A) supported by export/zero-rate documentation
- [ ] Every input-tax claim backed by a valid tax invoice or Customs import document
- [ ] Imports VAT included in Field 15A only with proof of payment to Customs
- [ ] Diesel refund litres (Field 5) and Rand (Field 5A) limited to the qualifying portion at the gazetted rate
- [ ] Field 19 = Field 13 − Field 18; refund vs payable sign correct
- [ ] Filed and paid via eFiling by the last business day of the following month

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and SARS eFiling requirements against the current South African Revenue Service specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the Monthly EMP201 Declaration (PAYE / UIF / SDL)

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `d263a9f0-d640-4ad7-9d34-0e94ee311278`

Convert payroll into the monthly EMP201 declaration via SARS eFiling — PAYE, UIF (1%+1%) and SDL (1%) with the payment reference number (PRN)

**Full skill instructions — Build the Monthly EMP201 Declaration (PAYE / UIF / SDL):**

# Build the Monthly EMP201 Declaration (PAYE / UIF / SDL)

## Skill: Convert a payroll run into the EMP201 monthly employer declaration values

**Region:** South Africa
**Category:** Payroll — monthly employer declaration
**Does:** Takes a monthly payroll run and produces the EMP201 field values — the total PAYE, UIF and SDL liabilities and the Payment Reference Number (PRN) — captured and submitted through SARS eFiling.
**System:** SARS eFiling (EMP201 Monthly Employer Declaration)

> The EMP201 is a summary declaration of three totals (PAYE, SDL, UIF) for one month — there is no per-employee detail at this stage (that is reconciled later on the EMP501). It is captured on eFiling; there is no separate XML invoice/file standard. The system-generated PRN must be quoted exactly when paying.

---

## When this applies

- You are a registered employer deducting PAYE from employees and/or liable for SDL/UIF.
- A payroll month has closed. The EMP201 and its payment are due by the **7th** of the following month (or the **last business day before the 7th** if it falls on a weekend/public holiday).
- SDL applies where annual payroll exceeds R500 000; employers below that threshold are exempt from SDL but still account for PAYE and UIF.

---

## Input data required

| Input | Used for |
|---|---|
| Per-employee gross remuneration (taxable) | PAYE basis |
| PAYE withheld per employee (per tax tables / directives) | PAYE total |
| Leviable amount (remuneration for SDL purposes) | SDL @ 1% |
| UIF remuneration per employee (capped at R17 712/month) | UIF base |
| Employer reference numbers (PAYE / SDL / UIF) | Declaration header |
| Any voluntary over-deduction / ETI offset | ETI reduction |

---

## Field mapping (EMP201)

```
HEADER
  PAYE reference number   7xxxxxxxxx
  SDL reference number    Lxxxxxxxxx   (if registered)
  UIF reference number    Uxxxxxxxxx
  Period (CCYYMM)         e.g. 202605

LIABILITY
  PAYE        Total PAYE withheld for the month
  SDL         Leviable amount x 1%
  UIF         (Employee 1% + Employer 1%) on UIF remuneration
  ETI         Employment Tax Incentive claimed (reduces PAYE payable)

TOTAL PAYABLE = PAYE + SDL + UIF - ETI

PAYMENT
  PRN (Payment Reference Number)  system-generated, 19 digits
```

---

## Calculation rules

- **PAYE**: per-employee tax from the SARS deduction tables / tax directives, summed for the month.
- **SDL**: 1% of the total leviable amount (broadly, remuneration) — only if annual payroll > R500 000.
- **UIF**: 1% employee + 1% employer = 2% of UIF remuneration, where each employee's monthly remuneration is **capped at R17 712** (so max R177.12 + R177.12 = R354.24 per employee). The employee 1% is withheld; the employer 1% is the employer's own cost.
- **ETI**: where claimed for qualifying employees, the incentive reduces the PAYE amount payable (it does not reduce the PAYE the employee is liable for).
- Total payable = PAYE + SDL + UIF − ETI; quote the system-generated **PRN** when paying so SARS allocates correctly.

---

## Worked example (single month, 12 employees)

```
EMP201 — Monthly Employer Declaration
Employer: Acme Trading (Pty) Ltd
PAYE ref: 7123456789   SDL ref: L123456789   UIF ref: U123456789
Period: 202605 (May 2026)

Total taxable remuneration............. 1 080 000.00
UIF remuneration (capped per employee).   195 432.00

LIABILITY
  PAYE.................................    214 600.00
  SDL  (1 080 000 x 1%)...............     10 800.00
  UIF  (195 432 x 2%).................      3 908.64
  ETI claimed.........................     -4 000.00
  ------------------------------------------------
  TOTAL PAYABLE.......................    225 308.64

Payment Reference Number (PRN): 7123456789M202605xx
Due: on or before 5 June 2026 (7 June 2026 is a Sunday)
```

---

## Validation checklist

- [ ] Period entered as CCYYMM and matches the payroll month
- [ ] PAYE total reconciles to the sum of per-employee deductions
- [ ] SDL = leviable amount x 1% (omitted if annual payroll <= R500 000)
- [ ] UIF = 2% of UIF remuneration with each employee capped at R17 712/month
- [ ] ETI offset applied only for qualifying employees and does not exceed PAYE
- [ ] Total payable = PAYE + SDL + UIF − ETI
- [ ] PRN copied exactly from eFiling onto the payment
- [ ] Filed and paid by the 7th (or preceding business day)

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and SARS eFiling requirements against the current South African Revenue Service specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the EMP501 Reconciliation with IRP5 / IT3(a) Certificates

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `215743ca-c298-4e6b-b9b4-7ab79e5f155e`

Convert annual/interim payroll into the EMP501 reconciliation with IRP5 / IT3(a) tax certificates generated or imported via e@syFile Employer — the structured import plus certificate source codes (e.g. 3601, 4102)

**Full skill instructions — Build the EMP501 Reconciliation with IRP5 / IT3(a) Certificates:**

# Build the EMP501 Reconciliation with IRP5 / IT3(a) Certificates (e@syFile)

## Skill: Convert annual/interim payroll into the EMP501 reconciliation and IRP5/IT3(a) import

**Region:** South Africa
**Category:** Payroll — employer reconciliation & tax certificates
**Does:** Takes the year's payroll and the twelve EMP201 declarations and produces the EMP501 Employer Reconciliation Declaration together with per-employee IRP5 (tax was deducted) and IT3(a) (no/partial tax deducted) certificates, generated in or imported into e@syFile Employer and submitted to SARS.
**System:** e@syFile Employer (EMP501 + IRP5/IT3(a) certificate import)

> e@syFile Employer is SARS's offline desktop application. Certificates can be captured manually or imported from a structured payroll export (a delimited/CSV-style file keyed by certificate source codes). There is no e-invoicing standard here — the deliverable is the reconciliation and the certificate dataset. The EMP501 must balance EMP201 liabilities, payments, and certificate totals.

---

## When this applies

- You are a registered employer reconciling a tax year (1 March – 28/29 Feb).
- **Interim** reconciliation: covers 1 March – 31 August, due in the September–October filing season.
- **Annual** reconciliation: covers the full year to end-February, due in the April–May filing season.
- You must issue IRP5/IT3(a) certificates to employees after the annual reconciliation is accepted.

---

## Input data required

| Input | Used for |
|---|---|
| Per-employee annual remuneration by income type | Source codes (3601, 3605, 3701...) |
| PAYE, UIF, SDL deducted per employee | Deduction codes (4102, 4141, 4142...) |
| Employee identity (ID/passport, tax number, address, bank) | Certificate header |
| Employer reference numbers (PAYE/SDL/UIF) | EMP501 header |
| Monthly EMP201 liabilities and payments (12 months) | EMP501 reconciliation |
| Employment dates, periods worked, pay periods in year | Certificate validation |
| ETI claimed per qualifying employee per month | ETI reconciliation |

---

## Certificate source codes (most common)

```
INCOME (3xxx — "normal" codes; +50 for foreign-sourced variants)
  3601  Income (salary / wages — taxable)
  3605  Annual payment / bonus
  3615  Director's remuneration (private companies)
  3701  Travel allowance
  3801  General fringe benefit
  3810  Medical aid contribution (employer) fringe benefit

DEDUCTIONS / CONTRIBUTIONS (4xxx)
  4001  Pension fund contributions (employee)
  4005  Medical scheme contributions
  4102  PAYE
  4141  UIF contribution (employee + employer)
  4142  SDL contribution
  4116  Medical scheme fees tax credit

GROSS / NET TOTALS
  3696  Gross non-taxable income
  3699  Gross employment income (taxable)
```

---

## Calculation rules

- Each certificate's income source codes must sum to the gross totals (taxable codes = 3699; non-taxable codes = 3696); deduction codes are reported separately.
- The EMP501 must reconcile on three legs that all agree: **certificate totals = EMP201 liabilities declared = payments made to SARS** (PAYE, SDL, UIF separately).
- IRP5 is issued where employees' tax (4102 PAYE) was deducted; **IT3(a)** is issued where no tax was deducted (with a reason code, e.g. earnings below threshold, independent contractor).
- UIF code 4141 reflects the combined employee + employer 1% + 1%; SDL 4142 reflects 1% of leviable amount.
- Certificate numbers must be unique per employer per year; any cancelled/replaced certificate keeps an audit trail.
- A reconciling difference must be R0 (or explained) before e@syFile will allow submission.

---

## Worked example (IRP5 certificate import row, pipe-delimited)

```
# e@syFile structured certificate import — one employee, tax year 2026 (Mar 2025–Feb 2026)
# Header fields then code|value pairs

CertificateType   |IRP5
CertificateNo     |4123456789202612345678
TaxYear           |2026
NatureOfPerson    |A
Surname           |Naidoo
FirstNames        |Priya
IDNumber          |8503125012083
IncomeTaxNumber   |0123456789
PeriodsInYear     |12
PeriodsWorked     |12

# Income / deduction source codes (amount in whole Rand)
3601|480000
3605|40000
3699|520000
4001|24000
4005|21600
4102|96420
4116|4368
4141|4251
4142|5200

# Reconciliation note: certificate 4102 totals across all employees must
# equal the PAYE on the 12 EMP201s and the PAYE paid to SARS.
```

---

## Validation checklist

- [ ] Correct reconciliation selected (interim Mar–Aug vs annual full year)
- [ ] IRP5 used where PAYE deducted; IT3(a) with a reason code where none deducted
- [ ] Income source codes per certificate reconcile to gross income (3699)
- [ ] Certificate PAYE (4102), UIF (4141), SDL (4142) totals tie to the 12 EMP201s
- [ ] EMP501 three-way reconciliation (certificates = liabilities = payments) balances to R0
- [ ] ETI declared on EMP501 matches ETI claimed across the EMP201s
- [ ] Each certificate number unique; identity/tax numbers valid
- [ ] Import accepted in e@syFile and submitted before season deadline

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and SARS eFiling requirements against the current South African Revenue Service specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a FIC Suspicious Transaction Report (goAML XML)

**Type:** Skill  
**Region:** south-africa  
**Skill ID:** `d26af674-587f-4589-bf91-e763c86d5dab`

Convert a suspicious-activity case into a South African FIC goAML STR/SAR XML — reporting entity (rentity_id), reporting person, transactions with t_from/t_to parties and accounts, ZAR amounts, indicators, narrative, and a worked example

**Full skill instructions — Build a FIC Suspicious Transaction Report (goAML XML):**

# Build a FIC Suspicious Transaction Report (goAML XML)

## Skill: Convert a suspicious-activity case into a South African FIC goAML STR/SAR XML

**Region:** South Africa
**Category:** AML — FIC suspicious & unusual transaction reporting (goAML)
**Does:** Takes a flagged case and produces a **Financial Intelligence Centre (FIC)** report as **goAML XML** — a Suspicious Transaction/Activity Report (**STR/SAR**) or related regulatory report — for submission through the FIC's **goAML** registration and reporting portal under the FIC Act.
**Standard:** Financial Intelligence Centre Act 38 of 2001 (FIC Act) · FIC goAML schema (UNODC goAML) · FIC registration & reporting guidance

> Accountable and reporting institutions must file **STRs/SARs** (and other reports such as CTR/CTRA cash-threshold reports) to the **FIC** via **goAML**. The XML follows the UNODC **goAML** schema: a `report` envelope with the **reporting entity** (`rentity_id`), the **reporting person**, one or more `transaction` blocks (with `t_from`/`t_to` parties and accounts) or activity, the **indicators**, and the **reason** narrative. The FIC's accepted schema version and code lists are **versioned** — confirm the **current FIC goAML schema, report codes and indicator lists** before generating.

---

## When this applies

- Accountable/reporting institutions registered with the FIC (banks, attorneys, estate agents, dealers, etc.).
- Suspicious or unusual transactions/activity (STR/SAR), and threshold/cash reports where applicable.
- Submission within the statutory period after the suspicion is formed.

---

## Input data required

| Group | Fields |
|---|---|
| Report | reporting entity id (`rentity_id`), report code (STR/SAR/…), submission date, FIC reference (if a correction) |
| Reporting person | name, role, contact at the institution |
| Transaction(s) | transaction number, date, amount (local ZAR), `t_from` / `t_to` parties & accounts, funds type/channel |
| Subject(s) | person/entity details: name, DOB/registration, ID/passport, address, nationality |
| Indicators | the suspicion indicator code(s) |
| Reason | free-text narrative explaining the grounds for suspicion |

If a required element (rentity_id, transaction amount, a subject identifier) is missing, **ask** — do not fabricate identifiers or amounts.

---

## Conversion procedure

1. **Read the source** — case file / transaction list (CSV/JSON/pasted).
2. **Choose the report code** — STR/SAR vs another report type.
3. **Model the transaction(s)** — `t_from`/`t_to` with party and account sub-objects; amounts in ZAR.
4. **Add subjects & indicators** — persons/entities and the suspicion indicator code(s).
5. **Write the reason** — a clear narrative of the grounds for suspicion.
6. **Emit the goAML XML** and **validate** against the FIC schema before portal upload.

---

## Source → goAML field map (representative)

| From the source | → goAML element |
|---|---|
| Reporting entity id | `report/rentity_id` |
| Report code | `report/report_code` |
| Submission date | `report/submission_date` |
| Transaction number | `transaction/transactionnumber` |
| Transaction date | `transaction/date_transaction` |
| Amount (ZAR) | `transaction/amount_local` |
| Originator party/account | `transaction/t_from` |
| Beneficiary party/account | `transaction/t_to` |
| Suspicion indicator | `report/.../indicators` |
| Narrative | `report/reason` |

---

## Structure (goAML XML)

```
report
├── rentity_id / rentity_branch / submission_code / report_code / submission_date
├── reporting_person      (the institution's reporting officer)
├── transaction (1..n)
│   ├── transactionnumber / date_transaction / amount_local
│   ├── t_from / t_from_my_client   (party + account)
│   └── t_to   / t_to_my_client     (party + account)
├── indicators
└── reason                (narrative)
```

---

## Code tables (illustrative — confirm the FIC code lists)

### Report codes

| Code | Meaning |
|---|---|
| `STR` | Suspicious Transaction Report |
| `SAR` | Suspicious Activity Report |
| `CTR` | Cash Threshold Report |

### Funds type (illustrative)

| Code | Meaning |
|---|---|
| `K` | Cash |
| `L` | Electronic transfer |

---

## Calculation rules

- **`amount_local`** in ZAR with two decimals; the sum of transaction amounts is the reported value.
- Each transaction has a consistent `t_from`/`t_to` (party + account); "my client" variants where the institution's own customer is involved.
- Dates ISO `YYYY-MM-DD`; identifiers carried verbatim.

---

## Worked example (STR — end-to-end)

### Input — case

```
Reporting entity 7001 (Example Bank), officer Thabo Mokoena (Compliance Officer); report submitted 2026-02-10 09:00.
Transaction TX-55120 on 2026-02-09 14:22 at Johannesburg, ZAR 245,000.00:
  from: account 62012345678 (client J. Dlamini) → to: account MU000999888 at Foreign Bank, country MU, electronic transfer
Subject: Jabu Dlamini, DOB 1985-03-12, ID 8503125012083, nationality ZA.
Indicator: rapid pass-through inconsistent with profile. Reason: layering of unexplained funds.
```

### Output — goAML XML (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<report xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <rentity_id>7001</rentity_id>
  <submission_code>E</submission_code>
  <report_code>STR</report_code>
  <submission_date>2026-02-10T09:00:00</submission_date>
  <reporting_person>
    <first_name>Thabo</first_name>
    <last_name>Mokoena</last_name>
    <title>Compliance Officer</title>
  </reporting_person>
  <transaction>
    <transactionnumber>TX-55120</transactionnumber>
    <transaction_location>Johannesburg</transaction_location>
    <date_transaction>2026-02-09T14:22:00</date_transaction>
    <transmode_code>L</transmode_code>
    <amount_local>245000.00</amount_local>
    <t_from_my_client>
      <from_funds_code>L</from_funds_code>
      <from_account>
        <institution_name>Example Bank</institution_name>
        <account>62012345678</account>
        <signatory>
          <t_person>
            <first_name>Jabu</first_name>
            <last_name>Dlamini</last_name>
            <birthdate>1985-03-12</birthdate>
            <ssn>8503125012083</ssn>
            <nationality1>ZA</nationality1>
          </t_person>
        </signatory>
      </from_account>
    </t_from_my_client>
    <t_to>
      <to_funds_code>L</to_funds_code>
      <to_account>
        <institution_name>Foreign Bank</institution_name>
        <account>MU000999888</account>
        <country>MU</country>
      </to_account>
    </t_to>
  </transaction>
  <reason>Rapid pass-through of unexplained funds inconsistent with the client's profile; suspected layering.</reason>
</report>
```

Normalisation shown: `amount_local` in ZAR with two decimals; the customer side modelled as `t_from_my_client` (the bank's own client) and the foreign side as `t_to` with `country=MU`; ID carried in `ssn`; report code `STR`.

---

## Validation checklist

- [ ] **Current FIC goAML schema**, report codes and indicator lists used
- [ ] `rentity_id` and reporting person present; report code correct (STR/SAR/CTR)
- [ ] Each transaction has consistent `t_from`/`t_to` parties and accounts; **amounts in ZAR**
- [ ] Subject identifiers (ID/passport, DOB, nationality) present
- [ ] Indicator code(s) set; **reason narrative** explains the grounds for suspicion
- [ ] XML well-formed and **validates against the FIC goAML schema** before portal upload

---

*Last updated: 2026-09-27 — the FIC goAML schema version, report codes and indicator lists are updated by the Financial Intelligence Centre; confirm the current schema, codes and reporting obligations against FIC guidance before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the End-to-End Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
