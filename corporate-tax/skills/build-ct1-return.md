# Build the CT1 Corporation Tax Return

## Skill: Convert accounts and adjustments into the Irish CT1 return dataset

**Region:** Ireland
**Category:** Corporate Tax — Form CT1 (Corporation Tax return, Revenue ROS)
**Does:** Takes a company's accounts and tax adjustments and produces the **Form CT1** dataset — trading income (Case I/II) at 12.5%, passive income at 25%, chargeable gains, reliefs, and corporation tax payable — ready to file on **Revenue Online Service (ROS)**.
**Standard:** Revenue Form CT1, filed via ROS

> The AI computes the tax figures from the data you provide; it does **not** file. The CT1 and balance of tax are due by the **23rd of the 9th month** after the accounting period-end (with preliminary tax paid earlier). Validate the computation and the iXBRL Financial Statements requirement against Revenue guidance before filing.

---

## When this applies

- An Irish-resident company (or a non-resident with an Irish branch) filing its annual corporation tax return.
- Use it to split income into the 12.5% trading rate and the 25% passive rate, apply reliefs and losses, and compute tax due.
- Not for the VAT3/RTD/VIES returns.

---

## Conversion procedure

1. **Read the source.** Accept the accounts (P&L/balance sheet) and a tax-adjustment schedule as CSV/JSON/PDF text. Identify the accounting period and tax number.
2. **Compute Case I/II trading income**: profit per accounts + add-backs (depreciation, non-deductible) − capital allowances − trading deductions.
3. **Identify passive income** (Case III/IV/V — interest, foreign income, rental) taxed at 25%.
4. **Compute chargeable gains** (re-grossed to the CGT rate) where applicable.
5. **Apply losses and reliefs** (loss relief, group relief, R&D credit), then the rates, to get corporation tax payable.
6. **Emit** the structured return dataset.
7. **Validate** with the checklist.

---

## Source → CT1 field map

| From the source | → CT1 field |
|---|---|
| Tax registration number | `company.taxNumber` |
| Accounting period | `period` |
| Profit per accounts | `profitPerAccounts` |
| Add-backs (depreciation, non-deductible) | `addBacks[]` |
| Capital allowances | `capitalAllowances` |
| Passive income (Case III/IV/V) | `passiveIncome` |
| — computed — | `tradingIncome`, `taxTrading`, `taxPassive`, `taxPayable` |

---

## Worked example (end-to-end)

### Input — accounts + adjustments

```
Profit per accounts: 400,000
Add back: depreciation 60,000
Capital allowances: 70,000
Deposit interest (passive): 20,000
R&D tax credit available: 15,000
```

### After computation (intermediate)

```json
{
  "company": { "taxNumber": "1234567T" },
  "period": { "start": "2025-01-01", "end": "2025-12-31" },
  "profitPerAccounts": 400000.00,
  "addBacks": [ { "label": "Depreciation", "amount": 60000.00 } ],
  "capitalAllowances": 70000.00,
  "tradingIncome": 390000.00,
  "passiveIncome": 20000.00,
  "taxTrading": 48750.00,
  "taxPassive": 5000.00,
  "reliefs": [ { "label": "R&D credit", "amount": 15000.00 } ],
  "taxPayable": 38750.00
}
```

### Output — CT1 return dataset

The intermediate is the CT1 payload, keyed into ROS (with the iXBRL Financial Statements attached where required).

*Normalisation notes:* trading income = 400,000 + 60,000 − 70,000 = **390,000**; trading tax = 390,000 × 12.5% = **48,750**; passive tax = 20,000 × 25% = **5,000**; tax payable = 48,750 + 5,000 − 15,000 R&D credit = **38,750**.

---

## Document structure

```
CT1 return
├── company (taxNumber)
├── period (start, end)
├── profitPerAccounts
├── addBacks[] / capitalAllowances
├── tradingIncome  → taxTrading (12.5%)
├── passiveIncome  → taxPassive (25%)
├── reliefs[] (losses, group relief, R&D credit)
└── taxPayable
```

---

## Code tables

### Income classification & rate

| Case | Income | Rate |
|---|---|---|
| Case I/II | Trading income | 12.5% |
| Case III | Foreign income, untaxed interest | 25% |
| Case IV | Miscellaneous income | 25% |
| Case V | Rental income | 25% |
| Chargeable gains | Capital gains (re-grossed) | CGT rate |

---

## Calculation rules

- **Trading income** = profit per accounts + add-backs − capital allowances − trading deductions.
- **Trading tax** = trading income × 12.5%; **passive tax** = passive income × 25%.
- **Chargeable gains** are re-grossed so that, taxed at 12.5%, the effective rate equals the CGT rate.
- **Tax payable** = trading tax + passive tax + tax on gains − reliefs/credits (losses, group relief, R&D credit), net of preliminary tax paid.
- Recompute every line; never copy a printed tax figure.

---

## Validation checklist

- [ ] Tax number and accounting period present
- [ ] Trading income recomputed (add-backs and capital allowances applied)
- [ ] Passive income separated and taxed at 25%
- [ ] Chargeable gains re-grossed correctly where present
- [ ] Losses, group relief and R&D credit applied
- [ ] Tax payable recomputed and net of preliminary tax; iXBRL accounts attached where required
- [ ] Filed on ROS by the 23rd of the 9th month after period-end

*Last updated: 2026-06-26 — verify the CT1 panels, the 12.5%/25% rates, reliefs and the iXBRL Financial Statements requirement against revenue.ie before filing.*
