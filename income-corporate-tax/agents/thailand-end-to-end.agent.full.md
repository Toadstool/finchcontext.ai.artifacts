# Agent: Thailand End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Thailand: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Thailand  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `3543555b-d104-58df-a6ce-ddccf4b5e584`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Thailand End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the Withholding Returns P.N.D.3 / P.N.D.53; Build a Thailand Personal Tax-Optimization Plan (JSON); Build the Thai VAT Return (P.P.30); Build the Thai Payroll Withholding Return (P.N.D.1); Build the Social Security Fund (SSO) Contribution File.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the Withholding Returns P.N.D.3 / P.N.D.53

**Type:** Skill  
**Region:** thailand  
**Skill ID:** `77debaa2-5795-4365-a428-33eea1770721`

Convert payments to suppliers into the Thai P.N.D.3 (individuals) and P.N.D.53 (juristic persons) withholding returns — payee, income type, rate and tax withheld — for RD e-Filing

**Full skill instructions — Build the Withholding Returns P.N.D.3 / P.N.D.53:**

# Build the Withholding Tax Returns P.N.D.3 / P.N.D.53

## Skill: Convert withholding records into the Thai P.N.D.3 / P.N.D.53 dataset

**Region:** Thailand
**Category:** Tax — Withholding tax returns ภ.ง.ด.3 / ภ.ง.ด.53 (Revenue Department)
**Does:** Takes a month's payments to suppliers and the tax withheld and produces the **P.N.D.3** (payments to individuals) and **P.N.D.53** (payments to juristic persons) datasets — per-payee tax ID, income type, gross amount, rate, and tax withheld — ready to file with the **Revenue Department** (e-Filing).
**Standard:** Thai Revenue Department forms ภ.ง.ด.3 and ภ.ง.ด.53

> The AI builds the returns from your payment records; it does **not** file. File and remit by the **7th** of the following month (extended for e-Filing) via the RD e-Filing portal. P.N.D.3 covers withholding on payments to **individuals**; P.N.D.53 covers payments to **companies/juristic persons** — classify each payee correctly.

---

## When this applies

