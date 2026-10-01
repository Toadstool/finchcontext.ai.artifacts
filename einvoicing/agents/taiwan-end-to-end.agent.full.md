# Agent: Taiwan End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Taiwan: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Taiwan  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `458bd971-a062-5b1f-983e-ed7bced48946`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Taiwan End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Taiwan eGUI Uniform Invoice (MIG 4.0); Build a Taiwan Personal Tax-Optimization Plan (JSON); Build the Business Tax Return (Form 401); Build the Labor & Health Insurance Contribution File; Build a Taiwan Withholding Tax Statement.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Taiwan eGUI Uniform Invoice (MIG 4.0)

**Type:** Skill  
**Region:** taiwan  
**Skill ID:** `8a853d4a-1c44-45ce-bd4b-1692a7ab7664`

Convert invoice data into a Taiwan electronic Government Uniform Invoice (eGUI) MIG XML — C0401 B2B / B2C, seller-buyer 統一編號, MOF track numbers, line items, 5% business tax and totals for the e-Invoice platform

**Full skill instructions — Build a Taiwan eGUI Uniform Invoice (MIG 4.0):**

# Build a Taiwan eGUI Uniform Invoice (MIG 4.0)

## Skill: Convert invoice data into a Taiwan electronic Government Uniform Invoice (eGUI / 電子發票) XML

**Region:** Taiwan (臺灣)
**Category:** E-invoicing — electronic Government Uniform Invoice (統一發票) via the MOF e-Invoice Platform
**Does:** Takes invoice data and produces an **eGUI** MIG XML message — B2B (`C0401` Invoice) or B2C — with the seller/buyer 統一編號 (BAN), invoice track/number, line items, 5% business tax and the totals required for upload to the **Ministry of Finance e-Invoice Integrated Service Platform** (財政部電子發票整合服務平台).
**Standard:** MOF Message Implementation Guideline (MIG 4.0) electronic uniform invoice; turnover taxed at the 5% business tax (營業稅) rate.

> Taiwan's uniform invoice is **government-controlled**: numbers come from MOF-assigned **track codes** (字軌) issued bimonthly, and B2C invoices carry the consumer lottery. B2B invoices (`C0401`) must be **uploaded within 48 hours**; B2C within 7 days. Amounts are in **TWD (integers — no cents)**. Tax type drives the calculation: 1 = taxable (5%), 2 = zero-rated, 3 = exempt. Never invent a BAN or track number.

---

## When this applies

- A Taiwan business issues a **uniform invoice** for a sale and must transmit it electronically as an eGUI (mandatory for most VAT-registered businesses).
- B2B (`C0401`) — buyer has a 統一編號 (8-digit BAN); B2C — to a consumer, optionally with a carrier (載具) or donated to charity.
- Business tax is filed **bimonthly** on Form 401 by the 15th of the following odd month; the eGUI data feeds that return.
- Excluded: small businesses taxed at 1%/0.1% under the special scheme (not 5%); these still issue invoices but compute tax differently.

---

## Conversion procedure

1. **Read the source.** Accept invoice data as CSV/JSON/PDF (seller BAN, buyer BAN or carrier, date, line items with qty/unit price, tax type). OCR scanned invoices first.
2. **Pick the message type.** `C0401` for B2B; B2C invoice with carrier/lottery handling otherwise.
3. **Assign the invoice number.** Use the MOF-issued track (字軌, 2 letters) + 8 digits for the current period; never fabricate.
4. **Build line items.** Per line: description, quantity, unit price, amount, and tax type (1/2/3).
5. **Compute tax.** For tax type 1, `SalesAmount × 5%` = `TaxAmount`; `TotalAmount = SalesAmount + TaxAmount`. Decide tax-inclusive vs exclusive per the seller's convention.
6. **Emit the MIG XML.** Build the `Invoice` element with `Main` (header), `Details` (lines) and `Amount` (totals) per MIG 4.0.
7. **Validate.** Run the checklist; confirm totals and the BAN check digit.

---

## Source → MIG field map

