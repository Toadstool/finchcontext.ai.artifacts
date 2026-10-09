# Build a LEDES 1998B Billing File — India

## Skill: Convert Indian advocate/firm time entries into a LEDES 1998B e-billing file

**Region:** India
**Category:** Legal — e-billing (LEDES 1998B)
**Does:** Takes an Indian law firm's (or advocate's) time and disbursement records for a matter and produces a **LEDES 1998B** pipe-delimited e-billing file — the standard format corporate legal departments and e-billing systems ingest — with **INR** amounts, **GST** handling and **UTBMS** task/activity/expense codes.
**Standard:** LEDES 1998B file format · UTBMS code sets · Indian GST on legal services (CGST/SGST/IGST, reverse charge where applicable)

> **LEDES 1998B** is a pipe-delimited (`|`) text file beginning with `LEDES1998B[]`, a header row of field names, and one `[]`-terminated row per fee or expense line, carrying invoice/client/firm/timekeeper identifiers, UTBMS codes, units, rates and totals. For India the key local factor is **GST**: legal services are taxable (often under **reverse charge** for business clients), so GST must be represented consistently with the receiving system's convention, and amounts are in **INR**. Confirm the **UTBMS code set, the client's LEDES field spec and the correct GST treatment (forward vs reverse charge)** before generating.

---

## When this applies

- Indian firms/advocates submitting e-bills to corporate clients using LEDES 1998B.
- Fees and disbursements coded with UTBMS; amounts in INR; GST per the client's status.
- The invoice total must reconcile to the sum of line totals (plus GST per the agreed convention).

---

## Input data required

| Group | Fields |
|---|---|
| Invoice | invoice number, invoice date, billing period, total, client & firm IDs, matter ID |
| Fee line | date, timekeeper ID/name/classification, UTBMS task & activity codes, hours, rate, line total, narrative |
| Expense line | date, UTBMS expense code, units, rate, line total, narrative |
| Tax | GST treatment (forward / reverse charge), CGST+SGST or IGST rate(s) and amounts, GSTIN of firm/client |

If a required field (invoice number, client ID, line total) is missing, **ask** — do not guess identifiers or totals.

---

## Conversion procedure

1. **Read the source** — time/disbursement export (CSV/JSON/pasted).
2. **Map UTBMS codes** — task, activity and expense codes per line.
3. **Compute line totals** — fees = hours × rate; expenses = units × rate.
4. **Apply GST** — forward charge (firm charges GST) or **reverse charge** (client pays GST), CGST+SGST (intra-state) or IGST (inter-state), represented per the client's LEDES spec.
5. **Emit the 1998B file** — format id, header row, one `[]`-terminated row per line.
6. **Validate** — field count per row, invoice-total reconciliation, code validity.

---

## Source → LEDES 1998B field map (representative)

| From the source | → LEDES field |
|---|---|
| Invoice date | `INVOICE_DATE` (YYYYMMDD) |
| Invoice number | `INVOICE_NUMBER` |
| Client ID | `CLIENT_ID` |
| Matter ID | `LAW_FIRM_MATTER_ID` |
| Invoice description (or a billing-period summary) | `INVOICE_DESCRIPTION` |
| Line total | `LINE_ITEM_TOTAL` |
| UTBMS task code | `LINE_ITEM_TASK_CODE` |
| UTBMS activity/expense code | `LINE_ITEM_ACTIVITY_CODE` / `LINE_ITEM_EXPENSE_CODE` |
| Hours / units | `LINE_ITEM_NUMBER_OF_UNITS` |
| Rate | `LINE_ITEM_UNIT_COST` |
| Timekeeper | `TIMEKEEPER_ID` / `TIMEKEEPER_NAME` / `TIMEKEEPER_CLASSIFICATION` |
| GST rate / amount | Forward charge: a separate tax line (`EXP/FEE/INV_ADJ_TYPE` = `E`, e.g. code `E124`); reverse charge: not added to the invoice total, as in the worked example. `LINE_ITEM_TAX_RATE` / `LINE_ITEM_TAX_TOTAL` only if the client's spec adds them (they are not among the 24 LEDES 1998B fields) |

---

## Document structure (pipe-delimited)

```
LEDES1998B[]
<header row of field names>[]
<fee line>[]
<expense line>[]
...
```

Every data row has the same field count as the header (24 in LEDES 1998B) and ends with `[]`.

---

## Code tables (illustrative — confirm the client's UTBMS set)

### Sample UTBMS codes

