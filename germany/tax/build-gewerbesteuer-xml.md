# Gewerbesteuererklärung (Trade Tax Return) als ELSTER-XML erzeugen

## Skill: Convert trade-income data into the German trade-tax return (ELSTER XML)

**Region:** Germany
**Category:** Tax — Gewerbesteuererklärung (Trade Tax, ELSTER / ERiC)
**Does:** Takes a business's taxable income and the trade-tax add-backs/reductions and produces the **Gewerbesteuererklärung** dataset — the trade income (Gewerbeertrag), the base amount (Steuermessbetrag) at 3.5%, and the trade tax at the municipal multiplier (Hebesatz) — ready to transmit to the tax office via **ELSTER**.
**Standard:** Gewerbesteuererklärung (GewSt), filed via ELSTER/ERiC (GewStG)

> The AI computes the figures from the data you provide; it produces the structured dataset, not the signed ERiC transmission (that is done by ELSTER software). The trade-tax return is filed annually with the income/corporate-tax return (generally by **31 July** of the following year, later with an adviser). The municipality assesses the final tax by applying its **Hebesatz** to the Messbetrag. Validate the add-backs and reductions against the GewStG before filing.

---

## When this applies

- A German business (sole trader, partnership, GmbH, etc.) subject to trade tax filing its annual Gewerbesteuererklärung.
- Use it to adjust the income-/corporate-tax profit by the §8 add-backs and §9 reductions, compute the Messbetrag, and apply the Hebesatz.
- Not for the VAT (UStVA) or corporate income tax (KSt/E-Bilanz) returns.

---

## Conversion procedure

1. **Read the source.** Accept the taxable profit (from the income/corporate tax computation) plus the add-back and reduction schedules (CSV/JSON). Identify the trade-tax number and municipality (with its Hebesatz).
2. **Add back §8 items** — e.g. 25% of financing costs above the €200,000 allowance, portions of rents/leases.
3. **Deduct §9 reductions** — e.g. 1.2% of the property's Einheitswert, certain dividends, foreign permanent-establishment income.
4. **Apply the loss carryforward** and, for sole traders/partnerships, the **€24,500** allowance (Freibetrag).
5. **Compute the Messbetrag** = adjusted trade income × **3.5%**, then trade tax = Messbetrag × Hebesatz.
6. **Emit** the structured return dataset.
7. **Validate** with the checklist.

---

## Source → GewSt field map

| From the source | → GewSt field |
|---|---|
| Trade-tax number | `betrieb.steuernummer` |
| Municipality + Hebesatz | `gemeinde`, `hebesatz` |
| Taxable profit (ESt/KSt) | `gewinn` |
| §8 add-backs | `hinzurechnungen[]` |
| §9 reductions | `kuerzungen[]` |
| Loss carryforward | `verlustvortrag` |
| — computed — | `gewerbeertrag`, `messbetrag`, `gewerbesteuer` |

---

## Worked example (end-to-end)

### Input — profit + adjustments

```
Gewinn aus Gewerbebetrieb: 500.000
Hinzurechnung (25% der Finanzierungsentgelte über Freibetrag): 20.000
Kürzung (1,2% Einheitswert Grundbesitz): 6.000
Hebesatz der Gemeinde: 400%
Rechtsform: GmbH (kein Freibetrag)
```

### After computation (intermediate)

```json
{
  "betrieb": { "steuernummer": "9101012345678", "rechtsform": "GmbH" },
  "gemeinde": "Beispielstadt",
  "hebesatz": 4.00,
  "gewinn": 500000.00,
  "hinzurechnungen": [ { "label": "25% Finanzierungsentgelte", "amount": 20000.00 } ],
  "kuerzungen": [ { "label": "1,2% Einheitswert", "amount": 6000.00 } ],
  "verlustvortrag": 0.00,
  "freibetrag": 0.00,
  "gewerbeertrag": 514000.00,
  "messzahl": 0.035,
  "messbetrag": 17990.00,
  "gewerbesteuer": 71960.00
}
```

### Output — Gewerbesteuererklärung dataset

The intermediate is the return payload; ELSTER/ERiC software wraps it into the signed transmission to the Finanzamt.

*Normalisation notes:* Gewerbeertrag = 500,000 + 20,000 − 6,000 = **514,000** (rounded down to the full 100 €); Messbetrag = 514,000 × 3.5% = **17,990**; Gewerbesteuer = 17,990 × 400% = **71,960**. A GmbH gets **no** €24,500 Freibetrag.

---

## Document structure

```
Gewerbesteuererklärung
├── betrieb (Steuernummer, Rechtsform)
├── gemeinde / hebesatz
├── gewinn (aus ESt/KSt)
├── hinzurechnungen[] (§8)
├── kuerzungen[] (§9)
├── verlustvortrag / freibetrag
├── gewerbeertrag
├── messbetrag (× 3,5%)
└── gewerbesteuer (× Hebesatz)
```

---

## Code tables

### Key parameters

| Parameter | Value |
|---|---|
| Steuermesszahl | 3.5% |
| Freibetrag (Einzelunternehmen/Personengesellschaft) | €24,500 |
| Freibetrag (Kapitalgesellschaft) | €0 |
| Finanzierungsentgelte-Freibetrag (§8 Nr. 1) | €200,000 |

---

## Calculation rules

- **Gewerbeertrag** = Gewinn + §8 Hinzurechnungen − §9 Kürzungen − Verlustvortrag; **rounded down to the full €100**.
- For sole traders/partnerships, deduct the **€24,500** Freibetrag before applying the Messzahl.
- **Messbetrag** = Gewerbeertrag × 3.5%.
- **Gewerbesteuer** = Messbetrag × Hebesatz (the municipality's multiplier).
- Recompute every figure; never copy a printed amount.

---

## Validation checklist

- [ ] Trade-tax number, municipality and Hebesatz present
- [ ] §8 add-backs applied (financing-cost allowance respected)
- [ ] §9 reductions applied
- [ ] Loss carryforward and, where applicable, the €24,500 Freibetrag deducted
- [ ] Gewerbeertrag rounded down to €100; Messbetrag at 3.5%
- [ ] Gewerbesteuer = Messbetrag × Hebesatz
- [ ] Dataset validated in ELSTER software before transmission

*Last updated: 2026-06-26 — verify the §8/§9 add-back and reduction rules, the Freibetrag and the municipal Hebesatz against the GewStG and the Gemeinde before filing.*
