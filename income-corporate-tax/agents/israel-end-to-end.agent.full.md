# Agent: Israel End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Israel: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Israel  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `3ea35d95-6356-5bd2-9f40-c4ea0d476ac9`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Israel End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build an Israel Personal Tax-Optimization Plan (JSON); Build the Israeli VAT Return & PCN874 File; Build the Israeli Employer Payroll Report (Form 102); Build the Form 126 Payroll Reconciliation; Build the Uniform Format File (BKMVDATA).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an Israel Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** israel  
**Skill ID:** `de31ed94-25da-4478-b7c7-a436d7eff5f9`

Convert an Israeli taxpayer's income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers with their statutory basis, estimated saving, eligibility and deadline.

**Full skill instructions — Build an Israel Personal Tax-Optimization Plan (JSON):**

# Build an Israel Personal Tax-Optimization Plan (JSON)

## Skill: Convert an Israeli taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Israel
**Category:** Tax optimization / planning (income tax — מס הכנסה)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Income Tax Ordinance — פקודת מס הכנסה), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Israel taxes income progressively (plus a surtax — *mas yesef* — on very high income), gives **credit points (nekudot zikui)**, and incentivises pension/training-fund saving. The bracket thresholds, credit-point value, pension/keren-hishtalmut caps and the *oleh chadash* (new-immigrant) exemption window change — every figure is a template the AI must re-confirm. Never invent a threshold; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Residency & new-immigrant/returning-resident status | The 10-year oleh chadash foreign-income exemption |
| Marital status, children, special circumstances | Credit points (nekudot zikui) |
| Income type (employment, self-employed, capital, rental, foreign) & amount | Brackets, surtax, levers |
| Pension & provident contributions (employee/self-employed) | Pension credits/deductions |
| Keren hishtalmut (training fund) contributions | Tax-advantaged medium-term saving |
| Severance / capital gains / withdrawals planned | Spreading (pris) and exemptions |
| Donations to recognised charities (s. 46) | Tax credit |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume residency or income type.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `pension_credit` — pension contributions | Ordinance ss. 45A, 47 | Credit (35%) and deduction on contributions | Recognised salary caps; employee vs self-employed |
| `keren_hishtalmut` — training fund | Ordinance | Tax-advantaged saving; exempt growth | Deposit caps; self-employed deductible portion |
| `credit_points` — nekudot zikui | Ordinance ss. 34–40 | Direct credit per point (residents, children, etc.) | Family/working-parent points; do not double-claim |
| `oleh_exemption` — new immigrant / returning resident | Ordinance s. 14 | 10-year exemption on most foreign income | Within the exemption window; status proven |
| `donations_46` — charitable donations | Ordinance s. 46 | 35% credit above the floor, up to a ceiling | Recognised (s.46) institution; min/max thresholds |
| `severance_spreading` — pris/peturin | Ordinance s. 8 | Spread severance/lump sums over years | Tax Authority approval |
| `capital_gains_planning` — disposal timing | Ordinance Part E | Manage the year of realisation / exemptions | Real vs inflationary gain; inflation linkage |
| `study_disabled_credits` — special credits | Ordinance | Academic degree / disability credits | Documented eligibility window |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residency/oleh status, household, income type & amount, pension/training-fund contributions, donations, goals.
2. **Fix residency & oleh status first** — the s.14 exemption can dominate for recent immigrants.
3. **Count credit points** — residents get base points; working parents and others add more; never double-claim.
4. **Screen each lever** — run its eligibility test; drop non-applicable.
5. **Estimate the saving** — deductions at the marginal rate; credits at the fixed credit rate or per-point value.
6. **Rank** — by estimated saving × fit, then complexity.
7. **Emit the plan** — JSON per the worked example.
8. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Calculation rules

- **Deduction levers** (self-employed pension, training-fund deductible portion): `saving = deductible × marginal_rate`, capped at the recognised-income ceiling.
- **Credit levers** (pension s.45A, donations s.46): `saving = eligible_base × 35%`, within floor/ceiling.
- **Credit points**: `saving = points × annual_point_value` (a direct reduction of tax).
- **Oleh exemption**: `saving = exempt_foreign_income × marginal_rate` for the years within the window.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_ils`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Resident employee in Tel Aviv, married with two young children, salary ILS
400,000, contributes the employee minimum to pension but nothing to a training
fund, donates ILS 5,000 to a recognised charity. Goal: lower this year's tax.
```

