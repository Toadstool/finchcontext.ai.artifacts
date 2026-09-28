# Build the Swiss VAT Annual Reconciliation (Umsatzabstimmung / Finalisierung)

## Skill: Convert the year's VAT figures into the Swiss annual reconciliation dataset

**Region:** Switzerland
**Category:** VAT — Annual reconciliation (Umsatz- und Bezugsteuerabstimmung / Finalisierung, ESTV)
**Does:** Takes the year's filed periodic VAT returns plus the annual accounts and produces the **VAT annual reconciliation** dataset — turnover reconciliation (Umsatzabstimmung), input-tax reconciliation (Vorsteuerabstimmung), and any correction to declare — ready to submit the **Finalisierung** to the **ESTV**.
**Standard:** ESTV annual VAT reconciliation / finalisation (MWSTG art. 72)

> The AI computes the reconciliation from your returns and accounts; it does **not** file. The annual reconciliation (Finalisierung) is due within **180 days** after the financial year-end; any difference must be corrected (a correction return). This is **distinct** from the periodic MWST-Abrechnung (see `indirect-tax-trade/skills/build-mwst-abrechnung.md`) — it reconciles the four quarters/two semesters to the audited accounts.

---

## When this applies

- A Swiss VAT-registered business performing the mandatory annual reconciliation of declared VAT to the annual accounts.
- Use it to tie declared turnover and input tax to the books and quantify any correction to finalise.
- Not for a periodic return — this reconciles the periods already filed.

---

## Conversion procedure

1. **Read the source.** Accept the year's filed VAT returns (per period) and the annual accounts / trial balance (CSV/JSON). Identify the VAT number (UID/MWST) and financial year.
2. **Turnover reconciliation** — compare total declared turnover (by rate) to the revenue per the accounts; identify differences (timing, non-taxable, corrections).
3. **Input-tax reconciliation** — compare declared input tax to the input tax per the accounts; identify differences.
4. **Quantify the correction** — net VAT to pay or recover from the reconciliation.
5. **Emit** the reconciliation dataset (declared vs accounts vs difference) and the finalisation correction.
6. **Validate** with the checklist.

---

## Source → reconciliation field map

| From the source | → Field |
|---|---|
| VAT number (UID/MWST) | `business.uid` |
| Financial year | `year` |
| Declared turnover by rate (from returns) | `turnover.declared` |
| Turnover per accounts | `turnover.perAccounts` |
| Declared input tax (from returns) | `inputTax.declared` |
| Input tax per accounts | `inputTax.perAccounts` |
| — computed — | `turnover.difference`, `inputTax.difference`, `correction` |

---

## Worked example (end-to-end)

### Input — returns + accounts

```
Declared turnover (8.1% standard) per 4 quarters: 4,000,000
Revenue per accounts (standard-rated): 4,050,000
Declared input tax: 180,000
Input tax per accounts: 182,000
```

### After computation (intermediate)

```json
{
  "business": { "uid": "CHE-123.456.789 MWST" },
  "year": 2025,
  "turnover": {
    "declared": 4000000.00,
    "perAccounts": 4050000.00,
    "difference": 50000.00,
    "vatOnDifference": 4050.00
  },
  "inputTax": {
    "declared": 180000.00,
    "perAccounts": 182000.00,
    "difference": 2000.00
  },
  "correction": { "additionalOutputTax": 4050.00, "additionalInputTax": 2000.00, "netPayable": 2050.00 }
}
```

### Output — finalisation reconciliation dataset

The intermediate is the reconciliation payload; the `correction.netPayable` is declared via a correction return in the ESTV portal as part of the Finalisierung.

*Normalisation notes:* turnover difference 50,000 × 8.1% = **4,050** additional output tax; input-tax difference **2,000**; net correction payable = 4,050 − 2,000 = **2,050**.

---

## Document structure

```
VAT annual reconciliation
├── business (uid)
├── year
├── turnover { declared, perAccounts, difference, vatOnDifference }
├── inputTax { declared, perAccounts, difference }
└── correction { additionalOutputTax, additionalInputTax, netPayable }
```

---

## Code tables

### Swiss VAT rates (confirm for the year)

| Rate | Use |
|---|---|
| 8.1% | Standard rate |
| 2.6% | Reduced rate |
| 3.8% | Special rate (accommodation) |

---

## Calculation rules

- **Turnover difference** = turnover per accounts − declared turnover; VAT on the difference at the applicable rate.
- **Input-tax difference** = input tax per accounts − declared input tax.
- **Net correction** = additional output tax − additional input tax (positive = pay; negative = recover).
- Recompute every figure; reconcile by rate. Differences must be explained (timing vs error).

---

## Validation checklist

- [ ] VAT number and financial year present
- [ ] Declared turnover (by rate) reconciled to revenue per accounts
- [ ] Declared input tax reconciled to input tax per accounts
- [ ] VAT on turnover difference computed at the correct rate
- [ ] Net correction recomputed and explained
- [ ] Finalisation correction filed within 180 days of year-end via ESTV

*Last updated: 2026-06-26 — verify the Swiss VAT rates, the finalisation deadline and reconciliation rules (MWSTG art. 72) against estv.admin.ch before filing.*
