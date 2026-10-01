# Générer la déclaration DAS2 (honoraires et commissions)

## Skill: Convert fees/commissions paid into the French DAS2 declaration dataset

**Region:** France
**Category:** Tax — Déclaration des honoraires (DAS2), DGFiP (intégrée à la DSN ou TD/bilatéral)
**Does:** Takes a year's fees, commissions, brokerage, rebates and benefits-in-kind paid to third parties and produces the **DAS2** declaration dataset — per-beneficiary identity (SIRET/identity), amounts by nature, and the totals — ready to file with the **DGFiP**.
**Standard:** DGFiP DAS2 — déclaration des honoraires, vacations, commissions, courtages, ristournes

> The AI builds the declaration from your payment records; it does **not** file. The DAS2 reports amounts paid in the prior year above the per-beneficiary threshold; for most employers it is now filed **through the DSN** (or the TD bilateral channel) by the statutory deadline (around the time of the income-tax campaign). Amounts are reported by nature (honoraires, commissions, etc.). Validate against the DGFiP rules before filing.

---

## When this applies

- A French business that paid fees, commissions, brokerage, rebates or benefits-in-kind to third parties (non-employees) during the year.
- Use it to list each beneficiary and the amounts by nature, applying the reporting threshold.
- Not for payroll (DSN salaries) or PASRAU withholding (see `payroll/skills/build-pasrau-declaration.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON ledger of payments to third parties with beneficiary, nature and amount. Identify the declaring business (SIREN/SIRET) and the year.
2. **Classify by nature** — honoraires, commissions, courtages, ristournes, jetons de présence, avantages en nature, droits d'auteur.
3. **Apply the threshold** — include each beneficiary whose total for the year exceeds the per-beneficiary reporting threshold.
4. **Aggregate per beneficiary** by nature, plus identity (SIRET for companies, name/address for individuals).
5. **Emit** the declaration dataset with totals.
6. **Validate** with the checklist.

---

## Source → DAS2 field map

| From the source | → DAS2 field |
|---|---|
| Declarant SIREN/SIRET | `declarant.siret` |
| Year | `year` |
| Beneficiary identity (SIRET / name) | `beneficiaries[].id` |
| Honoraires / vacations | `beneficiaries[].honoraires` |
| Commissions / courtages | `beneficiaries[].commissions` |
| Ristournes | `beneficiaries[].ristournes` |
| Avantages en nature | `beneficiaries[].avantagesNature` |
| — computed — | per-beneficiary and grand totals |

---

## Worked example (end-to-end)

### Input — payments to third parties (CSV)

```
beneficiary_siret,nature,amount
30326504500011,honoraires,12000
80012345700015,commissions,8000
```

### After extraction + normalization (intermediate)

```json
{
  "declarant": { "siret": "55203453000014" },
  "year": 2025,
  "threshold": 1200.00,
  "beneficiaries": [
    { "id": "30326504500011", "honoraires": 12000.00, "commissions": 0.00, "ristournes": 0.00, "avantagesNature": 0.00, "total": 12000.00 },
    { "id": "80012345700015", "honoraires": 0.00, "commissions": 8000.00, "ristournes": 0.00, "avantagesNature": 0.00, "total": 8000.00 }
  ],
  "totals": { "honoraires": 12000.00, "commissions": 8000.00, "grandTotal": 20000.00 }
}
```

### Output — DAS2 declaration dataset

The intermediate is the DAS2 payload, transmitted through the DSN (or the TD bilateral file) to the DGFiP. Each beneficiary is one record with amounts by nature.

*Normalisation notes:* both beneficiaries exceed the reporting threshold; SIRET is 14 digits; totals are recomputed by summing each nature across beneficiaries.

---

## Document structure

```
DAS2 declaration
├── declarant (SIRET)
├── year
├── beneficiaries[]
│   ├── id (SIRET / name+address)
│   ├── honoraires / commissions / courtages
│   ├── ristournes / jetons / avantagesNature / droitsAuteur
│   └── total
└── totals (by nature, grand total)
```

---

## Code tables

### Nature of payment

| Nature | Meaning |
|---|---|
| `honoraires` | Fees / vacations |
| `commissions` | Commissions |
| `courtages` | Brokerage |
| `ristournes` | Rebates |
| `jetons` | Directors' attendance fees |
| `avantagesNature` | Benefits in kind |
| `droitsAuteur` | Author's royalties |

---

## Calculation rules

- **Per-beneficiary total** = sum of all natures for that beneficiary.
- **Threshold:** include a beneficiary only if its annual total exceeds the reporting threshold.
- **Grand totals** = sums by nature across all beneficiaries.
- Recompute every total; never copy a printed amount. SIRET must be 14 digits and valid.

---

## Validation checklist

- [ ] Declarant SIRET and year present
- [ ] Payments classified by nature
- [ ] Reporting threshold applied per beneficiary
- [ ] Each beneficiary identified (SIRET for companies; name/address for individuals)
- [ ] Per-beneficiary and grand totals recomputed
- [ ] Filed through the DSN (or TD bilateral) by the deadline

*Last updated: 2026-09-27 — verify the DAS2 reporting threshold, natures and the DSN/TD filing channel against impots.gouv.fr before filing.*
