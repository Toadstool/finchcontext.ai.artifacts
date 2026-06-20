# Build a Phased Matter Budget (UTBMS)

## Skill: Convert a matter plan into a phased budget on the UTBMS code set

**Region:** United Kingdom (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (matter budgeting)
**Does:** Takes a matter plan and produces a structured **phased budget** on the **UTBMS** litigation (or transactional) code set — budgeted fees and hours by phase/task, with fees-to-date, estimate-at-completion (EAC), and variance flags — for legal-spend management and external-counsel budgeting.
**Standard:** Legal Data Intelligence model (Business of Law — matter management / pricing) · UTBMS phase-task code set · LEDES

> Phased budgeting maps planned work to **UTBMS** phases (e.g. L100 Case Assessment, L200 Pre-Trial Pleadings, L300 Discovery/Disclosure, L400 Trial Preparation) so budget-vs-actual can be tracked against the same codes that appear on LEDES invoices. The AI builds and tracks the budget from the inputs; rate and scope assumptions are confirmed by the matter owner.

---

## When this applies

- Setting and tracking a matter budget with external counsel (or in-house).
- Reporting budget-vs-actual on the same UTBMS phases used in e-billing.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter id, type, currency |
| Phases | UTBMS phase code, planned hours, blended/grade rates |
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
| Variance flag | `phases[].variance` |

---

## Calculation rules

- **Budgeted fees (phase)** = planned hours × rate.
- **EAC (phase)** = actual-to-date + estimate-to-complete; **variance** = EAC − budget.
- A phase is **flagged** when |variance| exceeds the tolerance (e.g. 10%).
- **Total budget** = Σ phase budgets; recompute every figure.

---

## Worked example (end-to-end)

### Input — matter plan

```
Matter M-44 (litigation), GBP, tolerance 10%.
 L100 Case Assessment: 40h @ £400 ; billed 17,600 ; ETC 0
 L300 Disclosure: 300h @ £350 ; billed 70,000 ; ETC 45,000
 L400 Trial Prep: 200h @ £400 ; billed 0 ; ETC 80,000
```

### Output — phased budget (JSON)

```json
{
  "matter": { "id": "M-44", "type": "litigation", "currency": "GBP", "tolerancePct": 10 },
  "phases": [
    { "code": "L100", "name": "Case Assessment", "budgetedFees": 16000, "actualToDate": 17600, "etc": 0, "eac": 17600, "variance": 1600, "flagged": true },
    { "code": "L300", "name": "Disclosure", "budgetedFees": 105000, "actualToDate": 70000, "etc": 45000, "eac": 115000, "variance": 10000, "flagged": false },
    { "code": "L400", "name": "Trial Preparation", "budgetedFees": 80000, "actualToDate": 0, "etc": 80000, "eac": 80000, "variance": 0, "flagged": false }
  ],
  "summary": { "totalBudget": 201000, "totalEAC": 212600, "totalVariance": 11600 }
}
```

Checks shown: L100 budget 40×£400 = £16,000, EAC £17,600, variance +£1,600 (>10%, flagged); L300 budget 300×£350 = £105,000, EAC = 70,000 + 45,000 = £115,000, variance +£10,000 (= 9.5%, within tolerance, not flagged); total budget £201,000; total EAC £212,600.

---

## Validation checklist

- [ ] Work mapped to **UTBMS phases** matching the e-billing codes
- [ ] Budgeted fees = planned hours × rate per phase
- [ ] **EAC = actual-to-date + ETC**; variance = EAC − budget
- [ ] Phases flagged when |variance| exceeds tolerance
- [ ] **Total budget = Σ phase budgets**; totals reconcile
- [ ] Output is valid JSON; rate/scope assumptions confirmed with the matter owner

---

*Last updated: 2026-06-20 — UTBMS phase sets and rate/scope assumptions are matter-specific; confirm the code set, planned hours and rates with the matter owner and external counsel, and reconcile actuals to the LEDES invoices before relying on the budget.*
