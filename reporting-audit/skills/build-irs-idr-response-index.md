# Build an IRS Information Document Request (IDR) Response Index

## Skill: Convert an IRS Form 4564 IDR and a document set into a structured response index

**Region:** United States
**Category:** Audit & Assurance — IRS examination / LB&I IDR (Form 4564)
**Does:** Takes an IRS **Information Document Request** (Form 4564) and the taxpayer's document set and produces a structured **response index** (CSV + JSON) — one row per IDR line item mapped to the responsive documents, Bates ranges, privilege/withheld status, page counts and a delivery tracker that ties the production back to each numbered request.
**Schema version:** Generic IDR-response index (aligns with IRS LB&I IDR enforcement process and IRM 4.46); not an e-filed format.

> The AI organizes and indexes the response to an IRS IDR; it does not give legal advice or decide privilege. Privilege/withheld calls must be confirmed by counsel. Respond by the IDR due date and through the channel the examiner specifies; the AI flags missing or undated requests.

---

## When this applies

- A taxpayer under IRS examination responding to one or more Form 4564 IDRs (LB&I or other).
- Output is one index covering every numbered IDR line item, the responsive documents and their Bates ranges, and the production cover/transmittal summary.
- Excluded: substantive tax positions, the documents' content review, and any privilege determination (counsel decides; the AI records the flag).

---

## Response procedure

1. **Read the source.** Accept the IDR (PDF/text of Form 4564: IDR number, date issued, response due date, examiner, numbered requests) and a document inventory (CSV/JSON: doc id, title, pages, source). Parse both.
2. **Map requests to documents.** For each numbered IDR item, list the responsive document ids. If an item has no responsive document, mark `status = No responsive documents` with a note — do not leave it blank.
3. **Normalize.** Dates → `YYYY-MM-DD`. Assign Bates ranges sequentially per the production prefix (`PREFIX000001`). Page counts as integers.
4. **Flag handling.** Mark each document `Produced`, `Withheld-Privilege` (with privilege basis to be confirmed by counsel), `Redacted`, or `Provided separately`. Withheld items roll into a privilege summary.
5. **Build the index & transmittal.** One row per IDR item × document; plus a transmittal summary (IDR number, due date, total documents, total pages, withheld count).
6. **Validate.** Run the *Validation checklist*; confirm every IDR item is addressed and Bates ranges are contiguous and non-overlapping.

---

## Source → response index field map

| From the source | → Target field |
|---|---|
| IDR number | `meta.idrNumber` |
| Date issued / due date | `meta.dateIssued`, `meta.dueDate` |
| Examiner / agent | `meta.examiner` |
| Taxpayer / tax period(s) | `meta.taxpayer`, `meta.taxPeriods` |
| Production (Bates) prefix | `meta.batesPrefix` |
| IDR line item number | `rows[].itemNo` |
| IDR item text | `rows[].request` |
| Responsive document id / title | `rows[].docId`, `rows[].docTitle` |
| Bates range | `rows[].batesStart`, `rows[].batesEnd` |
| Page count | `rows[].pages` |
| Status / privilege basis | `rows[].status`, `rows[].privilegeBasis` |
| Withheld documents | `privilegeLog[]` (`docId`, `basis`, `description`) |
| Totals / coverage | `summary.docCount`, `summary.pageCount`, `summary.withheldCount`, `summary.itemsAddressed`, `summary.itemsTotal` |

---

## Document structure

```
IDRResponse
├── meta (idrNumber, dateIssued, dueDate, examiner, taxpayer, taxPeriods, batesPrefix)
├── rows[]  (one per IDR item × responsive doc)
│   ├── itemNo / request
│   ├── docId / docTitle / pages
│   ├── batesStart / batesEnd
│   ├── status            (Produced | Withheld-Privilege | Redacted | Provided separately | No responsive documents)
│   └── privilegeBasis    ("" unless withheld)
├── privilegeLog[]        (withheld docs: docId, basis, description)
└── summary (docCount, pageCount, withheldCount, itemsAddressed, itemsTotal)
```

---

## Code tables

### Document status (`status`)

| Status | Meaning |
|---|---|
| `Produced` | Provided in full |
| `Redacted` | Provided with redactions (note basis) |
| `Withheld-Privilege` | Withheld; appears in privilege log |
| `Provided separately` | Large/native file delivered outside the package |
| `No responsive documents` | None exist for this IDR item |

---

## Calculation rules

- **Bates assignment:** sequential, zero-padded, `batesPrefix + counter`; `batesEnd = batesStart + pages − 1`; ranges must be contiguous and non-overlapping across the production.
- **Coverage:** `itemsAddressed` = distinct IDR item numbers with at least one row; must equal `itemsTotal` (the count of numbered requests) — flag any gap.
- **Totals:** `docCount` = distinct produced/redacted doc ids; `pageCount` = Σ pages of produced/redacted docs; `withheldCount` = rows with `Withheld-Privilege`. Recompute — do not copy a stated total.

