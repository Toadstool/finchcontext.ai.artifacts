# Build the Greek Periodic VAT Return (F2)

## Skill: Convert sales/purchase ledgers into the AADE periodic VAT return (Φ2) dataset

**Region:** Greece (Ελλάδα)
**Category:** VAT — Δήλωση ΦΠΑ (form Φ2 / F2), myAADE portal
**Does:** Takes the period's sales and purchase data — ideally the myDATA-classified ledger — and produces the **F2 periodic VAT return** box dataset: outputs by rate, output VAT, inputs, deductible input VAT, and the settlement (credit carried / amount payable), ready to key into or upload at myAADE.
**Schema version:** F2 (Φ2) periodic VAT declaration (box codes per the current AADE form)

> Greece reconciles the F2 **against the myDATA ledger**: outputs must tie to the period's transmitted income documents and deductible input VAT to the expenses classifications (see `einvoicing/skills/build-mydata-invoice.md` and `einvoicing/skills/build-mydata-expenses-classification.md`). Filing cadence follows the books: **monthly** for double-entry, **quarterly** for simplified books; due the last working day of the month after the period. Box codes are stable in shape but renumber occasionally — verify against the current form before keying.

---

## When this applies

- Every Greek VAT-registered business, per period, including nil returns.
- Rates: standard **24%**, reduced **13%** and **6%**, and the reduced island rates (17%/9%/4%) where applicable; plus intra-EU acquisitions/supplies and reverse-charge entries.

---

## Conversion procedure

1. **Read the source.** Accept: myDATA period summaries (income + expenses classifications), ledger CSVs (net + VAT by rate and direction), or pasted totals with per-rate detail.
2. **Extract outputs:** per rate the period's taxable outputs (net) — domestic sales by rate, plus zero-rated/exempt outputs, intra-EU supplies, and exports as separate boxes.
3. **Extract inputs:** deductible purchases (net) and their VAT by class — domestic, imports, intra-EU acquisitions; exclude VAT classified non-deductible (`VAT_366` in myDATA terms).
4. **Reverse charge / intra-EU acquisitions:** add the acquisition VAT to **both** output and input sides where fully deductible.
5. **Normalize:** amounts 2-decimal euro; period as month (`MM/YYYY`) or quarter; pro-rata (deduction percentage) applied when the business makes exempt supplies — **ask** for the pro-rata rate rather than assuming 100%.
6. **Compute the settlement:** output VAT total − deductible input VAT total ± prior-period credit = payable (χρεωστικό) or credit carried (πιστωτικό). Recompute every figure from the per-rate detail.
7. **Reconcile to myDATA:** outputs vs transmitted income per rate; input VAT vs classified deductible VAT — differences must be explained (timing, unclassified documents) before filing.
8. **Emit the box dataset** per *Document structure*; the user files at myAADE and pays by the deadline (installments where offered).

---

## Source → F2 box map (shape; pin numbers to the current form)

| From the source | → F2 area |
|---|---|
| Outputs 24% / 13% / 6% (net) | Outputs boxes `301`/`302`/`303` |
| Outputs island rates 17%/9%/4% | `304`–`306` |
| Output VAT per rate | `331`–`336` (computed) |
| Intra-EU supplies / exports / exempt | dedicated output boxes (no VAT) |
| Intra-EU acquisitions + their VAT | acquisition boxes (both sides) |
| Inputs (net, deductible) | Inputs boxes `361`+ |
| Deductible input VAT | `371`+ |
| Prior-period credit | settlement box (e.g. `401`) |
| Payable / credit result | settlement boxes (e.g. `480` credit / `511` payable) |

---

## Worked example (end-to-end)

### Input — myDATA period summary (pasted; May 2026, double-entry books)

```
Income transmitted (MARKed): 24%: net 41.000,00 / VAT 9.840,00
                             13%: net 6.000,00 / VAT 780,00
Intra-EU supply (B2B, DE):   net 8.000,00 (0%)
Expenses classified:  deductible net 22.500,00 / VAT_361 5.400,00
                      non-deductible VAT_366: 240,00
Intra-EU acquisition: net 3.000,00 → VAT 24% 720,00 (fully deductible)
Prior-period credit: 350,00
```

### After extraction + normalization (intermediate)

