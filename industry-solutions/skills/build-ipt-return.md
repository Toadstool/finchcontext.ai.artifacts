# Build the Insurance Premium Tax Return (IPT100)

## Skill: Convert premium ledgers into the HMRC Insurance Premium Tax return figures

**Region:** United Kingdom
**Category:** Insurance — Insurance Premium Tax (HMRC)
**Does:** Takes an insurer's (or IPT-registered intermediary's) booked premium data for a tax period and produces the **Insurance Premium Tax** return (**IPT100**) figures — taxable premiums split by standard and higher rate, tax due, adjustments, and the net payable — ready to enter into the HMRC IPT return.
**Standard:** Finance Act 1994 Part III · IPT Regulations 1994 · HMRC IPT Notice IPT1

> **Insurance Premium Tax** is a tax on general insurance premiums (not VAT, and separate from life/long-term insurance which is exempt). Two rates apply: the **standard rate (12%)** and the **higher rate (20%)** for specific risks (e.g. travel, and insurance sold with certain vehicles/appliances). Insurers register and file periodic IPT returns (normally **quarterly**) and choose an accounting basis — the **cash basis** or the **special accounting scheme** (accruals/written). Rates and higher-rate scope are set by statute and **can change at a Budget** — confirm the current rate and scope before filing.

---

## When this applies

- Insurers and IPT-registered persons writing **taxable general insurance** risks located in the UK.
- Periodic IPT returns (default **quarterly**), with the return and payment due by the statutory deadline after the period end.
- Excludes **exempt** insurance (e.g. life/long-term, certain commercial ships/aircraft, reinsurance, risks outside the UK).

---

## Input data required

| Group | Fields |
|---|---|
| Registration | IPT registration number, business name, accounting period (from/to) |
| Accounting basis | cash receipts vs special accounting scheme (written/accruals) |
| Standard-rate premiums | taxable premiums subject to **12%** for the period |
| Higher-rate premiums | taxable premiums subject to **20%** for the period |
| Adjustments | refunds/cancellations, credits, bad-debt relief, prior-period corrections |
| Exempt/excluded | premiums not subject to IPT (for reconciliation, not taxed) |

If the rate split or accounting basis is unclear, **ask** — do not assume all premiums are standard-rated, and do not tax exempt premiums.

---

## Conversion procedure

1. **Read the source** — premium ledger / bordereaux as CSV, JSON or pasted figures.
2. **Filter to taxable premiums** — exclude exempt and out-of-scope (non-UK risk) premiums.
3. **Split by rate** — standard-rate (12%) vs higher-rate (20%) premiums per the higher-rate scope.
4. **Apply the accounting basis** — recognise premiums on the cash basis or the special accounting scheme consistently.
5. **Compute tax and adjustments** — tax per rate, less credits/refunds and prior-period corrections, to net IPT payable.
6. **Emit the return dataset** and **validate** the arithmetic and reconciliation.

---

## Source → IPT100 field map

| From the source | → IPT return box |
|---|---|
| Standard-rate taxable premiums | Standard-rate premiums |
| Standard-rate premiums × 12% | Standard-rate tax due |
| Higher-rate taxable premiums | Higher-rate premiums |
| Higher-rate premiums × 20% | Higher-rate tax due |
| Refunds / cancellations / bad-debt relief | Adjustments / credits |
| (computed) | Net IPT payable |

---

## Document structure (return dataset)

```
IPTReturn
├── registration   (IPT number, business name)
├── period         (from, to, accounting basis)
├── standardRate   (premiums, rate, tax)
├── higherRate     (premiums, rate, tax)
├── adjustments    (credits, refunds, prior-period)
├── exemptPremiumsForReconciliation   (not taxed)
└── netTaxPayable
```

---

## Code tables

### Rates

| Rate | Value | Applies to |
|---|---|---|
| Standard | **12%** | General insurance not at the higher rate |
| Higher | **20%** | Travel insurance; insurance sold with certain vehicles/appliances; some warranties |

### Accounting basis

| Basis | Recognition |
|---|---|
| Cash | Premium taxed when received |
| Special accounting scheme | Premium taxed when written/entered (accruals) |

---

## Calculation rules

- **Standard-rate tax** = standard-rate taxable premiums × 12%.
- **Higher-rate tax** = higher-rate taxable premiums × 20%.
- **Net IPT payable** = (standard-rate tax + higher-rate tax) − adjustments/credits (refunds, cancellations, bad-debt relief, prior-period corrections).
- Exempt and non-UK-risk premiums are **not** taxed; carry them only for reconciliation.
- Round per HMRC IPT conventions; recompute every figure rather than copying a ledger total.

---

## Worked example (quarterly, end-to-end)

### Input — premium ledger summary

```
IPT reg 123 4567 89, Acme Insurance Ltd, period 2026-01-01 to 2026-03-31, cash basis
  Motor & property premiums (standard rate)      = 4,000,000.00
  Travel premiums (higher rate)                  =   250,000.00
  Life/long-term premiums (exempt)               =   900,000.00   (not taxed)
  Cancellations/refunds (standard-rate premium)  =    50,000.00  → IPT credit
```

### Output — return dataset

```json
{
  "registration": { "iptNumber": "123 4567 89", "businessName": "Acme Insurance Ltd" },
  "period": { "from": "2026-01-01", "to": "2026-03-31", "basis": "cash" },
  "standardRate": { "premiums": 4000000.00, "rate": 0.12, "taxDue": 480000.00 },
  "higherRate": { "premiums": 250000.00, "rate": 0.20, "taxDue": 50000.00 },
  "adjustments": { "refundedPremiums": 50000.00, "iptCredit": 6000.00, "priorPeriod": 0.00 },
  "exemptPremiumsForReconciliation": 900000.00,
  "netTaxPayable": 524000.00
}
```

Checks shown: standard-rate tax 4,000,000 × 12% = 480,000; higher-rate tax 250,000 × 20% = 50,000; cancellation credit 50,000 × 12% = 6,000; net payable = 480,000 + 50,000 − 6,000 = 524,000. The 900,000 exempt life premiums are excluded from tax.

---

## Validation checklist

- [ ] **Current IPT rates** (standard 12% / higher 20%) and higher-rate scope confirmed
- [ ] Premiums correctly split between standard and higher rate; **exempt and non-UK** premiums excluded from tax
- [ ] Accounting basis (cash vs special accounting scheme) applied consistently
- [ ] Standard-rate tax = premiums × 12%; higher-rate tax = premiums × 20%
- [ ] Adjustments/credits (refunds, cancellations, bad-debt relief, prior-period) applied to **tax**, not just premium
- [ ] **Net IPT payable** recomputed and reconciles to the ledger; figures match the source or discrepancies flagged

---

*Last updated: 2026-06-20 — IPT rates and higher-rate scope are set by statute and can change at a Budget; confirm the current rates, higher-rate scope, exemptions, accounting basis and filing deadline against HMRC Notice IPT1 before filing.*
