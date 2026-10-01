# Build a Certified Payroll Report (WH-347)

## Skill: Convert a weekly payroll register into a WH-347 certified payroll dataset

**Region:** United States
**Category:** Payroll & Workforce — Davis-Bacon Certified Payroll (Form WH-347)
**Does:** Takes one contract week's payroll register for a federally funded construction project and produces the **WH-347 certified payroll dataset** — worker rows with classification, daily hours, rate splits (base + fringe), recomputed gross/net and deductions, plus the Statement of Compliance — ready for the agency's submission channel (paper, upload portal, or an e-payroll system).
**Standard:** DOL Form WH-347 and instructions; Davis-Bacon and Related Acts (29 CFR Parts 3, 5)

> The AI computes and formats; the **signed Statement of Compliance is a federal certification** — a false statement is criminally punishable, so every figure must be recomputed and every classification tied to the contract's **wage determination**. Reports are due **weekly** (within 7 days of the pay date) for every week with covered work, numbered consecutively, including "no work" weeks per the agency's practice.

---

## When this applies

- Contractors and every subcontractor on Davis-Bacon (and Related Acts) covered construction contracts; many states have prevailing-wage analogues with the same shape.
- Auditing a sub's submitted WH-347 against its register.
- Not for ordinary commercial payroll (94x/EFW2 skills).

---

## Conversion procedure

1. **Read the source.** Accept the weekly register (CSV/JSON: worker, classification, daily hours by date, rate, fringe handling, deductions) plus the project header (contractor, project/contract number, location, week number/ending) and the applicable **wage determination** rates per classification. Ask for the wage determination if missing — compliance cannot be checked without it.
2. **Build worker rows** — name + last-4 SSN identifier (full SSN stays off the form), classification exactly as in the wage determination, daily straight-time/overtime hours, and the rate: base hourly + fringe (paid in cash or to plans).
3. **Recompute pay** — straight time = ST hours × rate; overtime = OT hours × 1.5 × base rate (fringe is not multiplied unless the determination says so); gross for the project vs gross all-projects when the worker splits time.
4. **Check prevailing-wage compliance** — base + fringe paid ≥ wage-determination rate for the classification; apprentice rates only with a registered program and ratio.
5. **Itemize deductions** — taxes, plus only deductions permissible under 29 CFR Part 3; net = gross − deductions.
6. **Build the Statement of Compliance** — 4(a) fringe to plans / 4(b) fringe in cash / exceptions, signer name/title.
7. **Emit the dataset** and run the checklist.

---

## Source → WH-347 field map

| From the source | → WH-347 column |
|---|---|
| Worker name + last-4 SSN | (1) Name & individual identifying number |
| Withholding allowances / notes | (2) |
| Classification per wage determination | (3) Work classification |
| Daily hours (O and S rows) | (4) Day & date grid |
| Total hours | (5) |
| Rate of pay incl. fringe handling | (6) Rate (base + cash fringe shown as `base/fringe`) |
| Gross this project / all projects | (7) |
| Deductions itemized | (8) |
| Net wages | (9) |
| Fringe election + exceptions | Statement of Compliance 4(a)/4(b)/4(c) |

---

## Worked example (end-to-end)

### Input — weekly register

```
Project: Springfield Water Plant (Contract DOT-2026-114), Example Builders Inc,
week no. 8 ending 2026-06-27. Wage determination: Electrician base 38.50 + fringe 9.25.
Riley Park (SSN ...6789), Electrician: M8 T8 W8 T8 F10 (42 total, 2 OT),
paid 38.50 base, fringe 9.25 in cash. Deductions: fed tax 310.00, FICA 156.37, state 74.00.
```

### Output — WH-347 dataset

```json
{
  "header": { "contractor": "Example Builders Inc", "project": "Springfield Water Plant", "contract": "DOT-2026-114", "weekNumber": 8, "weekEnding": "2026-06-27" },
  "workers": [
    {
      "name": "Riley Park",
      "idLast4": "6789",
      "classification": "Electrician",
      "hours": { "byDay": { "Mon": 8, "Tue": 8, "Wed": 8, "Thu": 8, "Fri": 10 }, "straight": 40, "overtime": 2 },
      "rate": { "base": 38.50, "fringeCash": 9.25, "otMultiplierAppliesTo": "base" },
      "pay": {
        "straightTime": 1910.00,
        "overtime": 134.00,
        "grossThisProject": 2044.00,
        "deductions": { "federalTax": 310.00, "fica": 156.37, "stateTax": 74.00, "total": 540.37 },
        "net": 1503.63
      },
      "compliance": { "required": 47.75, "paid": 47.75, "meetsDetermination": true }
    }
  ],
  "statementOfCompliance": { "fringeElection": "4b_cash", "exceptions": [], "signer": "Casey Morgan, Payroll Manager" }
}
```

*Normalisation notes:* straight time = 40 × (38.50 + 9.25) = **1,910.00**; overtime = 2 × (1.5 × 38.50 + 9.25) = 2 × 67.00 = **134.00** — the 1.5 multiplier applies to the **base** rate only, cash fringe continues at 9.25 for OT hours; gross = 1,910.00 + 134.00 = **2,044.00**; FICA = 6.2% + 1.45% of 2,044.00 = 126.73 + 29.64 = **156.37** (cash fringe is taxable wages); net = 2,044.00 − 540.37 = **1,503.63**; compliance: paid 38.50 + 9.25 = 47.75 ≥ required 47.75 ✓.

---

## Dataset structure

```
WH-347 weekly report
├── Header (contractor/sub, project, contract, week no., week ending)
├── Worker rows[] (identity, classification, day grid O/S, rates, gross, deductions, net)
└── Statement of Compliance (4a plans / 4b cash / 4c exceptions, signature)
```

---

## Code tables

### Fringe elections (Statement of Compliance §4)

| Item | Meaning |
|---|---|
| `4(a)` | Fringe paid to approved plans/funds/programs |
| `4(b)` | Fringe paid in cash on the payroll |
| `4(c)` | Exceptions — per-classification deviations listed |

### Day-grid rows

| Row | Meaning |
|---|---|
| `O` | Overtime hours that day |
| `S` | Straight-time hours that day |

---

## Calculation rules

- **Prevailing-wage floor**: base + fringe (cash or plan) ≥ determination rate + fringe for the classification; check per worker per classification.
- **Overtime** (Contract Work Hours Act): hours > 40/week at 1.5 × the **base** rate; cash fringe continues at the straight rate unless the determination states otherwise.
- **Net** = gross − itemized deductions; only Part 3-permissible deductions appear.
- Split-classification workers get one row per classification with hours split accordingly.
- Week numbers run consecutively from the first covered week.

---

## Validation checklist

- [ ] Wage determination rates present and each worker's base + fringe checked against the classification floor
- [ ] Day grid sums to total hours; OT = hours over 40 at 1.5 × base
- [ ] Gross, deductions and net recomputed; only permissible deductions itemized
- [ ] Full SSN withheld — last-4 identifier only
- [ ] Apprentices tied to a registered program and ratio, else journeyman rate applied
- [ ] Statement of Compliance election (4a/4b) matches how fringe was actually paid; exceptions listed
- [ ] Submitted within 7 days of the pay date, week number consecutive

*Last updated: 2026-09-27 — verify the current WH-347 form/instructions, the contract's wage determination (sam.gov) and the agency's e-submission channel before certifying.*
