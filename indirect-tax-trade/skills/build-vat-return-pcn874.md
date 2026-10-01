# Build the Israeli VAT Return & PCN874 File

## Skill: Convert a VAT ledger into the Israeli periodic VAT return and the PCN874 detailed file

**Region:** Israel (ישראל)
**Category:** VAT — Ma'am (מע"מ) periodic return + PCN874 (קובץ PCN874) via Shaam / the Tax Authority
**Does:** Takes a period VAT ledger (sales and inputs) and produces both the **periodic VAT return** totals (output tax, input tax on assets vs other, net payable/refund) **and** the **PCN874** fixed-width detail file that itemises transactions for the Israel Tax Authority (רשות המסים) via the Shaam interface.
**Standard:** Israel Tax Authority Ma'am periodic report + the **PCN874** record format; standard VAT rate **18%** (confirm — moved from 17% to 18% on 1 Jan 2025).

> Israel requires **two** things each period: the summary return **and** the **PCN874** structured file of individual transactions (sales, inputs, and a special record for each large/itemised invoice). VAT is filed **monthly** (turnover above the threshold) or **bi-monthly**, due by the **15th** of the following month. Input VAT splits into **inputs on equipment/assets (תשומות ציוד)** vs **other inputs (תשומות אחרות)**. Amounts are in **ILS (₪)**; PCN874 amounts are integer shekels.

---

## When this applies

- A VAT-registered *osek murshe* files the periodic Ma'am return and uploads the PCN874 file for the period.
- Due by the **15th** of the month after the reporting period (monthly or bi-monthly per turnover).
- An *osek patur* (small dealer below the exemption threshold) does **not** charge VAT or file a periodic return (annual declaration only) — excluded here.
- Excluded: zero-rated specifics (tourism, exports) keep input recovery; exempt financial/non-profit institutions follow separate reporting.

---

## Conversion procedure

1. **Read the source.** Accept a VAT ledger as CSV/JSON (date, invoice no., counterparty VAT id, base, VAT, type) or a trial-balance extract. OCR scanned ledgers first.
2. **Classify each line** into: domestic sales (output VAT), zero-rated sales, input VAT on equipment, input VAT on other, and imports.
3. **Aggregate the return totals.** Output tax, input tax (equipment + other), net = output − input (payable) or input − output (refund).
4. **Build PCN874 records.** A header (`O`) with the dealer id and period; transaction records (sales `S`, inputs `T`, etc. per the spec) for itemised invoices; a closing/summary record. Use the current record-type letters and field offsets from the Tax Authority spec.
5. **Reconcile** the PCN874 record totals to the periodic return totals — they must match exactly.
6. **Emit both outputs.** The return totals (JSON) and the fixed-width PCN874 text.
7. **Validate.** Run the checklist; confirm counterparty VAT ids and the summary record.

---

## Source → VAT return line map

| From the source | → Return line | Meaning |
|---|---|---|
| Domestic taxable sales (base) | עסקאות חייבות | Taxable transactions base |
| Output VAT on sales | מע"מ עסקאות | Output tax |
| Zero-rated sales (exports, etc.) | עסקאות אפס | Zero-rated base |
| Input VAT on equipment/assets | תשומות ציוד | Input tax on fixed assets |
| Input VAT on other inputs | תשומות אחרות | Input tax on other purchases |
| Net payable (output − input > 0) | סכום לתשלום | VAT to pay |
| Net refund (input − output > 0) | סכום להחזר | VAT to refund |

---

## PCN874 record shape (illustrative — use the current spec)

| Record | Letter | Carries |
|---|---|---|
| Header | `O` | Dealer VAT id, period (YYYYMM), totals control |
| Sales — itemised | `S` | Customer VAT id, invoice date/no., base, VAT |
| Inputs — itemised | `T` | Supplier VAT id, invoice date/no., base, VAT |
| Summary / footer | `X` | Record counts and total amounts for control |

Each record is a **fixed-width line**; field positions and the exact letters are defined by the Tax Authority PCN874 specification and must be taken from the current version.

---

## Code tables

### Rate

| Rate | % | Applies to |
|---|---|---|
| Standard | 18 | Most goods and services (17% before 2025-01-01 — verify the period's rate) |
| Zero | 0 | Exports, tourism services, certain goods |
| Exempt | — | Certain financial, rentals (residential), non-profits |

### Filing

| Item | Value |
|---|---|
| Period | Monthly or bi-monthly (by turnover) |
| Due | 15th of the following month |
| Channel | Shaam / Tax Authority online (return + PCN874 upload) |

---

## Calculation rules

- **Output tax** = taxable base × standard rate (18% from 2025), in ILS. Confirm the rate for the **period being filed** (17% for periods before 2025-01-01).
- **Input tax** = sum of VAT on valid tax invoices, split into **equipment** (תשומות ציוד) and **other** (תשומות אחרות); exclude non-deductible inputs (private use, certain vehicles).
- **Net VAT** = output tax − (equipment input + other input). Positive = pay; negative = refund.
- **PCN874 totals must equal** the periodic return totals — the summary record is a control check.
- Amounts in **integer shekels** for PCN874; never copy a printed total — recompute from the ledger.

---

## Worked example (end-to-end)

**Osek LADugma Ltd.**, VAT id **512345679**, period 03/2026 (rate 18%):

| Item | Base ILS | VAT ILS |
|---|---|---|
| Domestic taxable sales | 1,000,000 | 180,000 |
| Exports (zero-rated) | 200,000 | 0 |
| Inputs — equipment | 100,000 | 18,000 |
| Inputs — other | 300,000 | 54,000 |

Net VAT = 180,000 − (18,000 + 54,000) = **₪108,000 to pay**.

```json
{
  "vatId": "512345679",
  "period": "2026-03",
  "currency": "ILS",
  "rate_pct": 18,
  "return": {
    "taxable_sales_base": 1000000,
    "output_tax": 180000,
    "zero_rated_base": 200000,
    "input_tax_equipment": 18000,
    "input_tax_other": 54000,
    "net_payable": 108000
  },
  "pcn874_control": { "records": 5, "total_output": 180000, "total_input": 72000 }
}
```

Normalisations shown: output tax recomputed (18% × 1,000,000 = 180,000) using the period's rate; input split into equipment vs other; net = output − total input = 108,000; PCN874 control totals tie to the return.

---

## Validation checklist

- [ ] All ledger lines classified; nothing invented (no guessed VAT id or amounts)
- [ ] The **rate for the period** confirmed (18% from 2025-01-01; 17% before)
- [ ] Output tax recomputed on the taxable base; zero-rated kept separate with input recovery
- [ ] Input VAT split into equipment vs other; non-deductible inputs excluded
- [ ] Net VAT = output − total input; sign correct (pay vs refund)
- [ ] PCN874 records built with current record letters/offsets; summary record totals tie to the return
- [ ] Counterparty VAT ids present on itemised records; amounts integer shekels
- [ ] Filed and uploaded via Shaam by the 15th of the following month; figures validated before submission

---

*Last updated: 2026-09-27 — verify the current Israeli VAT rate, the PCN874 record specification, equipment/other input rules and Shaam submission requirements against the active Israel Tax Authority specification before use.*
