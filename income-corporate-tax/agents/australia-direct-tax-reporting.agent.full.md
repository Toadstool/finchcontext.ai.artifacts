# Agent: Australia Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Australia: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Australia  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 3  
**Agent ID:** `750a8a66-b30e-5115-8db1-f65b5c21b9a8`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Australia Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Business Activity Statement (BAS); Build the FBT Return (Fringe Benefits Tax); Build a Taxable Payments Annual Report (TPAR).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Business Activity Statement (BAS)

**Type:** Skill  
**Region:** australia  
**Skill ID:** `24a85680-7552-410b-baed-8a131636e846`

Convert accounting data into the Business Activity Statement lodged with the ATO via SBR — GST (G1/1A/1B), PAYG withholding (W1/W2) and PAYG instalments (T7) labels and the net amount payable or refundable

**Full skill instructions — Build Business Activity Statement (BAS):**

# Build Business Activity Statement (BAS)

## Skill: Convert accounting data into the Business Activity Statement lodged with the ATO

**Region:** Australia
**Category:** Tax — Business Activity Statement (BAS) / GST
**Does:** Takes ordinary accounting data (sales, purchases, wages) and produces the labelled Business Activity Statement (BAS) lodged with the ATO through Standard Business Reporting (SBR) — GST (G1, 1A, 1B), PAYG withholding (W1, W2), PAYG instalments (T7), and the resulting net amount payable to or refundable from the ATO.
**System:** ATO Business Activity Statement via SBR

> The BAS reports tax obligations for a period (monthly or quarterly). Which labels appear depends on the entity's registrations and reporting method — a small business on the GST instalment or simplified method will show fewer labels. Validate label codes and the active period against the current ATO BAS instructions before lodging.

---

## When this applies

- An entity is registered for GST and/or has PAYG withholding or PAYG instalment obligations.
- A BAS is due for the reporting period (typically quarterly for small business; monthly for larger turnover or voluntary monthly).
- You need to convert ledger totals into the ATO label values and compute the single net amount.

---

## Input data required

| Input | BAS label |
|---|---|
| Total sales (GST-inclusive) | G1 |
| GST on sales (GST collected) | 1A |
| GST on purchases (input tax credits) | 1B |
| Total salary, wages and other payments | W1 |
| Amounts withheld from W1 payments (PAYG withholding) | W2 |
| PAYG income tax instalment | T7 (or instalment-rate path 5A/5B) |
| Reporting period, ABN, document ID / period | Header |

If reporting GST on the **full reporting method**, also report exports (G2), other GST-free sales (G3), input-taxed sales (G4) and capital/non-capital purchase splits (G10/G11) as required. Many small businesses use the **simpler BAS** (GST option) reporting only G1, 1A and 1B.

---

## Label mapping and net amount

```
GST section
  G1   Total sales (GST inclusive)
  1A   GST on sales (GST you owe the ATO)
  1B   GST on purchases (credits you claim)

PAYG withholding section
  W1   Total salary, wages and other payments
  W2   Amount withheld from W1
  W4   Amount withheld where no ABN quoted (if any)
  W3   Other amounts withheld (if any)
  4    Total PAYG withholding = W2 + W4 + W3

PAYG income tax instalment
  T7   Instalment amount (instalment-amount method)  [or  T1 × T2/T3 rate method → 5A]

Summary
  8A   Amounts owed to the ATO  = 1A + 4 + 5A (+ others)
  8B   Amounts the ATO owes you = 1B + 5B (+ credits)
  9    Net amount = 8A − 8B   (payable if positive, refund if negative)
```

---

## Calculation rules