| From the source | → MIG element | Note |
|---|---|---|
| Invoice track + number | `Main/InvoiceNumber` | 2 letters + 8 digits, MOF-assigned |
| Invoice date | `Main/InvoiceDate` | YYYY-MM-DD (or ROC era per profile) |
| Seller BAN | `Main/Seller/Identifier` | 8-digit 統一編號 |
| Buyer BAN (B2B) | `Main/Buyer/Identifier` | 8 digits; `0000000000` for B2C |
| Carrier (B2C) | `Main/CarrierType` / `CarrierId` | Mobile barcode / certificate carrier |
| Line description/qty/price | `Details/ProductItem/*` | One per line |
| Tax type | `Amount/TaxType` | 1 taxable / 2 zero / 3 exempt |
| Net of all lines | `Amount/SalesAmount` | Sum of taxable lines |
| 5% business tax | `Amount/TaxAmount` | SalesAmount × 0.05 |
| Grand total | `Amount/TotalAmount` | SalesAmount + TaxAmount |

---

## Code tables

### Tax type

| Code | Meaning | Rate |
|---|---|---|
| 1 | 應稅 Taxable | 5% |
| 2 | 零稅率 Zero-rated | 0% (exports) |
| 3 | 免稅 Exempt | — |

### Message / invoice type

| Type | Use |
|---|---|
| `C0401` | B2B invoice issue |
| `C0501` | B2B allowance (credit note) |
| B2C invoice | Consumer sale (carrier or printed) |

---

## Calculation rules

- **Business tax** = `SalesAmount × 5%`, rounded to whole TWD. e.g. 5% × 100,000 = 5,000.
- **TotalAmount** = SalesAmount + TaxAmount (tax-exclusive) or equals SalesAmount (tax-inclusive, with tax backed out).
- **Tax-inclusive back-out**: `SalesAmount = round(Total ÷ 1.05)`, `TaxAmount = Total − SalesAmount`.
- **All amounts are integers** — Taiwan uniform invoices carry no decimals.
- **Zero-rated (type 2)** exports carry `TaxAmount = 0` and feed a refund position in Form 401.
- **BAN check**: the 8-digit 統一編號 has a checksum; validate before issuing.

---

## Worked example (end-to-end)

A B2B sale by seller BAN **12345675** to buyer BAN **53212539**, one line, tax-exclusive:

| Line | Qty | Unit price | Amount |
|---|---|---|---|
| 顧問服務 (consulting) | 1 | 100,000 | 100,000 |

Tax = 100,000 × 5% = **5,000**; Total = **105,000**.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:GEINV:eInvoiceMessage:C0401:4.0">
  <Main>
    <InvoiceNumber>AB10000001</InvoiceNumber>
    <InvoiceDate>2026-03-15</InvoiceDate>
    <Seller><Identifier>12345675</Identifier><Name>範例股份有限公司</Name></Seller>
    <Buyer><Identifier>53212539</Identifier><Name>客戶股份有限公司</Name></Buyer>
  </Main>
  <Details>
    <ProductItem>
      <Description>顧問服務</Description>
      <Quantity>1</Quantity>
      <UnitPrice>100000</UnitPrice>
      <Amount>100000</Amount>
    </ProductItem>
  </Details>
  <Amount>
    <SalesAmount>100000</SalesAmount>
    <TaxType>1</TaxType>
    <TaxRate>0.05</TaxRate>
    <TaxAmount>5000</TaxAmount>
    <TotalAmount>105000</TotalAmount>
  </Amount>
