# Build an Audit PBC (Prepared-by-Client) Request List

## Skill: Convert engagement scope and a trial balance into a structured PBC request list

**Region:** Global (region-neutral, ISA / GAAS aligned)
**Category:** Audit & Assurance — PBC (Prepared-by-Client) request list
**Does:** Takes the engagement scope, period-end trial balance and prior-year file and produces a structured **PBC request list** (CSV + JSON) — one row per requested item, mapped to the financial-statement area, assertion and responsible client owner, with due dates and a status tracker the engagement team can issue and chase.
**Schema version:** Generic audit-data-request schema (aligns with ISA 230 audit documentation and ISA 300 planning); not a regulator-filed format.

> The AI builds the *request list* an external auditor sends the client at planning. It does not perform the audit or conclude on any balance. Items, due dates and owners must be confirmed by the engagement leader before issue; partner/manager sign-off on scope is assumed.

---

## When this applies

- An external (statutory) audit or a review engagement at planning stage, where the team must request supporting documents from the client.
- Output is one PBC list covering every material FS area plus standing items (minutes, agreements, confirmations, IT access).
- Excluded: the substantive testing itself, and tax-authority audit data files (see the region's SAF-T / e-audit skills).

---

## Build procedure

1. **Read the source.** Accept the engagement scope (entity, period, framework, materiality), a trial balance (CSV/JSON), and optionally last year's PBC list or FS. Parse FS captions and balances.
2. **Derive requested items.** For each material FS area (cash, receivables, inventory, fixed assets, payables, debt, equity, revenue, payroll, tax) generate the standard supporting items (lead schedule, reconciliations, ageing, agreements, confirmations). Add standing items (board/shareholder minutes, statutory registers, related-party listing, going-concern support, subsequent-events, IT/system access). If the framework or period-end is missing, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`. One item per row with a stable `ItemID` (`AREA-NN`). Map each item to an FS area code, the relevant assertion(s), a format (e.g. PDF, Excel, system export) and a client owner.
4. **Prioritize & schedule.** Flag items on the critical path (confirmations, inventory count instructions) as `Priority = High`; set `DueDate` relative to fieldwork start.
5. **Emit the list.** Produce the CSV (issue-ready) and the JSON (for tracking tools) per the *Document structure* section.
6. **Validate.** Run the *Validation checklist*; confirm every material TB area maps to at least one request.

---

## Source → PBC list field map

| From the source | → Target field |
|---|---|
| Engagement entity / period / framework | `meta.entity`, `meta.periodEnd`, `meta.framework` |
| Planning materiality | `meta.materiality` |
| TB account / caption | `items[].fsArea`, `items[].caption` |
| Standard supporting doc for the area | `items[].request` |
| Relevant assertion(s) | `items[].assertions` |
| Expected file format | `items[].format` |
| Client contact | `items[].owner` |
| Fieldwork start − lead time | `items[].dueDate` |
| Critical-path flag | `items[].priority` |
| Received / outstanding | `items[].status` |

Repeat `items[]` for every requested document.

---

## Document structure

```
PBCList
├── meta (entity, periodEnd, framework, materiality, fieldworkStart, preparedBy)
└── items[]  (1..n)
    ├── itemId          (AREA-NN, e.g. REC-01)
    ├── fsArea          (FS area code — see code tables)
    ├── caption         (FS line / topic)
    ├── request         (the document requested)
    ├── assertions[]    (E, C, RO, VA, PD, CO …)
    ├── format          (PDF | Excel | System export | Original)
    ├── owner           (client responsible person)
    ├── priority        (High | Normal)
    ├── dueDate         (YYYY-MM-DD)
    └── status          (Requested | Received | Outstanding | N/A)
```

The CSV mirrors `items[]`, one row per item, with the `meta` block carried as a header comment or a separate tab.

---

## Code tables

### FS area codes (`fsArea`)

| Code | Area |
|---|---|
| `CASH` | Cash & bank |
| `REC` | Trade & other receivables |
| `INV` | Inventory |
| `FA` | Property, plant & equipment / intangibles |
| `AP` | Trade & other payables |
| `DEBT` | Borrowings & leases |
| `EQ` | Equity & reserves |
| `REV` | Revenue |
| `PAY` | Payroll & employee benefits |
| `TAX` | Income & indirect tax |
| `GEN` | Entity-level / standing items |

### Assertion codes (`assertions`)

| Code | Assertion |
|---|---|
| `E` | Existence / occurrence |
| `C` | Completeness |
| `RO` | Rights & obligations |
| `VA` | Valuation / accuracy |
| `PD` | Presentation & disclosure |
| `CO` | Cut-off |

---

## Calculation rules

- **Coverage check:** every TB account whose absolute balance ≥ planning materiality must map to at least one PBC item; list any uncovered material account as a gap rather than dropping it.
- **Due date** = `fieldworkStart` − lead time (High priority: 10 business days before; Normal: 5). Express as a calendar date in `YYYY-MM-DD`.
- **Status rollup:** `% complete` = received items ÷ total items; recompute on every refresh — do not carry a stale figure.

---

## Worked example (end-to-end)

### Input — engagement scope + trial-balance extract

```
Entity: Northwind Trading Ltd  |  Year-end: 2025-12-31  |  Framework: IFRS
Planning materiality: 50,000  |  Fieldwork start: 2026-03-02
Trial balance (extract):
  1000 Cash at bank ............ 320,400 Dr
  1200 Trade receivables ....... 880,250 Dr
  1400 Inventory .............. 1,150,000 Dr
  4000 Revenue ............... 6,420,000 Cr
Client contacts: Finance Manager = A. Stone; Treasury = R. Patel
```

### After extraction + normalization (intermediate)

```json
{
  "entity": "Northwind Trading Ltd",
  "periodEnd": "2025-12-31",
  "framework": "IFRS",
  "materiality": 50000,
  "fieldworkStart": "2026-03-02",
  "materialAreas": ["CASH", "REC", "INV", "REV"]
}
```

### Output — PBC list (JSON)

```json
{
  "meta": {
    "entity": "Northwind Trading Ltd",
    "periodEnd": "2025-12-31",
    "framework": "IFRS",
    "materiality": 50000,
    "fieldworkStart": "2026-03-02",
    "preparedBy": "Engagement team"
  },
  "items": [
    { "itemId": "CASH-01", "fsArea": "CASH", "caption": "Cash at bank",
      "request": "Year-end bank reconciliations for all accounts", "assertions": ["E", "VA"],
      "format": "Excel", "owner": "R. Patel", "priority": "Normal", "dueDate": "2026-02-23", "status": "Requested" },
    { "itemId": "CASH-02", "fsArea": "CASH", "caption": "Cash at bank",
      "request": "List of all bank accounts for confirmation requests", "assertions": ["E", "C", "RO"],
      "format": "Excel", "owner": "R. Patel", "priority": "High", "dueDate": "2026-02-16", "status": "Requested" },
    { "itemId": "REC-01", "fsArea": "REC", "caption": "Trade receivables",
      "request": "Aged receivables listing reconciled to the GL", "assertions": ["E", "VA", "CO"],
      "format": "System export", "owner": "A. Stone", "priority": "Normal", "dueDate": "2026-02-23", "status": "Requested" },
    { "itemId": "INV-01", "fsArea": "INV", "caption": "Inventory",
      "request": "Stock count instructions and final count sheets", "assertions": ["E", "C", "VA"],
      "format": "PDF", "owner": "A. Stone", "priority": "High", "dueDate": "2026-02-16", "status": "Requested" },
    { "itemId": "REV-01", "fsArea": "REV", "caption": "Revenue",
      "request": "Revenue by month with cut-off detail around year-end", "assertions": ["C", "CO", "VA"],
      "format": "Excel", "owner": "A. Stone", "priority": "Normal", "dueDate": "2026-02-23", "status": "Requested" },
    { "itemId": "GEN-01", "fsArea": "GEN", "caption": "Governance",
      "request": "Board and shareholder minutes for the period and to date", "assertions": ["PD"],
      "format": "PDF", "owner": "A. Stone", "priority": "Normal", "dueDate": "2026-02-23", "status": "Requested" }
  ]
}
```

Normalisations shown: year-end `2025-12-31` kept ISO; due dates derived from fieldwork start `2026-03-02` (High = −10 business days → `2026-02-16`; Normal = −5 → `2026-02-23`); every material TB area (`CASH`, `REC`, `INV`, `REV`) maps to ≥1 item; standing governance item added under `GEN`.

---

## Validation checklist

- [ ] All required scope fields extracted (entity, period-end, framework, materiality); AI asked about anything missing
- [ ] Every TB account ≥ materiality maps to at least one PBC item (coverage gap flagged, never dropped)
- [ ] Each item has an `itemId`, `fsArea`, assertion(s), format, owner, priority and `dueDate`
- [ ] Standing items present (minutes, statutory registers, related parties, going concern, subsequent events, IT access)
- [ ] Critical-path items (confirmations, inventory count) flagged `High` with earlier due dates
- [ ] Dates normalised to `YYYY-MM-DD`; due dates consistent with fieldwork start
- [ ] CSV and JSON agree row-for-row; status rollup recomputed

---

*Last updated: 2026-06-23 — verify the engagement's framework, materiality basis and firm PBC template; assertion sets vary by methodology.*
