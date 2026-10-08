# Build the INK2 Corporate Tax Return (SRU Files)

## Skill: Convert a Swedish company's books into INK2 SRU files for Skatteverket

**Region:** Sweden
**Category:** Corporate Tax — Inkomstdeklaration 2 (INK2), SRU file transfer
**Does:** Takes an aktiebolag's trial balance / annual accounts and produces the **INK2 return as SRU files** — the `INFO.SRU` envelope plus `BLANKETTER.SRU` carrying the INK2R (räkenskapsschema), INK2S (skattemässiga justeringar) and main-form field codes — ready for upload via Skatteverket's filöverföring.
**Standard:** Skatteverket SRU format (INFO.SRU / BLANKETTER.SRU), current-year INK2 field-code list (SRU-koder)

> The AI builds the files; upload requires Swedish e-identification on skatteverket.se. SRU **field codes change every income year** — verify the year's SRU-kod list before filing. The INK2R must equal the adopted annual accounts, and INK2S walks book profit to taxable profit (non-deductible items, tax allocation reserves); the corporate tax then applies at the current rate (20.6%). Deadlines follow the fiscal year-end cycle (calendar-year companies: paper 1 July, e-filing later per Skatteverket's schedule).

---

## When this applies

- Every Swedish limited company (AB) and other INK2 filers — annual, per fiscal year.
- Producing SRU files from accounting exports instead of keying the return into commercial software.
- Not for the VAT return (momsdeklaration skill), employer AGI, or the K10 owner form (INK1 appendix).

---

## Conversion procedure

