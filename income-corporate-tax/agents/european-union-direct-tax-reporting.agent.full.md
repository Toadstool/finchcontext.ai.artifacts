# Agent: European Union Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for European Union: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** European Union  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 5  
**Agent ID:** `8885943a-7b54-596d-9311-0f107060fc0f`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the European Union Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Country-by-Country Report (CbCR / DAC4, XML); Build DAC6 / MDR Cross-Border Arrangement Disclosure (XML); Build DAC7 / DPI Digital Platform Operator Report (XML); Build CSRD / ESRS Sustainability Statement (Digital XBRL Tagging); Build ESEF Annual Financial Report (Inline XBRL).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Country-by-Country Report (CbCR / DAC4, XML)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `bda2016c-a04a-40d3-b107-4a17006959b5`

Convert an MNE group's per-jurisdiction financials into the Country-by-Country Report as OECD CbC XML v2.0 — Table 1 revenues/profit/tax/employees per jurisdiction, Table 2 constituent entities and activities, Table 3 notes — filed by the ultimate parent under Council Directive (EU) 2016/881 for groups over €750m

**Full skill instructions — Build Country-by-Country Report (CbCR / DAC4, XML):**

# Build a Country-by-Country Report (CbCR / DAC4, XML)

## Skill: Convert MNE group financial data into the CbC XML report (DAC4)

**Region:** European Union (EU-wide)
**Category:** Tax — Country-by-Country Reporting (DAC4, Council Directive (EU) 2016/881; OECD BEPS Action 13)
**Does:** Takes a multinational enterprise (MNE) group's per-jurisdiction financial and tax data and produces the **Country-by-Country Report** as the **OECD CbC XML** that the ultimate parent (or surrogate) files with its tax authority for automatic exchange across the EU and partner jurisdictions.
**Standard:** Council Directive (EU) 2016/881 (DAC4) · OECD **CbC XML Schema v2.0** & User Guide (BEPS Action 13)

> CbCR applies to MNE groups with **consolidated revenue ≥ €750 million**. The report has three tables — **Table 1** (per-jurisdiction financials), **Table 2** (constituent entities + main activities), **Table 3** (additional information) — encoded in the **OECD CbC XML v2.0** schema. Filed **within 12 months** of the fiscal year-end; the EU also requires a separate **public CbCR** (Directive (EU) 2021/2101) which is a different, narrower disclosure. Confirm the active schema version before generating.

---

## When this applies

- MNE group with consolidated group revenue **≥ €750m** in the preceding fiscal year.
- Filed by the **Ultimate Parent Entity** (or a Surrogate Parent / local filing entity) in its residence jurisdiction.
- Annual, due within **12 months** of fiscal year-end; a CbCR notification (filing entity/role) is usually due earlier.

---

## Input data required

| Group | Fields |
|---|---|
| MessageSpec | `SendingEntityIN`, `TransmittingCountry`, `ReceivingCountry`, `MessageType` (CBC), `ReportingPeriod`, `MessageRefId`, `MessageTypeIndic` |
| ReportingEntity | name, TIN + country, role (`CBC701` UPE / `CBC702` Surrogate / `CBC703` Local filing), reporting period |
| Per jurisdiction (Table 1) | `ResCountryCode`, Revenues (Unrelated, Related, Total), Profit/Loss before tax, Income Tax Paid (cash), Income Tax Accrued, Stated Capital, Accumulated Earnings, Number of Employees, Tangible Assets (non-cash), summary `currCode` |
| Constituent entities (Table 2) | name, TIN, incorporation country if different, **business activity codes** (CBC501…CBC513) |
| Additional info (Table 3) | free-text `AdditionalInfo` |

---

## Document structure (CbC XML v2.0)

```
CBC_OECD (version="2.0")
├── MessageSpec (Ids, ReceivingCountry, ReportingPeriod, MessageTypeIndic CBC401/402)
└── CbcBody
    ├── ReportingEntity (Name, TIN, ReportingRole CBC701/702/703, ReportingPeriod, DocSpec)
    ├── CbcReports ...      (one per jurisdiction → Table 1)
    │   ├── DocSpec
    │   ├── ResCountryCode
    │   ├── Summary (Revenues Unrelated/Related/Total, ProfitOrLoss, TaxPaid, TaxAccrued,
    │   │            Capital, Earnings, NbEmployees, Assets — each with currCode)
    │   └── ConstEntities ... (Table 2: ConstEntity Name/TIN, IncorpCountryCode, BizActivities CBC50x)
    └── AdditionalInfo ...  (Table 3)
```

