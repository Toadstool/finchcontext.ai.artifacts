# Build a NAUPA II Unclaimed Property Report

## Skill: Convert dormant-account and outstanding-check data into a NAUPA II state escheat report file

**Region:** United States
**Category:** Escheat / Unclaimed Property — NAUPA II standard electronic file (all state programs)
**Does:** Takes the holder's dormancy analysis — uncashed checks, dormant accounts, unclaimed payroll/refunds/securities — and produces the **NAUPA II** fixed-width report file (HOLDER, PROPERTY, SUMINFO records) that every US state unclaimed-property program accepts, ready for upload with the state's report/remittance.
**Schema version:** NAUPA Standard Electronic File Format II (property-type and relationship codes per the current NAUPA publication; states add local variants)

> Unclaimed property is **priority-ruled**: each item reports to the **state of the owner's last known address** (first priority) or, if unknown/foreign, the holder's state of incorporation (second priority) — so one due-diligence population usually becomes **several state files**. Dormancy periods, due-diligence letter thresholds/timing, and filing deadlines differ by state (fall cycle Oct 31/Nov 1 for most; life insurers spring) — confirm each target state's rules. The AI builds the file; the amounts must equal what the holder actually remits.

---

## When this applies

- Every US business ("holder") holding property unclaimed past the state's dormancy period: vendor/payroll checks (typically 1–5 years), customer credits/refunds, deposits, securities and dividends, insurance proceeds, gift obligations where escheatable.
- Annual cycle: dormancy cut → **due-diligence letters** (statutory window before filing) → report + remit per state in NAUPA II format.

---

## Conversion procedure

1. **Read the source.** Accept AP/payroll outstanding-check exports, dormant-account lists, or a consolidated escheat workbook (CSV/JSON): owner name, last known address, property type, check/account number, issue/last-activity date, amount, due-diligence response status.
2. **Extract the holder (HOLDER record):** legal name, FEIN, state of incorporation + date, contact, report year, report type (annual/negative), and whether remittance accompanies the report.
3. **Scope and route each item:** apply the target state's dormancy period from the last-activity date; drop items claimed during due diligence; route each remaining item to a state by the priority rules; split into one file per state.
4. **Extract each item (PROPERTY record):** owner name(s) split `last/first/middle` (or `UNKNOWN`), last known address, SSN/TIN **if held**, property type code, start date (issue/last activity), amount, interest/deduction fields, and check/account number. Aggregate under the state's small-item rule (commonly < $50 → `AGGREGATE` owner) only where allowed.
5. **Normalize:** amounts to cents in the fixed-width fields; dates `CCYYMMDD`; state codes 2-letter; property-type and owner-relationship codes from the NAUPA tables; names uppercase.
6. **Compute SUMINFO:** record counts, total amount, shares totals — recomputed from the PROPERTY records, and equal to the remittance.
7. **Emit one file per state** per *Document structure*; validate with the state's upload tool (many use the standard checker) and file with payment by the state's deadline.

---

## Source → NAUPA II field map

| From the source | → NAUPA II field |
|---|---|
| Holder legal name / FEIN | `HOLDER` — HOLDER-NAME / HOLDER-TAXID |
| State + date of incorporation | `HOLDER` — INC-STATE / INC-DATE |
| Report year / type | `HOLDER` — RPT-YEAR / RPT-TYPE |
| Owner last/first name | `PROPERTY` — OWNER-NAME-LAST / -FIRST |
| Last known address | `PROPERTY` — OWNER-ADDRESS-1..3 / CITY / STATE / ZIP |
| Owner SSN/TIN (if held) | `PROPERTY` — OWNER-TAXID |
| Property type | `PROPERTY` — PROP-TYPE (NAUPA code) |
| Issue / last-activity date | `PROPERTY` — DATE-OF-LAST-TRANSACTION |
| Amount due the owner | `PROPERTY` — AMOUNT-REPORTED |
| Deductions / interest | `PROPERTY` — DEDUCTION fields + code |
| Check / account number | `PROPERTY` — PROP-DESCRIPTION / CHECK-NUMBER |
| Owner relationship | `PROPERTY` — RELATIONSHIP-CODE |
| (computed) totals | `SUMINFO` — counts + AMOUNT-REPORTED total |

---

## Worked example (end-to-end)

### Input — AP outstanding-check export (CSV)

```csv
check_no,issue_date,payee,addr,city,state,zip,amount,dd_response
10412,2022-09-14,"MILLER, JANET R","412 OAK ST","DAYTON",OH,45402,182.50,none
10577,2022-11-02,"BRIGHT SUPPLY CO","88 CANAL RD","TOLEDO",OH,43604,940.00,none
10613,2022-12-08,"CHEN, ROBERT","77 PINE AVE","ERIE",PA,16501,45.00,none
```

Holder: Lakeview Manufacturing Inc., FEIN 34-1234567, incorporated DE 1998-05-20. Report year 2026, Ohio fall filing (3-year dormancy on vendor checks; $50 aggregate limit). Robert Chen's item routes to **Pennsylvania**, not Ohio.

### After extraction + normalization (intermediate)