| Code | Meaning |
|---|---|
| `L120` | Analysis / strategy |
| `L210` | Pleadings |
| `A102` | Research |
| `A103` | Draft/revise |
| `A104` | Review/analyze |
| `E101` | Copying |
| `E106` | Online research |
| `E124` | Other (e.g. a separate tax line, where GST is charged on the invoice) |

### Indian GST on legal services (illustrative)

| Scenario | Treatment |
|---|---|
| Intra-state, forward charge | CGST 9% + SGST 9% |
| Inter-state, forward charge | IGST 18% |
| Business client | Often **reverse charge** (client remits GST) |

---

## Calculation rules

- **Fee line total** = hours × rate; **expense line total** = units × rate.
- **GST** at the applicable rate on the taxable base; under **reverse charge** the firm's invoice shows the tax as payable by the client (represent per the client's convention).
- **Invoice total** = Σ line totals (+ GST per convention); must reconcile exactly.
- Dates `YYYYMMDD`; amounts plain decimals; INR throughout.

---

## Worked example (Maharashtra matter, reverse charge — end-to-end)

### Input — time & disbursements

```
Invoice INV-2026-118, date 2026-02-28, client ZENCORP, matter ZC-77, firm 30012 (INR, intra-state MH, GST 18% RCM)
  2026-02-05 TK R.Iyer (Partner, ID 7001) L120/A104 advisory note 4.0h @ 12,000.00
  2026-02-11 TK S.Khan (Associate, ID 7012) L210/A103 draft petition 6.0h @ 6,000.00
  Disbursement 2026-02-14 E106 online research 1 unit @ 2,500.00
```

### Output — LEDES 1998B

```
LEDES1998B[]
INVOICE_DATE|INVOICE_NUMBER|CLIENT_ID|LAW_FIRM_MATTER_ID|INVOICE_TOTAL|BILLING_START_DATE|BILLING_END_DATE|INVOICE_DESCRIPTION|LINE_ITEM_NUMBER|EXP/FEE/INV_ADJ_TYPE|LINE_ITEM_NUMBER_OF_UNITS|LINE_ITEM_ADJUSTMENT_AMOUNT|LINE_ITEM_TOTAL|LINE_ITEM_DATE|LINE_ITEM_TASK_CODE|LINE_ITEM_EXPENSE_CODE|LINE_ITEM_ACTIVITY_CODE|TIMEKEEPER_ID|LINE_ITEM_DESCRIPTION|LAW_FIRM_ID|LINE_ITEM_UNIT_COST|TIMEKEEPER_NAME|TIMEKEEPER_CLASSIFICATION|CLIENT_MATTER_ID[]
20260228|INV-2026-118|ZENCORP|ZC-77|86500.00|20260201|20260228|February 2026 fees and disbursements|1|F|4.00|0.00|48000.00|20260205|L120||A104|7001|Advisory note|30012|12000.00|R.Iyer|Partner|ZC-77[]
20260228|INV-2026-118|ZENCORP|ZC-77|86500.00|20260201|20260228|February 2026 fees and disbursements|2|F|6.00|0.00|36000.00|20260211|L210||A103|7012|Draft petition|30012|6000.00|S.Khan|Associate|ZC-77[]
20260228|INV-2026-118|ZENCORP|ZC-77|86500.00|20260201|20260228|February 2026 fees and disbursements|3|E|1.00|0.00|2500.00|20260214||E106||7012|Online research|30012|2500.00|S.Khan|Associate|ZC-77[]
```

Checks shown: fee line 1 = 4.0 × 12,000 = 48,000; fee line 2 = 6.0 × 6,000 = 36,000; expense = 1 × 2,500 = 2,500; invoice total 86,500.00 = Σ line totals (GST 18% under reverse charge is remitted by the client and carried per the client's convention, not added to the firm's collectible total); every row has the header's 24 fields and ends with `[]`.

---

## Validation checklist

- [ ] First line is `LEDES1998B[]`; header row present; every data row has the **same field count** and ends with `[]`
- [ ] Dates `YYYYMMDD`; INR decimal amounts
- [ ] UTBMS **task/activity/expense** codes valid for the client's set
- [ ] Fee = hours × rate; expense = units × rate; **invoice total reconciles** to the line totals
- [ ] **GST** treatment correct (forward vs **reverse charge**; CGST+SGST vs IGST) and represented per the client's LEDES spec
- [ ] Timekeeper IDs, classifications and client/matter IDs present and consistent

---

*Last updated: 2026-09-27 — UTBMS code sets, client LEDES field requirements and Indian GST treatment of legal services (including reverse charge) change; confirm the client's LEDES 1998B field map, the UTBMS version and the correct GST treatment before submitting.*
