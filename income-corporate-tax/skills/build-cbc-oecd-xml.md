# Build an OECD Country-by-Country Report XML (CbC)

## Skill: Convert group per-jurisdiction data into the OECD CbC XML schema report

**Region:** Global (OECD)
**Category:** Tax — BEPS Action 13 Country-by-Country Reporting, OECD CbC XML Schema
**Does:** Takes the multinational group's per-jurisdiction Table 1 data (revenues, profit, taxes, capital, employees, assets), the Table 2 entity list with activity codes, and Table 3 notes, and produces the **CBC_OECD** XML report for filing with the reporting entity's tax authority (the schema most non-EU jurisdictions and exchange systems accept).
**Schema version:** OECD CbC XML Schema v2.0 (`urn:oecd:ties:cbc:v2`)

> This is the OECD-schema counterpart of the EU DAC4 skill (`income-corporate-tax/skills/build-cbcr-dac4-xml.md`) — same three tables, different envelope. Applies to groups with consolidated revenue ≥ **EUR 750 million** (or local equivalent); filed within **12 months of the fiscal year-end** by the UPE or surrogate. The CbC figures are the same per-jurisdiction data the Pillar Two GloBE computation and the TP Master/Local files must not contradict — reconcile across the three before filing (see `build-pillar2-globe-information-return.md`, `build-tp-master-file.md`, `build-tp-local-file.md`). DocRefIds must be globally unique and follow the receiving jurisdiction's pattern; corrections reference the original ids.

---

## When this applies

- Ultimate parent entities (or surrogate parents / local-filing constituent entities) of groups over the threshold, annually, in jurisdictions using the OECD schema for domestic filing and CbC MCAA exchange.
- Message types: new data (`CBC401`, plus resend rules per jurisdiction) vs corrections (`CBC402` with `OECD2`/`OECD3` DocTypeIndics).

---

## Conversion procedure

1. **Read the source.** Accept a consolidation extract (CSV/JSON per jurisdiction), the entity register (name, TIN, incorporation vs residence jurisdiction, activities), and free-text notes.
2. **Extract the MessageSpec:** sending/receiving country, message type `CBC`, reporting period end, message ref id (unique), and language.
3. **Extract the ReportingEntity:** UPE name, TIN, address, residence, and the reporting role (`CBC701` UPE, `CBC702` surrogate, `CBC703` local filing).
4. **Build one CbcReport per jurisdiction (Table 1):** revenues **unrelated / related / total**, profit (loss) before tax, income tax **paid (cash)** and **accrued (current year)**, stated capital, accumulated earnings, employees, tangible assets. Stateless entities aggregate under `X5`-style stateless code per the schema.
5. **Attach ConstEntities (Table 2):** per jurisdiction each constituent entity with name, TIN (or `NOTIN`), incorporation country when different, and `CBC5xx` activity codes.
6. **AdditionalInfo (Table 3):** data-source statement (consolidated vs statutory), exchange-rate note, and any explanations — as structured notes referencing jurisdictions.
7. **Normalize:** one reporting currency for **all** amounts, whole units, no separators; country codes ISO 3166-1 alpha-2; employee counts integers (FTE basis stated in Table 3).
8. **Reconcile:** Σ jurisdiction totals ≈ consolidated accounts (differences explained in Table 3); related + unrelated = total revenues per row.
9. **Emit the XML** per *Document structure*; validate against the CbC v2.0 XSD and the receiving authority's rules.

---

## Source → CBC_OECD field map

| From the source | → Element |
|---|---|
| Sender/receiver, period, message id | `MessageSpec` (Transmitting/ReceivingCountry, MessageRefId, ReportingPeriod) |
| UPE identity + role | `CbcBody/ReportingEntity` (+ `ReportingRole`) |
| Jurisdiction | `CbcReports/ResCountryCode` |
| Revenues unrelated/related/total | `Summary/Revenues/Unrelated`/`Related`/`Total` |
| Profit before tax | `Summary/ProfitOrLoss` |
| Cash tax paid / tax accrued | `Summary/TaxPaid` / `TaxAccrued` |
| Stated capital / accumulated earnings | `Summary/Capital` / `Earnings` |
| Employees / tangible assets | `Summary/NbEmployees` / `Assets` |
| Entity list per jurisdiction | `ConstEntities/ConstEntity` (ResCountryCode, TIN, Name) + `ConstEntities/IncorpCountryCode` |
| Entity activities | `ConstEntities/BizActivities` (`CBC5xx`) |
| Notes | `AdditionalInfo` |
| Correction linkage | `DocSpec/DocTypeIndic` + `DocRefId`/`CorrDocRefId` |

---

## Worked example (end-to-end)

### Input — consolidation extract (FY ended 2025-12-31, USD)