- A Thai withholding agent reporting tax withheld on service fees, rent, professional fees, etc.
- Use it to split payees into P.N.D.3 (individuals) and P.N.D.53 (juristic persons) and compute the withholding.
- Not for payroll withholding on salaries (that is P.N.D.1, see `payroll/skills/build-pnd1-withholding-return.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON list of payments with payee, type, gross amount and rate. Identify the month and the withholding agent's tax ID.
2. **Classify payees** — individual → P.N.D.3; juristic person → P.N.D.53.
3. **Determine the income type and rate** (services 3%, rent 5%, professional fees 3%, advertising 2%, transport 1%, etc.).
4. **Compute tax withheld** = gross × rate, per line; total per form.
5. **Emit** the two datasets (P.N.D.3, P.N.D.53) with totals.
6. **Validate** with the checklist.

---

## Source → field map

| From the source | → Field |
|---|---|
| Withholding agent tax ID | `agent.taxId` |
| Month | `period` (`YYYY-MM`) |
| Payee tax ID | `lines[].payeeId` |
| Payee type (individual/juristic) | routing → P.N.D.3 / P.N.D.53 |
| Income type | `lines[].incomeType` |
| Gross amount | `lines[].gross` |
| Rate | `lines[].rate` |
| — computed — | `lines[].taxWithheld`, form totals |

---

## Worked example (end-to-end)

### Input — payments (CSV)

```
payee_id,type,income,gross,rate
3101200111111,individual,professional_fee,50000,0.03
0105500111115,juristic,service_fee,200000,0.03
```

### After extraction + normalization (intermediate)

```json
{
  "agent": { "taxId": "0105540001230" },
  "period": "2026-03",
  "pnd3": {
    "lines": [
      { "payeeId": "3101200111111", "incomeType": "professional_fee", "gross": 50000.00, "rate": 0.03, "taxWithheld": 1500.00 }
    ],
    "total": 1500.00
  },
  "pnd53": {
    "lines": [
      { "payeeId": "0105500111115", "incomeType": "service_fee", "gross": 200000.00, "rate": 0.03, "taxWithheld": 6000.00 }
    ],
    "total": 6000.00
  }
}
```

### Output — P.N.D.3 / P.N.D.53 datasets

The intermediate is the filing payload, keyed into (or uploaded to) the RD e-Filing forms. Each payee is one line; the form total is the tax to remit.

*Normalisation notes:* the individual (13-digit personal ID) routes to P.N.D.3, the juristic person (13-digit corporate ID) to P.N.D.53; tax = gross × rate (1,500 and 6,000).

---

## Document structure

```
Withholding filing
├── agent (taxId)
├── period (YYYY-MM)
├── pnd3 { lines[]: payeeId, incomeType, gross, rate, taxWithheld; total }   # individuals
└── pnd53 { lines[]: payeeId, incomeType, gross, rate, taxWithheld; total }  # juristic persons
```

---

## Code tables

### Common withholding rates

| Income type | Rate |
|---|---|
| Professional / service fees | 3% |
| Rent | 5% |
| Advertising | 2% |
| Transport | 1% |
| Interest (to companies) | 1% |

---

## Calculation rules

- **Tax withheld** = gross × applicable rate, per line.
- **Form total** = sum of tax withheld for that form (P.N.D.3 or P.N.D.53).
- Route each payee by type (individual vs juristic) to the correct form; never mix.
- Recompute every line and total; never copy a printed figure.

---

## Validation checklist

- [ ] Month and agent tax ID present
- [ ] Each payee classified individual (P.N.D.3) vs juristic (P.N.D.53)
- [ ] Income type and rate correct for each payment
- [ ] Tax withheld recomputed per line and totalled per form
- [ ] Payee tax IDs valid 13-digit numbers
- [ ] Filed and remitted by the deadline via RD e-Filing

*Last updated: 2026-09-27 — verify the withholding rates and the ภ.ง.ด.3 / ภ.ง.ด.53 form layouts against rd.go.th before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Thailand Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** thailand  
**Skill ID:** `6c8a8b0d-50af-4cd1-8a52-04d00984e481`

Convert a Thailand taxpayer's income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers with their statutory basis, estimated saving, eligibility and deadline.

**Full skill instructions — Build a Thailand Personal Tax-Optimization Plan (JSON):**

# Build a Thailand Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Thai taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Thailand
**Category:** Tax optimization / planning (Personal Income Tax, Revenue Code)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Revenue Code), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not tax advice. Thai PIT is progressive (0–35%); the allowances and the investment-fund deduction caps (RMF/SSF/TESG, life/health insurance) are set yearly and several share a combined ceiling — every figure is a template the AI must re-confirm. Residency (≥180 days) and the **remittance** of foreign income matter. Never invent a threshold; ask for missing inputs.

---

## Input data required

| Input | Why it matters |
|---|---|
| Days of presence in Thailand | Resident (≥180) and the foreign-income remittance rule |
| Marital status, children, parents supported | Allowances |
| Income type (employment, freelance/professional, business, rental, capital) & amount | Drives the bracket and levers |
| Provident fund / RMF / SSF / TESG contributions YTD | Retirement/investment deductions (combined cap) |
| Life & health insurance premiums (self and parents) | Insurance deductions |
| Home-loan interest, donations | Further deductions |
| Foreign income and whether remitted to Thailand | Remittance timing |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask. Do not assume residency days or income type.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `rmf` — Retirement Mutual Fund | Revenue Code; ministerial reg. | Deduct contributions at the marginal rate | % of income; combined retirement cap |
| `ssf` — Super Savings Fund | Revenue Code; ministerial reg. | Deduct contributions | % of income; combined retirement cap; holding period |
| `tesg` — Thai ESG Fund | Revenue Code | Deduct contributions | Separate cap; holding period |
| `pvd_gpf` — provident/pension fund | Revenue Code | Deduct contributions to PVD/GPF | Within the combined retirement ceiling |
| `life_health_insurance` — premiums | Revenue Code | Deduct life and health premiums | Separate caps; parents' health premiums extra |
| `home_loan_interest` — mortgage interest | Revenue Code | Deduct qualifying home-loan interest | Annual cap; one residence |
| `donations` — charitable / education / hospital | Revenue Code | Deduct (some at 2×) up to the income cap | % of net income after other deductions |
| `foreign_income_timing` — remittance management | Revenue Code | Manage when foreign income is brought in | Resident; remittance rules |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse residency days, household, income type & amount, fund/insurance contributions, foreign income, goals.
2. **Fix residency first** — it drives the remittance lever and overall liability.
3. **Group the capped levers** — RMF/SSF/PVD/GPF share a combined retirement ceiling; don't double-count.
4. **Screen each lever** — run its eligibility test; drop non-applicable.
5. **Estimate the saving** — `saving = deductible × marginal_rate`, respecting each cap and the shared ceiling.
6. **Rank** — by estimated saving × fit, then complexity.
7. **Emit the plan** — JSON per the worked example.
8. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Calculation rules

- **Deduction levers**: `saving = deductible_amount × marginal_rate`, capped at the statutory limit; RMF + SSF + PVD/GPF must not exceed the **combined retirement ceiling**.
- **Donations**: some categories (education, certain hospitals) deduct at **2×** the amount, subject to the overall income cap.
- **Foreign-income timing**: resident foreign income is taxed when remitted — manage the year of remittance to land in a lower-rate year.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_thb`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Resident in Thailand all year, salary THB 1,800,000, contributes to the company
provident fund but holds no RMF/SSF, pays a life-insurance premium, and supports
two parents. Goal: reduce this year's personal income tax.
```

### Output — Thailand tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "TH",
  "currency": "THB",
  "taxpayer": {
    "residency_status": "resident",
    "marginal_rate_pct": 25,
    "goal": "reduce_income_tax"
  },
  "recommendations": [
    {
      "lever": "ssf",
      "title": "Invest in a Super Savings Fund (SSF)",
      "legal_basis": "Revenue Code; ministerial regulation",
      "estimated_saving_thb": 50000,
      "assumptions": "Contribution within the % of income and combined retirement ceiling, deducted at ~25%; 10-year holding",
      "eligibility": "conditional: room remains under the combined retirement cap after the provident fund",
      "action": "Subscribe to an SSF before 31 December and keep the units for the required period",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "tesg",
      "title": "Invest in a Thai ESG fund (TESG)",
      "legal_basis": "Revenue Code",
      "estimated_saving_thb": 25000,
      "assumptions": "Separate cap from the retirement group, deducted at ~25%",
      "eligibility": "eligible: TESG has its own deduction limit",
      "action": "Subscribe to a TESG fund and hold for the required period",
      "deadline": "2026-12-31",
      "confidence": "medium"
    },
    {
      "lever": "life_health_insurance",
      "title": "Top up deductible life/health insurance",
      "legal_basis": "Revenue Code",
      "estimated_saving_thb": 12500,
      "assumptions": "Premiums within the life and health caps, plus parents' health premiums, deducted at ~25%",
      "eligibility": "eligible: qualifying policies, premiums documented",
      "action": "Pay qualifying premiums before year end and keep certificates",
      "deadline": "2026-12-31",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_thb": 87500,
    "regime_note": "RMF/SSF/provident fund share a combined retirement ceiling; TESG and insurance have separate caps",
    "disclaimer": "Estimates only. Re-confirm all allowance and fund caps for the current year; this is not tax advice."
  }
}
```

> Normalisation notes: residency normalised (`resident`); THB amounts are integers; the shared retirement ceiling is surfaced in the summary.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residency_status, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_thb,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_thb, regime_note, disclaimer)
```

Mandatory: `taxpayer`, at least one `recommendations[]`, `summary.total_estimated_saving_thb`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Residency (≥180 days) fixed first; foreign-income remittance considered
- [ ] RMF/SSF/PVD/GPF kept within the combined retirement ceiling (no double-counting)
- [ ] Insurance and TESG treated under their separate caps; donations' 2× categories handled
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] `summary.total_estimated_saving_thb` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-06-24 — verify against the current Thai Revenue Code allowances, the combined retirement-fund ceiling and insurance caps before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Thai VAT Return (P.P.30)

**Type:** Skill  
**Region:** thailand  
**Skill ID:** `271bfa1e-11bc-44ec-bffc-2ba69bc177d2`

Convert the monthly sales and purchase tax reports into the Thai P.P.30 (ภ.พ.30) dataset for Revenue Department e-Filing — output vs input tax at 7%, zero-rated vs exempt, P.P.36 self-assessment and excess-credit carry-forward

**Full skill instructions — Build the Thai VAT Return (P.P.30):**

# Build the Thai VAT Return (P.P.30 / ภ.พ.30)

## Skill: Convert a VAT ledger into the Thai P.P.30 dataset for Revenue Department e-Filing

**Region:** Thailand (ประเทศไทย)
**Category:** VAT — P.P.30 (ภ.พ.30) monthly VAT return via the Revenue Department
**Does:** Takes a monthly VAT ledger (output and input tax from the sales/purchase tax reports) and produces the **P.P.30** figure set — sales base, output tax, purchase base, input tax and the net VAT payable or carried forward — ready to enter in the Revenue Department **e-Filing** portal.
**Standard:** Thai Revenue Department P.P.30 monthly return; VAT rate **7%** (statutory 10%, reduced to 7% by royal decree — confirm the current rate).

> Thai VAT is filed **monthly**, due by the **15th of the following month** (e-Filing extends ~8 days). The return is built from the **sales tax report (รายงานภาษีขาย)** and **purchase tax report (รายงานภาษีซื้อ)**, which must be maintained per the Revenue Code. Excess input tax can be **refunded or carried forward**. Services from abroad are **self-assessed** via P.P.36 (VAT on imported goods is paid to Customs at import) and the input claimed on P.P.30. Amounts are in **THB**.

---

## When this applies

- A VAT-registered operator (turnover over THB 1.8m, or voluntarily registered) files **P.P.30** every month, even for nil periods.
- Due by the **15th** of the next month (paper) or the e-Filing extended deadline.
- Services received from abroad require a **P.P.36** self-assessment; that VAT is then claimable as input tax on P.P.30.
- Excluded: businesses under the VAT threshold that have not registered; specific-business-tax activities (banking, real estate) which file P.T.40 instead.

---

## Conversion procedure

1. **Read the source.** Accept the monthly sales and purchase tax reports as CSV/JSON (date, tax invoice no., counterparty TIN, base, VAT) or a ledger extract. OCR scanned reports first.
2. **Aggregate the sales side.** Total the VAT-able sales base and the **output tax** (ภาษีขาย); separate zero-rated (exports) and exempt sales.
3. **Aggregate the purchase side.** Total the purchase base and the **input tax** (ภาษีซื้อ) from valid tax invoices; add P.P.36 self-assessed input where claimable.
4. **Compute the net.** Output tax − input tax = VAT payable; if input exceeds output, a **credit** to refund or carry forward.
5. **Apply any carry-forward** from the prior month's excess credit.
6. **Emit the P.P.30 figures.** Sales base, output tax, purchase base, input tax, net payable/credit.
7. **Validate.** Run the checklist; confirm the tax reports reconcile to the figures.

---

## Source → P.P.30 line map

| From the source | → P.P.30 line | Meaning |
|---|---|---|
| Total sales (all) | Total sales | ยอดขายรวม |
| Exempt sales | Exempt sales | ยอดขายที่ได้รับยกเว้น |
| Zero-rated (exports) | Zero-rated sales | ยอดขายอัตราศูนย์ |
| VAT-able sales base | Sales base | ฐานภาษีขาย |
| Output tax (base × 7%) | Output tax | ภาษีขาย |
| VAT-able purchase base | Purchase base | ฐานภาษีซื้อ |
| Input tax from tax invoices | Input tax | ภาษีซื้อ |
| Output − input (if > 0) | VAT payable | ภาษีที่ต้องชำระ |
| Input − output (if > 0) | Excess credit | ภาษีที่ชำระเกิน (refund / carry-forward) |
| Prior-month carry-forward | Credit b/f | ยอดยกมา |

---

## Code tables

### Rates

| Rate | % | Applies to |
|---|---|---|
| Standard | 7 | Most goods and services (10% statutory, reduced by royal decree) |
| Zero | 0 | Exports, international transport, certain services rendered abroad |
| Exempt | — | Unprocessed agricultural goods, education, healthcare, domestic transport |

### Filing

| Item | Value |
|---|---|
| Period | Monthly |
| Due (paper) | 15th of the following month |
| Due (e-Filing) | extended ~8 days |
| Reverse charge (foreign services) | P.P.36, then input on P.P.30 |

---

## Calculation rules

- **Output tax** = VAT-able sales base × 7%, in THB (round per Revenue rules). 7% × 1,000,000 = 70,000.
- **Input tax** = sum of VAT on valid tax invoices, excluding non-claimable items (entertainment, certain vehicles) per the Revenue Code; add P.P.36 self-assessed VAT where claimable.
- **Net VAT** = output tax − input tax − credit carried forward. Positive = payable; negative = excess credit (refund or carry forward to the next month).
- **Zero-rated vs exempt**: zero-rated keeps input-tax recovery; exempt does not — classify carefully.
- Never copy a printed total — recompute output and input tax from the tax reports and flag discrepancies.

---

## Worked example (end-to-end)

**Example Co., Ltd.**, TIN **0105556000009**, period March 2026:

| Item | Base THB | VAT THB |
|---|---|---|
| Domestic VAT-able sales 7% | 1,000,000 | 70,000 |
| Exports (zero-rated) | 300,000 | 0 |
| Purchases with input tax | 600,000 | 42,000 |

Net VAT = 70,000 − 42,000 = **THB 28,000 payable**.

```json
{
  "tin": "0105556000009",
  "period": { "year": 2026, "month": 3 },
  "currency": "THB",
  "lines": {
    "total_sales": 1300000,
    "zero_rated_sales": 300000,
    "sales_base": 1000000,
    "output_tax": 70000,
    "purchase_base": 600000,
    "input_tax": 42000,
    "credit_brought_forward": 0,
    "vat_payable": 28000
  }
}
```

Normalisations shown: output tax recomputed (7% × 1,000,000 = 70,000); zero-rated exports excluded from the base but keep input recovery; net = output − input = 28,000.

---

## Validation checklist

- [ ] Sales and purchase tax reports reconcile to the P.P.30 figures; nothing invented (no guessed TIN or amounts)
- [ ] Output tax recomputed at 7% on the VAT-able base; the current rate confirmed (7% vs statutory 10%)
- [ ] Zero-rated vs exempt classified correctly; exempt sales excluded from input recovery
- [ ] Input tax excludes non-claimable items; P.P.36 self-assessed VAT added where claimable
- [ ] Net VAT = output − input − credit b/f; sign correct (payable vs excess credit)
- [ ] Excess credit decision recorded (refund vs carry-forward)
- [ ] Filed monthly by the 15th (or the e-Filing extended deadline); figures validated before submission

---

*Last updated: 2026-09-27 — verify the current Thai VAT rate, P.P.30 lines, non-claimable input rules and e-Filing deadlines against the active Revenue Department specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build the Thai Payroll Withholding Return (P.N.D.1)

**Type:** Skill  
**Region:** thailand  
**Skill ID:** `e0416b00-082c-4df8-868b-5b29bbcc85f4`

Convert monthly payroll into the Thai P.N.D.1 withholding return — PIT withheld on the projected-annual method, Social Security 5%/5% to the ceiling, and the remittance total for Revenue Department e-Filing

**Full skill instructions — Build the Thai Payroll Withholding Return (P.N.D.1):**

# Build the Thai Payroll Withholding Return (P.N.D.1 / ภ.ง.ด.1)

## Skill: Convert payroll data into the Thai monthly employee withholding return P.N.D.1

**Region:** Thailand (ประเทศไทย)
**Category:** Payroll — Withholding Tax Return for employment income (P.N.D.1 / ภ.ง.ด.1) + Social Security (SSO)
**Does:** Takes a monthly payroll register and produces the **P.N.D.1** withholding return — per-employee gross salary, withheld personal income tax computed on the projected annual basis, and the remittance total — plus the parallel **Social Security (SPS 1-10)** employee/employer contribution figures.
**Standard:** Thai Revenue Department P.N.D.1 monthly return; PIT withheld on the annualised method (Revenue Code s. 50); Social Security Office contributions at 5% each side up to the wage ceiling.

> Thai payroll withholding uses the **projected-annual method**: estimate the employee's full-year tax (after allowances), divide by the number of pay periods, and withhold that each month — not a flat percentage. The **P.N.D.1** is filed **monthly by the 7th** (e-Filing extends ~8 days); the annual reconciliation is **P.N.D.1 Kor**. **Social Security** is a separate 5%/5% contribution capped at the monthly wage ceiling, remitted to the SSO by the 15th. Amounts are in **THB**.

---

## When this applies

- A Thai employer withholds PIT from employees' salaries and files **P.N.D.1 monthly**, plus the annual P.N.D.1 Kor reconciliation.
- P.N.D.1 is due by the **7th** of the following month (paper) or the e-Filing extended date; SSO contributions by the **15th**.
- Social Security covers employees in the system; contributions are 5% employee + 5% employer up to the wage ceiling.
- Excluded: payments to non-employees (those go on P.N.D.3/P.N.D.53); benefits exempt under the Revenue Code.

---

## Conversion procedure

1. **Read the source.** Accept a payroll register as CSV/JSON (employee Thai ID/tax ID, monthly salary, allowances, provident fund, SSO status). OCR scanned registers first.
2. **Project annual income** = monthly salary × pay periods + known bonuses; deduct the standard employment-expense deduction and personal allowances.
3. **Compute projected annual tax** on the progressive PIT brackets.
4. **Derive the monthly withholding** = projected annual tax ÷ remaining pay periods.
5. **Compute Social Security** = min(monthly wage, ceiling) × 5% for employee and employer.
6. **Net the pay** = salary − PIT withheld − employee SSO − provident fund.
7. **Assemble P.N.D.1** per employee + the remittance total; assemble the SSO contribution list.
8. **Validate.** Run the checklist; confirm projection assumptions and the remittance total.

---

## Source → P.N.D.1 field map

| From the source | → Field | Meaning |
|---|---|---|
| Employee tax ID / Thai ID | `TaxId` | 13-digit identifier |
| Gross monthly salary | `IncomePaid` | เงินได้ |
| PIT withheld | `TaxWithheld` | ภาษีหัก ณ ที่จ่าย |
| Employee SSO contribution | `SSOEmployee` | ประกันสังคม (ลูกจ้าง) |
| Employer SSO contribution | `SSOEmployer` | ประกันสังคม (นายจ้าง) |
| Net pay | `NetPaid` | เงินสุทธิ |
| Period | `Period` | Month / year |

---

## Code tables

### PIT brackets (progressive — verify current)

| Net annual income (THB) | Rate |
|---|---|
| 0 – 150,000 | 0% |
| 150,001 – 300,000 | 5% |
| 300,001 – 500,000 | 10% |
| 500,001 – 750,000 | 15% |
| 750,001 – 1,000,000 | 20% |
| … up to | 35% |

### Social Security

| Component | Rate | Cap |
|---|---|---|
| Employee | 5% | Monthly wage ceiling (verify) |
| Employer | 5% | Same ceiling |

---

## Calculation rules

- **Projected annual tax**: taxable income = annual salary − 50% employment deduction (capped) − personal/spouse/child allowances − provident fund; apply the PIT brackets.
- **Monthly withholding** = projected annual tax ÷ pay periods; adjust in later months as actuals change.
- **Social Security** = min(wage, ceiling) × 5% each side; the employee amount reduces net pay, the employer amount is a cost.
- **Net pay** = salary − PIT withheld − employee SSO − provident-fund contribution.
- Remittance (P.N.D.1) = Σ PIT withheld; never copy a printed figure — recompute the projection per employee.

---

## Worked example (end-to-end)

**Example Co., Ltd.**, employee tax ID **1234567890121**, monthly salary **THB 60,000**, in Social Security, March 2026 (illustrative projection):

| Item | THB |
|---|---|
| Gross monthly salary | 60,000 |
| PIT withheld (projected method) | 3,500 |
| Employee SSO (5%, capped) | 750 |
| Net pay | 55,750 |
| Employer SSO (5%, capped) | 750 |

P.N.D.1 remittance (this employee) = **THB 3,500**; SSO remittance = 750 + 750 = **THB 1,500**.

```json
{
  "employerTaxId": "0105556000009",
  "period": "2026-03",
  "currency": "THB",
  "pnd1": [
    { "taxId": "1234567890121", "incomePaid": 60000, "taxWithheld": 3500, "netPaid": 55750 }
  ],
  "sso": [
    { "taxId": "1234567890121", "employee": 750, "employer": 750 }
  ],
  "pnd1_remittance": 3500
}
```

Normalisations shown: PIT via the projected-annual method (not a flat %); SSO at 5% each side capped at the ceiling; net = salary − PIT − employee SSO. Figures are illustrative — confirm the current brackets, allowances and SSO ceiling.

---

## Validation checklist

- [ ] Each employee has a valid 13-digit tax ID; nothing invented
- [ ] PIT withheld via the projected-annual method (allowances and 50% employment deduction applied), not a flat rate
- [ ] Social Security at 5% employee + 5% employer, capped at the wage ceiling
- [ ] Net pay = salary − PIT − employee SSO − provident fund
- [ ] P.N.D.1 remittance = sum of PIT withheld; SSO remittance separate
- [ ] P.N.D.1 filed by the 7th (or e-Filing extension); SSO by the 15th
- [ ] Annual P.N.D.1 Kor reconciliation flagged

---

*Last updated: 2026-09-27 — verify the current Thai PIT brackets, personal allowances, the employment-expense deduction, the Social Security rate/ceiling and P.N.D.1 filing dates against the active Revenue Department / SSO specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the Social Security Fund (SSO) Contribution File

**Type:** Skill  
**Region:** thailand  
**Skill ID:** `6ffbde6f-6a65-4431-9d7c-d8fdf0210286`

Convert payroll into the Thai SSO monthly contribution return (ส.ป.ส.1-10) — capped wages and the 5% employee/employer contributions — for the SSO e-Service

**Full skill instructions — Build the Social Security Fund (SSO) Contribution File:**

# Build the Social Security Fund (SSO) Contribution File

## Skill: Convert payroll into the Thai SSO monthly contribution dataset

**Region:** Thailand
**Category:** Payroll — Social Security Fund (SSO, form ส.ป.ส.1-10 / สปส.1-10)
**Does:** Takes a month's payroll and produces the **SSO contribution** dataset — per-employee wages (capped), the 5% employee and 5% employer contributions, and the fund totals — ready to file the **ส.ป.ส.1-10** with the Social Security Office (e-Service).
**Standard:** Social Security Office contribution return ส.ป.ส.1-10 (Thailand)

> The AI computes the contributions from the wages you provide; it does **not** file. File the ส.ป.ส.1-10 and remit by the **15th** of the following month via the SSO e-Service (or bank). Contributions are 5% employee + 5% employer on monthly wages, with the wage base **capped** (1,650–15,000 THB), so the maximum contribution is **750 THB** each. Verify the current rate (temporary reductions are announced periodically).

---

## When this applies

- A Thai employer with one or more insured employees, filing the monthly social-security contribution return.
- Use it to compute capped wages and the employee/employer contributions per employee and in total.
- Not for withholding tax (see `income-corporate-tax/skills/build-pnd3-pnd53.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON payroll register. Identify the month and the employer's SSO account number.
2. **Cap wages** per employee to the 1,650–15,000 THB base.
3. **Compute contributions** — employee = capped wage × 5%; employer = capped wage × 5% (subject to the current rate and the 750 THB cap).
4. **Total** the employee and employer contributions and the grand remittance.
5. **Emit** the per-employee dataset with totals.
6. **Validate** with the checklist.