</Invoice>
```

Normalisations shown: tax recomputed (5% × 100,000 = 5,000); TotalAmount = 105,000; amounts kept as integers; tax type 1 (taxable). The invoice number uses a MOF-assigned track.

---

## Validation checklist

- [ ] Message type matches the transaction (B2B `C0401` vs B2C); nothing invented (no fabricated BAN or track number)
- [ ] Seller/buyer 統一編號 are 8 digits and pass the checksum; B2C uses the placeholder buyer id
- [ ] Invoice number uses a valid MOF-issued track (字軌) for the current period
- [ ] Each line has description, quantity, unit price and amount; line sum = SalesAmount
- [ ] Tax type set correctly (1/2/3); 5% applied only to type 1
- [ ] TaxAmount = SalesAmount × 5%; TotalAmount = SalesAmount + TaxAmount; all integers
- [ ] B2C carrier / lottery / donation handled where applicable
- [ ] Uploaded within the platform deadline (B2B 48h, B2C 7 days); data ties to the Form 401 bimonthly return
- [ ] XML well-formed and namespaces correct

---

*Last updated: 2026-06-24 — verify the current MOF MIG version, message types, the 5% business-tax rate and e-Invoice platform upload rules against the active Ministry of Finance specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Taiwan Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** taiwan  
**Skill ID:** `ea80fa57-7712-47c6-aca6-806c6ad0d159`

Convert a Taiwan taxpayer's income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers with their statutory basis, estimated saving, eligibility and deadline.

**Full skill instructions — Build a Taiwan Personal Tax-Optimization Plan (JSON):**

# Build a Taiwan Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Taiwan taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Taiwan
**Category:** Tax optimization / planning (綜合所得稅 individual income tax)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Income Tax Act 所得稅法), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Taiwan brackets, the standard/itemised deductions and the exemption amounts are set yearly by the MOF — every figure is a template the AI must re-confirm. Residency (≥183 days) decides whether the progressive resident rates or the flat non-resident withholding applies. Never invent a threshold; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Days of physical presence in Taiwan | Resident (≥183) progressive vs non-resident flat withholding |
| Marital status, dependants, ages | Exemptions and dependant deductions |
| Income type (salary, professional, rental, dividends, overseas) & amount | Drives the bracket and levers |
| Standard vs itemised deduction candidates (mortgage interest, insurance, donations, medical, tuition) | Picks the larger deduction |
| Labor/National pension & voluntary pension contributions | Special deductions |
| Overseas income (≥ NTD 1m) | Basic Income (AMT) exposure |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume residency days or income type.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `itemised_vs_standard` — pick the larger deduction | Income Tax Act art. 17 | Higher deduction lowers taxable income | Itemise only if total > standard deduction |
| `mortgage_interest` — self-use house loan interest | art. 17 | Deduct interest (less savings-interest special deduction) | One self-use residence; annual cap |
| `insurance_premiums` — life/health insurance | art. 17 | Deduct premiums per insured person | Per-person cap; NHI premiums separate |
| `voluntary_pension` — voluntary labor pension | Labor Pension Act | Exclude up to 6% of wages from taxable income | Employee voluntary contribution |
| `donations` — charitable donations | art. 17 | Deduct gifts to approved bodies | % of gross income cap; unlimited for some public donations |
| `dependant_exemptions` — relatives | art. 17 | Exemption per qualifying dependant | Support test; extra for ≥70 |
| `tuition_preschool_longterm` — special deductions | art. 17 | College tuition, preschool, long-term care special deductions | Per-child/per-person caps; phase-outs |
| `amt_review` — Basic Income management | Income Basic Tax Act | Manage overseas income/insurance to limit AMT | Overseas income ≥ NTD 1m threshold |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residency days, household, income type & amount, deduction candidates, overseas income, goals.
2. **Fix residency first** — non-residents face flat withholding and most levers do not apply.
3. **Choose standard vs itemised** — compute both; keep the larger.
4. **Screen each lever** — run its eligibility test; drop non-applicable.
5. **Estimate the saving** — `saving = deductible × marginal_rate`, capped.
6. **Rank** — by estimated saving × fit, then complexity.
7. **Emit the plan** — JSON per the worked example.
8. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Residency (days present → resident / non-resident) | `taxpayer.residency_status` |
| Marginal rate | `taxpayer.marginal_rate_pct` |
| Goal | `taxpayer.goal` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_twd` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Deduction levers**: `saving = deductible_amount × marginal_rate`, capped at the statutory limit; itemised total must beat the standard deduction to be worthwhile.
- **Voluntary pension**: contributions up to 6% of monthly wage are excluded from taxable income — `saving = excluded × marginal_rate`.
- **AMT**: compare regular tax with Basic Income tax (overseas income + certain insurance + items above the exemption); manage timing to stay under.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_twd`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Resident in Taiwan all year, married, two children in college, salary NTD
2,000,000, pays a self-use home mortgage and life-insurance premiums, donates
NTD 50,000 to an approved charity. Goal: lower this year's income tax.
```

