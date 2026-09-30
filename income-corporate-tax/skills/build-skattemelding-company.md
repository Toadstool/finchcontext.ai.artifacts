# Build the Norwegian Company Tax Return (Skattemelding)

## Skill: Convert an AS's books into the new company skattemelding dataset

**Region:** Norway
**Category:** Corporate Tax — Skattemelding for aksjeselskap (Skatteetaten, via Altinn/system submission)
**Does:** Takes a Norwegian company's trial balance and tax adjustments and produces the **new-format company skattemelding** dataset — the næringsspesifikasjon (business specification replacing the old RF-forms) with the income statement/balance mapped to standard accounts, permanent/temporary difference schedules, and the recomputed taxable income — ready for system-to-system submission or Altinn upload.
**Standard:** Skatteetaten "ny skattemelding for næringsdrivende" (skattemelding + næringsspesifikasjon, XML/JSON via Altinn3 API)

> The AI builds the dataset; submission is via an approved accounting/tax system (system-to-system) or skatteetaten.no with e-ID. The new skattemelding replaced RF-1028/RF-1167 — data is a structured **næringsspesifikasjon** keyed to standard account codes, validated on submission. Deadline: **31 May** after the income year (extensions per Skatteetaten practice). Corporate rate 22% (financial sector 25%) — verify. The temporary-difference schedule (forskjellsskjema logic) must roll: opening + movement = closing, and the movement feeds the taxable-income walk.

---

## When this applies

- Every Norwegian AS/ASA and branch files the company skattemelding annually.
- Building the dataset from a ledger export; auditing a system-produced return against the books.
- Pairs with the SAF-T Financial skill (same ledger) and the annual-accounts filing (Regnskapsregisteret skill).

---

## Conversion procedure

