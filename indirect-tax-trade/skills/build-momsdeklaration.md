# Build the Swedish VAT Return (Momsdeklaration)

## Skill: Convert a VAT ledger into the Swedish Momsdeklaration dataset for Skatteverket

**Region:** Sweden (Sverige)
**Category:** VAT — Momsdeklaration (mervärdesskatt) via Skatteverket
**Does:** Takes a period VAT ledger (sales and purchases by rate and scheme) and produces the **Momsdeklaration** figure set keyed to the official **rutor** (boxes 05–62) of the Skatteverket return, ready to enter in *Mina sidor* or upload as an eSKD/SRU file.
**Standard:** Skatteverket mervärdesskattedeklaration; e-services (eSKD) / SRU file format. Standard rate **25%**, reduced **12%** and **6%**.

> Sweden is in the EU VAT system: intra-EU acquisitions and reverse charge are self-assessed (output **and** deductible input in the same period). The **momsdeklaration period** is monthly, quarterly or yearly per Skatteverket assignment. Box 49 is the net VAT to pay/recover and is **computed from the other boxes** — every figure must reconcile. Intra-EU goods/services in box 35/39 must tie to the **periodisk sammanställning** (EC Sales List). Amounts are whole **SEK**.

---

## When this applies

- A VAT-registered Swedish business files the periodic **momsdeklaration** — monthly (turnover > SEK 40m), quarterly, or yearly.
- Due dates depend on the period and turnover (the 12th/26th of the relevant month); the deadline is printed on the return.
- Intra-EU supplies of goods/services require a matching **periodisk sammanställning**.
- Excluded: businesses exempt from VAT (e.g. certain healthcare, financial services) for those supplies; very small businesses under the SEK 120,000 exemption that have not registered.

---

## Conversion procedure

1. **Read the source.** Accept a VAT ledger as CSV/JSON (date, counterparty, country, net, rate, VAT, scheme tag) or a trial-balance extract. OCR scanned ledgers first.
2. **Classify each line** by direction (output/input), rate (25/12/6/0), and scheme (domestic, reverse charge, intra-EU goods/services, export, import).
3. **Aggregate the sales boxes** (05–08): all taxable domestic turnover, whatever the rate, sums into box 05 (the form has no per-rate base boxes); self-supply (uttag), margin-scheme and voluntary-liability rental bases go in 06, 07 and 08. Reverse-charge purchases belong in 20–24 and exempt sales in 35–42.
4. **Aggregate output VAT** (10–12): VAT on domestic sales by rate.
5. **Aggregate self-assessed VAT** (30–32, 60–62): output VAT on intra-EU acquisitions, imports and domestic reverse charge.
6. **Total input VAT** (48): deductible *ingående moms*.
7. **Compute box 49** = total output VAT (boxes 10–12 + 30–32 + 60–62) − input VAT (48).
8. **Validate.** Run the checklist; confirm boxes 35/39 tie to the periodisk sammanställning.

---

## Source → ruta (box) map

| From the source | → Ruta | Meaning |
|---|---|---|
| Domestic sales taxed at 25%, 12% and 6% (all rates summed) | 05 | Momspliktig försäljning som inte ingår i någon annan ruta (base) |
| Self-supply (uttag) | 06 | Momspliktiga uttag (base) |
| Margin-scheme sales | 07 | Beskattningsunderlag vid vinstmarginalbeskattning |
| Rental income with voluntary tax liability | 08 | Hyresinkomster vid frivillig skattskyldighet (base) |
| Output VAT 25% | 10 | Utgående moms 25% |
| Output VAT 12% | 11 | Utgående moms 12% |
| Output VAT 6% | 12 | Utgående moms 6% |
| Intra-EU goods bought | 20 | Inköp varor från EU (base) |
| Intra-EU services bought | 21 | Inköp av tjänster från ett annat EU-land (base) |
| Services bought from outside the EU | 22 | Inköp av tjänster från land utanför EU (base) |
| Import value | 50 | Beskattningsunderlag vid import |
| Output VAT on EU/import/reverse charge | 30/31/32, 60/61/62 | Self-assessed output VAT by rate |
| Intra-EU goods sold | 35 | → periodisk sammanställning |
| Intra-EU services sold | 39 | → periodisk sammanställning |
| Exports outside EU | 36 | Export |
| Deductible input VAT | 48 | Ingående moms att dra av |
| Net VAT to pay / recover | 49 | Moms att betala/få tillbaka |