---

## Worked example (end-to-end)

### Input — IDR + document inventory

```
Form 4564 — IDR No. LBI-2026-014, issued 2026-02-02, response due 2026-03-04
Examiner: RA J. Okafor | Taxpayer: Meridian Manufacturing Inc | Tax period: 2023
Production (Bates) prefix: MERID
Requests:
  1. Trial balance and general ledger for FY2023.
  2. All intercompany service agreements in effect during FY2023.
  3. Transfer pricing documentation (if any) for FY2023.
Documents:
  D-100 FY2023 Trial Balance (PDF, 4 pages)
  D-101 FY2023 General Ledger (PDF, 220 pages)
  D-110 Intercompany Services Agreement - ParentCo (PDF, 12 pages)
  D-120 TP study memo - draft (PDF, 30 pages) [counsel: privileged, attorney work product]
```

### After extraction + normalization (intermediate)

```json
{
  "idrNumber": "LBI-2026-014",
  "dueDate": "2026-03-04",
  "items": [
    { "itemNo": 1, "docs": ["D-100", "D-101"] },
    { "itemNo": 2, "docs": ["D-110"] },
    { "itemNo": 3, "docs": ["D-120"], "withheld": ["D-120"] }
  ]
}
```

### Output — response index (JSON)

```json
{
  "meta": { "idrNumber": "LBI-2026-014", "dateIssued": "2026-02-02", "dueDate": "2026-03-04",
            "examiner": "RA J. Okafor", "taxpayer": "Meridian Manufacturing Inc",
            "taxPeriods": ["2023"], "batesPrefix": "MERID" },
  "rows": [
    { "itemNo": 1, "request": "Trial balance and general ledger for FY2023",
      "docId": "D-100", "docTitle": "FY2023 Trial Balance", "pages": 4,
      "batesStart": "MERID000001", "batesEnd": "MERID000004", "status": "Produced", "privilegeBasis": "" },
    { "itemNo": 1, "request": "Trial balance and general ledger for FY2023",
      "docId": "D-101", "docTitle": "FY2023 General Ledger", "pages": 220,
      "batesStart": "MERID000005", "batesEnd": "MERID000224", "status": "Produced", "privilegeBasis": "" },
    { "itemNo": 2, "request": "Intercompany service agreements in effect during FY2023",
      "docId": "D-110", "docTitle": "Intercompany Services Agreement - ParentCo", "pages": 12,
      "batesStart": "MERID000225", "batesEnd": "MERID000236", "status": "Produced", "privilegeBasis": "" },
    { "itemNo": 3, "request": "Transfer pricing documentation for FY2023",
      "docId": "D-120", "docTitle": "TP study memo - draft", "pages": 30,
      "batesStart": "", "batesEnd": "", "status": "Withheld-Privilege",
      "privilegeBasis": "Attorney work product (confirm with counsel)" }
  ],
  "privilegeLog": [
    { "docId": "D-120", "basis": "Attorney work product (confirm with counsel)", "description": "Draft transfer-pricing study memo" }
  ],
  "summary": { "docCount": 3, "pageCount": 236, "withheldCount": 1, "itemsAddressed": 3, "itemsTotal": 3 }
}
```

Normalisations shown: dates ISO (`2026-03-04`); Bates contiguous (`MERID000001`–`MERID000236`; `batesEnd = start + pages − 1`); withheld document `D-120` carries no Bates and rolls into `privilegeLog`; totals recomputed (`pageCount = 4 + 220 + 12 = 236`; produced docs only); `itemsAddressed (3) = itemsTotal (3)` — full coverage.

---

## Validation checklist

- [ ] IDR number, date issued and due date extracted (AI flagged if the IDR is undated)
- [ ] Every numbered IDR item appears in at least one row (no responsive docs marked explicitly, not blank)
- [ ] Bates ranges contiguous, non-overlapping, `batesEnd = batesStart + pages − 1`
- [ ] Withheld documents excluded from production Bates and listed in the privilege log (basis flagged for counsel)
- [ ] `docCount`, `pageCount`, `withheldCount` recomputed; `itemsAddressed = itemsTotal`
- [ ] Dates `YYYY-MM-DD`; CSV and JSON agree row-for-row
- [ ] Response prepared for delivery by the due date through the examiner's specified channel

---

*Last updated: 2026-06-23 — verify the IDR's specific instructions, due date and delivery channel; privilege and redaction calls are counsel's, not the AI's.*