1. **Read the source.** Accept a trial balance (BAS chart), the adopted annual accounts, or a JSON extract. Identify org.nr, fiscal year, and the filer/contact for `INFO.SRU`.
2. **Map the balance sheet and P&L to INK2R** — each INK2R line has an SRU code (e.g. assets, equity, net turnover, personnel costs); aggregate BAS accounts to those lines.
3. **Build INK2S** — start from book profit (code for årets resultat), add back non-deductible items (representation over limits, fines, non-deductible pension premiums), deduct non-taxable items (dividends from business-related shares), apply tax allocation reserve (periodiseringsfond) changes and the standard interest add-back on reserves.
4. **Compute taxable income and tax** — taxable profit × 20.6%; carry the figure to the main-form code.
5. **Emit the SRU files** — `INFO.SRU` (sender org.nr, contact, file list) and `BLANKETTER.SRU` (`#BLANKETT INK2R-…`, `#IDENTITET`, `#UPPGIFT <code> <value>` rows, `#BLANKETTSLUT`, `#FIL_SLUT`).
6. **Validate** with the checklist (Skatteverket's file-transfer test service accepts trial uploads).

---

## Source → INK2/SRU field map

| From the books | → SRU target |
|---|---|
| Org.nr (+ file creation date and time) | `#IDENTITET <orgnr> <date> <time>` |
| Fiscal year | blankett identifier `#BLANKETT INK2R-<year>P4` / `INK2S-<year>P4` |
| Net turnover (BAS 30xx–37xx) | INK2R income-statement code (e.g. `7410`-series SRU code) |
| Personnel costs (BAS 70xx–76xx) | INK2R cost code |
| Total assets / equity | INK2R balance codes |
| Book profit (8999) | INK2S starting code |
| Non-deductible expenses | INK2S add-back codes |
| Periodiseringsfond change | INK2S reserve codes |
| Taxable income | INK2S/main-form result code |
| Filer + contact | `INFO.SRU` |

*(Codes are year-specific — resolve every line against the current SRU-kod list; the example uses illustrative codes.)*

---

## Worked example (end-to-end)

### Input — year figures (extract)

```
Exempel Handel AB, org.nr 556123-4567, fiscal year 2025-01-01..2025-12-31.
Net turnover 12,400,000 SEK; operating costs 10,900,000; net financial items -100,000;
book profit (årets resultat före skatt) 1,400,000.
Non-deductible representation 40,000; non-taxable capital gain on business shares 200,000.
New periodiseringsfond allocation: 300,000 (25% of pre-reserve taxable profit cap respected).
```

### After extraction + normalization (intermediate)

```json
{
  "orgnr": "5561234567",
  "period": "2025P4",
  "fiscalYear": { "start": "2025-01-01", "end": "2025-12-31" },
  "ink2r": { "netTurnover": 12400000, "operatingCosts": 10900000, "netFinancial": -100000, "bookProfitBeforeTax": 1400000 },
  "ink2s": {
    "bookProfit": 1400000,
    "addBacks": [{ "item": "non-deductible representation", "amount": 40000 }],
    "deductions": [{ "item": "non-taxable gain, business-related shares", "amount": 200000 }],
    "periodiseringsfond": { "allocation": 300000 },
    "taxableIncome": 940000
  },
  "tax": { "rate": 0.206, "amount": 193640 }
}
```

### Output — SRU files (illustrative field codes)

```
INFO.SRU
#DATABESKRIVNING_START
#PRODUKT SRU
#FILNAMN BLANKETTER.SRU
#DATABESKRIVNING_SLUT
#MEDIELEV_START
#ORGNR 5561234567
#NAMN Exempel Handel AB
#POSTNR 11122
#POSTORT STOCKHOLM
#MEDIELEV_SLUT

BLANKETTER.SRU
#BLANKETT INK2R-2025P4
#IDENTITET 5561234567 20260415 120000
#UPPGIFT 7410 12400000
#UPPGIFT 7511 10900000
#UPPGIFT 7650 1400000
#BLANKETTSLUT
#BLANKETT INK2S-2025P4
#IDENTITET 5561234567 20260415 120000
#UPPGIFT 7650 1400000
#UPPGIFT 7653 40000
#UPPGIFT 7751 200000
#UPPGIFT 7810 300000
#UPPGIFT 7770 940000
#BLANKETTSLUT
#FIL_SLUT
```

*Normalisation notes:* org.nr unhyphenated in SRU records; taxable income **recomputed**: 1,400,000 + 40,000 − 200,000 − 300,000 = **940,000**; tax = 940,000 × 20.6% = **193,640** (rounded per Skatteverket rules); the `#UPPGIFT` codes shown are placeholders for the year's SRU-kod list — resolve each before filing.

---

## File structure

```
INFO.SRU        (sender identity + file manifest)
BLANKETTER.SRU
├── #BLANKETT INK2R-<year>P4   räkenskapsschema (BS/P&L per SRU codes)
│   ├── #IDENTITET orgnr date time
│   └── #UPPGIFT <sru-code> <value> …
├── #BLANKETT INK2S-<year>P4   tax adjustments → taxable income
└── #FIL_SLUT
```

---

## Code tables

### Common INK2S adjustment directions

| Item | Direction |
|---|---|
| Non-deductible representation, fines, penalties | + add back |
| Non-taxable dividends/gains on business-related shares (näringsbetingade andelar) | − deduct |
| Periodiseringsfond allocation (max 25% of profit) | − deduct |
| Periodiseringsfond reversal (year 6 at latest) | + add back |
| Standard interest on reserves (schablonintäkt) | + add back |

---

## Calculation rules

- **Taxable income** = book profit + add-backs − deductions − net reserve allocation; recompute, never copy the accountant's memo figure.
- **Periodiseringsfond** ≤ 25% of the pre-allocation taxable profit; reserves reverse within 6 years; the annual schablonintäkt on outstanding reserves is computed at the government borrowing rate.
- **Tax** = taxable income × 20.6% (current rate — verify).
- INK2R must equal the **adopted** annual accounts (the same figures filed to Bolagsverket).

---

## Validation checklist

- [ ] Every `#UPPGIFT` code resolved against the current year's SRU-kod list
- [ ] INK2R ties to the adopted annual accounts line for line
- [ ] INK2S walk recomputed (book profit → taxable income), reserve cap respected
- [ ] Tax at the current rate; öre-rounding per Skatteverket practice
- [ ] `INFO.SRU` sender identity and file manifest consistent with `BLANKETTER.SRU`
- [ ] Test upload accepted by Skatteverket's filöverföring test service before live filing

*Last updated: 2026-09-27 — SRU codes, the INK2 form set and the corporate rate are year-specific; verify against skatteverket.se (SRU-koder and filöverföring specifications) before filing.*