---

## Code tables

### Rates

| Rate | % | Output box | Applies to |
|---|---|---|---|
| Standard | 25 | 10 | Most goods and services |
| Reduced | 12 | 11 | Food, restaurants, hotels |
| Reduced | 6 | 12 | Books, newspapers, transport, culture |
| Zero | 0 | 36 | Exports |

### Period

| Period | Typical filer | Due (approx) |
|---|---|---|
| Monthly | Turnover > SEK 40m | 26th of next month |
| Monthly | Standard | 12th of second month |
| Quarterly | Turnover ≤ SEK 40m | 12th of second month |
| Yearly | Turnover ≤ SEK 1m | per assignment |

---

## Calculation rules

- **Output VAT per rate** = base × rate, rounded to whole SEK. 25% × 100,000 = 25,000.
- **Self-assessed VAT** (intra-EU acquisitions, imports, reverse charge): report output VAT in boxes 30–32/60–62 **and** deduct the same amount in box 48 where fully deductible — net zero when deductible.
- **Box 49** = (10 + 11 + 12 + 30 + 31 + 32 + 60 + 61 + 62) − 48. Positive = pay; negative = refund.
- **Boxes 35/39 must equal** the period's periodisk sammanställning totals for intra-EU goods/services.
- All amounts in **whole SEK**; never copy a printed total — recompute every box from the ledger.

---

## Worked example (end-to-end)

**Exempel AB**, momsregistreringsnummer **SE556677889901**, monthly, March 2026:

| Item | Base SEK | VAT SEK |
|---|---|---|
| Domestic sales 25% (05/10) | 100,000 | 25,000 |
| Domestic sales 12% (05/11) | 20,000 | 2,400 |
| Intra-EU goods sold (35) | 30,000 | 0 |
| Deductible input VAT (48) | — | 9,000 |

Box 49 = (25,000 + 2,400) − 9,000 = **SEK 18,400 to pay**.

```json
{
  "vatNumber": "SE556677889901",
  "period": { "year": 2026, "month": 3 },
  "currency": "SEK",
  "boxes": {
    "05": 120000,
    "10": 25000,
    "11": 2400,
    "35": 30000,
    "48": 9000,
    "49": 18400
  }
}
```

Normalisations shown: box 05 = 100,000 + 20,000 = 120,000 (bases of all rates are summed; the VAT is split by rate in boxes 10 and 11); output VAT recomputed (25% × 100,000 = 25,000; 12% × 20,000 = 2,400); box 49 = output − input = 18,400; box 35 ties to the periodisk sammanställning.

---

## Validation checklist

- [ ] All ledger lines classified to exactly one box; nothing invented (no guessed VAT number or amounts)
- [ ] Output VAT recomputed per rate (25 / 12 / 6); bases in 05–08 match the VAT in 10–12
- [ ] Self-assessed VAT on intra-EU/imports/reverse charge reported in 30–32/60–62 and deducted in 48 where deductible
- [ ] Box 49 = Σ output VAT − box 48; sign correct (pay vs refund)
- [ ] Boxes 35/39 tie to the periodisk sammanställning (EC Sales List)
- [ ] All amounts whole SEK
- [ ] Filed by the assigned deadline via Skatteverket (Mina sidor / eSKD); figures validated before submission

---

*Last updated: 2026-09-27 — verify the current Skatteverket momsdeklaration boxes, rates and the eSKD/SRU submission rules against the active Skatteverket specification before use.*