---

## Calculation rules / logic

- **Table 1** is aggregated **per tax jurisdiction** across all constituent entities resident there (not consolidated, not per-entity) using a consistent data source (consolidation pack, separate statutory accounts, or internal management accounts — disclose which in Table 3).
- **Revenues Total** = Unrelated + Related party revenues; intra-jurisdiction payments are excluded from revenues.
- `NbEmployees` on a full-time-equivalent basis; monetary amounts in a single `currCode`.
- Business activities use codes `CBC501` (R&D) … `CBC513` (other) with `CBC513` requiring text in Table 3.
- `MessageTypeIndic` = `CBC401` new data / `CBC402` corrections; corrections reuse `DocRefId`/`CorrDocRefId` with `DocTypeIndic` OECD2/OECD3.

---

## Worked example (one jurisdiction, outline)

```xml
<CBC_OECD version="2.0" xmlns="urn:oecd:ties:cbc:v2">
  <MessageSpec>
    <TransmittingCountry>FR</TransmittingCountry>
    <ReceivingCountry>FR</ReceivingCountry>
    <MessageType>CBC</MessageType>
    <ReportingPeriod>2025-12-31</ReportingPeriod>
    <MessageRefId>FR2026CBC0001</MessageRefId>
    <MessageTypeIndic>CBC401</MessageTypeIndic>
  </MessageSpec>
  <CbcBody>
    <ReportingEntity>
      <Entity><ResCountryCode>FR</ResCountryCode><TIN issuedBy="FR">123456782</TIN>
        <Name>Groupe Example SA</Name></Entity>
      <ReportingRole>CBC701</ReportingRole>
      <DocSpec><DocTypeIndic>OECD1</DocTypeIndic><DocRefId>FR2026CBC0001-RE</DocRefId></DocSpec>
    </ReportingEntity>
    <CbcReports>
      <DocSpec><DocTypeIndic>OECD1</DocTypeIndic><DocRefId>FR2026CBC0001-DE</DocRefId></DocSpec>
      <ResCountryCode>DE</ResCountryCode>
      <Summary>
        <Revenues><Unrelated currCode="EUR">80000000</Unrelated><Related currCode="EUR">20000000</Related><Total currCode="EUR">100000000</Total></Revenues>
        <ProfitOrLoss currCode="EUR">12000000</ProfitOrLoss>
        <TaxPaid currCode="EUR">3000000</TaxPaid>
        <TaxAccrued currCode="EUR">3200000</TaxAccrued>
        <NbEmployees>320</NbEmployees>
      </Summary>
      <ConstEntities><ConstEntity><Entity><ResCountryCode>DE</ResCountryCode><TIN issuedBy="DE">DE123456788</TIN><Name>Example GmbH</Name></Entity>
        <BizActivities>CBC503</BizActivities></ConstEntity></ConstEntities>
    </CbcReports>
  </CbcBody>
</CBC_OECD>
```

---

## Validation checklist

- [ ] Group consolidated revenue ≥ €750m threshold met; `ReportingRole` (UPE/Surrogate/Local) correct
- [ ] Table 1 aggregated **per jurisdiction**, single `currCode`, all summary measures present
- [ ] Table 2 constituent entities with TIN and business-activity codes; Table 3 names the data source
- [ ] `MessageTypeIndic`/`DocTypeIndic`/`DocRefId` set; corrections reference `CorrDocRefId`
- [ ] Validates against **CbC XML v2.0** XSD; filed within 12 months and notification lodged

---

*Last updated: 2026-09-27 — confirm the active CbC XML schema version, business-activity codes, and your Member State's filing/notification rules (and the separate public CbCR under Directive (EU) 2021/2101) against current European Commission / OECD specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build DAC6 / MDR Cross-Border Arrangement Disclosure (XML)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `6b55522f-187d-4b60-929e-acd7b5dacbf6`

Convert the facts of a reportable cross-border tax arrangement into the DAC6 disclosure as MDR XML — disclosing party capacity, relevant taxpayers, the triggering hallmarks (A–E) and main-benefit test, concerned Member States and value — filed within 30 days under Council Directive (EU) 2018/822