- Standard **GST rate is 10%**. For a GST-inclusive sale total, GST component = total ÷ 11. Net (ex-GST) value = total × 10 ÷ 11.
- **1A** = GST collected on taxable sales; **1B** = GST credits on creditable purchases (input tax credits). Exclude GST-free and input-taxed amounts from the GST in 1A/1B.
- **W2** is the PAYG amount withheld from wages (reconciles to STP withholding for the period); **4** = W2 + W4 + W3.
- **T7** is the pre-printed/agreed PAYG instalment under the instalment-amount method; under the rate method instead report instalment income (T1) × rate → 5A.
- **8A** (owed to ATO) = 1A + 4 + 5A; **8B** (ATO owes you) = 1B + 5B.
- **Net amount (9)** = 8A − 8B. Positive = pay the ATO; negative = refund. Whole-dollar reporting (cents dropped) per ATO rules.

---

## Worked example (quarterly, simpler BAS GST + PAYGW + instalment)

```text
Australian Business Number : 53 004 085 616
Period                     : 2026Q2  (1 Apr 2026 – 30 Jun 2026)
Document / lodgment method : SBR (Online services / SBR-enabled software)

GST
  G1  Total sales (GST inc)                          220,000
  1A  GST on sales                                     20,000   (220,000 / 11)
  1B  GST on purchases                                  6,500

PAYG withholding
  W1  Total salary, wages and other payments           90,000
  W2  Amount withheld from W1                           18,000
  4   Total PAYG withholding (W2)                       18,000

PAYG instalment
  T7  PAYG income tax instalment                         4,000
  5A  Instalment (amount method)                         4,000

Summary
  8A  Amounts owed to the ATO  (1A + 4 + 5A)            42,000
  8B  ATO owes you             (1B)                       6,500
  9   Net amount (8A - 8B)                              35,500   PAYABLE
```

The SBR channel transports these label values as the BAS message; the labels (G1, 1A, 1B, W1, W2, T7, 5A, 8A, 8B, 9) are the ATO field codes the figures map to.

---

## Validation checklist

- [ ] ABN and correct reporting period set; labels match the entity's registrations and reporting method
- [ ] G1 is GST-inclusive total sales; 1A = G1 ÷ 11 for fully-taxable sales (GST-free/input-taxed excluded)
- [ ] 1B claims only GST credits on creditable purchases
- [ ] W2 reconciles to PAYG withholding reported via STP for the period; 4 = W2 + W4 + W3
- [ ] PAYG instalment reported under the correct method (T7/5A amount method or T1×rate → 5A)
- [ ] 8A = 1A + 4 + 5A; 8B = 1B + 5B
- [ ] Net amount 9 = 8A − 8B, sign correct (payable vs refund), whole dollars
- [ ] Lodged via SBR by the period due date

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and ATO/portal requirements against the current Australian Taxation Office specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the FBT Return (Fringe Benefits Tax)

**Type:** Skill  
**Region:** australia  
**Skill ID:** `c1637a53-20ea-4ea1-bc34-4737350104ff`

Convert benefit registers into the ATO FBT return — statutory valuations, Type 1/Type 2 gross-up, tax payable, and per-employee RFBA amounts for Single Touch Payroll

**Full skill instructions — Build the FBT Return (Fringe Benefits Tax):**

# Build the FBT Return (Fringe Benefits Tax)

## Skill: Convert benefit registers into the ATO FBT annual return dataset

**Region:** Australia
**Category:** Tax — Fringe Benefits Tax return, ATO (lodged via tax agent PLS/SBR or paper)
**Does:** Takes the employer's benefit registers for the FBT year (cars, loans, expense payments, entertainment, car parking, LAFHA, residual benefits) and produces the **FBT return** item-by-item dataset — taxable values by category, Type 1/Type 2 gross-up split, fringe benefits taxable amount, and tax payable — plus the per-employee **reportable fringe benefits amounts (RFBA)** that must flow to Single Touch Payroll.
**Schema version:** ATO FBT return (annual form; PLS/SBR lodgment); FBT year ending 31 March

> FBT runs on its **own year (1 April – 31 March)** and its own arithmetic: taxable values are grossed up by **Type 1** (employer entitled to GST credits on the benefit) or **Type 2** factors, and taxed at the top-rate-equivalent FBT rate. The gross-up factors and rate move with the top marginal rate — take the current year's numbers from the ATO before computing. The return reconciles to payroll: employees whose individual fringe benefits total exceeds the RFBA threshold get a Type-2-grossed amount reported through STP (see `payroll/skills/build-stp-pay-event.md`).

