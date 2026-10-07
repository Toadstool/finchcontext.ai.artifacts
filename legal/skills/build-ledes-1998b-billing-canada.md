# Build a LEDES 1998B Billing File — Canada

## Skill: Convert Canadian law-firm time and disbursement entries into a LEDES 1998B e-billing file

**Region:** Canada
**Category:** Legal — e-billing (LEDES 1998B)
**Does:** Takes a law firm's time and disbursement records for a Canadian matter and produces a **LEDES 1998B** pipe-delimited e-billing file — the standard format e-billing systems (and corporate legal departments) ingest — with **CAD** amounts, **GST/HST/PST** handling and **UTBMS** task/activity/expense codes.
**Standard:** LEDES 1998B file format (Legal Electronic Data Exchange Standard) · UTBMS code sets · Canadian sales-tax rules (GST/HST/PST/QST)

> **LEDES 1998B** is a pipe-delimited (`|`) text file beginning with the format identifier line, a header row of field names, and one row per fee or expense line, each terminated by `[]`. It carries the invoice, client, law-firm and timekeeper identifiers, UTBMS **task/activity/expense** codes, units, rates and line totals. The Canadian wrinkle is **sales tax**: GST/HST (and PST/QST in some provinces) apply to legal fees and many disbursements, so tax must be represented consistently with the receiving system's convention. Confirm the **UTBMS code set, the client's LEDES field requirements and the correct provincial tax treatment** before generating.

---

## When this applies

- Canadian firms (or firms billing Canadian matters) submitting e-bills to clients using LEDES 1998B.
- Fees and disbursements coded with UTBMS; amounts in CAD; sales tax per the matter's province.
- The invoice total must reconcile to the sum of line totals (plus tax per the agreed convention).

---

## Input data required

| Group | Fields |
|---|---|
| Invoice | invoice number, invoice date, billing period start/end, total, client & law-firm IDs, matter ID |
| Fee line | date, timekeeper ID/name/classification, UTBMS task & activity codes, hours, rate, line total, narrative |
| Expense line | date, UTBMS expense code, units, rate, line total, narrative |
| Tax | GST/HST/PST rate(s) and amounts per the province; tax representation per the client's spec |

If a required field (invoice number, client ID, line total) is missing, **ask** — do not guess identifiers or totals.

---

## Conversion procedure

1. **Read the source** — time/disbursement export (CSV/JSON/pasted).
2. **Map UTBMS codes** — task (`Lxxx`…), activity (`A1xx`), and expense (`E1xx`) codes per line.
3. **Compute line totals** — fees = hours × rate; expenses = units × rate.
4. **Apply sales tax** — GST/HST (+ PST/QST where applicable) per province, represented as the client's LEDES spec requires (line tax fields or tax lines).
5. **Emit the 1998B file** — format id, header row, one `[]`-terminated row per line.
6. **Validate** — field count per row, invoice-total reconciliation, code validity.

---

## Source → LEDES 1998B field map (representative)

| From the source | → LEDES field |
|---|---|
| Invoice date | `INVOICE_DATE` (YYYYMMDD) |
| Invoice number | `INVOICE_NUMBER` |
| Client ID | `CLIENT_ID` |
| Matter / law-firm matter ID | `LAW_FIRM_MATTER_ID` |
| Invoice description (or a billing-period summary) | `INVOICE_DESCRIPTION` |
| Line total | `LINE_ITEM_TOTAL` |
| UTBMS task code | `LINE_ITEM_TASK_CODE` |
| UTBMS activity/expense code | `LINE_ITEM_ACTIVITY_CODE` / `LINE_ITEM_EXPENSE_CODE` |
| Hours / units | `LINE_ITEM_NUMBER_OF_UNITS` |
| Rate | `LINE_ITEM_UNIT_COST` |
| Timekeeper | `TIMEKEEPER_ID` / `TIMEKEEPER_NAME` / `TIMEKEEPER_CLASSIFICATION` |
| Tax rate / amount | A separate tax line (`EXP/FEE/INV_ADJ_TYPE` = `E`, e.g. code `E124`), as in the worked example; `LINE_ITEM_TAX_RATE` / `LINE_ITEM_TAX_TOTAL` only if the client's spec adds them (they are not among the 24 LEDES 1998B fields) |

---

## Document structure (pipe-delimited)

```
LEDES1998B[]
<header row of field names>[]
<fee line>[]
<expense line>[]
...
```

Every data row has the same number of `|`-separated fields as the header (24 in LEDES 1998B) and ends with `[]`.

---

## Code tables (illustrative — confirm the client's UTBMS set)

### Sample UTBMS codes