**Full skill instructions — Build DAC6 / MDR Cross-Border Arrangement Disclosure (XML):**

# Build a DAC6 / MDR Cross-Border Arrangement Disclosure (XML)

## Skill: Convert a reportable cross-border arrangement into the DAC6 MDR XML

**Region:** European Union (EU-wide)
**Category:** Tax — Mandatory disclosure of cross-border arrangements (DAC6, Council Directive (EU) 2018/822)
**Does:** Takes the facts of a **reportable cross-border arrangement** (the intermediaries/taxpayers, the hallmarks triggering disclosure, the affected Member States and the value) and produces the **DAC6** disclosure as **MDR (Mandatory Disclosure Rules) XML** filed with a Member State tax authority for automatic exchange via the CCN.
**Standard:** Council Directive (EU) 2018/822 (DAC6) · OECD/EU **MDR XML Schema** & User Guide

> DAC6 requires intermediaries (or relevant taxpayers) to disclose cross-border arrangements meeting one or more **hallmarks** (categories A–E; some require the **main-benefit test**) within **30 days** of the trigger. Each Member State implements the EU **MDR XML schema**. The authority returns an **ArrangementID**; later steps/participants reference it. Confirm the current MDR XSD and your Member State's portal before generating.

---

## When this applies

- An **intermediary** (promoter/service provider) or **relevant taxpayer** in the EU is involved in a cross-border arrangement hitting a DAC6 hallmark.
- 30-day reporting clock from the arrangement being made available/ready/implemented.
- Subsequent reporters reuse the **ArrangementID** and add a new **DisclosureID**.

---

## Input data required

| Group | Fields |
|---|---|
| MessageSpec | `MessageRefId`, `TransmittingCountry`, `MessageTypeIndic`, timestamp |
| Header | `ArrangementID` (new or existing), `DisclosureID`, `DisclosureImporting`, `InitialDisclosureMA` |
| Disclosing | intermediary/taxpayer ID, `Capacity` (DAC61101 promoter / DAC61102 service provider), `Liability`, `Nexus` |
| RelevantTaxPayers | name, TIN + country, `TaxpayerImplementingDate`, associated enterprises |
| Hallmarks | `ListHallmarks` (A1…E3), `MainBenefitTest1` (true/false), `DAC6D1OtherInfo` for CRS-avoidance/beneficial-owner |
| Arrangement | `ConcernedMSs`, `NationalProvision`, `Amount` (currency), `ArrangementType`, `Summary`, `Disclosure_Information` |

---

## Document structure (MDR XML)

```
DAC6_Arrangement (version)
├── Header (MessageRefId, MessageTypeIndic, Timestamp)
├── ArrangementID
└── DAC6Disclosures
    ├── DisclosureID / DisclosureImporting / InitialDisclosureMA
    ├── Disclosing (ID, Capacity, RelevantTaxpayerDiscloser, Liability)
    ├── RelevantTaxPayers (RelevantTaxpayer: ID, TaxpayerImplementingDate)
    ├── ConcernedMSs (ConcernedMS list)
    ├── Reason / NationalProvision / Amount(currCode)
    └── Disclosure_Information (Hallmarks: ListHallmarks + MainBenefitTest1, Summary, NationalLegalText)
```

---

## Calculation rules / logic

- **Hallmark selection** drives reportability: hallmarks **A, B and C1(b)(i)/(c)/(d)** require the **main-benefit test** (`MainBenefitTest1 = true`); hallmarks **C1(a)/(b)(ii), C2–C4, D and E** apply regardless (no main-benefit test).
- `Amount` is the value of the arrangement in the relevant `currCode`.
- `MessageTypeIndic` = `DAC6NEW` for a new disclosure, `DAC6ADD` for additional information referencing the existing `ArrangementID`, `DAC6REP` to replace, `DAC6DEL` to delete.

---

## Worked example (new disclosure, hallmark C1, outline)

