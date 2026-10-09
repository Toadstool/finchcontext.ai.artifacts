# Agent: Universal Global Information Exchange (AEOI) Agent

Complex, multi-step Global Information Exchange (AEOI) process for Universal: the automatic-exchange reporting loop — the CRS report, the OECD country-by-country XML, and the status-message triage that turns authority feedback into OECD2/OECD3 corrections. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Global Information Exchange (AEOI)  
**Skill steps:** 3  
**Agent ID:** `dade690a-f9c6-57eb-a1ae-80a9a3887eb6`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Global Information Exchange (AEOI) cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a CRS Report XML (OECD Schema); Build an OECD Country-by-Country Report XML; Parse a CRS Status Message (CRS-STM).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a CRS Report XML (OECD Schema)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `453ec50d-1b32-41c3-bad3-c18fc77640bc`

Convert reportable-account data into the OECD CRS XML schema v3 — reporting FI/account-holder/controlling-person blocks, TIN rules per jurisdiction, nil reporting, and corrections (DocRefId/CorrDocRefId)

**Full skill instructions — Build a CRS Report XML (OECD Schema):**

# Build a CRS Report XML (OECD Schema)

## Skill: Convert reportable-account data into the OECD Common Reporting Standard XML

**Region:** Global (OECD Common Reporting Standard — automatic exchange of financial account information)
**Category:** Tax — OECD CRS XML (Automatic Exchange of Information, AEOI)
**Does:** Takes a financial institution's reportable-account data and produces the **OECD CRS XML** for submission to a tax authority and onward exchange — the reporting-FI block, account-holder and controlling-person records, account balances/payments, TIN handling, nil reporting, and corrections (`DocRefId`/`CorrDocRefId`).
**Schema version:** OECD CRS XML Schema v3.0 (with `MessageSpec`, `ReportingFI`, `ReportingGroup`)

> The AI assembles the XML from your data; it does not classify accounts or determine reportability. Per-jurisdiction TIN rules, residence determination, and onboarding due diligence are the FI's responsibility. Confirm your jurisdiction's CRS schema version and validation portal (many tax authorities add a local wrapper) before submission.

---

## When this applies

- A **Reporting Financial Institution** (bank, custodian, investment entity, specified insurer) filing its annual CRS return.
- **Nil reporting** where a jurisdiction requires it even with no reportable accounts.
- **Corrections / voids** of a previously filed message using the `DocRefId` mechanism.

---

## Build procedure

1. **Read the source** — account register: account number, balance, currency, account-holder identity (name, address, residence country, TIN, date of birth), account type, and payments by type (interest/dividends/gross proceeds/other).
2. **Build the message header (`MessageSpec`)** — sending company IN, transmitting & receiving country, reporting period (year-end date), message type (`CRS`) with `MessageTypeIndic` (`CRS701`), and a unique `MessageRefId`.
3. **Build the `ReportingFI`** — the FI's name, address, residence country, and IN; set `DocTypeIndic` (`OECD1` new data, `OECD0` resend, `OECD2/3` correction/void).
4. **Build each `AccountReport`** — account number, `DocRefId`, account holder (Individual or Organisation) with `ResCountryCode` + `TIN`, controlling persons (for passive NFEs), account balance, and `Payment` blocks.
5. **Normalize** — dates `YYYY-MM-DD`; `ResCountryCode`/currency as ISO codes; TIN with `issuedBy`; omit-reason codes where a TIN is unavailable.
6. **Assign DocRefIds** — globally unique per record (`<sending-country><year>-<uuid>`); corrections reference the prior `DocRefId` in `CorrDocRefId`.
7. **Emit the CRS XML**, per the worked example.
8. **Validate** — work through the checklist.

---

## Source → CRS field map