---

## When this applies

- Every employer that provided fringe benefits during the FBT year: company cars, low-interest loans, paid personal expenses, housing/LAFHA, meal entertainment, car parking, property or residual benefits.
- Lodgment/payment: **21 May** self-lodgers, **25 June** via tax agent (electronic) — confirm the current schedule; quarterly instalments via BAS where the prior-year liability exceeded the threshold.

---

## Conversion procedure

1. **Read the source.** Accept benefit registers (CSV/JSON per category), payroll extracts, novated-lease schedules, or pasted summaries. Expect per benefit: employee, category, dates held/provided, base value, days available, employee contributions, GST-creditable flag.
2. **Extract employer data:** ABN, name, whether any rebatable/exempt employer status applies (caps differ — ask if the entity is a charity/PBI).
3. **Compute taxable value per benefit** by category rule (see *Calculation rules*): e.g. car statutory formula = base value × 20% × (days available ÷ 365) − employee contributions.
4. **Split Type 1 vs Type 2:** Type 1 where the provider was entitled to a GST input tax credit on providing the benefit; Type 2 otherwise (GST-free/input-taxed items like loans).
5. **Gross up and total:** Type 1 total × the Type 1 factor + Type 2 total × the Type 2 factor = **fringe benefits taxable amount**; × FBT rate = tax payable; subtract instalments credited.
6. **Compute per-employee RFBA:** each employee's individual (un-grossed) total; if it exceeds the threshold (> $2,000), RFBA = total × Type 2 factor, reported via STP for the income year ending 30 June.
7. **Normalize:** whole dollars where the form asks; dates `DD/MM/YYYY`; category letters per the form items.
8. **Emit the dataset** per *Document structure*; the agent lodges via PLS; run the checklist.

---

## Source → FBT return field map

| From the source | → Return item |
|---|---|
| Employer ABN / name | Header items |
| Number of employees receiving benefits | Item counts |
| Taxable value by category | Item 23 — category rows (A cars … with counts, gross taxable value, employee contributions, taxable value) |
| Type 1 aggregate (GST-creditable) | Item 14A |
| Type 2 aggregate | Item 14B |
| Fringe benefits taxable amount | Item 15 (= 14A × T1 factor + 14B × T2 factor) |
| Tax payable | Item 16 (= 15 × FBT rate) |
| Instalments credited | Item 18 |
| Balance payable / refundable | Item 20 |
| Per-employee RFBA | STP finalisation (not on the return) |

---

## Worked example (end-to-end)

### Input — benefit registers (pasted; FBT year ended 31 March 2026)

```
Employer: Harbour Logistics Pty Ltd, ABN 53 004 085 616
Car (statutory): Toyota Kluger, base value 52,000, available 365 days,
  employee (T. Nguyen) contribution 1,000. GST credit claimed on purchase.
Loan benefit: 60,000 interest-free loan to M. Rossi all year;
  benchmark interest rate for the year: 8.77% (verify current).
Meal entertainment (50/50 method): total spend 18,000, GST-creditable.
```

### After extraction + normalization (intermediate)

```json
{
  "employer": {"abn": "53004085616", "name": "Harbour Logistics Pty Ltd"},
  "fbtYear": "2025-04-01/2026-03-31",
  "benefits": [
    {"category": "car_statutory", "employee": "T. Nguyen", "baseValue": 52000,
     "daysAvailable": 365, "contribution": 1000, "taxableValue": 9400.00, "type": 1},
    {"category": "loan", "employee": "M. Rossi", "principal": 60000,
     "benchmarkRate": 0.0877, "actualRate": 0.0, "taxableValue": 5262.00, "type": 2},
    {"category": "meal_entertainment_5050", "spend": 18000,
     "taxableValue": 9000.00, "type": 1}
  ],
  "aggregates": {"type1": 18400.00, "type2": 5262.00},
  "grossUp": {"type1Factor": 2.0802, "type2Factor": 1.8868, "rate": 0.47},
  "computed": {
    "taxableAmount": 48204.02,
    "taxPayable": 22655.89,
    "instalments": 20000.00,
    "balance": 2655.89
  },
  "rfba": [
    {"employee": "T. Nguyen", "individualTotal": 9400.00, "rfba": 17735.92},
    {"employee": "M. Rossi", "individualTotal": 5262.00, "rfba": 9928.34}
  ]
}
```

