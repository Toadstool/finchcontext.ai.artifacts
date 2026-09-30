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