| From the source | → CRS element |
|---|---|
| Sending FI IN | `MessageSpec/SendingCompanyIN` |
| Transmitting / receiving country | `MessageSpec/TransmittingCountry`, `ReceivingCountry` |
| Reporting year-end | `MessageSpec/ReportingPeriod` |
| Unique message reference | `MessageSpec/MessageRefId` |
| FI name / address / IN | `ReportingFI/Name`, `Address`, `IN` |
| Account number | `AccountReport/AccountNumber` |
| Record reference | `AccountReport/DocSpec/DocRefId` |
| Account-holder name | `AccountHolder/Individual/Name` |
| Residence country | `.../ResCountryCode` |
| Taxpayer ID | `.../TIN` (`issuedBy`) |
| Date of birth | `Individual/BirthInfo/BirthDate` |
| Account balance | `AccountBalance` (`currCode`) |
| Payments | `Payment/Type` + `Payment/PaymentAmnt` |

---

## Document structure (CRS)

```
CRS_OECD (version 3.0)
├── MessageSpec   (SendingCompanyIN, Transmitting/ReceivingCountry, MessageType,
│                  MessageRefId, ReportingPeriod, MessageTypeIndic)
└── CrsBody
    ├── ReportingFI   (ResCountryCode, IN, Name, Address, DocSpec)
    └── ReportingGroup
        └── AccountReport ...
            ├── DocSpec (DocTypeIndic, DocRefId[, CorrDocRefId])
            ├── AccountNumber
            ├── AccountHolder (Individual | Organisation + CtrlgPerson)
            ├── AccountBalance
            └── Payment ...
```

---

## Code tables

### Document type indicator (`DocTypeIndic`)

| Code | Meaning |
|---|---|
| `OECD1` | New data |
| `OECD0` | Resent data |
| `OECD2` | Corrected data |
| `OECD3` | Deletion of data |
| `OECD10`–`OECD13` | Test-data equivalents |

### Message type indicator (`MessageTypeIndic`)

| Code | Meaning |
|---|---|
| `CRS701` | New information |
| `CRS702` | Corrections / deletions |
| `CRS703` | No data to report (nil) |

### Payment type

| Code | Meaning |
|---|---|
| `CRS501` | Dividends |
| `CRS502` | Interest |
| `CRS503` | Gross proceeds / redemptions |
| `CRS504` | Other (e.g. other CRS income) |

### TIN unavailable (`TIN issuedBy` + `unknown`) / omit reasons

Use the account-holder's residence-jurisdiction TIN. Where none exists, follow the schema's `TIN` `unknown="true"` handling and any local explanation field.

---

## Calculation rules

- `AccountBalance` is the year-end (or closure-date) value in the account currency; a **closed** account is reported with balance `0` and the closure flag.
- Each `Payment/PaymentAmnt` aggregates the year's payments of that type; recompute from the transaction feed.
- `DocRefId` must be **globally unique** and never reused; `CorrDocRefId` (in a `CRS702` message) must exactly match the prior record's `DocRefId`.
- A `CRS703` nil message contains a `ReportingFI` but **no** `AccountReport`.

---

## Worked example (end-to-end)

### Input — one reportable individual account

Holder: *Maria Schmidt*, resident **DE**, TIN `12345678911`, DOB 1980-05-12; account `CH9300762011623852957` balance €85,000.00; interest paid €1,250.00.