```xml
<DAC6_Arrangement version="4.00" xmlns="urn:eu:taxud:dac6:v1">
  <Header>
    <MessageRefId>NL2026MDR000123</MessageRefId>
    <MessageTypeIndic>DAC6NEW</MessageTypeIndic>
    <Timestamp>2026-01-20T10:00:00</Timestamp>
  </Header>
  <DAC6Disclosures>
    <DisclosureID></DisclosureID>
    <InitialDisclosureMA>true</InitialDisclosureMA>
    <Disclosing>
      <ID><Organisation><OrganisationName>Advisory BV</OrganisationName>
        <TIN issuedBy="NL">NL001234560B01</TIN></Organisation></ID>
      <Capacity>DAC61101</Capacity>
    </Disclosing>
    <RelevantTaxPayers><RelevantTaxpayer>
      <ID><Organisation><OrganisationName>Holdco GmbH</OrganisationName>
        <TIN issuedBy="DE">DE123456788</TIN></Organisation></ID>
      <TaxpayerImplementingDate>2025-12-01</TaxpayerImplementingDate>
    </RelevantTaxpayer></RelevantTaxPayers>
    <ConcernedMSs><ConcernedMS>NL</ConcernedMS><ConcernedMS>DE</ConcernedMS></ConcernedMSs>
    <Amount currCode="EUR">5000000</Amount>
    <Disclosure_Information>
      <Hallmarks><ListHallmarks><Hallmark>DAC6C1bi</Hallmark></ListHallmarks>
        <MainBenefitTest1>true</MainBenefitTest1></Hallmarks>
      <Summary><Disclosure_Name>Cross-border deductible payment</Disclosure_Name></Summary>
    </Disclosure_Information>
  </DAC6Disclosures>
</DAC6_Arrangement>
```

---

## Validation checklist

- [ ] `MessageTypeIndic` correct (NEW/ADD/REP/DEL); ADD/REP/DEL reference the existing `ArrangementID`
- [ ] Disclosing party `Capacity`/`Liability` set; relevant taxpayers carry TIN + country and implementing date
- [ ] At least one valid **hallmark**; `MainBenefitTest1` set where the hallmark requires it
- [ ] `ConcernedMSs` lists every affected Member State; `Amount` has `currCode`
- [ ] Validates against the current **MDR/DAC6 XSD**; filed within 30 days with your Member State

---

*Last updated: 2026-09-27 — confirm the active DAC6 MDR XML schema version, hallmark codes, and your Member State's filing portal/deadline against the current European Commission and national tax-authority specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build DAC7 / DPI Digital Platform Operator Report (XML)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `02f6c791-a70e-4016-ab03-1e816c34891f`

Convert a digital platform's reportable seller and consideration data into the DAC7 report as OECD DPI XML — platform operator and seller identity (TIN, VAT, financial identifier), and consideration/fees/taxes per quarter and Relevant Activity — filed with a Member State under Council Directive (EU) 2021/514

**Full skill instructions — Build DAC7 / DPI Digital Platform Operator Report (XML):**

# Build a DAC7 / DPI Digital Platform Operator Report (XML)

## Skill: Convert platform seller/transaction data into the DAC7 DPI XML report

**Region:** European Union (EU-wide)
**Category:** Tax — Digital platform reporting (DAC7, Council Directive (EU) 2021/514)
**Does:** Takes a digital platform's reportable seller and consideration data for the calendar year and produces the **DAC7** information report as the **OECD DPI (Digital Platform Information) XML** that the platform operator files with one EU Member State's tax authority for automatic exchange across the EU.
**Standard:** Council Directive (EU) 2021/514 (DAC7) · OECD Model Rules DPI XML Schema & User Guide

> DAC7 obliges in-scope platform operators to collect, verify and report sellers offering immovable-property rental, personal services, sale of goods, and transport rental. The EU uses the **OECD DPI XML schema**. Reports are due **31 January** following the reportable year; the first report covered 2023. File once with your Member State of registration; it is exchanged onward. Confirm the current schema version (DPI XSD) before generating.

---

## When this applies

- You operate a **Reporting Platform Operator** connecting **Reportable Sellers** to users for the four **Relevant Activities** (rental of immovable property, personal services, sale of goods, rental of any mode of transport).
- Annual filing, due by **31 January** of the year after the reportable period.
- Due-diligence (TIN, VAT, financial-account identifier, primary address, place of birth for individuals) must be completed before reporting.

---

## Input data required