1. **Read the source.** Accept a trial balance (Norwegian standard chart / SAF-T account mapping), prior-year return values (opening temporary differences, losses carried forward) and the year's tax adjustments. Identify org.nr and income year.
2. **Map the P&L and balance to the næringsspesifikasjon** — revenue, costs, assets and liabilities keyed to the standard account structure the specification expects.
3. **Build the permanent differences** — non-deductible costs (representation over limits, fines), non-taxable income (fritaksmetoden dividends/gains on qualifying shares).
4. **Build the temporary differences** — per category (fixed assets: book vs saldo tax values; receivables; provisions; gains/loss account): opening, closing, movement; saldo depreciation computed per asset group rates.
5. **Recompute taxable income** — book profit ± permanent differences ± change in temporary differences − losses carried forward (unlimited carry-forward); tax at 22%.
6. **Emit the dataset** (JSON matching the specification's structure for system submission) and run the checklist.

---

## Source → skattemelding field map

| From the books | → dataset field |
|---|---|
| Org.nr / income year | `entity.orgnr`, `incomeYear` |
| Revenue / costs by standard account | `naeringsspesifikasjon.resultatregnskap[]` |
| Assets / equity / liabilities | `naeringsspesifikasjon.balanse[]` |
| Saldo groups + rates | `temporaryDifferences.fixedAssets[]` |
| Fritaksmetoden income | `permanentDifferences.exemptIncome` |
| Non-deductibles | `permanentDifferences.nonDeductible` |
| Losses carried forward | `lossCarryForward` |
| — computed — | `taxableIncome`, `tax` |

---

## Worked example (end-to-end)

### Input — year figures (extract)

```
Eksempel Handel AS, org.nr 923 456 783, income year 2025.
Book profit before tax 2,000,000 NOK.
Machinery (saldo group d, 20%): book value 1,000,000 / tax opening saldo 800,000; no additions.
Fine (non-deductible) 50,000. Dividend from qualifying subsidiary (fritaksmetoden) 300,000
(3% inntektsføring applies). Loss carried forward 150,000.
```

### Output — skattemelding dataset

```json
{
  "entity": { "orgnr": "923456783", "name": "Eksempel Handel AS" },
  "incomeYear": 2025,
  "resultat": { "bookProfitBeforeTax": 2000000 },
  "permanentDifferences": {
    "nonDeductible": [{ "item": "fine", "amount": 50000 }],
    "exemptIncome": [{ "item": "fritaksmetoden dividend", "amount": 300000, "threePctClawback": 9000 }]
  },
  "temporaryDifferences": {
    "fixedAssets": [
      {
        "saldoGroup": "d",
        "rate": 0.20,
        "taxOpening": 800000,
        "additions": 0,
        "saldoDepreciation": 160000,
        "taxClosing": 640000,
        "bookClosing": 1000000,
        "differenceClosing": 360000,
        "differenceOpening": 200000,
        "movement": 160000
      }
    ],
    "totalMovement": 160000,
    "note": "book depreciation 0 in example; movement = increase in taxable temporary difference reduces taxable income when negative — here book-vs-tax depreciation gap of 160000 recomputed from saldo"
  },
  "lossCarryForward": { "opening": 150000, "used": 150000, "closing": 0 },
  "taxableIncomeWalk": {
    "bookProfit": 2000000,
    "plusNonDeductible": 50000,
    "minusExemptIncome": -300000,
    "plusThreePct": 9000,
    "plusMinusTemporaryMovement": -160000,
    "minusLossCarryForward": -150000,
    "taxableIncome": 1449000
  },
  "tax": { "rate": 0.22, "amount": 318780 }
}
```

*Normalisation notes:* org.nr digits-only; saldo depreciation **recomputed**: 800,000 × 20% = 160,000 → tax closing 640,000; fritaksmetoden dividend exits the base but **3%** (9,000) claws back; walk recomputed: 2,000,000 + 50,000 − 300,000 + 9,000 − 160,000 − 150,000 = **1,449,000**; tax = 1,449,000 × 22% = **318,780**.

---

## Dataset structure

```
Skattemelding (company)
├── Entity + income year
├── Næringsspesifikasjon
│   ├── Resultatregnskap (standard-account P&L)
│   └── Balanse (standard-account BS)
├── Permanent differences (non-deductible / exempt + 3%)
├── Temporary differences (per category: opening, movement, closing)
├── Loss carry-forward schedule
└── Taxable income walk → tax (22%)
```

---

## Code tables

### Saldo depreciation groups (selection)

| Group | Assets | Rate |
|---|---|---|
| `a` | Office equipment | 30% |
| `c` | Trucks, buses | 24% |
| `d` | Machinery, fixtures | 20% |
| `e` | Ships | 14% |
| `h` | Buildings | 4% |
| `i` | Office buildings | 2% |
| `j` | Technical installations | 10% |

### Fritaksmetoden essentials

| Item | Treatment |
|---|---|
| Dividends/gains on qualifying EEA shares | Exempt; **3%** of dividends taxable (inntektsføring) |
| Losses on qualifying shares | Non-deductible |

---

## Calculation rules

- **Taxable income** = book profit + non-deductibles − exempt income + 3% clawback ± temporary-difference movement − losses used. Recompute every leg.
- **Saldo depreciation** per group on (opening saldo + additions − disposals) × rate; negative saldo rules and the gain/loss account (gevinst- og tapskonto, 20%/year) where relevant.
- **Temporary differences** roll: opening + movement = closing per category; the schedule total drives the walk and the deferred-tax note in the accounts.
- Losses carry forward indefinitely; use before computing tax at 22%.

---

## Validation checklist

- [ ] Næringsspesifikasjon P&L/BS ties to the trial balance (and the SAF-T export)
- [ ] Saldo depreciation recomputed per group; closing saldos roll from opening
- [ ] Fritaksmetoden items isolated with the 3% clawback applied
- [ ] Temporary-difference schedule rolls (opening + movement = closing) and matches the walk
- [ ] Loss carry-forward continuity with the prior-year return
- [ ] Taxable income and 22% tax recomputed; deadline 31 May noted
- [ ] Submitted via an approved system / Altinn and the validation feedback cleared

*Last updated: 2026-09-27 — verify the current næringsspesifikasjon structure (Altinn3 API), saldo rates and the corporate rate at skatteetaten.no before filing.*