### Output — CRS XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<CRS_OECD xmlns="urn:oecd:ties:crs:v3" version="3.0">
  <MessageSpec>
    <SendingCompanyIN>CHE123456788</SendingCompanyIN>
    <TransmittingCountry>CH</TransmittingCountry>
    <ReceivingCountry>DE</ReceivingCountry>
    <MessageType>CRS</MessageType>
    <MessageRefId>CH2025-2f1c9b40</MessageRefId>
    <MessageTypeIndic>CRS701</MessageTypeIndic>
    <ReportingPeriod>2025-12-31</ReportingPeriod>
  </MessageSpec>
  <CrsBody>
    <ReportingFI>
      <ResCountryCode>CH</ResCountryCode>
      <IN issuedBy="CH">CHE123456788</IN>
      <Name>Alpine Private Bank AG</Name>
      <Address>
        <CountryCode>CH</CountryCode>
        <AddressFree>Bahnhofstrasse 1, 8001 Zurich</AddressFree>
      </Address>
      <DocSpec>
        <DocTypeIndic>OECD1</DocTypeIndic>
        <DocRefId>CH2025-FI-0001</DocRefId>
      </DocSpec>
    </ReportingFI>
    <ReportingGroup>
      <AccountReport>
        <DocSpec>
          <DocTypeIndic>OECD1</DocTypeIndic>
          <DocRefId>CH2025-AR-0001</DocRefId>
        </DocSpec>
        <AccountNumber>CH9300762011623852957</AccountNumber>
        <AccountHolder>
          <Individual>
            <ResCountryCode>DE</ResCountryCode>
            <TIN issuedBy="DE">12345678911</TIN>
            <Name>
              <FirstName>Maria</FirstName>
              <LastName>Schmidt</LastName>
            </Name>
            <Address>
              <CountryCode>DE</CountryCode>
              <AddressFree>Hauptstrasse 5, 10115 Berlin</AddressFree>
            </Address>
            <BirthInfo>
              <BirthDate>1980-05-12</BirthDate>
            </BirthInfo>
          </Individual>
        </AccountHolder>
        <AccountBalance currCode="EUR">85000.00</AccountBalance>
        <Payment>
          <Type>CRS502</Type>
          <PaymentAmnt currCode="EUR">1250.00</PaymentAmnt>
        </Payment>
      </AccountReport>
    </ReportingGroup>
  </CrsBody>
