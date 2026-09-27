# Build the Norwegian VAT Return (MVA-melding)

## Skill: Convert a VAT ledger into the Norwegian MVA-melding dataset for Altinn / Skatteetaten

**Region:** Norway (Norge)
**Category:** VAT — MVA-melding (merverdiavgift) via Altinn / Skatteetaten
**Does:** Takes a period VAT ledger (sales and purchases by rate and scheme) and produces the **MVA-melding** keyed to the **SAF-T standard VAT codes** of the modern (2022-onward) Norwegian VAT return, ready to submit via the Skatteetaten API or Altinn.
**Standard:** Skatteetaten MVA-melding (the SAF-T code-based return replacing the old numbered boxes); standard rate **25%**, reduced **15%** (food), low **12%** (transport, accommodation, cinema).

> Since 2022 the MVA-melding is **code-based**, not box-based: each line is a **standard VAT code (mva-kode)** with base and tax, mirroring the SAF-T Financial codes. There is **no fixed box layout** — the return is a list of specifications by code, including reverse charge (*omvendt avgiftsplikt*), import VAT (self-assessed; code 81/82 etc.), and zero-rated. Filed **bi-monthly** (six terms), due **one month and ten days** after the term. Amounts are whole **NOK**.

---

## When this applies

- A VAT-registered (in the *Merverdiavgiftsregisteret*) business files the **MVA-melding** per term — bi-monthly by default; annual or other frequencies on application.
- Due **one month and ten days** after the term end (e.g. term 1 Jan–Feb → 10 April).
- Import VAT is **self-assessed** on the return (no payment at the border); reverse charge applies to services bought from abroad and certain domestic goods (gold, emissions).
- Excluded: businesses below the **NOK 50,000** threshold not registered; exempt-without-credit activities (health, education, financial).

---

## Conversion procedure

1. **Read the source.** Accept a VAT ledger as CSV/JSON (date, counterparty, country, base, rate, VAT, SAF-T code) or a trial-balance extract. OCR scanned ledgers first.
2. **Map each line to a standard VAT code.** Sales codes (3/31/32/33 …), purchase/deduction codes (1/11/12/13 …), reverse charge and import codes (81/82/86/87/88 …).
3. **Aggregate per code.** Sum base (*grunnlag*) and tax (*merverdiavgift*) for each code.
4. **Self-assess import & reverse charge.** Compute output VAT on imports/reverse charge **and** the deductible input where applicable (net zero when fully deductible).
5. **Compute the settlement.** Total output VAT − total deductible input VAT = amount to pay or to receive.
6. **Emit the MVA-melding.** A list of `mvaSpesifikasjonslinje` entries by code with base and tax, plus the total.
7. **Validate.** Run the checklist; confirm the codes reconcile to the SAF-T ledger.

---

## Source → standard VAT code map (illustrative)

| From the source | → mva-kode | Meaning |
|---|---|---|
| Domestic sales 25% | 3 | Output VAT, standard rate |
| Domestic sales 15% (food) | 31 | Output VAT, reduced rate |
| Domestic sales 12% (low) | 33 | Output VAT, low rate |
| Zero-rated turnover | 5 | Sales free of VAT (with credit) |
| Exempt turnover (no credit) | 6 | Outside the VAT area |
| Input VAT on purchases 25% | 1 | Deductible input, standard |
| Input VAT 15% / 12% | 11 / 13 | Deductible input, reduced/low |
| Imported goods — basis & self-assessed VAT | 81 / 82 | Import, with/without deduction |
| Services from abroad (reverse charge) | 86 / 87 | Purchase liable, with/without deduction |
| Domestic reverse charge (gold, emissions) | 88 | Purchase liable to reverse charge |

(Use the **current** Skatteetaten standard VAT code list — the codes above are illustrative.)

---

## Code tables

### Rates

| Rate | % | Applies to |
|---|---|---|
| Standard | 25 | Most goods and services |
| Reduced | 15 | Foodstuffs |
| Low | 12 | Passenger transport, accommodation, cinema, broadcasting |
| Zero | 0 | Exports, books/newspapers, electric cars (verify scope) |

### Terms (bi-monthly)

| Term | Months | Due |
|---|---|---|
| 1 | Jan–Feb | 10 Apr |
| 2 | Mar–Apr | 10 Jun |
| 3 | May–Jun | 31 Aug |
| 4 | Jul–Aug | 10 Oct |
| 5 | Sep–Oct | 10 Dec |
| 6 | Nov–Dec | 10 Feb |

---

## Calculation rules

- **Output VAT per code** = base × rate, in whole NOK. 25% × 1,000,000 = 250,000.
- **Import VAT**: self-assess output VAT on the import basis (code 81/82) and deduct the same amount where the goods are for taxable use — net zero when fully deductible.
- **Reverse charge** (services from abroad, domestic gold/emissions): output VAT on the purchase **and** deductible input where applicable.
- **Settlement** = Σ output VAT (sales + import + reverse charge) − Σ deductible input VAT. Positive = pay; negative = refund.
- All amounts in **whole NOK**; never copy a printed total — recompute every code from the ledger and reconcile to SAF-T.

---

## Worked example (end-to-end)

**Eksempel AS**, org.nr **999 888 771 MVA**, term 2 (Mar–Apr) 2026:

| Item | Base NOK | VAT NOK | Code |
|---|---|---|---|
| Domestic sales 25% | 1,000,000 | 250,000 | 3 |
| Domestic sales 15% (food) | 200,000 | 30,000 | 31 |
| Input VAT on purchases 25% | 400,000 | 100,000 | 1 |
| Services from abroad (RC) | 80,000 | 20,000 | 86 (out + in) |

Settlement = (250,000 + 30,000 + 20,000) − (100,000 + 20,000) = **NOK 180,000 to pay**.

```json
{
  "orgNumber": "999888771",
  "term": { "year": 2026, "term": 2 },
  "currency": "NOK",
  "lines": [
    { "code": "3",  "base": 1000000, "tax": 250000 },
    { "code": "31", "base": 200000,  "tax": 30000 },
    { "code": "1",  "base": 400000,  "tax": 100000 },
    { "code": "86", "base": 80000,   "tax": 20000 }
  ],
  "settlement": 180000
}
```

Normalisations shown: output VAT recomputed (25% × 1,000,000 = 250,000; 15% × 200,000 = 30,000); reverse-charge service self-assessed (output and input); settlement = output − deductible input = 180,000.

---

## Validation checklist

- [ ] Every ledger line mapped to a current Skatteetaten standard VAT code; nothing invented (no guessed org.nr or amounts)
- [ ] Output VAT recomputed per rate (25 / 15 / 12); codes match the SAF-T ledger
- [ ] Import VAT self-assessed (output) and deducted (input) where the goods are for taxable use
- [ ] Reverse-charge purchases (services from abroad, gold/emissions) self-assessed correctly
- [ ] Settlement = Σ output VAT − Σ deductible input VAT; sign correct (pay vs refund)
- [ ] Amounts in whole NOK
- [ ] Submitted via the Skatteetaten API / Altinn within one month and ten days of term end; figures validated before submission

---

*Last updated: 2026-09-27 — verify the current Skatteetaten standard VAT codes, rates, import/reverse-charge treatment and MVA-melding submission rules against the active Skatteetaten specification before use.*