---

## Source → SSO field map

| From the source | → SSO field |
|---|---|
| Employer SSO account number | `employer.ssoNumber` |
| Month | `period` (`YYYY-MM`) |
| Employee SSO/ID number | `employees[].id` |
| Monthly wage | `employees[].wage` |
| — computed — | `employees[].wageCapped`, `employee`, `employer` |
| — computed — | fund totals, remittance |

---

## Worked example (end-to-end)

### Input — payroll register (CSV)

```
id,wage
1234567890121,30000
9876543210989,12000
```

### After extraction + normalization (intermediate)

```json
{
  "employer": { "ssoNumber": "1100123456" },
  "period": "2026-03",
  "rate": 0.05,
  "employees": [
    { "id": "1234567890121", "wage": 30000.00, "wageCapped": 15000.00, "employee": 750.00, "employer": 750.00 },
    { "id": "9876543210989", "wage": 12000.00, "wageCapped": 12000.00, "employee": 600.00, "employer": 600.00 }
  ],
  "totals": { "employee": 1350.00, "employer": 1350.00, "remittance": 2700.00 }
}
```

### Output — ส.ป.ส.1-10 dataset

The intermediate is the contribution payload, keyed into (or uploaded to) the SSO e-Service. The remittance is the employee + employer total.

*Normalisation notes:* the 30,000 wage is capped at **15,000** → 750 each; the 12,000 wage is under the cap → 600 each; the remittance is the sum of both shares (2,700).

