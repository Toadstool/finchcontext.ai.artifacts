# Build the Uniform Format File (מבנה אחיד / BKMVDATA)

## Skill: Convert accounting records into the Israeli Tax Authority uniform-structure file

**Region:** Israel
**Category:** Audit & Assurance — Uniform Format File (מבנה אחיד, SHAAM 1.31)
**Does:** Takes a period's accounting records (general ledger, documents, inventory) and produces the **uniform-structure export** — the `BKMVDATA.txt` data file and its `INI.txt` control/index file — that a computerised bookkeeping system must produce on demand for an Israel Tax Authority audit.
**Standard:** Israel Tax Authority "מבנה אחיד" uniform file structure, version 1.31 (SHAAM)

> The AI assembles the record set and the control totals from your data; you must export it from your certified bookkeeping software for an actual audit. The file is produced **on demand** when an ITA inspector requests it (and the structure must always be producible). Record types and field positions are fixed by the specification — validate the byte layout and the `INI.txt` record counts before relying on it.

---

## When this applies

- An Israeli business with computerised bookkeeping that must be able to export its records in the uniform structure for a tax audit.
- Use it to map the ledger, documents and inventory into the fixed record types (A100 opening, C100 documents, D110/D120 document lines, B100 journal entries, M100 inventory, Z900 closing).
- Not for the periodic VAT return / PCN874 (see `indirect-tax-trade/skills/build-vat-return-pcn874.md`) or Form 126.

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON export of the general ledger, sales/purchase documents and inventory. Identify the business file number (מספר תיק) and the period.
2. **Build the header records** — `A000` (INI summary) and `A100` (data opening) with the business identifiers and software registration number.
3. **Emit document records** — `C100` (document header) with `D110`/`D120` lines for each invoice/receipt.
4. **Emit journal records** — `B100` (journal transactions) and `B110` (accounts).
5. **Emit inventory records** — `M100` where applicable.
6. **Close** with `Z900` and compute the **`INI.txt`** record-type counts and totals.
7. **Validate** with the checklist (record counts in INI must equal the data file).

---

## Source → uniform-file record map

| From the source | → Record / field |
|---|---|
| Business file number | `A100` business id |
| Software registration number | `A000` / `A100` software id |
| Each accounting document | `C100` header + `D110`/`D120` lines |
| Each journal entry | `B100` transaction + `B110` account |
| Each inventory item | `M100` |
| Per-type record counts | `INI.txt` summary |

---

## Worked example (end-to-end)

### Input — ledger + documents (CSV)

```
type,doc_no,date,counterparty_id,amount,vat
invoice,1001,2026-03-04,514999994,10000,1800
journal,JE-55,2026-03-04,,10000,
```

### After extraction + normalization (intermediate)

```json
{
  "business": { "fileNumber": "512345679", "softwareReg": "12345678" },
  "period": { "from": "2026-01-01", "to": "2026-03-31" },
  "records": {
    "A100": 1,
    "C100": 1,
    "D110": 1,
    "B100": 1,
    "B110": 1,
    "Z900": 1
  },
  "documents": [
    { "type": "C100", "docNo": "1001", "date": "20260304", "counterparty": "514999994", "amount": 10000.00, "vat": 1800.00 }
  ],
  "ini": { "totalRecords": 6, "byType": { "A100": 1, "C100": 1, "D110": 1, "B100": 1, "B110": 1, "Z900": 1 } }
}
```

### Output — BKMVDATA.txt (fixed-position records, illustrative)

```
A100000000001512345679...20260101
C100000000002512345679...100120260304514999994...
D110000000003...1001...10000...
B100000000004...JE-55...
B110000000005...
Z900000000006512345679...
```

And the matching `INI.txt` records each record-type code with its count and the grand total (here 6).

*Normalisation notes:* dates are `YYYYMMDD`; each record begins with its type code and a running record number; the `INI.txt` per-type counts must equal the number of each record type written to `BKMVDATA.txt`.

---

## Document structure

```
Uniform file (two files)
├── INI.txt   — record-type counts + grand total (the index)
└── BKMVDATA.txt
    ├── A100  data opening (business + period)
    ├── C100  document header  → D110/D120 lines
    ├── B100  journal transaction → B110 account
    ├── M100  inventory (where applicable)
    └── Z900  data closing
```

---

## Code tables

### Record types (selected)

| Code | Record |
|---|---|
| `A000` | INI summary record |
| `A100` | Data file opening |
| `C100` | Document header |
| `D110` | Document line (item) |
| `D120` | Document receipt/payment line |
| `B100` | Journal transaction |
| `B110` | Account in the chart of accounts |
| `M100` | Inventory item |
| `Z900` | Data file closing |

---

## Calculation rules

- **Record numbering** is sequential within `BKMVDATA.txt`; each record carries its running number.
- **`INI.txt` counts** = the exact number of each record type written; the grand total = sum of all records.
- **Document totals** (amount + VAT) on `C100` must equal the sum of their `D110`/`D120` lines.
- Dates are `YYYYMMDD`; identifiers are unpadded numeric where the spec requires. Recompute all counts and totals; never copy a printed total.

---

## Validation checklist

- [ ] Business file number, software registration and period present
- [ ] `A100` opening and `Z900` closing records present
- [ ] Each document's `C100` total equals its `D110`/`D120` lines
- [ ] Journal `B100`/`B110` records balanced
- [ ] `INI.txt` per-type counts and grand total equal the records in `BKMVDATA.txt`
- [ ] Field positions, codes and date format match the 1.31 specification
- [ ] File produced from certified software and validatable on demand for the ITA

*Last updated: 2026-09-27 — verify the record types, field positions and INI control totals against the Israel Tax Authority uniform-structure (מבנה אחיד) 1.31 specification before relying on the export.*