```
Group: Meridian Holdings plc (UPE, GB, TIN 2234567890)
GB: unrelated rev 420,000,000; related 15,000,000; PBT 61,000,000;
    tax paid 12,400,000; accrued 13,100,000; capital 50,000,000;
    earnings 210,000,000; employees 1,850; assets 190,000,000
    Entities: Meridian Holdings plc (holding+HQ), Meridian UK Ltd (manufacturing)
SG: unrelated 96,000,000; related 40,000,000; PBT 22,500,000;
    paid 1,900,000; accrued 2,100,000; capital 5,000,000;
    earnings 34,000,000; employees 240; assets 12,000,000
    Entity: Meridian Asia Pte Ltd (sales + admin), TIN 201512345A
```

### After extraction + normalization (intermediate)

```json
{
  "messageSpec": {"transmitting": "GB", "receiving": "GB", "type": "CBC",
                  "refId": "GB2026GB-MERIDIAN-001", "periodEnd": "2025-12-31",
                  "currency": "USD"},
  "reportingEntity": {"name": "Meridian Holdings plc", "tin": "2234567890",
                      "resCountry": "GB", "role": "CBC701"},
  "reports": [
    {"jurisdiction": "GB",
     "summary": {"unrelated": 420000000, "related": 15000000, "total": 435000000,
                 "profit": 61000000, "taxPaid": 12400000, "taxAccrued": 13100000,
                 "capital": 50000000, "earnings": 210000000,
                 "employees": 1850, "assets": 190000000},
     "entities": [
       {"name": "Meridian Holdings plc", "tin": "2234567890", "activities": ["CBC511", "CBC506"]},
       {"name": "Meridian UK Ltd", "tin": "8876543210", "activities": ["CBC504"]}
     ]},
    {"jurisdiction": "SG",
     "summary": {"unrelated": 96000000, "related": 40000000, "total": 136000000,
                 "profit": 22500000, "taxPaid": 1900000, "taxAccrued": 2100000,
                 "capital": 5000000, "earnings": 34000000,
                 "employees": 240, "assets": 12000000},
     "entities": [
       {"name": "Meridian Asia Pte Ltd", "tin": "201512345A", "activities": ["CBC505", "CBC506"]}
     ]}
  ]
}
```

### Output — CBC_OECD XML (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<cbc:CBC_OECD xmlns:cbc="urn:oecd:ties:cbc:v2"
              xmlns:stf="urn:oecd:ties:cbcstf:v5" version="2.0">
  <cbc:MessageSpec>
    <cbc:SendingEntityIN>2234567890</cbc:SendingEntityIN>
    <cbc:TransmittingCountry>GB</cbc:TransmittingCountry>
    <cbc:ReceivingCountry>GB</cbc:ReceivingCountry>
    <cbc:MessageType>CBC</cbc:MessageType>
    <cbc:MessageRefId>GB2026GB-MERIDIAN-001</cbc:MessageRefId>
    <cbc:MessageTypeIndic>CBC401</cbc:MessageTypeIndic>
    <cbc:ReportingPeriod>2025-12-31</cbc:ReportingPeriod>
    <cbc:Timestamp>2026-07-04T10:00:00</cbc:Timestamp>
  </cbc:MessageSpec>
  <cbc:CbcBody>
    <cbc:ReportingEntity>
      <cbc:Entity>
        <cbc:ResCountryCode>GB</cbc:ResCountryCode>
        <cbc:TIN issuedBy="GB">2234567890</cbc:TIN>
        <cbc:Name>Meridian Holdings plc</cbc:Name>
      </cbc:Entity>
      <cbc:ReportingRole>CBC701</cbc:ReportingRole>
      <cbc:DocSpec>
        <stf:DocTypeIndic>OECD1</stf:DocTypeIndic>
        <stf:DocRefId>GB2026GB-MERIDIAN-001-RE</stf:DocRefId>
      </cbc:DocSpec>
    </cbc:ReportingEntity>
    <cbc:CbcReports>
      <cbc:DocSpec>
        <stf:DocTypeIndic>OECD1</stf:DocTypeIndic>
        <stf:DocRefId>GB2026GB-MERIDIAN-001-GB</stf:DocRefId>
      </cbc:DocSpec>
      <cbc:ResCountryCode>GB</cbc:ResCountryCode>
      <cbc:Summary>
        <cbc:Revenues>
          <cbc:Unrelated currCode="USD">420000000</cbc:Unrelated>
          <cbc:Related currCode="USD">15000000</cbc:Related>
          <cbc:Total currCode="USD">435000000</cbc:Total>
        </cbc:Revenues>
        <cbc:ProfitOrLoss currCode="USD">61000000</cbc:ProfitOrLoss>
        <cbc:TaxPaid currCode="USD">12400000</cbc:TaxPaid>
        <cbc:TaxAccrued currCode="USD">13100000</cbc:TaxAccrued>
        <cbc:Capital currCode="USD">50000000</cbc:Capital>
        <cbc:Earnings currCode="USD">210000000</cbc:Earnings>
        <cbc:NbEmployees>1850</cbc:NbEmployees>
        <cbc:Assets currCode="USD">190000000</cbc:Assets>
      </cbc:Summary>
      <cbc:ConstEntities>
        <cbc:ConstEntity>
          <cbc:ResCountryCode>GB</cbc:ResCountryCode>
          <cbc:TIN issuedBy="GB">2234567890</cbc:TIN>
          <cbc:Name>Meridian Holdings plc</cbc:Name>
        </cbc:ConstEntity>
        <cbc:BizActivities>CBC511</cbc:BizActivities>
        <cbc:BizActivities>CBC506</cbc:BizActivities>
      </cbc:ConstEntities>
      <cbc:ConstEntities>
        <cbc:ConstEntity>
          <cbc:ResCountryCode>GB</cbc:ResCountryCode>
          <cbc:TIN issuedBy="GB">8876543210</cbc:TIN>
          <cbc:Name>Meridian UK Ltd</cbc:Name>
        </cbc:ConstEntity>
        <cbc:BizActivities>CBC504</cbc:BizActivities>
      </cbc:ConstEntities>
    </cbc:CbcReports>
  </cbc:CbcBody>