| Group | Fields |
|---|---|
| MessageSpec | `SendingCompanyIN`, `TransmittingCountry`, `ReceivingCountry`, `MessageType` (DPI), `Reporting Period`, `MessageRefId`, `MessageTypeIndic` (DPI401 new / DPI402 corrections) |
| Platform Operator | name, address, TIN + issuing country, VAT/IN, platform business name(s) |
| Reportable Seller (entity/individual) | name, primary address, jurisdiction(s) of residence, TIN(s) + country, VATId, DOB (individual), `FinancialIdentifier` (account ID + name) |
| Relevant Activities | per quarter: number of activities, total **Consideration** paid/credited, **Fees/Commissions/Taxes** withheld; for property: address, land-registration number, days rented, property type |
| DocSpec | `DocTypeIndic` (OECD1 new / OECD2/3 corrections), `DocRefId` |

---

## Document structure (DPI XML)

```
DPI_OECD (version)
├── MessageSpec   (Ids, TransmittingCountry, ReceivingCountry=EU MS, ReportingPeriod, MessageTypeIndic)
└── DPIBody
    ├── PlatformOperator   (ResCountryCode, TIN, VAT, Name, Address, DocSpec)
    └── ReportableSeller ...
        ├── Identity (EntitySeller | IndividualSeller: Name, Address, TIN, VATId, FinancialIdentifier)
        └── RelevantActivities
            ├── Consideration (per quarter Q1–Q4, currency)
            ├── NumberOfActivities
            ├── Fees / Taxes
            └── PropertyListing (Address, LandRegistration, RentedDays, PropertyType) [if immovable]
```

---

## Calculation rules

- Aggregate **Consideration**, **Fees**, **Taxes** **per Relevant Activity type and per quarter** (Q1–Q4) in the currency paid (use `currCode`).
- Count `NumberOfActivities` per quarter.
- A seller resident in / renting property in multiple Member States is reported with all relevant `ResCountryCode`s; property listings repeat per listed property.
- Corrections re-send only the affected records using `MessageTypeIndic` = DPI402 and `DocTypeIndic` OECD2 (correction) / OECD3 (deletion), referencing the original `DocRefId`.

---

## Worked example (one individual seller, services, outline)

```xml
<DPI_OECD version="1.0" xmlns="urn:oecd:ties:dpi:v1">
  <MessageSpec>
    <TransmittingCountry>IE</TransmittingCountry>
    <ReceivingCountry>IE</ReceivingCountry>
    <MessageType>DPI</MessageType>
    <MessageRefId>IE-2026-PLT-0001</MessageRefId>
    <MessageTypeIndic>DPI401</MessageTypeIndic>
    <ReportingPeriod>2025-12-31</ReportingPeriod>
  </MessageSpec>
  <DPIBody>
    <PlatformOperator>
      <ResCountryCode>IE</ResCountryCode>
      <TIN issuedBy="IE">1234567T</TIN>
      <Name>Example Platform Ltd</Name>
      <DocSpec><DocTypeIndic>OECD1</DocTypeIndic><DocRefId>IE-2026-PLT-0001-PO</DocRefId></DocSpec>
    </PlatformOperator>
    <ReportableSeller>
      <Identity><IndividualSeller><IndividualName><FirstName>Anna</FirstName><LastName>Müller</LastName></IndividualName>
        <Address legalAddressType="OECD303"><CountryCode>DE</CountryCode></Address>
        <TIN issuedBy="DE">12345678901</TIN></IndividualSeller></Identity>
      <RelevantActivities>
        <ServicePersonal>
          <Consideration><ConsiderationQ1 currCode="EUR">2500.00</ConsiderationQ1></Consideration>
          <NumberOfActivities><NumbQ1>40</NumbQ1></NumberOfActivities>
          <Fees><FeesQ1 currCode="EUR">250.00</FeesQ1></Fees>
        </ServicePersonal>
      </RelevantActivities>
      <DocSpec><DocTypeIndic>OECD1</DocTypeIndic><DocRefId>IE-2026-PLT-0001-S1</DocRefId></DocSpec>
    </ReportableSeller>
  </DPIBody>
</DPI_OECD>
```

---

## Validation checklist

- [ ] `MessageTypeIndic` (DPI401/402) and every `DocTypeIndic`/`DocRefId` set; corrections reference the original
- [ ] Platform Operator identity, TIN and `ResCountryCode` complete
- [ ] Each seller: name, address, **TIN + issuing country**, VATId/`FinancialIdentifier` per due diligence
- [ ] Consideration / fees / taxes split **per quarter** and per Relevant Activity, with `currCode`
- [ ] Immovable-property listings carry address + land-registration + rented days
- [ ] Validates against the current **DPI XSD**; filed with the Member State of registration by 31 January