### Output — Taiwan tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "TW",
  "currency": "TWD",
  "taxpayer": {
    "residency_status": "resident",
    "marginal_rate_pct": 20,
    "goal": "reduce_income_tax"
  },
  "recommendations": [
    {
      "lever": "itemised_vs_standard",
      "title": "Itemise deductions instead of the standard deduction",
      "legal_basis": "Income Tax Act art. 17",
      "estimated_saving_twd": 24000,
      "assumptions": "Mortgage interest + insurance + donations exceed the standard deduction; difference taxed at ~20%",
      "eligibility": "conditional: confirm itemised total beats the current standard deduction",
      "action": "Compile receipts and elect itemised deductions in the May return",
      "deadline": "2027-05-31",
      "confidence": "medium"
    },
    {
      "lever": "tuition_preschool_longterm",
      "title": "Claim the college tuition special deduction",
      "legal_basis": "Income Tax Act art. 17",
      "estimated_saving_twd": 10000,
      "assumptions": "Two dependants in college, each within the per-child tuition cap, at ~20%",
      "eligibility": "eligible: two qualifying college dependants",
      "action": "Attach tuition receipts for each child to the return",
      "deadline": "2027-05-31",
      "confidence": "high"
    },
    {
      "lever": "voluntary_pension",
      "title": "Make voluntary labor-pension contributions",
      "legal_basis": "Labor Pension Act",
      "estimated_saving_twd": 24000,
      "assumptions": "Up to 6% of wages excluded from taxable income at ~20%",
      "eligibility": "eligible: employee able to elect voluntary contributions",
      "action": "Elect a voluntary contribution rate with the employer",
      "deadline": "2026-12-31",
      "confidence": "medium"
    }
  ],
  "summary": {
    "total_estimated_saving_twd": 58000,
    "regime_note": "Standard vs itemised is mutually exclusive — claim whichever is larger; special deductions stack on top",
    "disclaimer": "Estimates only. Re-confirm all brackets, deduction caps and exemption amounts for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: residency normalised (`resident`); TWD amounts are integers; standard vs itemised surfaced as mutually exclusive.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_twd,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_twd, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_twd`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Residency (≥183 days) fixed first; non-resident flat withholding handled separately
- [ ] Standard vs itemised computed both ways; the larger kept and treated as mutually exclusive
- [ ] Special deductions (tuition, preschool, long-term care) checked against per-person caps and phase-outs
- [ ] AMT/Basic Income exposure reviewed where overseas income is material
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_twd` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Taiwan Income Tax Act brackets, deduction caps and exemption amounts before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Business Tax Return (Form 401)

**Type:** Skill  
**Region:** taiwan  
**Skill ID:** `6d256108-3011-4495-ab65-34f80f9db0e3`

Convert sales and purchases into the Taiwan Form 401 business-tax return — taxable/zero-rated/exempt sales, 5% output tax, deductible input tax and tax payable — for MOF e-Filing

**Full skill instructions — Build the Business Tax Return (Form 401):**

# Build the Business Tax Return (Form 401)

## Skill: Convert sales and purchases into the Taiwan Form 401 business-tax dataset

**Region:** Taiwan
**Category:** VAT — Business Tax Return Form 401 (營業稅 401 申報書, MOF)
**Does:** Takes a bi-monthly period's sales (output) and purchases (input) with their GUI/e-invoice data and produces the **Form 401** business-tax return dataset — taxable/zero-rated/exempt sales, output tax, deductible input tax, and tax payable or refundable — ready to e-File with the **Ministry of Finance**.
**Standard:** Taiwan MOF Business Tax Return Form 401 (general VAT taxpayers)

> The AI computes the return boxes from your data; it does **not** file. File and pay by the **15th** of the month following each **two-month** period (Jan–Feb, Mar–Apr, …) through the MOF e-Filing system. Output and input figures should reconcile to the uniform invoices (GUI / eGUI) issued and received. Validate before filing.

---

## When this applies

- A Taiwan general business-tax taxpayer filing the bi-monthly Form 401.
- Use it to split sales by tax treatment, compute output tax at 5%, claim deductible input tax, and derive tax payable/credit.
- Not for the eGUI uniform invoice itself (see `einvoicing/skills/build-egui-uniform-invoice.md`).

---

## Conversion procedure

1. **Read the source.** Accept CSV/JSON sales and purchase ledgers (with GUI categories). Identify the two-month period and the business's tax ID (統一編號).
2. **Classify sales** — taxable (with/without GUI), zero-rated (exports), exempt — net amounts.
3. **Compute output tax** = taxable sales × 5%.
4. **Classify input** — deductible (with valid GUI) vs non-deductible; compute deductible input tax.
5. **Compute tax payable** = output tax − deductible input tax (− prior credit); if negative, a refundable credit.
6. **Emit** the box dataset.
7. **Validate** with the checklist.

---

## Source → Form 401 box map

| From the source | → Box |
|---|---|
| Business tax ID (統一編號) | `business.taxId` |
| Period (two months) | `period` |
| Taxable sales (net) | `sales.taxable` |
| Zero-rated sales | `sales.zeroRated` |
| Exempt sales | `sales.exempt` |
| — computed — | `outputTax` |
| Deductible purchases (net) | `purchases.deductible` |
| — computed — | `inputTax`, `taxPayable` / `refundCredit` |

---

## Worked example (end-to-end)

### Input — sales/purchase ledger (CSV)

```
category,net
sales_taxable,2000000
sales_zero,500000
purchases_deductible,1200000
```

### After computation (intermediate)

```json
{
  "business": { "taxId": "12345675" },
  "period": "2026-03_04",
  "sales": { "taxable": 2000000, "zeroRated": 500000, "exempt": 0 },
  "outputTax": 100000,
  "purchases": { "deductible": 1200000 },
  "inputTax": 60000,
  "taxPayable": 40000
}
```

### Output — Form 401 dataset

The intermediate is the return payload, keyed into the MOF e-Filing Form 401 boxes.

*Normalisation notes:* output tax = 2,000,000 × 5% = **100,000**; input tax = 1,200,000 × 5% = **60,000**; tax payable = 100,000 − 60,000 = **40,000**. Zero-rated exports carry 0% output but support input-tax refunds.

---

## Document structure

```
Form 401
├── business (taxId 統一編號)
├── period (two-month)
├── sales { taxable, zeroRated, exempt }
├── outputTax (taxable × 5%)
├── purchases { deductible }
├── inputTax
└── taxPayable / refundCredit
```

---

## Code tables

### Sales classification

| Class | Treatment |
|---|---|
| Taxable | Output tax at 5% |
| Zero-rated | 0% (exports); input tax recoverable |
| Exempt | No output tax; input tax not recoverable |

---

## Calculation rules

- **Output tax** = taxable sales × 5%.
- **Input tax** = deductible purchases × 5% (only with a valid GUI).
- **Tax payable** = output tax − deductible input tax − brought-forward credit; if negative, carry forward / claim refund.
- Recompute every box; reconcile sales/purchases to the GUI records. Never copy a printed total.

---

## Validation checklist

- [ ] Two-month period and business tax ID present
- [ ] Sales split taxable / zero-rated / exempt (net)
- [ ] Output tax recomputed at 5%
- [ ] Input tax claimed only on deductible purchases with valid GUI
- [ ] Tax payable / refundable recomputed, including brought-forward credit
- [ ] Figures reconcile to issued/received uniform invoices; filed by the 15th

*Last updated: 2026-09-27 — verify the Form 401 box layout, the 5% rate and GUI deduction rules against the Taiwan MOF eTax portal before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the Labor & Health Insurance Contribution File

**Type:** Skill  
**Region:** taiwan  
**Skill ID:** `a668b571-9b54-40f6-910f-7c78fed1708d`

Convert payroll into the Taiwan labor insurance, labor pension (6%) and NHI contribution dataset — graded insured salary and the employee/employer/government shares

**Full skill instructions — Build the Labor & Health Insurance Contribution File:**

# Build the Labor & Health Insurance Contribution File

## Skill: Convert payroll into the Taiwan labor/health insurance contribution dataset

**Region:** Taiwan
**Category:** Payroll — Labor Insurance, Labor Pension & National Health Insurance (勞保/勞退/健保)
**Does:** Takes a month's payroll and produces the **labor insurance, labor pension and National Health Insurance** contribution dataset — per-employee insured salary (graded), and the employee/employer/government shares — ready to file with the **Bureau of Labor Insurance** and the **NHI Administration**.
**Standard:** Taiwan Labor Insurance, Labor Pension (6%) and NHI graded-salary contribution tables

> The AI computes the contributions from the insured salary grade and the published rates; it does **not** file. Contributions are based on the **insured-salary grade table** (not raw pay) and split between employee, employer and government in statutory proportions. Verify the current grade table and rates (labor-insurance rate, NHI rate, the 6% pension) before relying on the figures.

---

## When this applies

- A Taiwan employer computing monthly labor insurance, labor pension and NHI contributions for insured employees.
- Use it to map each employee's pay to the insured-salary grade and compute the three programs' shares.
- Not for withholding tax (see `payroll/skills/build-withholding-tax-statement.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON payroll register. Identify the month and the employer's insured unit numbers.
2. **Grade the salary.** Map each employee's monthly pay to the **insured-salary grade** (the next grade ≥ actual pay, capped at the ceiling).
3. **Compute labor insurance** — graded salary × LI rate, split employee 20% / employer 70% / government 10% (ordinary-risk proportions).
4. **Compute labor pension** — graded salary × 6%, paid by the employer (plus any voluntary employee 6%).
5. **Compute NHI** — graded salary × NHI rate, split employee 30% / employer 60% / government 10%; the employee share × (1 + the employee's dependants, max 3), the employer and government shares × (1 + the NHIA's published average number of dependants).
6. **Emit** the per-employee dataset and the unit totals.
7. **Validate** with the checklist.

---

## Source → contribution field map

| From the source | → Field |
|---|---|
| Employer insured-unit number | `employer.unitNo` |
| Month | `period` (`YYYY-MM`) |
| Employee ID | `employees[].id` |
| Monthly pay | `employees[].pay` |
| — computed — | `employees[].gradedSalary` |
| — computed — | `laborInsurance`, `laborPension`, `nhi` (each with shares) |

---

## Worked example (end-to-end)

### Input — payroll register (CSV)

```
id,pay,dependants
A123456789,48000,1
B987654321,30000,0
```

### After extraction + normalization (intermediate)

```json
{
  "employer": { "unitNo": "L123456789" },
  "period": "2026-03",
  "rates": { "laborInsurance": 0.12, "nhi": 0.0517, "nhiAvgDependants": 0.56, "pension": 0.06 },
  "employees": [
    {
      "id": "A123456789",
      "pay": 48000.00,
      "gradedSalary": 48200.00,
      "laborInsurance": { "total": 5784.00, "employee": 1156.80, "employer": 4048.80, "government": 578.40 },
      "laborPension": { "employer": 2892.00 },
      "nhi": { "total": 4216.36, "employee": 1495.16, "employer": 2332.46, "government": 388.74 }
    }
  ],
  "totals": { "note": "summed across all employees per program" }
}
```

### Output — labor/health insurance dataset

The intermediate is the contribution payload, keyed into (or uploaded to) the Bureau of Labor Insurance and NHI systems. Each employee carries the three programs' shares.

*Normalisation notes:* pay 48,000 maps to graded salary **48,200** (next grade); LI = 48,200 × 12% split 20/70/10; pension = 48,200 × 6% (employer); NHI employee = 48,200 × 5.17% × 30% × (1 + 1 dependant); employer = 48,200 × 5.17% × 60% × (1 + 0.56) and government = 48,200 × 5.17% × 10% × (1 + 0.56), where 0.56 is an illustrative average number of dependants (use the NHIA's current published figure). Confirm exact rates/grades.

---

## Document structure

```
Insurance contribution
├── employer (unitNo)
├── period (YYYY-MM)
├── rates { laborInsurance, nhi, nhiAvgDependants, pension }
├── employees[]
│   ├── id, pay, gradedSalary
│   ├── laborInsurance { total, employee, employer, government }
│   ├── laborPension { employer (+ voluntary employee) }
│   └── nhi { total, employee, employer, government }
└── totals
```

---

## Code tables

### Contribution split (ordinary risk)

| Program | Employee | Employer | Government |
|---|---|---|---|
| Labor insurance | 20% | 70% | 10% |
| NHI | 30% | 60% | 10% |
| Labor pension (6%) | — (voluntary +6%) | 100% | — |

---

## Calculation rules

- **Graded salary** = the insured-salary grade ≥ actual pay (capped at the program ceiling).
- **Labor insurance** = graded salary × LI rate, split 20/70/10.
- **Labor pension** = graded salary × 6% (employer); optional employee voluntary 6%.
- **NHI** = graded salary × NHI rate × share (30/60/10): the employee share × (1 + number of dependants, capped at 3); the employer and government shares × (1 + the NHIA's published average number of dependants), not the employee's actual dependants.
- Recompute every share from the grade table and current rates; never copy a printed contribution.

---

## Validation checklist

- [ ] Month and employer insured-unit numbers present
- [ ] Each employee's pay mapped to the correct insured-salary grade (and ceiling)
- [ ] Labor insurance split 20/70/10 at the current rate
- [ ] Labor pension 6% (employer) computed; voluntary employee 6% where elected
- [ ] NHI split 30/60/10; employee share × (1 + actual dependants, max 3), employer/government shares × (1 + published average dependants)
- [ ] Unit totals reconcile to per-employee figures; filed with BLI and NHIA

*Last updated: 2026-09-27 — verify the insured-salary grade table, labor-insurance and NHI rates and the contribution splits against the Bureau of Labor Insurance and NHI Administration before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build a Taiwan Withholding Tax Statement

**Type:** Skill  
**Region:** taiwan  
**Skill ID:** `e15da176-644d-452d-ade4-785bb8f1b257`

Convert payroll/payment data into a Taiwan withholding tax statement (各類所得扣繳憑單) — income category codes, resident vs non-resident rates, salary withholding tables or 5% flat, and the monthly remittance

**Full skill instructions — Build a Taiwan Withholding Tax Statement:**

# Build a Taiwan Withholding Tax Statement (各類所得扣繳憑單)

## Skill: Convert payroll/payment data into a Taiwan withholding tax statement and remittance dataset

**Region:** Taiwan (臺灣)
**Category:** Payroll / withholding — Withholding & Non-Withholding Tax Statement (各類所得扣繳暨免扣繳憑單) for the Ministry of Finance
**Does:** Takes a period's payroll or payment register and produces the **withholding tax statement** dataset — payer/recipient ID, income category code, gross amount, tax withheld and the net — together with the monthly remittance and the annual consolidated filing for the **National Taxation Bureau**.
**Standard:** MOF withholding system (扣繳); income classified by category code (50 salary, 9B professional, 5A rental, etc.); withholding rates by category and residency.

> Taiwan withholding is **category-driven**: salary (code 50) uses the withholding tables or a flat rate; professional fees (9A/9B), rental (5A), interest (5) and dividends (54) each have their own rate, and **non-resident** recipients face higher flat rates (commonly 18%/20%/21%). Tax withheld is **remitted by the 10th** of the following month; statements are filed by **end of January**. Amounts are integer **TWD**. Validate the recipient's ID/uniform number.

---

## When this applies

- A Taiwan withholder (employer or payer) withholds tax on salaries and other income and issues the **withholding statement** to recipients and the tax bureau.
- Monthly remittance is due by the **10th**; the annual statement filing (申報) is due by **31 January** (extended for online filing).
- Non-resident payments are withheld at point of payment and remitted within **10 days**.
- Excluded: payments below the withholding threshold (still reported as non-withholding 免扣繳 where required); labor/health insurance premiums are separate from tax withholding.

---

## Conversion procedure

1. **Read the source.** Accept a payroll/payment register as CSV/JSON (recipient ID/BAN, income category, gross, residency, withholding). OCR scanned registers first.
2. **Classify each payment** to an income category code (50, 9A/9B, 5A, 5, 54, …).
3. **Determine residency** — resident vs non-resident sets the rate basis (tables/flat vs non-resident flat rate).
4. **Compute the withholding** per category and residency; salary may use the withholding tables or the 5% flat election.
5. **Net the payment** = gross − tax withheld (− supplementary NHI premium where applicable).
6. **Build the statement records** — one per recipient per category — plus the remittance total.
7. **Validate.** Run the checklist; confirm recipient IDs and category rates.

---

## Source → statement field map

| From the source | → Field | Meaning |
|---|---|---|
| Withholder BAN | `WithholderId` | 8-digit 統一編號 |
| Recipient ID / BAN | `RecipientId` | National ID or uniform number |
| Income category | `IncomeCategory` | 50 / 9B / 5A / 5 / 54 … |
| Gross amount | `GrossAmount` | 給付總額 |
| Tax withheld | `TaxWithheld` | 扣繳稅額 |
| Supplementary NHI (if any) | `NHISupplement` | 二代健保補充保費 |
| Net paid | `NetAmount` | 實付金額 |
| Period | `Period` | Payment month / tax year |

---

## Code tables

### Income category codes (examples)

| Code | Income type | Typical resident basis |
|---|---|---|
| 50 | Salary (薪資) | Withholding tables or 5% flat election |
| 9A | Professional practice income | Per schedule |
| 9B | Professional fees / commissions | ~10% |
| 5A | Rental (租賃) | ~10% |
| 5 | Interest (利息) | ~10% |
| 54 | Dividends (股利) | Per rules |

### Residency

| Status | Basis |
|---|---|
| Resident (≥183 days) | Tables / category resident rate |
| Non-resident | Higher flat rate (e.g. 18% salary, 20% most income) — verify current |

---

## Calculation rules

- **Salary (code 50)**: withhold per the MOF withholding tables for the marital/dependant bracket, **or** the 5% flat rate where elected; non-residents at the non-resident flat rate.
- **Other categories**: `tax = gross × category_rate` (resident or non-resident).
- **Supplementary NHI**: the second-generation NHI premium applies to certain income above the threshold — separate from income-tax withholding.
- **Net** = gross − tax withheld − NHI supplement.
- All amounts integer TWD; remit the withheld total by the 10th of the next month; never copy a printed figure — recompute per recipient.

---

## Worked example (end-to-end)

**範例公司** (BAN 12345675) pays a resident employee salary and a resident contractor a professional fee, March 2026:

| Recipient | Category | Gross TWD | Rate | Tax TWD | Net TWD |
|---|---|---|---|---|---|
| Employee (code 50, 5% election) | 50 | 80,000 | 5% | 4,000 | 76,000 |
| Contractor (code 9B) | 9B | 50,000 | 10% | 5,000 | 45,000 |

Remittance for the month = 4,000 + 5,000 = **TWD 9,000**.

```json
{
  "withholderId": "12345675",
  "period": "2026-03",
  "currency": "TWD",
  "statements": [
    { "recipientId": "A123456789", "category": "50", "gross": 80000, "rate": 0.05, "tax": 4000, "net": 76000 },
    { "recipientId": "B223456788", "category": "9B", "gross": 50000, "rate": 0.10, "tax": 5000, "net": 45000 }
  ],
  "remittanceTotal": 9000
}
```

Normalisations shown: salary withheld at the 5% flat election; professional fee at the category rate; net = gross − tax; remittance = sum of withheld tax. Rates are illustrative — confirm the current category/residency rates.

---

## Validation checklist

- [ ] Each payment classified to a valid income category code; nothing invented (no guessed BAN/ID)
- [ ] Residency determined; resident vs non-resident rate basis applied
- [ ] Salary withheld via the tables or the elected 5% flat; other categories at the category rate
- [ ] Supplementary NHI premium handled where the threshold is met (separate from income tax)
- [ ] Net = gross − tax withheld − NHI supplement; amounts integer TWD
- [ ] Monthly remittance total = sum of tax withheld; due by the 10th
- [ ] Annual statements filed by 31 January; recipient IDs validated

---

*Last updated: 2026-06-24 — verify the current MOF withholding categories, resident/non-resident rates, the salary withholding tables and second-generation NHI thresholds against the active National Taxation Bureau specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the End-to-End Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