---

## Document structure

```
SSO contribution
├── employer (ssoNumber)
├── period (YYYY-MM)
├── rate
├── employees[]
│   ├── id
│   ├── wage / wageCapped
│   └── employee / employer
└── totals { employee, employer, remittance }
```

---

## Code tables

### Contribution parameters

| Parameter | Value |
|---|---|
| Wage base floor | 1,650 THB |
| Wage base ceiling | 15,000 THB |
| Standard rate (each side) | 5% |
| Maximum contribution (each side) | 750 THB |

---

## Calculation rules

- **Capped wage** = min(max(wage, 1,650), 15,000).
- **Employee contribution** = capped wage × rate; **employer contribution** = capped wage × rate.
- **Remittance** = total employee + total employer contributions.
- Apply the current statutory rate (temporary reductions override 5%); recompute every figure.

---

## Validation checklist

- [ ] Month and employer SSO account present
- [ ] Each employee's wage capped to the 1,650–15,000 base
- [ ] Employee and employer contributions recomputed at the current rate (≤ 750 each)
- [ ] Fund totals and remittance reconcile to the per-employee figures
- [ ] Filed and remitted by the 15th via the SSO e-Service

*Last updated: 2026-09-27 — verify the current SSO contribution rate, wage base and the ส.ป.ส.1-10 layout against sso.go.th before filing.*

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
