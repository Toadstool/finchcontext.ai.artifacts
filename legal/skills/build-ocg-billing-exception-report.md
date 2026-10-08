# Build an Outside-Counsel-Guidelines Billing Exception Report

## Skill: Convert a LEDES invoice and OCG ruleset into a billing exception report

**Region:** United States (the structure is jurisdiction-neutral)
**Category:** Legal — Business of Law (e-billing / invoice review)
**Does:** Takes a law-firm invoice (LEDES line items) and an **Outside Counsel Guidelines (OCG)** ruleset and produces a structured **billing exception report** — flagging block-billing, rate-cap and timekeeper violations, non-billable tasks, and UTBMS misuse, with a proposed adjustment per line — used by a legal department to review and approve outside-counsel spend.
**Standard:** Legal Data Intelligence model (Business of Law — pricing / outside-counsel management) · LEDES 1998B · UTBMS · organisation OCG

> Legal departments enforce billing discipline through **OCGs**: approved rates, staffing limits, no-charge task types, and timekeeping rules. This skill pairs with the **LEDES e-billing** skill — it audits the invoice the firm produced against the client's rules. The AI applies the **provided OCG ruleset** and flags exceptions; the final allow/reduce decision rests with the reviewer.

---

## When this applies

- A legal department (or e-billing analyst) reviewing an outside-counsel invoice against OCGs.
- Producing exceptions and proposed adjustments before approval/payment.

---

## Input data required

| Group | Fields |
|---|---|
| Invoice | invoice id, firm, matter, lines (date, timekeeper, task/activity code, hours, rate, amount, narrative) |
| OCG rates | approved rate per timekeeper/level; rate caps |
| OCG rules | no-charge tasks (e.g. admin, conflicts), staffing limits, block-billing/increment rules |
| Adjustment policy | how to compute reductions |

If an approved rate or a rule is missing, **ask** — do not assume a cap or a no-charge category.

---

## Conversion procedure

1. **Read the source** — the LEDES invoice and the OCG ruleset (CSV/JSON/pasted).
2. **Check each line** — rate vs approved rate/cap; task code vs no-charge list; block-billing; increments.
3. **Flag exceptions** with the rule violated.
4. **Compute the proposed adjustment** per flagged line.
5. **Total** the proposed reductions.
6. **Emit the report** and **validate** the arithmetic.

---

## Source → report field map

| From the source | → Field |
|---|---|
| Invoice id / firm / matter | `invoice{}` |
| Invoice line | `lines[]` |
| Rule violated | `lines[].exception` |
| Billed amount | `lines[].billed` |
| Proposed adjustment | `lines[].adjustment` |
| Net allowed | `lines[].allowed` |
| Totals | `summary{}` |

---

## Calculation rules

- **Rate exception:** billed rate > approved rate ⇒ adjustment = hours × (billed rate − approved rate).
- **No-charge task:** full line amount disallowed.
- **Block-billing / increment:** flagged per the OCG (e.g. proportional reduction).
- **Net allowed** = billed − adjustment; **summary.totalAdjustment** = Σ adjustments; recompute every figure.

---

## Worked example (end-to-end)

### Input — invoice vs OCG

```
OCG: Partner approved rate $700 (cap); Associate approved rate $450 (cap). No-charge tasks: A111 "other" admin/clerical.
Invoice INV-908, firm 12345, matter M-44:
 L1 2026-02-03 Partner 8801 L120/A104 review 2.0h @ $750 = $1,500
 L2 2026-02-04 Partner 8801 A111 "update internal tracker" 1.0h @ $700 = $700
 L3 2026-02-05 Assoc 8809 L110/A102 research 3.0h @ $400 = $1,200
```

### Output — billing exception report (JSON)

```json
{
  "invoice": { "id": "INV-908", "firm": "12345", "matter": "M-44" },
  "lines": [
    { "line": "L1", "billed": 1500.00, "exception": "Rate $750 exceeds approved partner rate $700", "adjustment": 100.00, "allowed": 1400.00 },
    { "line": "L2", "billed": 700.00, "exception": "No-charge activity code A111 (administrative)", "adjustment": 700.00, "allowed": 0.00 },
    { "line": "L3", "billed": 1200.00, "exception": null, "adjustment": 0.00, "allowed": 1200.00 }
  ],
  "summary": { "totalBilled": 3400.00, "totalAdjustment": 800.00, "totalAllowed": 2600.00 }
}
```

Checks shown: L1 rate adjustment = 2.0h × ($750 − $700) = $100; L2 fully disallowed as a no-charge A111 activity = $700; L3 compliant ($400 is within the $450 Associate cap); total adjustment $800 = 100 + 700; total allowed $2,600 = 3,400 − 800.

---

## Validation checklist

- [ ] Every line checked against approved **rates/caps**, the **no-charge** list, and block-billing/increment rules
- [ ] Each exception names the **OCG rule** violated
- [ ] Adjustment computed per the policy; **net allowed = billed − adjustment**
- [ ] **Total adjustment = Σ line adjustments**; totals reconcile to the invoice
- [ ] No rule or cap assumed where the OCG is silent
- [ ] Output is valid JSON; final allow/reduce decision left to the reviewer

---

*Last updated: 2026-06-20 — OCG rates, no-charge categories and billing rules are organisation-specific; confirm the approved rates, rules and adjustment policy against the current OCGs, and pair with the LEDES e-billing skill, before issuing reductions.*