| Code | Meaning |
|---|---|
| `L110` | Fact investigation / development |
| `L120` | Analysis / strategy |
| `A101` | Plan and prepare for |
| `A104` | Review/analyze |
| `E101` | Copying |
| `E118` | Litigation support vendors |
| `E124` | Other (e.g. a separate tax line, where the client's convention uses one) |

### Canadian sales tax (illustrative)

| Province | Tax |
|---|---|
| ON | HST 13% |
| BC | GST 5% + PST 7% |
| AB | GST 5% |
| QC | GST 5% + QST 9.975% |

---

## Calculation rules

- **Fee line total** = hours × rate; **expense line total** = units × rate.
- **Tax** computed on the taxable base at the province's rate(s); represent per the client's LEDES convention.
- **Invoice total** = Σ line totals (+ tax per convention); must reconcile exactly.
- Dates `YYYYMMDD`; amounts as plain decimals; CAD throughout.

---

## Worked example (Ontario matter — end-to-end)

### Input — time & disbursements

```
Invoice 2026-0455, date 2026-02-28, client BELLWOOD, matter BW-1180, firm 12345 (CAD, Ontario HST 13%)
  2026-02-03 TK A.Roy (Partner, ID 8801) L120/A104 review pleadings 2.0h @ 450.00
  2026-02-10 TK M.Diallo (Associate, ID 8809) L110/A101 fact investigation 3.5h @ 300.00
  Disbursement 2026-02-12 E101 copying 400 units @ 0.15
```

### Output — LEDES 1998B

```
LEDES1998B[]
INVOICE_DATE|INVOICE_NUMBER|CLIENT_ID|LAW_FIRM_MATTER_ID|INVOICE_TOTAL|BILLING_START_DATE|BILLING_END_DATE|INVOICE_DESCRIPTION|LINE_ITEM_NUMBER|EXP/FEE/INV_ADJ_TYPE|LINE_ITEM_NUMBER_OF_UNITS|LINE_ITEM_ADJUSTMENT_AMOUNT|LINE_ITEM_TOTAL|LINE_ITEM_DATE|LINE_ITEM_TASK_CODE|LINE_ITEM_EXPENSE_CODE|LINE_ITEM_ACTIVITY_CODE|TIMEKEEPER_ID|LINE_ITEM_DESCRIPTION|LAW_FIRM_ID|LINE_ITEM_UNIT_COST|TIMEKEEPER_NAME|TIMEKEEPER_CLASSIFICATION|CLIENT_MATTER_ID[]
20260228|2026-0455|BELLWOOD|BW-1180|2271.30|20260201|20260228|February 2026 fees and disbursements|1|F|2.00|0.00|900.00|20260203|L120||A104|8801|Review pleadings|12345|450.00|A.Roy|Partner|BW-1180[]
20260228|2026-0455|BELLWOOD|BW-1180|2271.30|20260201|20260228|February 2026 fees and disbursements|2|F|3.50|0.00|1050.00|20260210|L110||A101|8809|Fact investigation|12345|300.00|M.Diallo|Associate|BW-1180[]
20260228|2026-0455|BELLWOOD|BW-1180|2271.30|20260201|20260228|February 2026 fees and disbursements|3|E|400.00|0.00|60.00|20260212||E101||8809|Photocopying|12345|0.15|M.Diallo|Associate|BW-1180[]
20260228|2026-0455|BELLWOOD|BW-1180|2271.30|20260201|20260228|February 2026 fees and disbursements|4|E|1.00|0.00|261.30|20260228||E124|||HST 13% on fees and disbursements|12345|261.30|||BW-1180[]
```

Checks shown: fee line 1 = 2.0 × 450.00 = 900.00; fee line 2 = 3.5 × 300.00 = 1050.00; expense = 400 × 0.15 = 60.00; net fees+disbursements = 2010.00, HST 13% = 261.30, carried as tax line 4 (the "tax lines" option — the 24-field 1998B layout has no tax fields) → Σ line totals = invoice total = 2271.30 reconciles; dates `YYYYMMDD`; every row has the header's 24 fields and ends with `[]`.

---

## Validation checklist

- [ ] First line is `LEDES1998B[]`; header row present; every data row has the **same field count** and ends with `[]`
- [ ] Dates `YYYYMMDD`; CAD decimal amounts
- [ ] UTBMS **task/activity/expense** codes valid for the client's set
- [ ] Fee = hours × rate; expense = units × rate; **invoice total reconciles** to the line totals (+ tax per convention)
- [ ] **GST/HST/PST/QST** applied per the matter's province and represented per the client's LEDES spec
- [ ] Timekeeper IDs, classifications and client/matter IDs present and consistent

---

*Last updated: 2026-09-27 — UTBMS code sets, client-specific LEDES field requirements and Canadian provincial sales-tax rates change; confirm the client's LEDES 1998B field map, the UTBMS version and the correct provincial tax treatment before submitting.*