### Output — Israel tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "IL",
  "currency": "ILS",
  "taxpayer": {
    "residency_status": "resident",
    "marginal_rate_pct": 35,
    "goal": "reduce_current_year_tax"
  },
  "recommendations": [
    {
      "lever": "keren_hishtalmut",
      "title": "Open and fund a keren hishtalmut (training fund)",
      "legal_basis": "Income Tax Ordinance",
      "estimated_saving_ils": 6000,
      "assumptions": "Deposits within the cap give tax-advantaged, exempt growth; employer matching where available",
      "eligibility": "conditional: employer scheme or self-funded within the deposit cap",
      "action": "Arrange a training-fund deposit with the employer or provider",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "credit_points",
      "title": "Claim all family credit points",
      "legal_basis": "Income Tax Ordinance ss. 34–40",
      "estimated_saving_ils": 5000,
      "assumptions": "Working-parent points for two young children at the annual point value",
      "eligibility": "eligible: resident parent of young children; ensure not double-claimed with spouse",
      "action": "Update the Form 101 with the employer to apply the points",
      "deadline": "2026-12-31",
      "confidence": "high"
    },
    {
      "lever": "donations_46",
      "title": "Claim the section 46 donation credit",
      "legal_basis": "Income Tax Ordinance s. 46",
      "estimated_saving_ils": 1750,
      "assumptions": "35% credit on ILS 5,000 above the floor, to a recognised institution",
      "eligibility": "eligible: recognised s.46 charity, receipts kept",
      "action": "Submit receipts with the annual filing / through the employer",
      "deadline": "2027-04-30",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_ils": 12750,
    "regime_note": "Credit points and section 46 are credits at fixed rates; the training fund gives exempt growth as well as a deposit benefit",
    "disclaimer": "Estimates only. Re-confirm brackets, the credit-point value and pension/training-fund caps for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: residency normalised (`resident`); ILS amounts are integers; credit points and s.46 treated as fixed-rate credits, not marginal-rate deductions.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_ils,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_ils, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_ils`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Residency & oleh/returning-resident status fixed first; s.14 exemption considered within its window
- [ ] Credit points counted correctly and not double-claimed across spouses
- [ ] Pension (s.45A) and donations (s.46) treated as fixed-rate credits; deductions at the marginal rate
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_ils` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Income Tax Ordinance brackets, credit-point value and pension/training-fund caps before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Israeli VAT Return & PCN874 File

**Type:** Skill  
**Region:** israel  
**Skill ID:** `feab7ce1-fdf9-4ec7-9f03-d8007048e1dd`

Convert a VAT ledger into the Israeli periodic VAT return totals and the PCN874 detailed transaction file for Shaam — output tax, equipment vs other input tax, net VAT, and PCN874 control reconciliation at the period's rate

**Full skill instructions — Build the Israeli VAT Return & PCN874 File:**

# Build the Israeli VAT Return & PCN874 File

## Skill: Convert a VAT ledger into the Israeli periodic VAT return and the PCN874 detailed file

**Region:** Israel (ישראל)
**Category:** VAT — Ma'am (מע"מ) periodic return + PCN874 (קובץ PCN874) via Shaam / the Tax Authority
**Does:** Takes a period VAT ledger (sales and inputs) and produces both the **periodic VAT return** totals (output tax, input tax on assets vs other, net payable/refund) **and** the **PCN874** fixed-width detail file that itemises transactions for the Israel Tax Authority (רשות המסים) via the Shaam interface.
**Standard:** Israel Tax Authority Ma'am periodic report + the **PCN874** record format; standard VAT rate **18%** (confirm — moved from 17% to 18% on 1 Jan 2025).

> Israel requires **two** things each period: the summary return **and** the **PCN874** structured file of individual transactions (sales, inputs, and a special record for each large/itemised invoice). VAT is filed **monthly** (turnover above the threshold) or **bi-monthly**, due by the **15th** of the following month. Input VAT splits into **inputs on equipment/assets (תשומות ציוד)** vs **other inputs (תשומות אחרות)**. Amounts are in **ILS (₪)**; PCN874 amounts are integer shekels.

---

## When this applies

- A VAT-registered *osek murshe* files the periodic Ma'am return and uploads the PCN874 file for the period.
- Due by the **15th** of the month after the reporting period (monthly or bi-monthly per turnover).
- An *osek patur* (small dealer below the exemption threshold) does **not** charge VAT or file a periodic return (annual declaration only) — excluded here.
- Excluded: zero-rated specifics (tourism, exports) keep input recovery; exempt financial/non-profit institutions follow separate reporting.

---

## Conversion procedure

1. **Read the source.** Accept a VAT ledger as CSV/JSON (date, invoice no., counterparty VAT id, base, VAT, type) or a trial-balance extract. OCR scanned ledgers first.
2. **Classify each line** into: domestic sales (output VAT), zero-rated sales, input VAT on equipment, input VAT on other, and imports.
3. **Aggregate the return totals.** Output tax, input tax (equipment + other), net = output − input (payable) or input − output (refund).
4. **Build PCN874 records.** A header (`O`) with the dealer id and period; transaction records (sales `S`, inputs `T`, etc. per the spec) for itemised invoices; a closing/summary record. Use the current record-type letters and field offsets from the Tax Authority spec.
5. **Reconcile** the PCN874 record totals to the periodic return totals — they must match exactly.
6. **Emit both outputs.** The return totals (JSON) and the fixed-width PCN874 text.
7. **Validate.** Run the checklist; confirm counterparty VAT ids and the summary record.

---

## Source → VAT return line map

| From the source | → Return line | Meaning |
|---|---|---|
| Domestic taxable sales (base) | עסקאות חייבות | Taxable transactions base |
| Output VAT on sales | מע"מ עסקאות | Output tax |
| Zero-rated sales (exports, etc.) | עסקאות אפס | Zero-rated base |
| Input VAT on equipment/assets | תשומות ציוד | Input tax on fixed assets |
| Input VAT on other inputs | תשומות אחרות | Input tax on other purchases |
| Net payable (output − input > 0) | סכום לתשלום | VAT to pay |
| Net refund (input − output > 0) | סכום להחזר | VAT to refund |

---

## PCN874 record shape (illustrative — use the current spec)

| Record | Letter | Carries |
|---|---|---|
| Header | `O` | Dealer VAT id, period (YYYYMM), totals control |
| Sales — itemised | `S` | Customer VAT id, invoice date/no., base, VAT |
| Inputs — itemised | `T` | Supplier VAT id, invoice date/no., base, VAT |
| Summary / footer | `X` | Record counts and total amounts for control |

Each record is a **fixed-width line**; field positions and the exact letters are defined by the Tax Authority PCN874 specification and must be taken from the current version.

---

## Code tables

### Rate

| Rate | % | Applies to |
|---|---|---|
| Standard | 18 | Most goods and services (17% before 2025-01-01 — verify the period's rate) |
| Zero | 0 | Exports, tourism services, certain goods |
| Exempt | — | Certain financial, rentals (residential), non-profits |

### Filing

| Item | Value |
|---|---|
| Period | Monthly or bi-monthly (by turnover) |
| Due | 15th of the following month |
| Channel | Shaam / Tax Authority online (return + PCN874 upload) |

---

## Calculation rules

- **Output tax** = taxable base × standard rate (18% from 2025), in ILS. Confirm the rate for the **period being filed** (17% for periods before 2025-01-01).
- **Input tax** = sum of VAT on valid tax invoices, split into **equipment** (תשומות ציוד) and **other** (תשומות אחרות); exclude non-deductible inputs (private use, certain vehicles).
- **Net VAT** = output tax − (equipment input + other input). Positive = pay; negative = refund.
- **PCN874 totals must equal** the periodic return totals — the summary record is a control check.
- Amounts in **integer shekels** for PCN874; never copy a printed total — recompute from the ledger.

---

## Worked example (end-to-end)

**Osek LADugma Ltd.**, VAT id **512345679**, period 03/2026 (rate 18%):

| Item | Base ILS | VAT ILS |
|---|---|---|
| Domestic taxable sales | 1,000,000 | 180,000 |
| Exports (zero-rated) | 200,000 | 0 |
| Inputs — equipment | 100,000 | 18,000 |
| Inputs — other | 300,000 | 54,000 |

Net VAT = 180,000 − (18,000 + 54,000) = **₪108,000 to pay**.

```json
{
  "vatId": "512345679",
  "period": "2026-03",
  "currency": "ILS",
  "rate_pct": 18,
  "return": {
    "taxable_sales_base": 1000000,
    "output_tax": 180000,
    "zero_rated_base": 200000,
    "input_tax_equipment": 18000,
    "input_tax_other": 54000,
    "net_payable": 108000
  },
  "pcn874_control": { "records": 5, "total_output": 180000, "total_input": 72000 }
}
```

Normalisations shown: output tax recomputed (18% × 1,000,000 = 180,000) using the period's rate; input split into equipment vs other; net = output − total input = 108,000; PCN874 control totals tie to the return.

---

## Validation checklist

- [ ] All ledger lines classified; nothing invented (no guessed VAT id or amounts)
- [ ] The **rate for the period** confirmed (18% from 2025-01-01; 17% before)
- [ ] Output tax recomputed on the taxable base; zero-rated kept separate with input recovery
- [ ] Input VAT split into equipment vs other; non-deductible inputs excluded
- [ ] Net VAT = output − total input; sign correct (pay vs refund)
- [ ] PCN874 records built with current record letters/offsets; summary record totals tie to the return
- [ ] Counterparty VAT ids present on itemised records; amounts integer shekels
- [ ] Filed and uploaded via Shaam by the 15th of the following month; figures validated before submission

---

*Last updated: 2026-09-27 — verify the current Israeli VAT rate, the PCN874 record specification, equipment/other input rules and Shaam submission requirements against the active Israel Tax Authority specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Israeli Employer Payroll Report (Form 102)

**Type:** Skill  
**Region:** israel  
**Skill ID:** `a1ddc055-fec8-4998-9daf-9b8aa86c5d0b`

Convert monthly payroll into the Israeli Form 102 employer report — income tax withheld net of credit points and Bituach Leumi/health across the reduced and full bands, feeding the annual Form 126

**Full skill instructions — Build the Israeli Employer Payroll Report (Form 102):**

# Build the Israeli Employer Payroll Report (Form 102)

## Skill: Convert payroll data into the Israeli monthly employer report (Form 102) and withholding

**Region:** Israel (ישראל)
**Category:** Payroll — monthly employer report Form 102 (טופס 102) for income-tax withholding & National Insurance (Bituach Leumi)
**Does:** Takes a monthly payroll register and produces the **Form 102** consolidated employer report — total wages, income tax withheld (*nikui mas hachnasa*), and **National Insurance + Health tax** (Bituach Leumi) employee and employer portions — plus the per-employee figures that feed the annual **Form 126** reconciliation.
**Standard:** Israel Tax Authority + National Insurance Institute monthly employer report (Form 102); income tax withheld per the tax brackets net of credit points; Bituach Leumi/health tax split into the reduced and full bands at the wage thresholds.

> Israeli payroll runs **two parallel deductions**: progressive **income tax** (reduced by the employee's **credit points / nekudot zikui**) and **Bituach Leumi + health tax**, which has a **reduced rate** up to ~60% of the average wage and a **full rate** above it (to a ceiling). **Form 102** is the monthly summary filed with both authorities; the annual **Form 126** reconciles per employee. Filed and paid by the **15th** of the following month. Amounts are in **ILS (₪)**.

---

## When this applies

- An Israeli employer (a *menakeh* — withholder) files **Form 102 monthly** to the Tax Authority and the National Insurance Institute, with payment by the **15th**.
- The annual **Form 126** lists every employee's cumulative wage, tax and contributions for reconciliation.
- Bituach Leumi applies to employees up to the contribution ceiling, split reduced/full at the threshold.
- Excluded: payments to independent contractors (handled under their own withholding); fully exempt allowances.

---

## Conversion procedure

1. **Read the source.** Accept a payroll register as CSV/JSON (employee teudat zehut, gross salary, credit points, pension/keren hishtalmut, residency). OCR scanned registers first.
2. **Compute income tax** — apply the monthly brackets to taxable salary, then subtract the value of the employee's credit points; account for approved pension/insurance credits.
3. **Compute Bituach Leumi + health tax** — split the wage into the **reduced band** (up to the threshold) and **full band** (above, to the ceiling); apply the employee and employer rates to each band.
4. **Net the pay** = gross − income tax − employee NI/health − pension employee share.
5. **Aggregate Form 102** — total wages, total income tax withheld, total NI (employee + employer).
6. **Record per-employee detail** for the Form 126 reconciliation.
7. **Validate.** Run the checklist; confirm the bands and credit-point values.

---

## Source → Form 102 field map

| From the source | → Field | Meaning |
|---|---|---|
| Employer tax/NI file number | `WithholderId` | תיק ניכויים |
| Number of employees | `EmployeeCount` | מספר עובדים |
| Total wages | `TotalWages` | סך המשכורות |
| Income tax withheld | `IncomeTaxWithheld` | ניכוי מס הכנסה |
| NI + health (employee) | `NIEmployee` | ביטוח לאומי ובריאות (עובד) |
| NI + health (employer) | `NIEmployer` | ביטוח לאומי (מעסיק) |
| Total remittance | `TotalDue` | סך לתשלום |

---

## Code tables

### Bituach Leumi + health bands (verify current rates/thresholds)

| Band | Wage range | Employee | Employer |
|---|---|---|---|
| Reduced | Up to ~60% of average wage | Lower rate | Lower rate |
| Full | Above the threshold to the ceiling | Higher rate | Higher rate |

### Income tax

| Component | Basis |
|---|---|
| Brackets | Progressive on monthly taxable salary |
| Credit points (nekudot zikui) | Reduce tax by the per-point value |
| Pension/insurance credits | s.45A / s.47 relief |

---

## Calculation rules

- **Income tax** = (Σ bracket portions on taxable salary) − (credit points × point value) − pension/insurance credits; not below zero.
- **Bituach Leumi + health** = (reduced-band wage × reduced rate) + (full-band wage × full rate), capped at the contribution ceiling, computed separately for employee and employer.
- **Net pay** = gross − income tax − employee NI/health − employee pension/keren hishtalmut.
- **Form 102 remittance** = total income tax withheld + total NI (employee + employer).
- Per-employee figures must aggregate to Form 102 and tie to the annual Form 126; never copy a printed figure — recompute per employee.

---

## Worked example (end-to-end)

**Osek LADugma Ltd.**, withholding file **931234567**, one employee **teudat zehut 012345674**, monthly gross **ILS 18,000**, 2.25 credit points (illustrative):

| Item | ILS |
|---|---|
| Gross salary | 18,000 |
| Income tax (after credit points) | 2,600 |
| Employee NI + health | 1,300 |
| Net pay | 14,100 |
| Employer NI | 1,000 |

Form 102 remittance = 2,600 + 1,300 + 1,000 = **₪4,900**.

```json
{
  "withholderId": "931234567",
  "period": "2026-03",
  "currency": "ILS",
  "summary": {
    "employeeCount": 1,
    "totalWages": 18000,
    "incomeTaxWithheld": 2600,
    "niEmployee": 1300,
    "niEmployer": 1000,
    "totalDue": 4900
  },
  "employees": [
    { "id": "012345674", "wage": 18000, "incomeTax": 2600, "niEmployee": 1300, "net": 14100 }
  ]
}
```

Normalisations shown: income tax reduced by credit points; NI/health split across the reduced/full bands; net = gross − income tax − employee NI; Form 102 due = tax + employee NI + employer NI. Figures are illustrative — confirm the current brackets, point value and NI bands.

---

## Validation checklist

- [ ] Each employee has a valid teudat zehut; nothing invented
- [ ] Income tax computed on the brackets then reduced by credit points and approved pension/insurance credits (not below zero)
- [ ] Bituach Leumi + health split correctly across the reduced and full bands, capped at the ceiling, for employee and employer
- [ ] Net pay = gross − income tax − employee NI/health − employee pension
- [ ] Form 102 remittance = total income tax + total NI (employee + employer)
- [ ] Per-employee figures aggregate to Form 102 and reconcile to the annual Form 126
- [ ] Filed and paid by the 15th of the following month

---

*Last updated: 2026-09-27 — verify the current Israeli income-tax brackets, credit-point value, Bituach Leumi/health rates, bands and ceiling, and the Form 102/126 requirements against the active Israel Tax Authority / National Insurance Institute specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the Form 126 Payroll Reconciliation

**Type:** Skill  
**Region:** israel  
**Skill ID:** `d69a3efd-e5d8-41b6-94a7-9ff9c986f656`

Convert a year's payroll into the Israeli Form 126 annual withholding reconciliation — per-employee income tax, National Insurance and health tax — reconciled to the monthly Form 102

**Full skill instructions — Build the Form 126 Payroll Reconciliation:**

# Build the Form 126 Annual Payroll Withholding Reconciliation

## Skill: Convert a year's payroll into the Israeli Form 126 dataset

**Region:** Israel
**Category:** Payroll — Form 126 (טופס 126, annual employer withholding reconciliation)
**Does:** Takes a year's payroll and produces the **Form 126** dataset — per-employee gross pay, taxable income, income-tax withheld, National Insurance (Bituach Leumi) and health-tax deductions — reconciling the year's withholding to the monthly **Form 102** filings, ready to submit to the Israel Tax Authority.
**Standard:** Israel Tax Authority Form 126 (annual report of employee wages and withholding)

> The AI assembles the reconciliation from your payroll data; it does **not** file. Form 126 is filed **annually** (and at half-year) through the ITA's electronic upload in the prescribed structured-text layout. The sum of withholding across employees must equal the year's monthly Form 102 payments; a mismatch must be explained before filing.

---

## When this applies

- An Israeli employer reconciling the year's payroll withholding for all employees.
- Use it to build the per-employee annual lines and reconcile them to the Form 102 monthly remittances.
- Not for the monthly Form 102 (see `payroll/skills/build-form-102-employer-report.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON annual payroll register. Identify the tax year and the employer's withholding file number (תיק ניכויים).
2. **Aggregate per employee** — gross pay, taxable income, income tax withheld, National Insurance employee/employer, and health tax.
3. **Aggregate employer totals** by month for the Form 102 reconciliation.
4. **Reconcile** the annual withholding total to the sum of the 12 monthly Form 102 filings.
5. **Emit** the per-employee records and the reconciliation.
6. **Validate** with the checklist.

---

## Source → Form 126 field map

| From the source | → Form 126 field |
|---|---|
| Withholding file number | `employer.fileNumber` |
| Tax year | `year` |
| Employee ID (Teudat Zehut) | `employees[].id` |
| Gross pay | `employees[].gross` |
| Taxable income | `employees[].taxable` |
| Income tax withheld | `employees[].incomeTax` |
| National Insurance (employee) | `employees[].niEmployee` |
| Health tax | `employees[].healthTax` |
| — computed — | annual totals, Form 102 reconciliation |

---

## Worked example (end-to-end)

### Input — annual payroll register (CSV)

```
id,gross,taxable,income_tax,ni_employee,health_tax
012345674,240000,228000,42000,9600,7200
087654323,180000,171000,21000,7200,5400
```

### After extraction + normalization (intermediate)

```json
{
  "employer": { "fileNumber": "934567890" },
  "year": 2025,
  "employees": [
    { "id": "012345674", "gross": 240000.00, "taxable": 228000.00, "incomeTax": 42000.00, "niEmployee": 9600.00, "healthTax": 7200.00 },
    { "id": "087654323", "gross": 180000.00, "taxable": 171000.00, "incomeTax": 21000.00, "niEmployee": 7200.00, "healthTax": 5400.00 }
  ],
  "totals": { "gross": 420000.00, "incomeTax": 63000.00, "niEmployee": 16800.00, "healthTax": 12600.00 },
  "reconciliation": { "form102_income_tax_year": 63000.00, "matches": true }
}
```

### Output — Form 126 dataset

The intermediate is the Form 126 payload, exported in the ITA's structured-text layout and uploaded through the ITA system. Each employee is one record; the totals must tie to the year's Form 102 remittances.

*Normalisation notes:* totals are recomputed by summing employee lines; the annual income-tax total (63,000) must equal the sum of the monthly Form 102 income-tax remittances; identifiers are 9-digit Teudat Zehut.

---

## Document structure

```
Form 126
├── employer (fileNumber)
├── year
├── employees[]
│   ├── id (Teudat Zehut)
│   ├── gross / taxable
│   └── incomeTax / niEmployee / healthTax
├── totals
└── reconciliation (to Form 102)
```

---

## Code tables

### Withholding components

| Component | Meaning |
|---|---|
| `incomeTax` | Income tax withheld (מס הכנסה) |
| `niEmployee` | National Insurance — employee share (ביטוח לאומי) |
| `healthTax` | Health tax (מס בריאות) |

---

## Calculation rules

- **Employer totals** = sum of the per-employee components.
- **Reconciliation:** annual income-tax withheld must equal the sum of the 12 monthly Form 102 income-tax remittances; National Insurance and health tax reconcile likewise.
- Recompute every total from employee lines; flag and explain any variance to Form 102.

---

## Validation checklist

- [ ] Withholding file number and tax year present
- [ ] Each employee aggregated (gross, taxable, income tax, NI, health tax)
- [ ] Employer totals recomputed from employee lines
- [ ] Annual withholding reconciles to the year's Form 102 filings (variance explained)
- [ ] Employee IDs are valid 9-digit Teudat Zehut
- [ ] File built in the prescribed layout and validated before ITA upload

*Last updated: 2026-09-27 — verify the Form 126 record layout, components and the Form 102 reconciliation against the Israel Tax Authority specification before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the Uniform Format File (BKMVDATA)

**Type:** Skill  
**Region:** israel  
**Skill ID:** `64569c59-a2c3-43ee-b5b3-98a3607def2f`

Convert accounting records into the Israel Tax Authority uniform-structure export (מבנה אחיד 1.31) — BKMVDATA records plus the INI index — produced on demand for a tax audit

**Full skill instructions — Build the Uniform Format File (BKMVDATA):**

# Build the Uniform Format File (מבנה אחיד / BKMVDATA)

## Skill: Convert accounting records into the Israeli Tax Authority uniform-structure file

**Region:** Israel
**Category:** Audit & Assurance — Uniform Format File (מבנה אחיד, SHAAM 1.31)
**Does:** Takes a period's accounting records (general ledger, documents, inventory) and produces the **uniform-structure export** — the `BKMVDATA.txt` data file and its `INI.txt` control/index file — that a computerised bookkeeping system must produce on demand for an Israel Tax Authority audit.
**Standard:** Israel Tax Authority "מבנה אחיד" uniform file structure, version 1.31 (SHAAM)

> The AI assembles the record set and the control totals from your data; you must export it from your certified bookkeeping software for an actual audit. The file is produced **on demand** when an ITA inspector requests it (and the structure must always be producible). Record types and field positions are fixed by the specification — validate the byte layout and the `INI.txt` record counts before relying on it.

---

## When this applies

- An Israeli business with computerised bookkeeping that must be able to export its records in the uniform structure for a tax audit.
- Use it to map the ledger, documents and inventory into the fixed record types (A100 opening, C100 documents, D110/D120 document lines, B100 journal entries, M100 inventory, Z900 closing).
- Not for the periodic VAT return / PCN874 (see `indirect-tax-trade/skills/build-vat-return-pcn874.md`) or Form 126.

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON export of the general ledger, sales/purchase documents and inventory. Identify the business file number (מספר תיק) and the period.
2. **Build the header records** — `A000` (INI summary) and `A100` (data opening) with the business identifiers and software registration number.
3. **Emit document records** — `C100` (document header) with `D110`/`D120` lines for each invoice/receipt.
4. **Emit journal records** — `B100` (journal transactions) and `B110` (accounts).
5. **Emit inventory records** — `M100` where applicable.
6. **Close** with `Z900` and compute the **`INI.txt`** record-type counts and totals.
7. **Validate** with the checklist (record counts in INI must equal the data file).

---

## Source → uniform-file record map

| From the source | → Record / field |
|---|---|
| Business file number | `A100` business id |
| Software registration number | `A000` / `A100` software id |
| Each accounting document | `C100` header + `D110`/`D120` lines |
| Each journal entry | `B100` transaction + `B110` account |
| Each inventory item | `M100` |
| Per-type record counts | `INI.txt` summary |

---

## Worked example (end-to-end)

### Input — ledger + documents (CSV)

```
type,doc_no,date,counterparty_id,amount,vat
invoice,1001,2026-03-04,514999999,10000,1800
journal,JE-55,2026-03-04,,10000,
```

### After extraction + normalization (intermediate)

```json
{
  "business": { "fileNumber": "512345679", "softwareReg": "12345678" },
  "period": { "from": "2026-01-01", "to": "2026-03-31" },
  "records": {
    "A100": 1,
    "C100": 1,
    "D110": 1,
    "B100": 1,
    "B110": 1,
    "Z900": 1
  },
  "documents": [
    { "type": "C100", "docNo": "1001", "date": "20260304", "counterparty": "514999999", "amount": 10000.00, "vat": 1800.00 }
  ],
  "ini": { "totalRecords": 6, "byType": { "A100": 1, "C100": 1, "D110": 1, "B100": 1, "B110": 1, "Z900": 1 } }
}
```

### Output — BKMVDATA.txt (fixed-position records, illustrative)

```
A100000000001512345679...20260101
C100000000002512345679...100120260304514999999...
D110000000003...1001...10000...
B100000000004...JE-55...
B110000000005...
Z900000000006512345679...
```

And the matching `INI.txt` records each record-type code with its count and the grand total (here 6).

*Normalisation notes:* dates are `YYYYMMDD`; each record begins with its type code and a running record number; the `INI.txt` per-type counts must equal the number of each record type written to `BKMVDATA.txt`.

---

## Document structure

```
Uniform file (two files)
├── INI.txt   — record-type counts + grand total (the index)
└── BKMVDATA.txt
    ├── A100  data opening (business + period)
    ├── C100  document header  → D110/D120 lines
    ├── B100  journal transaction → B110 account
    ├── M100  inventory (where applicable)
    └── Z900  data closing
```

---

## Code tables

### Record types (selected)

| Code | Record |
|---|---|
| `A000` | INI summary record |
| `A100` | Data file opening |
| `C100` | Document header |
| `D110` | Document line (item) |
| `D120` | Document receipt/payment line |
| `B100` | Journal transaction |
| `B110` | Account in the chart of accounts |
| `M100` | Inventory item |
| `Z900` | Data file closing |

---

## Calculation rules

- **Record numbering** is sequential within `BKMVDATA.txt`; each record carries its running number.
- **`INI.txt` counts** = the exact number of each record type written; the grand total = sum of all records.
- **Document totals** (amount + VAT) on `C100` must equal the sum of their `D110`/`D120` lines.
- Dates are `YYYYMMDD`; identifiers are unpadded numeric where the spec requires. Recompute all counts and totals; never copy a printed total.

---

## Validation checklist

- [ ] Business file number, software registration and period present
- [ ] `A100` opening and `Z900` closing records present
- [ ] Each document's `C100` total equals its `D110`/`D120` lines
- [ ] Journal `B100`/`B110` records balanced
- [ ] `INI.txt` per-type counts and grand total equal the records in `BKMVDATA.txt`
- [ ] Field positions, codes and date format match the 1.31 specification
- [ ] File produced from certified software and validatable on demand for the ITA

*Last updated: 2026-09-27 — verify the record types, field positions and INI control totals against the Israel Tax Authority uniform-structure (מבנה אחיד) 1.31 specification before relying on the export.*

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