---

*Last updated: 2026-06-04 — confirm the active DPI XML schema version, the Member State filing portal, and DAC7 due-diligence rules against the current European Commission / OECD and national tax-authority specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build CSRD / ESRS Sustainability Statement (Digital XBRL Tagging)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `2740dfe9-6ab3-4767-817a-02f4cf0c369c`

Convert double-materiality sustainability data (ESRS E1 climate/GHG Scope 1-2-3, social, governance, EU Taxonomy KPIs) into the CSRD sustainability statement digitally tagged in Inline XBRL with the ESRS taxonomy and embedded in the ESEF management report, under Directive (EU) 2022/2464 and the ESRS

**Full skill instructions — Build CSRD / ESRS Sustainability Statement (Digital XBRL Tagging):**

# Build a CSRD / ESRS Sustainability Statement (Digital XBRL Tagging)

## Skill: Convert sustainability data into the ESRS-tagged sustainability statement (iXBRL)

**Region:** European Union (EU-wide)
**Category:** Sustainability reporting — Corporate Sustainability Reporting Directive (Directive (EU) 2022/2464; ESRS)
**Does:** Takes an undertaking's sustainability data (the double-materiality disclosures across environment, social, governance) and produces the **CSRD sustainability statement** within the management report, **digitally tagged in Inline XBRL** using the **ESRS XBRL taxonomy**, embedded in the **ESEF** annual report.
**Standard:** Directive (EU) 2022/2464 (CSRD) · Delegated Reg. (EU) 2023/2772 (ESRS Set 1) · ESRS XBRL taxonomy (EFRAG/ESMA) · ESEF (Delegated Reg. (EU) 2019/815)

> CSRD requires reporting under the **European Sustainability Reporting Standards (ESRS)** in a dedicated section of the management report, and — once the ESRS digital taxonomy applies — **digitally tagged** (iXBRL) so disclosures are machine-readable. Reporting follows a **double-materiality** assessment (impact + financial). Scope and timing phase in by company size/type, and the standards/taxonomy are evolving (incl. simplification "omnibus" changes) — confirm the applicable ESRS set, taxonomy version, and your wave's start date before generating.

---

## When this applies

- Large undertakings and listed SMEs in scope of CSRD, by the phased application timeline for the reporting year.
- The sustainability statement sits inside the (iXBRL) management report / ESEF annual report.
- Disclosures are driven by the entity's **materiality assessment** against ESRS topical standards.

---

## Input data required

| Group | Fields |
|---|---|
| General (ESRS 2) | basis of preparation, governance, strategy, IRO (impacts/risks/opportunities) management, materiality results |
| Environment | **E1 Climate** (GHG **Scope 1/2/3**, targets, transition plan), E2 Pollution, E3 Water, E4 Biodiversity, E5 Circular economy |
| Social | S1 Own workforce (headcount, pay gap, collective bargaining), S2 Value-chain workers, S3 Communities, S4 Consumers |
| Governance | G1 Business conduct |
| EU Taxonomy | Regulation (EU) 2020/852 alignment: turnover/CapEx/OpEx % eligible & aligned |
| Tagging | the ESRS datapoint (taxonomy element) for each quantitative/narrative disclosure; context, unit, scale |

---

## Structure (ESRS iXBRL inside ESEF)

```
management-report.xhtml (ESEF)
└── Sustainability statement section
    ├── ix:nonFraction  (quantitative datapoints, e.g. esrs:GrossScope1GreenhouseGasEmissions)
    ├── ix:nonNumeric   (narrative datapoints / block-tagged disclosures)
    └── contexts/units in ix:resources (entity LEI; tCO2e and currency units)
```

Quantitative ESRS datapoints (e.g. GHG emissions, % pay gap) are tagged as facts; narrative datapoints are tagged with `ix:nonNumeric`; the EU Taxonomy KPIs reuse the taxonomy-regulation templates.

---

## Reporting rules