### Output — FBT return dataset (form items)

```
FBT RETURN — year ended 31 March 2026
Employer: 53 004 085 616  HARBOUR LOGISTICS PTY LTD

Item 23 — details of fringe benefits provided:
  A Cars (statutory formula): 1 benefit · taxable value 9,400
  … Loans: 1 benefit · taxable value 5,262
  … Meal entertainment (50/50): taxable value 9,000

14A Type 1 aggregate amount:        18,400
14B Type 2 aggregate amount:         5,262
15  Fringe benefits taxable amount: 48,204  (= 18,400 × 2.0802 + 5,262 × 1.8868)
16  Amount of tax payable:          22,656  (= 15 × 47%)
18  Instalments credited:           20,000
20  Balance payable:                 2,656

STP: RFBA T. Nguyen 17,735 · M. Rossi 9,928 (Type 2 gross-up, > $2,000 threshold)
```

Computations shown: car = 52,000 × 20% × 365/365 − 1,000 = **9,400**; loan = 60,000 × (8.77% − 0%) = **5,262**; 50/50 meal entertainment = 18,000 ÷ 2 = **9,000**. Factors/rate are the illustrative current values — always refresh them from the ATO for the FBT year being lodged.

---

## Document structure

```
FBT return
├── Employer details (ABN, name, agent)
├── Item 23   category detail rows (counts, gross value, contributions, taxable value)
├── Item 14A/14B  Type 1 / Type 2 aggregates
├── Item 15   fringe benefits taxable amount (grossed up)
├── Item 16   tax payable · 17 rebate (rebatable employers)
├── Item 18–20 instalments and balance
└── STP side-channel: per-employee RFBA for the payment summary/income statement
```

---

## Code tables

### Benefit categories (item 23 rows)

| Category | Valuation |
|---|---|
| Cars — statutory formula | base value × 20% × availability − contributions |
| Cars — operating cost | costs × private-use % − contributions |
| Loans | principal × (benchmark − actual rate) |
| Expense payments | amount reimbursed/paid − otherwise-deductible |
| Housing / LAFHA | statutory valuations per type |
| Meal entertainment | actual, 50/50, or register method |
| Car parking | daily rate methods × spaces × days |
| Property / residual | market value rules |

### Gross-up factors & rate: Type 1 and Type 2 factors and the 47% rate follow the top marginal rate + Medicare levy — verify the year's values.

---

## Calculation rules

