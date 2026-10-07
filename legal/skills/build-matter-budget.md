# Build a Phased Matter Budget (UTBMS)

## Skill: Convert a matter plan into a phased budget on the UTBMS code set

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (matter budgeting)
**Does:** Takes a matter plan and produces a structured **phased budget** on the ABA/**UTBMS** litigation (or transactional) code set — budgeted fees and hours by phase/task, with actuals-to-date, estimate-at-completion (EAC), and variance flags — for legal-spend management and outside-counsel budgeting.
**Standard:** Legal Data Intelligence model (Business of Law — matter management / pricing) · ABA/UTBMS phase-task code set · LEDES

> Phased budgeting maps planned work to **UTBMS** phases (e.g. L100 Case Assessment, L200 Pre-Trial Pleadings, L300 Discovery, L400 Trial Preparation) so budget-vs-actual can be tracked against the same codes that appear on LEDES invoices. The AI builds and tracks the budget from the inputs; rate and scope assumptions are confirmed by the matter owner.

---

## When this applies

- Setting and tracking a matter budget with outside counsel (or in-house).
- Reporting budget-vs-actual on the same UTBMS phases used in e-billing.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter id, type, currency |
| Phases | UTBMS phase code, planned hours, blended/role rates |
| Actuals | fees billed to date per phase (from LEDES) |
| Estimates | estimate-to-complete per phase |
| Tolerance | variance threshold for flagging |

If a phase's planned hours or rate is missing, **ask** — do not assume effort or rates.

---

## Conversion procedure

1. **Read the source** — the matter plan and any actuals (CSV/JSON/pasted).
2. **Map work to UTBMS phases** with planned hours and rates.
3. **Compute budgeted fees** per phase and the total.
4. **Add actuals and ETC** → EAC per phase.
5. **Flag variances** beyond tolerance.
6. **Emit the budget** and **validate** the arithmetic.

---

## Source → budget field map

| From the source | → Field |
|---|---|
| UTBMS phase | `phases[].code` |
| Planned hours × rate | `phases[].budgetedFees` |
| Billed to date | `phases[].actualToDate` |
| Estimate-to-complete | `phases[].etc` |
| EAC | `phases[].eac` |
| Variance (EAC − budget) and flag | `phases[].variance` / `phases[].flagged` |

---

## Calculation rules

- **Budgeted fees (phase)** = planned hours × rate.
- **EAC (phase)** = actual-to-date + estimate-to-complete; **variance** = EAC − budget.
- A phase is **flagged** when |variance| ÷ phase budget exceeds the tolerance (e.g. 10%); a variance exactly at the tolerance is not flagged.
- **Total budget** = Σ phase budgets; recompute every figure.

---

## Worked example (end-to-end)

### Input — matter plan

```
Matter M-44 (litigation), USD, tolerance 10%.
 L100 Case Assessment: 40h @ $500 ; billed 22,000 ; ETC 0
 L300 Discovery: 300h @ $450 ; billed 90,000 ; ETC 60,000
 L400 Trial Prep: 200h @ $500 ; billed 0 ; ETC 100,000
```

### Output — phased budget (JSON)

```json
{
  "matter": { "id": "M-44", "type": "litigation", "currency": "USD", "tolerancePct": 10 },
  "phases": [
    { "code": "L100", "name": "Case Assessment", "budgetedFees": 20000, "actualToDate": 22000, "etc": 0, "eac": 22000, "variance": 2000, "flagged": false },
    { "code": "L300", "name": "Discovery", "budgetedFees": 135000, "actualToDate": 90000, "etc": 60000, "eac": 150000, "variance": 15000, "flagged": true },
    { "code": "L400", "name": "Trial Preparation", "budgetedFees": 100000, "actualToDate": 0, "etc": 100000, "eac": 100000, "variance": 0, "flagged": false }
  ],
  "summary": { "totalBudget": 255000, "totalEAC": 272000, "totalVariance": 17000 }
}
```

Checks shown: L100 budget 40×$500 = $20,000, EAC $22,000, variance +$2,000 (= 10.0% of budget, not above the 10% tolerance, so not flagged); L300 budget 300×$450 = $135,000, EAC = 90,000 + 60,000 = $150,000, variance +$15,000 (11.1% of budget, >10%, flagged); total budget $255,000 = 20k+135k+100k; total EAC $272,000.

---

## Validation checklist

- [ ] Work mapped to **UTBMS phases** matching the e-billing codes
- [ ] Budgeted fees = planned hours × rate per phase
- [ ] **EAC = actual-to-date + ETC**; variance = EAC − budget
- [ ] Phases flagged when |variance| exceeds tolerance
- [ ] **Total budget = Σ phase budgets**; totals reconcile
- [ ] Output is valid JSON; rate/scope assumptions confirmed with the matter owner

---

*Last updated: 2026-09-27 — UTBMS phase sets and rate/scope assumptions are matter-specific; confirm the code set, planned hours and rates with the matter owner and outside counsel, and reconcile actuals to the LEDES invoices before relying on the budget.*