- **Double materiality:** disclose a topical standard's datapoints where material on impact **or** financial grounds; document the assessment under ESRS 2 IRO-1/IRO-2.
- **GHG (E1-6):** report Scope 1, Scope 2 (location- and market-based) and material Scope 3 in **tCO2e**; state the consolidation approach and methodology.
- **EU Taxonomy:** present eligible vs aligned turnover/CapEx/OpEx percentages with the prescribed templates.
- **Tagging:** mark up each disclosed datapoint with its ESRS taxonomy element; mandatory vs voluntary tagging per the applicable taxonomy phase; values must reconcile to the narrative.

---

## Worked example (E1-6 GHG, two tagged datapoints)

```html
<p>Gross Scope 1 GHG emissions:
  <ix:nonFraction name="esrs:GrossScope1GreenhouseGasEmissions"
                  contextRef="FY2025" unitRef="tCO2e" decimals="0"
                  format="ixt:num-dot-decimal">125000</ix:nonFraction> tCO2e
</p>
<p>Gross Scope 2 GHG emissions (market-based):
  <ix:nonFraction name="esrs:GrossMarketBasedScope2GreenhouseGasEmissions"
                  contextRef="FY2025" unitRef="tCO2e" decimals="0"
                  format="ixt:num-dot-decimal">48000</ix:nonFraction> tCO2e
</p>
```

(Unit `tCO2e` declared in `ix:resources`; entity context uses the issuer LEI as in the ESEF report.)

---

## Validation checklist

- [ ] Materiality assessment documented (ESRS 2); only material topical datapoints disclosed
- [ ] E1 GHG Scope 1/2 (and material Scope 3) reported in **tCO2e** with methodology stated
- [ ] EU Taxonomy turnover/CapEx/OpEx eligibility & alignment presented per template
- [ ] Each disclosed datapoint tagged with the correct **ESRS taxonomy** element; narrative block-tagged
- [ ] Embedded as iXBRL in the ESEF management report; contexts/units consistent and reconciling
- [ ] Correct **ESRS set + taxonomy version** for the reporting wave; passes XBRL conformance

---

*Last updated: 2026-06-04 — confirm the applicable ESRS standards set, the ESRS XBRL taxonomy version and mandatory tagging scope, your CSRD application wave, and any "omnibus" simplification changes against the current European Commission / EFRAG / ESMA specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build ESEF Annual Financial Report (Inline XBRL)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `2316ab57-e6ff-42e3-9249-1bcd821b4514`

Convert IFRS consolidated financial statements into the ESEF Annual Financial Report — a single XHTML document with primary statements (and notes via block tagging) marked up in Inline XBRL using the ESEF taxonomy plus an anchored issuer extension — filed with the national OAM under Delegated Regulation (EU) 2019/815

**Full skill instructions — Build ESEF Annual Financial Report (Inline XBRL):**

# Build an ESEF Annual Financial Report (Inline XBRL / iXBRL)

## Skill: Convert IFRS consolidated financial statements into the ESEF iXBRL annual report

**Region:** European Union (EU-wide)
**Category:** Financial reporting — European Single Electronic Format (Transparency Directive; Delegated Reg. (EU) 2019/815)
**Does:** Takes a listed issuer's IFRS consolidated financial statements and produces the **ESEF** Annual Financial Report as a single **XHTML** document with the primary statements **tagged in Inline XBRL (iXBRL)** using the **ESEF taxonomy** (an extension of the IFRS Taxonomy), filed with the national Officially Appointed Mechanism (OAM).
**Standard:** Directive 2004/109/EC (Transparency) · Commission Delegated Regulation (EU) 2019/815 (RTS on ESEF) · ESEF taxonomy / ESMA reporting manual

> All issuers with securities on EU-regulated markets must prepare their Annual Financial Report in **ESEF**: the report is **XHTML**, and the **IFRS consolidated** primary financial statements (and certain notes via **block tagging**) are marked up with **Inline XBRL** using the ESEF core taxonomy plus an issuer **extension taxonomy** anchored to ESEF elements. Confirm the applicable ESEF taxonomy version (updated annually) and the ESMA reporting manual before generating.

---

## When this applies

- Issuers with transferable securities admitted to trading on an EU-regulated market preparing IFRS consolidated statements.
- Annual financial report (within 4 months of year-end), filed with the home Member State's OAM.
- Mandatory iXBRL tagging of primary statements; **block tagging** of notes phased in.

---

## Input data required