</CRS_OECD>
```

---

## Validation checklist

- [ ] `MessageRefId` unique; `MessageTypeIndic` matches content (`CRS701`/`702`/`703`)
- [ ] Reporting FI block present; nil messages carry no `AccountReport`
- [ ] Every account holder has `ResCountryCode` and a TIN (or a valid omit reason)
- [ ] Controlling persons reported for passive NFE organisation holders
- [ ] `DocRefId` globally unique; corrections reference the prior `DocRefId` in `CorrDocRefId`
- [ ] Balances and payment amounts recomputed; payment types use `CRS501`–`CRS504`
- [ ] Validated against the OECD CRS v3.0 XSD and your jurisdiction's portal schema

---

*Last updated: 2026-09-27 — confirm the CRS schema version (v2.0 vs v3.0), your jurisdiction's local wrapper/portal rules, and current TIN-omission handling before submission.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build an OECD Country-by-Country Report XML

**Type:** Skill  
**Region:** universal  
**Skill ID:** `938a5ae3-6d30-41ec-be8a-885763220efe`

Convert group per-jurisdiction data into the OECD CbC XML Schema v2.0 report — Table 1 summaries, Table 2 entities with activity codes, DocRefId discipline, and GloBE/Master File consistency

**Full skill instructions — Build an OECD Country-by-Country Report XML:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Parse a CRS Status Message (CRS-STM)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `bb819117-2dae-443f-899b-46ddc32f303c`

Convert an OECD CRS Status Message XML into a validation-error triage report — file vs record errors resolved to DocRefIds with an OECD2/OECD3 correction plan

**Full skill instructions — Parse a CRS Status Message (CRS-STM):**

# Parse a CRS Status Message (CRS-STM)

## Skill: Convert an OECD CRS Status Message XML into a validation-error triage report

**Region:** Global (OECD)
**Category:** Tax — AEOI / CRS Status Message XML Schema (CRS-STM), reporting-FI operations
**Does:** Reads the **CRS Status Message** a tax authority (or the CTS route) returns after a CRS submission, extracts the file- and record-level validation results, resolves each error back to the original report's `DocRefId`s, and produces a triage report with the corrections to make — the operational read-back loop for `build-crs-oecd-xml.md`.
**Schema version:** OECD CRS Status Message XML Schema (CRS-STM v2.x; error-code catalogue per the current user guide)

> The status message is how you learn whether the CRS report was **accepted, partially accepted, or rejected**: file-level errors (decryption, schema, duplicate MessageRefId) kill the whole transmission; record-level errors name individual `DocRefId`s that must be **corrected with `OECD2`/`OECD3` records referencing them** — never by resending the whole file as new data. Error-code catalogues are versioned; map unknown codes against the current CRS Status Message user guide rather than guessing.

---

## When this applies

- Reporting financial institutions / their service providers after any CRS submission — domestic portal or CTS-relayed — when a `CRSStatusMessage` XML lands back.
- Same triage pattern applies to jurisdictions that return the equivalent national status formats; map fields by meaning.

---

## Parsing procedure

1. **Read the XML.** Identify the envelope: `MessageSpec` (who is reporting the status, timestamps) and the `OriginalMessage` reference — the `MessageRefId` of **your** submission being adjudicated.
2. **Extract the overall status:** `ValidationResult/Status` — `Accepted`, `Rejected`, or partially accepted (accepted with record errors, per the schema's status enumeration).
3. **Extract file-level errors:** `ValidationErrors/FileError` — code + details. These apply to the entire transmission (schema failure, decryption, duplicate MessageRefId, wrong receiving country).
4. **Extract record-level errors:** `ValidationErrors/RecordError` — code, details, and the `DocRefIDInError` list pointing at specific account reports / reporting-FI records in the original file.
5. **Resolve each `DocRefIdInError`** against the submitted report: which account, which section (ReportingFI vs AccountReport), what the error code means.
6. **Classify the fix:** file-level → repair and resubmit the whole message (new MessageRefId); record-level → build correction records (`DocTypeIndic OECD2` amend / `OECD3` delete, `CorrDocRefId` = the erroring DocRefId) in a new message.
7. **Emit the triage report** (JSON below): status, error table, and the correction work-list; hand the corrections plan back into the CRS build skill.

---

## Source → triage field map

| From the status message | → Triage field |
|---|---|
| `MessageSpec/MessageRefId` | `statusMessageId` |
| Original submission reference | `originalMessageRefId` |
| Overall validation status | `status` |
| `FileError/Code` + `Details` | `fileErrors[]` |
| `RecordError/Code` + `Details` | `recordErrors[].code/details` |
| `RecordError/DocRefIDInError` | `recordErrors[].docRefId` |
| (resolved) account/section | `recordErrors[].resolvedTo` |
| (derived) fix type | `recordErrors[].action` (`OECD2` amend / `OECD3` delete / resubmit) |

---

## Worked example (end-to-end)

### Input — CRS status message (received XML)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<CrsStatusMessage xmlns="urn:oecd:ties:csm:v2">
  <MessageSpec>
    <TransmittingCountry>SG</TransmittingCountry>
    <ReceivingCountry>SG</ReceivingCountry>
    <MessageRefId>SGSTM2026-000442</MessageRefId>
    <Timestamp>2026-06-12T08:40:00</Timestamp>
  </MessageSpec>
  <OriginalMessage>
    <OriginalMessageRefId>SG2026SG-FI001-CRS-0007</OriginalMessageRefId>
  </OriginalMessage>
  <ValidationResult>
    <Status>Accepted with errors</Status>
  </ValidationResult>
  <ValidationErrors>
    <RecordError>
      <Code>60007</Code>
      <Details>TIN not in expected format for jurisdiction DE</Details>
      <DocRefIDInError>SG2026SG-FI001-CRS-0007-AR-00023</DocRefIDInError>
    </RecordError>
    <RecordError>
      <Code>60009</Code>
      <Details>Account balance negative but account not closed</Details>
      <DocRefIDInError>SG2026SG-FI001-CRS-0007-AR-00031</DocRefIDInError>
    </RecordError>
  </ValidationErrors>
</CrsStatusMessage>
```

### Output — triage report (JSON)

