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