| Group | Fields |
|---|---|
| Issuer | LEI, name, reporting period, presentation currency, IFRS basis |
| Primary statements | Statement of financial position, P&L / comprehensive income, changes in equity, cash flows — each line value + period |
| Taxonomy mapping | the ESEF/IFRS element for each line; **extension** concepts with **anchoring** to the closest standard element |
| Context | entity identifier (LEI scheme), period (instant/duration), unit (currency, decimals/scale) |
| Document | the human-readable XHTML report (cover, MD&A, statements, notes) |

---

## Structure (Inline XBRL in XHTML)

```
report.xhtml
├── <html xmlns:ix="http://www.xbrl.org/2013/inlineXBRL" ...>
├── ix:header
│   ├── ix:references   (schemaRef → issuer extension .xsd → ESEF/IFRS entry point)
│   └── ix:resources    (xbrli:context [entity LEI + period], xbrli:unit [iso4217:EUR])
└── <body> human-readable report with inline facts:
    └── <ix:nonFraction contextRef="..." unitRef="EUR" decimals="-3"
            name="ifrs-full:Revenue">1 234 000</ix:nonFraction>
```

Extension elements live in the issuer taxonomy (`.xsd` + linkbases) and **must be anchored** (`esef_cor` `anchor` relationships) to the nearest wider/narrower ESEF element.

---

## Tagging rules

- **Primary statements:** tag every line item as an individual `ix:nonFraction` (or `ix:nonNumeric` for text), with the correct **sign** (use `sign="-"` / negated labels per the element's balance).
- **Notes:** apply **block tagging** (`ix:nonNumeric` covering the note text) per the mandatory scope for the period.
- **Contexts:** one per entity/period dimension combination; instant for position, duration for performance.
- **Scale & decimals:** `scale` (e.g. thousands) and `decimals` set consistently; the displayed and tagged values must reconcile.
- **Extensions:** create only when no suitable ESEF element exists, and **anchor** each to standard elements.

---

## Worked example (one tagged line)

```html
<html xmlns="http://www.w3.org/1999/xhtml"
      xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"
      xmlns:ixt="http://www.xbrl.org/inlineXBRL/transformation/2020-02-12"
      xmlns:ifrs-full="https://xbrl.ifrs.org/taxonomy/2025-03-27/ifrs-full"
      xmlns:xbrli="http://www.xbrl.org/2003/instance"
      xmlns:link="http://www.xbrl.org/2003/linkbase"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      xmlns:iso4217="http://www.xbrl.org/2003/iso4217">
  <head><ix:header>
    <ix:references><link:schemaRef xlink:type="simple" xlink:href="example-2025.xsd"/></ix:references>
    <ix:resources>
      <xbrli:context id="FY2025">
        <xbrli:entity><xbrli:identifier scheme="http://standards.iso.org/iso/17442">529900T8BM49AURSDO55</xbrli:identifier></xbrli:entity>
        <xbrli:period><xbrli:startDate>2025-01-01</xbrli:startDate><xbrli:endDate>2025-12-31</xbrli:endDate></xbrli:period>
      </xbrli:context>
      <xbrli:unit id="EUR"><xbrli:measure>iso4217:EUR</xbrli:measure></xbrli:unit>
    </ix:resources>
  </ix:header></head>
  <body>
    <p>Revenue:
      <ix:nonFraction name="ifrs-full:Revenue" contextRef="FY2025" unitRef="EUR"
                      decimals="-3" scale="3" format="ixt:num-dot-decimal">1,234,000</ix:nonFraction>
    </p>
  </body>
</html>
```

---

## Validation checklist

- [ ] Report is valid **XHTML**; issuer **LEI** used as the entity identifier scheme
- [ ] All primary-statement line items tagged with correct ESEF/IFRS elements, signs, units, decimals/scale
- [ ] Mandatory **note block tagging** applied for the period
- [ ] Extension concepts created only when needed and **anchored** to standard ESEF elements
- [ ] Contexts (instant/duration) and units consistent; tagged values reconcile to the face statements
- [ ] Passes ESEF/ESMA conformance (Arelle or OAM validator); correct **ESEF taxonomy version**

---

*Last updated: 2026-09-27 — confirm the applicable ESEF taxonomy version, anchoring/block-tagging scope, and your national OAM filing rules against the current ESMA reporting manual and Delegated Regulation (EU) 2019/815 before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