```json
{
  "period": {"month": 5, "year": 2026, "books": "double-entry"},
  "outputs": [
    {"rate": 24.0, "net": 41000.00, "vat": 9840.00},
    {"rate": 13.0, "net": 6000.00, "vat": 780.00},
    {"type": "intra-eu-supply", "net": 8000.00, "vat": 0.00}
  ],
  "acquisitionsIntraEU": {"net": 3000.00, "vat": 720.00, "deductible": true},
  "inputs": {"net": 22500.00, "deductibleVat": 5400.00, "nonDeductibleVat": 240.00},
  "settlement": {
    "outputVat": 11340.00,
    "inputVat": 6120.00,
    "priorCredit": 350.00,
    "payable": 4870.00
  },
  "myDataReconciliation": {"outputsTie": true, "inputVatTie": true}
}
```

### Output — F2 return dataset

```
Φ2 — Περίοδος 05/2026 (μηνιαία, διπλογραφικά)

Εκροές (outputs)
  [301] 24%: 41.000,00      [331] ΦΠΑ: 9.840,00
  [302] 13%:  6.000,00      [332] ΦΠΑ:   780,00
  Ενδοκοινοτικές παραδόσεις: 8.000,00 (0%)
  Ενδοκοινοτικές αποκτήσεις: 3.000,00 → ΦΠΑ εκροών 720,00

Εισροές (inputs)
  Φορολογητέες εισροές: 22.500,00 + 3.000,00 (ΕΑ)
  Εκπιπτόμενος ΦΠΑ: 5.400,00 + 720,00 = 6.120,00
  (μη εκπιπτόμενος 240,00 — εκτός δήλωσης)

Εκκαθάριση (settlement)
  ΦΠΑ εκροών: 9.840,00 + 780,00 + 720,00 = 11.340,00
  ΦΠΑ εισροών: 6.120,00
  Πιστωτικό προηγ. περιόδου: 350,00
  Χρεωστικό υπόλοιπο (πληρωμή): 11.340,00 − 6.120,00 − 350,00 = 4.870,00
```

The intra-EU acquisition appears on **both sides** (720,00 as output VAT and as deductible input VAT) — net zero for a fully-deductible business but both boxes must be filled; the non-deductible 240,00 (client entertainment) stays out of the input VAT entirely, exactly as the expenses classification said.

---

## Document structure

```
F2 return
├── Header        (VAT number, period, books type, amending flag)
├── Outputs       (net per rate incl. island rates; zero-rated/exempt/intra-EU/export boxes)
├── Output VAT    (per rate + acquisition/reverse-charge VAT)
├── Inputs        (net; domestic / imports / intra-EU acquisitions)
├── Input VAT     (deductible only; pro-rata applied)
└── Settlement    (prior credit, payable or credit carried)
```

---

## Code tables

### VAT rates

| Rate | Scope |
|---|---|
| `24%` | Standard |
| `13%` | Reduced (food, water, etc.) |
| `6%` | Super-reduced (medicines, books, etc.) |
| `17%/9%/4%` | Reduced island rates (where still applicable) |

### Filing cadence: double-entry books → monthly; simplified → quarterly; due the last working day of the following month.

---

## Calculation rules

- **Output VAT per rate** = net × rate, recomputed; must match the myDATA income summary within rounding.
- **Deductible input VAT** = classified deductible VAT × pro-rata % (ask for the pro-rata when exempt supplies exist).
- **Intra-EU acquisitions / reverse charge:** VAT added to outputs and (to the deductible extent) to inputs.
- **Result** = output VAT − input VAT − prior credit; negative → credit carried (or refund claim under conditions).
- Nil activity still files a nil return.

---

## Validation checklist

- [ ] Period/cadence correct for the books type; amending flag asked about
- [ ] Per-rate outputs and VAT recomputed and tied to the myDATA income ledger
- [ ] Input VAT = deductible classifications only; pro-rata applied where exempt supplies exist
- [ ] Intra-EU acquisitions on both sides; intra-EU supplies at 0% and consistent with the recap statement
- [ ] Settlement recomputed with the prior-period credit; payable matches what will be paid
- [ ] myDATA deviations explained before filing
- [ ] Box numbers checked against the current Φ2 form at myAADE

---

*Last updated: 2026-07-04 — verify box codes, island-rate applicability, and deadlines against the current AADE Φ2 form and instructions.*