```json
{
  "statusMessageId": "SGSTM2026-000442",
  "originalMessageRefId": "SG2026SG-FI001-CRS-0007",
  "status": "ACCEPTED_WITH_ERRORS",
  "fileErrors": [],
  "recordErrors": [
    {
      "code": "60007",
      "details": "TIN not in expected format for jurisdiction DE",
      "docRefId": "SG2026SG-FI001-CRS-0007-AR-00023",
      "resolvedTo": {"section": "AccountReport", "account": "DE44500105175407324931",
                     "holder": "MUELLER, KLAUS"},
      "action": "OECD2",
      "fix": "Correct the DE TIN format (expected 11-digit IdNr); resend this AccountReport as OECD2 with CorrDocRefId = the erroring DocRefId"
    },
    {
      "code": "60009",
      "details": "Account balance negative but account not closed",
      "docRefId": "SG2026SG-FI001-CRS-0007-AR-00031",
      "resolvedTo": {"section": "AccountReport", "account": "SG12DBSS0000123456",
                     "holder": "TAN, MEI"},
      "action": "OECD2",
      "fix": "Balance must be >= 0 unless AccountClosed=true; set balance 0.00 or mark closed per the facts"
    }
  ],
  "resubmission": {
    "type": "correction-message",
    "newMessageRefId": "SG2026SG-FI001-CRS-0008",
    "records": 2,
    "note": "Only the two erroring AccountReports are resent, as OECD2 with CorrDocRefId; accepted records are NOT resent"
  }
}
```

The two erroring `DocRefId`s were resolved back to their accounts in the submitted file; the plan resends **only** those records as `OECD2` corrections in a new message — resending accepted records would create duplicates (itself a record error).

---

## Document structure (of the incoming message)

```
CrsStatusMessage
├── MessageSpec           (status-message id, countries, timestamp)
├── OriginalMessage       (your MessageRefId being adjudicated)
├── ValidationResult      (Accepted / Accepted with errors / Rejected)
└── ValidationErrors
    ├── FileError ...     (whole-transmission failures)
    └── RecordError ...   (code + details + DocRefIDInError list)
```

---

## Code tables

### Error families (map exact codes against the current CRS-STM user guide)

| Range / kind | Meaning | Fix path |
|---|---|---|
| File: decryption/threat | Transmission-security failure | Re-encrypt, resubmit whole file |
| File: schema validation | XML fails XSD | Fix generator, resubmit whole file |
| File: duplicate MessageRefId | Reused message id | New MessageRefId, resubmit |
| Record: `60xxx` id/format errors | TIN/date/country format issues | `OECD2` amend the record |
| Record: duplicate DocRefId | Reused record id | Amend with unique ids |
| Record: logic errors (balance/closed, missing holder) | Business-rule failures | `OECD2` amend (or `OECD3` delete if wrongly reported) |

### Correction semantics: `OECD2` amend (CorrDocRefId → the record being replaced) · `OECD3` delete · corrections go in a **new** message with a fresh MessageRefId

---

## Consistency rules

- Every `DocRefIDInError` must resolve to a record in the original submission — an unresolvable id means you're triaging against the wrong file; stop and confirm.
- File-level errors supersede record-level triage: a `Rejected` status means nothing was accepted, and the fix is resubmission of everything (new MessageRefId), not corrections.
- Correction records must repeat the **full corrected record**, not a delta, with `CorrDocRefId` chains never skipping a generation (always reference the latest accepted/erroring id).
- Track state per record: submitted → accepted / in-error → corrected; a record still in-error after a correction round is an escalation, not a loop.

---

## Validation checklist

- [ ] Original MessageRefId matches the submission being triaged
- [ ] Overall status read correctly (rejected ≠ accepted-with-errors — different fix paths)
- [ ] Every record error resolved to its account/section; unresolvable ids flagged
- [ ] Error codes mapped against the current CRS-STM catalogue (no guessed meanings)
- [ ] Correction plan uses OECD2/OECD3 with CorrDocRefId, new MessageRefId, and resends only erroring records
- [ ] Record-state ledger updated so the next status message can be triaged incrementally

---

*Last updated: 2026-07-04 — verify the CRS Status Message schema version and error-code catalogue against the current OECD AEOI technical documentation.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Global Information Exchange (AEOI) filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