</cbc:CBC_OECD>
```

(The SG `CbcReports` block repeats the same shape with its own `DocRefId`.) Invariants shown: `Total` = `Unrelated` + `Related` per row; every amount carries the one reporting currency; DocRefIds unique and derived from the MessageRefId; `ConstEntities` repeats once per constituent entity, with `BizActivities` beside (not inside) `ConstEntity`.

---

## Document structure

```
CBC_OECD (urn:oecd:ties:cbc:v2)
├── MessageSpec        (countries, MessageRefId, MessageTypeIndic, period)
└── CbcBody
    ├── ReportingEntity (UPE/surrogate + ReportingRole + DocSpec)
    ├── CbcReports ...  (one per jurisdiction)
    │   ├── DocSpec (DocTypeIndic OECD1/2/3, DocRefId, CorrDocRefId)
    │   ├── ResCountryCode
    │   ├── Summary (Revenues, ProfitOrLoss, TaxPaid, TaxAccrued, Capital, Earnings, NbEmployees, Assets)
    │   └── ConstEntities (entity + BizActivities)
    └── AdditionalInfo  (Table 3 notes)
```

---

## Code tables

### Reporting roles: `CBC701` UPE · `CBC702` surrogate parent · `CBC703` local filing
### DocTypeIndic: `OECD1` new · `OECD2` correction · `OECD3` deletion (test values `OECD11/12/13`)
### Business activity codes (Table 2)

| Code | Activity |
|---|---|
| `CBC501` | R&D |
| `CBC502` | Holding IP |
| `CBC503` | Purchasing/procurement |
| `CBC504` | Manufacturing |
| `CBC505` | Sales/marketing/distribution |
| `CBC506` | Admin/management/support |
| `CBC507` | Services to unrelated parties |
| `CBC508` | Internal group finance |
| `CBC509` | Regulated financial services |
| `CBC510` | Insurance |
| `CBC511` | Holding shares |
| `CBC512` | Dormant |
| `CBC513` | Other (describe in Table 3) |

---

## Calculation rules

- Per jurisdiction: `Total` revenues = `Unrelated` + `Related` (recompute).
- One reporting currency throughout; the FX basis (average rate) stated in AdditionalInfo.
- `TaxPaid` = cash taxes paid in the year (incl. withholding suffered); `TaxAccrued` = current-year current tax expense — no deferred tax in either.
- Group tie-out: Σ jurisdiction revenues/PBT ≈ consolidated figures net of intra-group eliminations — differences explained in Table 3, not forced.
- Cross-filing: these per-jurisdiction figures must be consistent with the Pillar Two GloBE data points and the TP Master File's value-chain story.

---

## Validation checklist

- [ ] Threshold and reporting role confirmed; correct receiving jurisdiction pattern for MessageRefId/DocRefId
- [ ] Every jurisdiction with a constituent entity has a CbcReport; stateless entities handled per the schema
- [ ] Revenue split recomputed; amounts whole units, one currency, `currCode` on every amount
- [ ] Every entity has TIN (or explicit `NOTIN`), residence, activities; incorporation country when different
- [ ] Table 3 states data source and FX basis; anomalies explained
- [ ] Consistent with GloBE/Master File figures; discrepancies investigated
- [ ] Validates against the CbC v2.0 XSD; filed within 12 months of year-end

---

*Last updated: 2026-09-27 — verify the schema version, receiving jurisdiction's DocRefId/naming rules, and threshold against the current OECD CbC user guide and local guidance.*