- **Taxable value** per benefit by its statutory method, minus employee contributions (which must also appear as income of the employer where paid in cash).
- **Type split:** GST-creditable → Type 1; GST-free/input-taxed → Type 2.
- **Item 15** = T1 aggregate × T1 factor + T2 aggregate × T2 factor (round per form rules); **Item 16** = Item 15 × FBT rate.
- **RFBA:** per employee, un-grossed total > $2,000 → report total × **Type 2** factor (always Type 2, regardless of the benefit's own type); excluded benefits (e.g. car parking under the exclusion, pooled cars) stay out of RFBA even though taxed.
- Reconcile: Σ category taxable values = T1 + T2 aggregates; Σ per-employee totals + non-attributable benefits = the same aggregates.

---

## Validation checklist

- [ ] FBT year (1 Apr–31 Mar) applied to availability/day counts; current year's factors and rate fetched, not assumed
- [ ] Each benefit valued by the correct statutory method; employee contributions netted with evidence
- [ ] Type 1/Type 2 split follows GST-creditability of each benefit
- [ ] Item 15/16 recomputed from the aggregates; instalments reconciled to BAS credits
- [ ] RFBA computed per employee at the Type 2 factor, threshold applied, exclusions respected, and handed to STP finalisation
- [ ] Exempt/rebatable employer caps handled where applicable (asked, not assumed)
- [ ] Lodged by the current 21 May / agent deadline

---

*Last updated: 2026-09-27 — verify the year's gross-up factors, FBT rate, benchmark interest rate, RFBA threshold, and lodgment dates against the current ATO publications.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a Taxable Payments Annual Report (TPAR)

**Type:** Skill  
**Region:** australia  
**Skill ID:** `b1bff7c0-48a2-46af-a122-ee718c607cbd`

Convert contractor payment data into the Taxable Payments Annual Report lodged with the ATO — one payee record per contractor with ABN, gross amount paid (incl. GST), GST component and any no-ABN tax withheld — for TPRS-covered industries by 28 August

**Full skill instructions — Build a Taxable Payments Annual Report (TPAR):**

# Build a Taxable Payments Annual Report (TPAR)

## Skill: Convert contractor payment data into the ATO TPAR

**Region:** Australia
**Category:** Tax — Taxable Payments Reporting System (TPRS)
**Does:** Takes a business's payments to contractors and produces the **Taxable Payments Annual Report (TPAR)** lodged with the **ATO** — one payee record per contractor with the gross amount paid, GST, and any tax withheld where no ABN was quoted.
**System:** ATO — Taxable Payments Reporting System (TPRS); lodged online or via the TPAR electronic (SBR) file

> Businesses in **building & construction, cleaning, courier, road freight, IT, and security/investigation/surveillance** services that pay contractors must lodge a TPAR by **28 August** each year. The report identifies each payee (ABN, name, address) and the total payments. Confirm the current TPAR file specification / online form before generating.

---

## When this applies

- You operate in a TPRS-covered industry and paid contractors/subcontractors for relevant services during the financial year (1 July – 30 June).
- Annual lodgment due **28 August**.

---

## Input data required

| Group | Fields |
|---|---|
| Payer | ABN, branch, name, address, contact, financial year |
| Per payee (contractor) | **ABN**, name, address; **gross amount paid** (incl. GST), **GST** component, **tax withheld** (where no ABN) |
| Totals | total gross paid, total GST, total tax withheld |

---

## Structure (TPAR)

```
TPAR
├── Payer (ABN, Name, Address, FinancialYear)
├── PayeeRecord ...
│   ├── ABN / Name / Address
│   ├── GrossAmountPaid (including GST)
│   ├── GSTAmount
│   └── TaxWithheld (no-ABN withholding, if any)
└── Totals (TotalGross, TotalGST, TotalTaxWithheld)
```

---

## Calculation rules

- **Gross amount paid** is the total paid to the payee for the year **including GST** (cash basis — amounts actually paid).
- **GST component** is the GST included in those payments.
- Where a payee did **not quote an ABN**, **no-ABN withholding** (top marginal rate) should have been withheld — report `TaxWithheld`.
- One consolidated record per payee for the year; payer totals must equal the sum of payee records.

---

## Worked example (one payee, outline)

```
Payer ABN: 53004085616   FY: 2025-26
Payee: BuildRight Contracting   ABN: 12325678901
  GrossAmountPaid (incl GST): 55000.00
  GSTAmount:                   5000.00
  TaxWithheld:                 0.00
Totals: Gross 55000.00 | GST 5000.00 | Withheld 0.00
```

---

## Validation checklist

- [ ] Payer ABN, name and financial year correct; covered industry confirmed
- [ ] One record per payee with **ABN**, name, address
- [ ] Gross paid (incl. GST), GST component, and any no-ABN tax withheld per payee
- [ ] Payer totals = sum of payee records
- [ ] File matches the current ATO TPAR specification; lodged by 28 August

---

*Last updated: 2026-09-27 — confirm the active TPAR file specification, covered industries, and lodgment rules against the current Australian Taxation Office specifications before use.*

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