```json
{
  "holder": {"name": "LAKEVIEW MANUFACTURING INC", "fein": "341234567",
             "incState": "DE", "incDate": "1998-05-20", "reportYear": 2026},
  "files": [
    {
      "state": "OH",
      "properties": [
        {"ownerLast": "MILLER", "ownerFirst": "JANET", "ownerMiddle": "R",
         "addr": "412 OAK ST", "city": "DAYTON", "state": "OH", "zip": "45402",
         "propType": "CK13", "lastActivity": "2022-09-14", "amount": 182.50,
         "checkNo": "10412", "relationship": "SO"},
        {"ownerLast": "BRIGHT SUPPLY CO", "ownerFirst": "", "ownerMiddle": "",
         "addr": "88 CANAL RD", "city": "TOLEDO", "state": "OH", "zip": "43604",
         "propType": "CK13", "lastActivity": "2022-11-02", "amount": 940.00,
         "checkNo": "10577", "relationship": "SO"}
      ],
      "suminfo": {"count": 2, "total": 1122.50}
    },
    {
      "state": "PA",
      "properties": [
        {"ownerLast": "CHEN", "ownerFirst": "ROBERT", "ownerMiddle": "",
         "addr": "77 PINE AVE", "city": "ERIE", "state": "PA", "zip": "16501",
         "propType": "CK13", "lastActivity": "2022-12-08", "amount": 45.00,
         "checkNo": "10613", "relationship": "SO"}
      ],
      "suminfo": {"count": 1, "total": 45.00}
    }
  ]
}
```

### Output — NAUPA II file for Ohio (schematic of the fixed-width records)

```
HOLDER  |TAXID 341234567|LAKEVIEW MANUFACTURING INC|INC DE 19980520|RPT-YEAR 2026|RPT-TYPE A|
PROPERTY|MILLER|JANET|R|412 OAK ST|DAYTON|OH|45402|CK13|SO|19220914->20220914|CHECK 10412|AMT 0000018250|
PROPERTY|BRIGHT SUPPLY CO|||88 CANAL RD|TOLEDO|OH|43604|CK13|SO|20221102|CHECK 10577|AMT 0000094000|
SUMINFO |RECORDS 000002|AMOUNT 0000112250|SHARES 0|
```

Amounts render as unsigned cents (`182.50` → `0000018250`); dates `CCYYMMDD`; business payees carry the whole name in the last-name field. The `|` separators are illustrative — the shipped file is contiguous fixed positions per the NAUPA II layout. The Pennsylvania item was **routed out** by the first-priority rule and produces its own file; the SUMINFO total (1,122.50) must equal the Ohio remittance exactly.

---

## Document structure

```
NAUPA II file (fixed-width, one per state)
├── HOLDER     (one — holder identity, report year/type, contact)
├── PROPERTY   (one per item; ADDPROP for extra owners on an item)
├── SECURITIES-related fields on PROPERTY (shares, CUSIP) where applicable
└── SUMINFO    (one — record count, total dollars, total shares)
```

---

## Code tables

### Property type codes (headline NAUPA codes)

| Code | Meaning | Typical dormancy |
|---|---|---|
| `CK13` | Vendor checks | 3–5 yrs |
| `MS01` | Wages / payroll checks | 1–3 yrs |
| `AC01` | Checking accounts | 3–5 yrs |
| `AC02` | Savings accounts | 3–5 yrs |
| `SC01` | Dividends | 3 yrs |
| `SC08`/`SC09` | Underlying shares | 3 yrs |
| `IN01` | Life-insurance proceeds | 3 yrs |
| `MS05` | Customer overpayments / credit balances | 3–5 yrs |
| `TR01` | Utility deposits | 1–5 yrs |

### Owner relationship codes: `SO` sole owner · `JT` joint tenants · `AD` administrator · `BF` beneficiary · `CF` custodian-for · `UN` unknown
### Deduction codes: service charges/drilling fees per the NAUPA table — must be lawful in the reporting state

---

## Calculation rules

- **Dormancy**: last-activity date + the state's period for that property type ≤ report cut-off; items that revived (owner contact, cashed) drop out.
- **Routing**: owner's last-known-address state → that state's file; no address/foreign → state of incorporation. Never split a single item across states.
- **Aggregation**: only below the state's threshold, one AGGREGATE line per property type; keep the item detail off-file for claims support.
- **SUMINFO** totals = Σ PROPERTY amounts (in cents) and counts — recomputed after routing and aggregation; must equal the remittance per state.
- Due-diligence letters: sent within the state's statutory window for items ≥ the state's letter threshold; response log drives drops.

---

## Validation checklist

- [ ] Dormancy computed per state and property type from last activity; revived items removed
- [ ] Priority-rule routing applied; one file per state; no item duplicated across files
- [ ] Due-diligence letters sent and responses honored before filing
- [ ] Names split correctly (business names whole in last-name); addresses as last known, even if stale
- [ ] Property type, relationship, and deduction codes from the current NAUPA tables; deductions lawful in that state
- [ ] SUMINFO recomputed; equals the remittance amount per state
- [ ] File validated with the state's upload checker; filed with payment by the state's deadline (most fall filings Oct 31/Nov 1)

---

*Last updated: 2026-07-04 — verify each target state's dormancy matrix, aggregate/letter thresholds, deadlines, and any state-specific NAUPA II additions before filing.*
