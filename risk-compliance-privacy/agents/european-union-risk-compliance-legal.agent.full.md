# Agent: European Union Risk, Compliance & Legal Agent

Complex, multi-step Risk, Compliance & Legal process for European Union: the risk & integrity workflow — AML/sanctions and regulatory reporting, beneficial-ownership and information-exchange filings, and legal / e-discovery production. Orchestrates 8 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** European Union  
**Process:** Risk, Compliance & Legal  
**Skill steps:** 8  
**Agent ID:** `1d9dbdad-c462-5cfa-80ad-ec835605e31d`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the European Union Risk, Compliance & Legal cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build an EBA COREP / FINREP Return (DPM XBRL); Build a Personal Data Inventory / Data Map; Build the DORA Register of Information; Build a Data Protection Impact Assessment (DPIA); Build an EMIR REFIT Derivative Report (ISO 20022); Build a GDPR Personal Data Breach Notification; Build a MiFIR Transaction Report (ESMA ISO 20022); Build a Records of Processing Activities (ROPA) Register.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build an EBA COREP / FINREP Return (DPM XBRL)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `f5280915-9105-4a7b-9839-0b767b81eddf`

Convert a bank's own-funds, capital-ratio and financial-statement figures into an EBA COREP/FINREP XBRL instance (DPM taxonomy) — C 01.00/C 03.00 own funds & ratios, FINREP F 01.01/F 02.00, filing indicators, dimensional contexts, and a worked example

**Full skill instructions — Build an EBA COREP / FINREP Return (DPM XBRL):**

# Build an EBA COREP / FINREP Return (DPM XBRL)

## Skill: Convert a bank's prudential and financial figures into an EBA COREP/FINREP XBRL instance

**Region:** European Union (EU/EEA-wide)
**Category:** Finance — EBA supervisory reporting (COREP / FINREP)
**Does:** Takes a credit institution's or investment firm's own-funds, capital-ratio and financial-statement figures and produces an **EBA supervisory return** (**COREP** own funds / **FINREP** financial reporting) as a valid **XBRL instance** tagged with the **EBA Data Point Model (DPM) taxonomy**, for submission to the national competent authority under the EBA reporting framework.
**Standard:** CRR (Regulation (EU) 575/2013) · EBA ITS on supervisory reporting (Implementing Regulation (EU) 2021/451) · EBA DPM / XBRL taxonomy (versioned, e.g. 3.x / 4.x)

> EU banks report **COREP** (own funds, capital ratios, large exposures, leverage, liquidity) and **FINREP** (balance sheet, P&L, breakdowns) on the EBA's harmonised templates. Each template cell is one XBRL **fact** addressed by the **Data Point Model**: a metric plus the explicit/typed **dimensions** that locate the cell, reported with **filing indicators** declaring which templates are present. The EBA taxonomy is **versioned and updated** with each reporting framework release — always generate against the framework version your NCA currently accepts, and validate with the EBA validation rules before submission.

---

## When this applies

- Credit institutions and CRR investment firms reporting to their NCA under the EBA ITS.
- COREP at the prescribed remittance frequency (quarterly own funds, plus monthly/quarterly LCR, large exposures, leverage); FINREP for institutions on the applicable accounting basis.
- Solo and consolidated reporting (different scope, same taxonomy).

---

## Input data required

| Group | Fields |
|---|---|
| Institution | LEI, name, NCA, reference date, reporting level (solo/consolidated), accounting framework (IFRS/nGAAP) |
| Own funds (C 01.00) | CET1, AT1, Tier 2 items and deductions; total own funds |
| Ratios (C 03.00) | CET1 ratio, T1 ratio, total capital ratio, total risk exposure amount (TREA) |
| FINREP balance sheet (F 01.01) | assets, liabilities, equity by category |
| FINREP P&L (F 02.00) | interest income/expense, fees, impairment, profit |
| Dimensions | template-specific (counterparty sector, exposure class, currency, maturity…) |
| Filing indicators | which templates are reported (positive/negative) |

If a required cell or its addressing dimension is missing, **ask** — do not default a value or drop a mandatory filing indicator.

---

## Conversion procedure

1. **Read the source** — regulatory own-funds workings, RWA/TREA, and FINREP figures (CSV/JSON/pasted).
2. **Select the entry point** — COREP vs FINREP, solo vs consolidated; this fixes the templates in scope.
3. **Set filing indicators** — declare each in-scope template (`filed="true"`).
4. **Map each value to a DPM data point** — metric concept plus dimensional members.
5. **Build contexts and units** — entity (LEI) + period (instant for stocks, duration for flows); `iso4217` and `pure` units.
6. **Emit the instance** and **validate** — well-formedness, then EBA validation rules (EBA_v*/blocking checks).

---

## Source → return field map (representative)

| From the source | → Cell |
|---|---|
| Common Equity Tier 1 capital | C 01.00, row 0020 |
| Total own funds | C 01.00, row 0010 |
| Total risk exposure amount | C 02.00, row 0010 |
| CET1 capital ratio | C 03.00, row 0010 |
| Total assets | F 01.01, row 0380 |
| Interest income | F 02.00, row 0010 |

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef       → EBA entry point (corep_of.xsd, finrep_ifrs.xsd, …)
├── find:fIndicators     → filing indicators (one filed flag per template)
├── xbrli:context (1..n) → entity (LEI) + period + dimensional scenario
├── xbrli:unit           → iso4217:EUR ; pure (ratios)
└── facts (1..n)         → <eba_met:miNNN contextRef unitRef decimals>value</…>
```

---

## Code tables (illustrative — confirm against the active DPM)

### Reporting entry points

| Entry point | Use |
|---|---|
| `corep_of` | COREP own funds & ratios |
| `corep_lr` | Leverage ratio |
| `finrep_ifrs` | FINREP (IFRS) |
| `large_exposures` | Large exposures (C 26–C 30) |

### Capital tiers (own funds)

| Concept | Meaning |
|---|---|
| CET1 | Common Equity Tier 1 |
| AT1 | Additional Tier 1 |
| T2 | Tier 2 |

---

## Calculation rules

- **Total own funds** = Tier 1 (CET1 + AT1) + Tier 2, after deductions.
- **CET1 ratio** = CET1 capital ÷ TREA; **Total capital ratio** = total own funds ÷ TREA (report components; ratios derived as `pure`).
- **FINREP identity:** total assets = total liabilities + total equity.
- Recompute every total from components; flag any mismatch with the source.

---

## Worked example (C 03.00 capital ratio — end-to-end)

### Input — own-funds working

```
Institution LEI 213800LBM6PT85IGM996, reference date 2025-12-31, consolidated, IFRS
  CET1 capital = 4,200,000,000 ; Total own funds = 5,600,000,000
  Total risk exposure amount (TREA) = 30,000,000,000
  → CET1 ratio = 4,200 / 30,000 = 14.00% ; Total capital ratio = 5,600 / 30,000 = 18.67%
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:find="http://www.eurofiling.info/xbrl/ext/filing-indicators"
            xmlns:eba_met="http://www.eba.europa.eu/xbrl/crr/dict/met">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.eba.europa.eu/eu/fr/xbrl/crr/fws/corep/its-2021-451/2024-03-31/mod/corep_of.xsd"/>
  <find:fIndicators>
    <find:filingIndicator contextRef="c1" filed="true">C_01.00</find:filingIndicator>
    <find:filingIndicator contextRef="c1" filed="true">C_02.00</find:filingIndicator>
    <find:filingIndicator contextRef="c1" filed="true">C_03.00</find:filingIndicator>
  </find:fIndicators>
  <xbrli:context id="c1">
    <xbrli:entity>
      <xbrli:identifier scheme="http://standards.iso.org/iso/17442">213800LBM6PT85IGM996</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="EUR"><xbrli:measure>iso4217:EUR</xbrli:measure></xbrli:unit>
  <xbrli:unit id="pure"><xbrli:measure>xbrli:pure</xbrli:measure></xbrli:unit>
  <eba_met:mi341 contextRef="c1" unitRef="EUR" decimals="-3">4200000000</eba_met:mi341>
  <eba_met:mi342 contextRef="c1" unitRef="EUR" decimals="-3">5600000000</eba_met:mi342>
  <eba_met:mi343 contextRef="c1" unitRef="EUR" decimals="-3">30000000000</eba_met:mi343>
  <eba_met:pi017 contextRef="c1" unitRef="pure" decimals="4">0.1400</eba_met:pi017>
</xbrli:xbrl>
```

Normalisation shown: LEI as the `iso/17442` identifier; monetary facts in whole EUR with `decimals="-3"`; the CET1 ratio carried as a `pure` fact (`0.1400`) and reconciling to CET1 ÷ TREA; one filing indicator per declared template.

---

## Validation checklist

- [ ] Correct **EBA framework / DPM version** and entry point (COREP/FINREP, solo/consolidated)
- [ ] Institution **LEI** used as the entity identifier; reference date correct
- [ ] **Filing indicators** declared for every in-scope template
- [ ] Each cell emitted with correct metric **and** dimensional members; `iso4217` / `pure` units correct
- [ ] Own funds and ratios reconcile (CET1 ÷ TREA); FINREP balance sheet balances
- [ ] Instance well-formed and passes EBA validation rules (no blocking errors)
- [ ] Recomputed totals match the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — the EBA DPM/XBRL taxonomy, template set and validation rules change with each reporting framework release; confirm the current framework version, entry points, template scope and EBA validation rules against the EBA reporting framework and your NCA before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Personal Data Inventory / Data Map

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `57e021bb-74e0-4075-8144-c56c43d1fd36`

Convert system and process inputs into a personal data inventory — per system: data categories, lawful basis, flows (sources and recipients), third-country transfers and retention, and a worked example

**Full skill instructions — Build a Personal Data Inventory / Data Map:**

# Build a Personal Data Inventory / Data Map

## Skill: Convert system and interview data into a personal data inventory

**Region:** European Union (EU/EEA-wide)
**Category:** Data Protection — Data mapping / inventory
**Does:** Takes system and business-process inputs and produces a structured **personal data inventory (data map)** — for each system: the personal data categories held, the lawful basis, where data flows to/from, third-country transfers, and retention — the foundation for ROPA, DSAR search, and breach scoping.
**Standard:** GDPR (accountability, Art. 5(2) / 30) · EDPB guidance · *Legal Data Intelligence model (Data Protection Compliance)*

> A **data map** answers "what personal data do we hold, where, why, and where does it go?" It underpins every other privacy deliverable. The AI organises the inventory from the inputs; it does **not** infer undisclosed flows or invent a lawful basis. Confirm flows and bases with system owners and the DPO.

---

## When this applies

- Building or refreshing a data inventory ahead of ROPA, DSAR readiness, or a privacy programme.
- Scoping a breach or a DSAR search ("which systems hold this person's data?").

---

## Input data required

| Group | Fields |
|---|---|
| System | name, owner, hosting/location |
| Data | personal data categories; special categories flagged |
| Purpose & basis | purpose; lawful basis |
| Flows | upstream sources; downstream recipients/integrations |
| Transfers | third countries + mechanism |
| Retention | retention period / criteria |

If a system's data categories or flows are unclear, **ask** — an incomplete map undermines DSAR and breach scoping.

---

## Conversion procedure

1. **Read the source** — system/process inventory (CSV/JSON/pasted).
2. **Normalise** — one row per system.
3. **Map** data categories, purpose, lawful basis, and flows (sources → recipients).
4. **Record transfers and retention.**
5. **Emit the CSV inventory** and **validate** completeness.

---

## Source → inventory column map

| From the source | → Column |
|---|---|
| System name | `SYSTEM` |
| Owner | `OWNER` |
| Data categories | `DATA_CATEGORIES` |
| Purpose | `PURPOSE` |
| Lawful basis | `LAWFUL_BASIS` |
| Sources → recipients | `FLOWS` |
| Transfers + mechanism | `TRANSFERS` |
| Retention | `RETENTION` |

---

## Calculation rules

- **One row per system**; the header column count is fixed and every row matches it.
- Each system records a **lawful basis**; special-category data is flagged.
- Flows show both **upstream sources and downstream recipients**; fields with commas are quoted.

---

## Worked example (end-to-end)

### Input — system inventory

```
CRM — owner Sales Ops — data: name, email, phone, deal notes — purpose: sales — basis: legitimate interests —
  flow: website forms → CRM → email platform — transfer: none — retention: 5 years
HRIS — owner People — data: name, address, salary, health (sick leave) — purpose: HR admin — basis: contract/legal obligation —
  flow: onboarding → HRIS → payroll (US) — transfer: US SCCs — retention: 7 years after leaving
```

### Output — data inventory (CSV)

```csv
SYSTEM,OWNER,DATA_CATEGORIES,PURPOSE,LAWFUL_BASIS,FLOWS,TRANSFERS,RETENTION
CRM,Sales Ops,"Name, email, phone, deal notes",Sales,Legitimate interests,"Website forms -> CRM -> email platform",None,5 years
HRIS,People,"Name, address, salary, health (special)",HR administration,"Contract; legal obligation","Onboarding -> HRIS -> payroll","US — SCCs",7 years after leaving
```

Checks shown: one row per system; each carries a `LAWFUL_BASIS`; HRIS flags special-category health data and records a US transfer under **SCCs**; flows show source→recipient chains; comma-bearing fields are quoted; every row has the same 8 columns.

---

## Validation checklist

- [ ] **One row per system**; every row matches the header column count
- [ ] Data categories captured; **special-category data flagged**
- [ ] Each system has a **lawful basis**
- [ ] Flows show upstream sources **and** downstream recipients
- [ ] Third-country transfers record a mechanism; retention populated
- [ ] Comma-bearing fields quoted; valid CSV; flows/bases confirmed with owners/DPO

---

*Last updated: 2026-06-20 — data-map completeness depends on accurate system/process input and current transfer mechanisms; confirm flows, lawful bases and transfer safeguards with system owners and the DPO, and keep the map in sync with the ROPA.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the DORA Register of Information

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `048e4a7a-8f48-49c4-8ba2-b449fc21602f`

Convert ICT third-party contract data into the DORA Register of Information xBRL-CSV package (templates B_01–B_99) — providers, arrangements, functions, criticality and subcontracting chains with resolving keys

**Full skill instructions — Build the DORA Register of Information:**

# Build the DORA Register of Information (xBRL-CSV)

## Skill: Convert ICT third-party contract data into the DORA Register of Information submission package

**Region:** European Union
**Category:** Regulatory — DORA (Regulation (EU) 2022/2554), ESAs' Register of Information ITS, xBRL-CSV
**Does:** Takes the financial entity's ICT third-party inventory — contracts, providers, functions, and dependency data from procurement/vendor-management exports — and produces the **Register of Information** template files (`B_01.01` … `B_99.01`) as the xBRL-CSV package the competent authority collects annually for onward reporting to the ESAs.
**Schema version:** ESAs' DORA RoI ITS — xBRL-CSV taxonomy (DPM-based; template set B_01–B_07 + B_99)

> The register spans **every contractual arrangement on ICT services**, not just critical ones — criticality is a flag inside it, not a filter. The templates are relational: they join on shared keys (**LEI of the entity, contractual arrangement reference number, ICT provider identifier, function identifier**), and the collection tooling rejects packages whose cross-references dangle. The AI builds the template data; validate against the current ESA taxonomy/filing rules (versions change yearly) and the competent authority's submission channel before filing.

---

## When this applies

- Every EU **financial entity** in DORA scope (banks, payment/e-money institutions, investment firms, insurers, ICT-intensive infrastructures, etc.) must maintain the register at entity, sub-consolidated and consolidated level (Art. 28(3)) and submit it to its competent authority **at least yearly** on the authority's schedule.
- The register covers **all contractual arrangements with ICT third-party service providers**, including intra-group providers and subcontracting chains supporting **critical or important functions**.

---

## Conversion procedure

1. **Read the source.** Accept vendor-management/contract-register exports (CSV/XLSX→CSV/JSON), procurement extracts, or pasted contract lists. Multiple sources are normal (contracts, vendor master, function catalogue) — join them on vendor and contract IDs.
2. **Extract the entity scope (B_01.x):** reporting entity name, **LEI**, entity type, competent authority, consolidation scope, and the group entities using the services.
3. **Extract contractual arrangements (B_02.x):** for each arrangement a **unique reference number**, type (standalone/overarching/subsequent), start/renewal/termination data, governing law country, annual expense/estimated cost, and the service recipient entities.
4. **Extract ICT providers (B_05.x):** legal name, **identifier** (LEI preferred; else EUID/national/other + code type), headquarters country, whether it is an intra-group provider, and its ultimate parent.
5. **Extract services & functions (B_02.02, B_06.01):** ICT service type code per arrangement, the **function identifier** and name it supports, the licensed activity, and the **criticality assessment** (critical-or-important flag + reasoning date), data-location countries (storage/processing) and sensitiveness.
6. **Extract supply-chain links (B_05.02):** rank in the chain (direct = 1, subcontractor = 2…), linking each subcontractor to the arrangement and the provider above it.
7. **Normalize:** dates ISO `YYYY-MM-DD`; countries ISO alpha-2; amounts in the reporting currency with the currency code; LEIs 20-char uppercase; every enum to the ITS closed list (see *Code tables*). Missing LEI for a provider → ask for an alternative accepted identifier; **never invent identifiers**.
8. **Assemble the template CSVs** per *Document structure*, one CSV per template, wrapped with the taxonomy's `report.json`/metadata per the xBRL-CSV filing rules.
9. **Validate**: run the checklist — above all the **key joins** (every arrangement in B_02.02 exists in B_02.01; every provider in B_05.01; every function in B_06.01).

---

## Source → template field map (headline columns)

| From the source | → Template.column |
|---|---|
| Reporting entity LEI / name | `B_01.01` — LEI, name, country, entity type |
| Group entities in scope | `B_01.02` — one row per entity, parent links |
| Branches receiving services | `B_01.03` |
| Contract reference number | `B_02.01.0010` (arrangement ref — the primary key) |
| Contract type | `B_02.01.0020` (standalone / overarching / subsequent) |
| Annual expense / cost | `B_02.01` cost columns + currency |
| Arrangement ↔ service type ↔ provider ↔ function | `B_02.02` (one row per service supplied under the arrangement) |
| Start / end / notice periods | `B_02.02` / `B_03.x` lifecycle columns |
| Entities signing / using the arrangement | `B_03.01`–`B_03.03` |
| Provider legal name + identifier + type | `B_05.01` (LEI/EUID/…, code-type column) |
| Subcontracting chain | `B_05.02` (rank, arrangement ref, provider above) |
| Function id / name / licensed activity | `B_06.01` |
| Criticality flag + assessment date | `B_06.01` criticality columns |
| Data storage / processing locations | `B_02.02` country columns |
| Exit strategy / reintegration | `B_07.01` |
| Definitions/closing | `B_99.01` |

---

## Worked example (end-to-end)

### Input — vendor-management export (pasted)

```
Entity: Alfa Bank Europe SA (Luxembourg, LU), LEI 529900ABCDEF12345697, credit institution, CA: ECB
Contract CTR-2026-014 (standalone) with CloudCore Ireland Ltd,
LEI 635400XYZDEF98765492, Dublin IE. Cloud hosting (IaaS) for core banking.
Function: F-PAY "Payment processing" (licensed activity: payment services),
critical: yes (assessed 2026-03-15). Data stored IE, processed IE+DE.
Start 2024-07-01, renews annually, 90-day notice. Cost EUR 1,250,000 / year.
Subcontractor: DataVault GmbH (LEI 391200QWERTZ12345676), Frankfurt DE,
rank 2, provides backup storage under CTR-2026-014.
Both providers are external (not intra-group).
```

### After extraction + normalization (intermediate)

```json
{
  "entity": {"lei": "529900ABCDEF12345697", "name": "Alfa Bank Europe SA",
             "type": "credit_institution", "authority": "ECB", "country": "LU"},
  "arrangements": [{
    "ref": "CTR-2026-014", "type": "standalone",
    "start": "2024-07-01", "noticeDays": 90,
    "annualCost": 1250000.00, "currency": "EUR",
    "serviceType": "S03_CLOUD_IAAS",
    "provider": "635400XYZDEF98765492",
    "function": "F-PAY",
    "dataStorage": ["IE"], "dataProcessing": ["IE", "DE"]
  }],
  "providers": [
    {"id": "635400XYZDEF98765492", "idType": "LEI", "name": "CloudCore Ireland Ltd",
     "country": "IE", "intraGroup": false, "rank": 1},
    {"id": "391200QWERTZ12345676", "idType": "LEI", "name": "DataVault GmbH",
     "country": "DE", "intraGroup": false, "rank": 2, "under": "CTR-2026-014"}
  ],
  "functions": [{"id": "F-PAY", "name": "Payment processing",
                 "licensedActivity": "payment services",
                 "critical": true, "assessmentDate": "2026-03-15"}]
}
```

### Output — template CSVs (extract; one file per template in the xBRL-CSV package)

`B_02.01.csv` — contractual arrangements:

```csv
arrangement_ref,arrangement_type,overarching_ref,currency,annual_expense
CTR-2026-014,standalone,,EUR,1250000.00
```

`B_02.02.csv` — services under the arrangement:

```csv
arrangement_ref,provider_id,ict_service_type,function_id,start_date,notice_period_days,storage_countries,processing_countries
CTR-2026-014,635400XYZDEF98765492,S03_CLOUD_IAAS,F-PAY,2024-07-01,90,IE,IE;DE
```

`B_05.01.csv` — providers · `B_05.02.csv` — chain · `B_06.01.csv` — functions:

```csv
provider_id,provider_id_type,provider_name,country,intra_group
635400XYZDEF98765492,LEI,CloudCore Ireland Ltd,IE,false
391200QWERTZ12345676,LEI,DataVault GmbH,DE,false
```

```csv
arrangement_ref,rank,provider_id,provider_above
CTR-2026-014,2,391200QWERTZ12345676,635400XYZDEF98765492
```

```csv
function_id,function_name,licensed_activity,criticality,assessment_date
F-PAY,Payment processing,payment services,critical,2026-03-15
```

Column headers above are readable stand-ins for the taxonomy's coded column IDs (`c0010`, `c0020`, …) — the shipped package must use the exact datapoint codes and `report.json` metadata from the current ESA taxonomy release.

---

## Document structure

```
RoI xBRL-CSV package (.zip)
├── report.json / parameters      (taxonomy entry point, entity LEI, period)
├── B_01.01–B_01.03               (reporting entity / group / branches)
├── B_02.01–B_02.03               (contractual arrangements + services)
├── B_03.01–B_03.03               (entity ↔ arrangement links)
├── B_04.01                       (entities using the services)
├── B_05.01–B_05.02               (ICT providers + subcontracting chain)
├── B_06.01                       (functions + criticality)
├── B_07.01                       (exit strategies)
└── B_99.01                       (definitions)
```

Join keys: `LEI` (entity), `arrangement_ref`, `provider_id`, `function_id` — every foreign reference must resolve.

---

## Code tables

### ICT service types (headline; use the ITS Annex III list)

| Code | Meaning |
|---|---|
| `S01` | ICT project services |
| `S02` | ICT development |
| `S03` | Cloud — IaaS |
| `S04` | Cloud — PaaS |
| `S05` | Cloud — SaaS |
| `S06` | Data analysis |
| `S07` | Data centre services |
| `S08` | Network infrastructure |
| `S15` | ICT security services |

### Provider identifier types: `LEI` · `EUID` · national registration + country · other (with code-type column)
### Criticality: `critical` / `non-critical` — with the date of the latest assessment

---

## Consistency rules

- **Every** `arrangement_ref` in B_02.02/B_03.x/B_05.02 exists in B_02.01; every `provider_id` in B_05.01; every `function_id` in B_06.01.
- Rank-1 rows in the chain are the direct providers from B_02.02; rank *n*>1 rows name the provider above them.
- A function flagged critical must have at least one arrangement supporting it, and vice-versa where the service supports a critical function the arrangement carries the critical-support flag.
- Annual expense: recompute from the contract's fee schedule where line data exists; flag differences from the vendor-master figure.
- One row per (arrangement × service type × provider × function) in B_02.02 — no duplicates.

---

## Validation checklist

- [ ] All in-scope ICT contractual arrangements included (not only critical ones); intra-group providers included
- [ ] Entity and group templates (B_01.x) carry valid 20-char LEIs and the correct competent authority
- [ ] All key joins resolve (arrangement ↔ provider ↔ function ↔ entity); no dangling references
- [ ] Enumerations (service types, identifier types, criticality) taken from the current ITS closed lists
- [ ] Dates ISO; countries ISO alpha-2; costs carry a currency code; no invented identifiers
- [ ] Subcontracting chains complete for critical/important functions, ranked from 1
- [ ] Package assembled per the current ESA xBRL-CSV filing rules (exact datapoint codes, report.json) and validated with the authority's checker before submission

---

*Last updated: 2026-07-04 — verify the current ESA RoI taxonomy release, template/datapoint codes, ICT service-type list, and the competent authority's collection deadline before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a Data Protection Impact Assessment (DPIA)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `40f493e1-310e-4b5d-b3fa-8b098f8a91b6`

Convert a processing description into a GDPR DPIA — necessity and proportionality, risks to data subjects (likelihood x severity), mitigations, residual risk and the Article 36 prior-consultation trigger, and a worked example

**Full skill instructions — Build a Data Protection Impact Assessment (DPIA):**

# Build a Data Protection Impact Assessment (DPIA)

## Skill: Convert a processing description into a structured GDPR DPIA

**Region:** European Union (EU/EEA-wide)
**Category:** Data Protection — Data Protection Impact Assessment (GDPR Art. 35)
**Does:** Takes a description of a high-risk processing operation and produces a structured **Data Protection Impact Assessment (DPIA)** — the processing description, an assessment of **necessity and proportionality**, the risks to data subjects, mitigations, residual risk, and the **prior-consultation** trigger.
**Standard:** Regulation (EU) 2016/679 (GDPR) Articles 35-36 · EDPB / WP248 DPIA criteria · *Legal Data Intelligence model (Data Protection Compliance)*

> A **DPIA** is required where processing is **likely to result in a high risk** to individuals (e.g. large-scale special-category data, systematic monitoring, new technologies). It must describe the processing, assess necessity/proportionality and risks, and set mitigations; where high residual risk remains, the controller must **consult the supervisory authority (Art. 36)** before processing. The AI structures the assessment from the inputs; the **risk and necessity judgements are confirmed by the DPO/counsel**.

---

## When this applies

- Planning processing that meets the DPIA threshold (the WP248 criteria / national DPA lists).
- Producing the DPIA record and identifying whether prior consultation is required.

---

## Input data required

| Group | Fields |
|---|---|
| Processing | description, purposes, scope, data flows |
| Necessity | lawful basis, why the processing is necessary and proportionate |
| Data | data categories (special categories flagged), data subjects |
| Risks | risks to rights and freedoms (likelihood × severity) |
| Mitigations | measures to address each risk |
| Residual | residual risk after mitigation; consultation needed? |
| Stakeholders | DPO advice; data-subject views where sought |

If the lawful basis or a key risk is missing, **ask** — necessity and risk are the core of a DPIA.

---

## Conversion procedure

1. **Read the source** — the processing description and risk inputs (pasted/notes).
2. **Describe** the processing, purposes, scope and data flows.
3. **Assess necessity & proportionality** against the lawful basis.
4. **Score risks** — likelihood × severity for each identified risk.
5. **Map mitigations** and compute residual risk.
6. **Determine the Art. 36 trigger** and **emit** the DPIA.

---

## Source → DPIA field map

| From the source | → Field |
|---|---|
| Processing description | `processing{}` |
| Lawful basis / necessity | `necessity{}` |
| Data categories | `data{}` |
| Risk (likelihood/severity) | `risks[]` |
| Mitigations | `risks[].mitigations` |
| Residual risk | `risks[].residual` |
| Consultation trigger | `priorConsultationRequired` |

---

## Calculation rules

- Each risk has a **likelihood** and **severity**; residual risk is assessed **after** mitigations.
- **Prior consultation (Art. 36)** is flagged when any residual risk remains **high**.
- Necessity must tie to a stated lawful basis; special-category data flags an Art. 9 condition.

---

## Worked example (end-to-end)

### Input — processing description

```
New: AI-based monitoring of customer-service calls (speech-to-text + sentiment) to score agent quality, for QA and training.
Large scale, all recorded calls; flow: call recording → transcription → sentiment model → QA dashboard.
Data subjects: agents, customers. Voice data (special category? — biometric only if voiceprint used: no voiceprint here).
Basis: legitimate interests. Risks: intrusive monitoring of staff; inaccurate scoring; secondary use.
Mitigations: notice, opt-out for QA sampling, QA sampling rather than 100% scoring, no automated decisions,
human review of scores, model accuracy monitoring, purpose limitation, retention 90 days, access controls.
```

### Output — DPIA (JSON)

```json
{
  "processing": {
    "description": "AI monitoring of customer-service calls (speech-to-text + sentiment) for agent quality scoring",
    "purposes": ["quality assurance", "training"],
    "scope": "large-scale, all recorded calls",
    "dataFlows": ["call recording", "transcription", "sentiment model", "QA dashboard"]
  },
  "necessity": {
    "lawfulBasis": "legitimate interests",
    "assessment": "QA can be achieved with sampling and aggregated scoring; full-population scoring is not strictly necessary",
    "proportionate": false
  },
  "data": { "categories": ["voice recordings", "transcripts"], "specialCategory": false, "dataSubjects": ["agents", "customers"] },
  "risks": [
    { "risk": "Intrusive staff monitoring", "likelihood": "high", "severity": "high", "mitigations": ["notice", "QA sampling not 100%", "no automated decisions"], "residual": "medium" },
    { "risk": "Inaccurate sentiment scoring", "likelihood": "medium", "severity": "medium", "mitigations": ["human review of scores", "model accuracy monitoring"], "residual": "low" },
    { "risk": "Secondary use of recordings", "likelihood": "medium", "severity": "high", "mitigations": ["purpose limitation", "90-day retention", "access controls"], "residual": "low" }
  ],
  "priorConsultationRequired": false
}
```

Checks shown: necessity flags the proportionality concern (full-population vs sampling); each risk scores likelihood × severity and a residual after mitigation; because no residual risk remains **high**, `priorConsultationRequired` is `false` — it would flip to `true` if any residual were high.

---

## Validation checklist

- [ ] Processing, purposes, scope and data flows described
- [ ] **Necessity & proportionality** assessed against a stated lawful basis
- [ ] Risks scored (likelihood × severity); **residual risk after mitigation** captured
- [ ] **Art. 36 prior consultation** flagged when any residual risk is high
- [ ] Special-category data flagged with an Art. 9 condition where relevant
- [ ] Output is valid JSON; risk/necessity judgements confirmed with the DPO/counsel

---

*Last updated: 2026-06-20 — DPIA thresholds and the high-risk criteria are set by GDPR Art. 35 and EDPB/national DPA lists; confirm whether a DPIA is required, the risk scoring and the consultation trigger with the DPO before finalising.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build an EMIR REFIT Derivative Report (ISO 20022)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `ed267d94-44a5-43fa-a32f-03c5570a55e3`

Convert derivative-contract data into an EMIR REFIT ISO 20022 report (auth.030 XML) for a trade repository — UTI/UPI, counterparty tables, action/event types, notional and valuation, margins, T+1, and a worked example

**Full skill instructions — Build an EMIR REFIT Derivative Report (ISO 20022):**

# Build an EMIR REFIT Derivative Report (ISO 20022)

## Skill: Convert derivative-contract data into an EMIR REFIT ISO 20022 report

**Region:** European Union (EU/EEA-wide)
**Category:** Finance — EMIR derivative trade reporting (ESMA / trade repository)
**Does:** Takes a derivative contract's lifecycle data and produces an **EMIR REFIT** trade report as ESMA **ISO 20022 `auth.030.001.xx`** XML (Derivatives Reporting), submitted to a registered **trade repository (TR)** under Article 9 EMIR.
**Standard:** Regulation (EU) 648/2012 (EMIR) Art. 9 · EMIR REFIT RTS/ITS (Reg. (EU) 2022/1855 & 2022/1860) · ESMA ISO 20022 schemas (`auth.030` report, `auth.031` feedback) · ESMA validation rules

> Counterparties to derivative contracts must report new trades, modifications and lifecycle events to a **trade repository** by **T+1** under **EMIR REFIT** (in force since 29 April 2024), which moved reporting to **ISO 20022 XML** with ~203 fields, **UTI** (Unique Trade Identifier) and **UPI** (Unique Product Identifier), and ISO-standard formats throughout. Each report carries the two **counterparties** (LEI), the **action type / event type**, product and economic terms, valuation and margin/collateral data. Fields and validation rules are **versioned** — confirm the current `auth.030` schema and ESMA validation rules before submission.

---

## When this applies

- EU financial and non-financial counterparties (and, where applicable, the entity responsible for reporting) under EMIR Art. 9.
- New trades, modifications, corrections, terminations, and other lifecycle events — **T+1**.
- Dual-sided reporting (each counterparty/its delegate reports), reconciled by the TRs.

---

## Input data required

| Group | Fields |
|---|---|
| Counterparties | reporting counterparty LEI, other counterparty LEI, counterparty side (buyer/seller), nature/sector |
| Trade identifiers | **UTI**, prior UTI (for lifecycle), report tracking number, PTRR/package id where relevant |
| Action / event | action type (NEWT/MODI/CORR/EROR/TERM/POSC…), event type, event date |
| Product | **UPI**, asset class, contract type, ISIN where available |
| Economic terms | notional, currency, price/rate, effective & maturity dates, payment legs, direction |
| Valuation | contract value, currency, valuation type/date |
| Margins / collateral | initial & variation margin posted/received, collateralisation category |

If a required identifier (UTI, UPI, counterparty LEI) or the action type is missing, **ask** — do not invent a UTI or assume an action type.

---

## Conversion procedure

1. **Read the source** — trade/lifecycle record from the booking system (CSV/JSON/pasted).
2. **Determine the action & event** — NEWT for a new trade, MODI/CORR for changes, TERM for termination, etc.
3. **Assemble identifiers** — UTI (generated per the agreed flow), UPI for the product, both counterparty LEIs.
4. **Normalise** — dates ISO 8601, notionals/prices to ISO decimal formats, currencies ISO 4217, directions per leg.
5. **Emit** the `auth.030` document — counterparty-specific and common data per the report.
6. **Validate** — well-formedness, then ESMA validation rules; expect TR feedback (`auth.031`).

---

## Source → auth.030 field map (representative)

| From the source | → Element |
|---|---|
| Reporting counterparty LEI | `.../RptgCtrPty/Id/LEI` |
| Other counterparty LEI | `.../OthrCtrPty/Id/LEI` |
| Action type | `.../TxData/.../ActnTp` (or `TechAttrbts`) |
| UTI | `.../TxData/CtrctData/.../UnqTxIdr` |
| UPI | `.../TxData/CtrctData/.../UnqPdctIdr` |
| Notional / currency | `.../NtnlAmt/Amt Ccy` |
| Maturity date | `.../XprtnDt` |
| Contract value | `.../Valtn/.../Amt Ccy` |

---

## Structure (ISO 20022 auth.030)

```
Document
└── DerivsTradRpt
    └── TradData
        └── Rpt (1..n)  (New / Mod / Crrctn / Termntn / Pos…)
            ├── CtrPtySpcfcData   (RptgCtrPty, OthrCtrPty, side, sector)
            ├── CmonTradData
            │   ├── CtrctData     (UPI, asset class, product, ISIN)
            │   └── TxData        (UTI, notional, dates, price, legs, ActnTp)
            ├── Valtn             (contract value, type, date)
            └── Mrgns             (initial/variation margin, collateralisation)
```

---

## Code tables (illustrative — confirm against the EMIR REFIT validation rules)

### Action types

| Code | Meaning |
|---|---|
| `NEWT` | New trade |
| `MODI` | Modification |
| `CORR` | Correction |
| `TERM` | Termination |
| `EROR` | Error (cancel) |
| `POSC` | Position component |

### Asset classes

| Code | Meaning |
|---|---|
| `INTR` | Interest rate |
| `CURR` | Foreign exchange |
| `EQUI` | Equity |
| `COMM` | Commodity |
| `CRDT` | Credit |

---

## Calculation rules

- **UTI** is unique per trade and shared by both counterparties; lifecycle events reuse the same UTI.
- Notional and contract value carry an ISO 4217 currency; dates ISO 8601.
- Direction/legs must be internally consistent (payer/receiver, buyer/seller) with the product.
- Valuation and margin amounts reported per the collateralisation category.

---

## Worked example (new IRS trade — end-to-end)

### Input — trade booking

```
Reporting counterparty LEI 529900T8BM49AURSDO55 (financial, pays fixed),
other counterparty LEI 213800LBM6PT85IGM996.
EUR interest-rate swap, notional 50,000,000 EUR, UPI EZ9P2VQ6KXYZ, asset class INTR,
effective 2026-03-02, maturity 2031-03-02, action NEWT, UTI 529900T8BM49AURSDO55SWAP00000001,
mark-to-market value -120,000 EUR as of 2026-03-02.
```

### Output — auth.030 (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:auth.030.001.03">
  <DerivsTradRpt>
    <TradData>
      <Rpt>
        <New>
          <CtrPtySpcfcData>
            <CtrPty>
              <RptgCtrPty><Id><LEI>529900T8BM49AURSDO55</LEI></Id></RptgCtrPty>
              <OthrCtrPty><Id><LEI>213800LBM6PT85IGM996</LEI></Id></OthrCtrPty>
            </CtrPty>
          </CtrPtySpcfcData>
          <CmonTradData>
            <CtrctData>
              <UnqPdctIdr><Id>EZ9P2VQ6KXYZ</Id></UnqPdctIdr>
              <AsstClss>INTR</AsstClss>
            </CtrctData>
            <TxData>
              <UnqTxIdr>529900T8BM49AURSDO55SWAP00000001</UnqTxIdr>
              <ActnTp>NEWT</ActnTp>
              <NtnlAmt><Amt Ccy="EUR">50000000</Amt></NtnlAmt>
              <FctvDt>2026-03-02</FctvDt>
              <XprtnDt>2031-03-02</XprtnDt>
            </TxData>
          </CmonTradData>
          <Valtn>
            <CtrctVal><Amt Ccy="EUR">-120000</Amt></CtrctVal>
            <Tp>MTMA</Tp>
            <Dt>2026-03-02</Dt>
          </Valtn>
        </New>
      </Rpt>
    </TradData>
  </DerivsTradRpt>
</Document>
```

Normalisation shown: both counterparties by **LEI**; action **NEWT** with a shared **UTI** and a **UPI** for the product; notional/value carry `Ccy="EUR"`; dates ISO 8601; mark-to-market contract value `MTMA`.

---

## Validation checklist

- [ ] Correct **`auth.030` schema version** and EMIR REFIT validation rules
- [ ] Both **counterparty LEIs**, side and sector present; reporting responsibility correct
- [ ] **UTI** and **UPI** present and well-formed; lifecycle events reuse the UTI
- [ ] Action/event type valid; economic terms, dates and currencies ISO-formatted
- [ ] Valuation and margin/collateral fields populated per the category
- [ ] Document well-formed and passes ESMA validation; **T+1** deadline met; TR feedback (`auth.031`) reconciled
- [ ] Recomputed/derived values consistent with the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — EMIR REFIT field definitions, the ESMA `auth.030` schema version and validation rules are updated periodically; confirm the current schema, UPI/UTI generation flow and ESMA validation rules with your trade repository before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a GDPR Personal Data Breach Notification

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `941cb8d9-70fc-4356-92dc-d19ed3380d24`

Convert breach facts into the GDPR Article 33 supervisory-authority notification and Article 34 data-subject notice — nature, categories and approximate numbers, consequences, measures, DPO contact and the 72-hour clock, and a worked example

**Full skill instructions — Build a GDPR Personal Data Breach Notification:**

# Build a GDPR Personal Data Breach Notification

## Skill: Convert breach facts into the GDPR Article 33/34 notification datasets

**Region:** European Union (EU/EEA-wide)
**Category:** Data Protection — Personal data breach notification (GDPR Art. 33/34)
**Does:** Takes the facts of a personal data breach and produces the structured **supervisory-authority notification** (GDPR **Article 33**) and, where required, the **data-subject communication** (**Article 34**) — nature of the breach, categories and approximate numbers affected, likely consequences, measures taken, DPO contact, and the **72-hour** timeline/clock.
**Standard:** Regulation (EU) 2016/679 (GDPR) Articles 33-34 · EDPB Guidelines 9/2022 on breach notification · *Legal Data Intelligence model (Data Protection Compliance)*

> A controller must notify the competent supervisory authority of a personal data breach **without undue delay and, where feasible, within 72 hours** of becoming aware — unless the breach is unlikely to result in a risk to individuals. Where the risk is **high**, affected individuals must also be informed. The AI assembles the notification fields and the timeline; it does **not** make the final risk determination — that is confirmed by the DPO/counsel.

---

## When this applies

- A controller assessing and notifying a personal data breach.
- Producing the Art. 33 authority notification and (if high risk) the Art. 34 individual notice, plus the internal breach record.

---

## Input data required

| Group | Fields |
|---|---|
| Awareness | when the controller became aware (start of the 72h clock) |
| Nature | what happened, breach type (confidentiality/integrity/availability) |
| Data | data-subject categories & approx number; data categories & approx number |
| Consequences | likely consequences / risk level |
| Measures | measures taken or proposed; mitigation of adverse effects |
| Contacts | DPO / contact point |
| Notice | whether Art. 34 individual notice is required (high risk) |

If the awareness time or risk level is unknown, **ask** — the 72-hour clock and the Art. 34 trigger depend on them.

---

## Conversion procedure

1. **Read the source** — breach facts (pasted/notes).
2. **Set the clock** — record awareness time and the 72-hour deadline.
3. **Classify** — breach type; data-subject and data categories with approximate numbers.
4. **Assess** — likely consequences and risk level (input-driven); determine if Art. 34 applies.
5. **Record measures** — taken and proposed.
6. **Emit the Art. 33 (and Art. 34 if high risk) datasets** and **validate**.

---

## Source → notification field map

| From the source | → Field |
|---|---|
| Awareness time | `awareness.becameAwareAt` / `deadline72h` |
| Breach type | `nature.type` |
| Data-subject categories/number | `affected.dataSubjects` |
| Data categories/number | `affected.dataCategories` |
| Consequences / risk | `likelyConsequences` / `riskLevel` |
| Measures | `measures[]` |
| DPO | `contact.dpo` |
| Art. 34 required | `dataSubjectNotice.required` |

---

## Calculation rules

- **72-hour deadline** = awareness timestamp + 72 hours; a later notification records the **reasons for delay** (Art. 33(1)).
- **Art. 34 individual notice** is required when the breach is **likely to result in a high risk** to individuals.
- Numbers are **approximate** where exact figures are not yet known; phased/follow-up notification is noted.

---

## Worked example (end-to-end)

### Input — breach facts

```
Became aware 2026-02-18 09:00 UTC. A misconfigured bucket exposed a customer export
(names, emails, order history) of ~12,000 customers; no passwords/financial data.
Bucket secured 2026-02-18 10:30; access logs under review. Risk assessed: high (large scale);
likely consequences: spam/phishing targeting. DPO contact: dpo@example.com;
customer contact point: privacy@example.com.
```

### Output — breach notification datasets (JSON)

```json
{
  "awareness": { "becameAwareAt": "2026-02-18T09:00:00Z", "deadline72h": "2026-02-21T09:00:00Z", "delayReason": null },
  "article33": {
    "nature": { "type": "confidentiality", "summary": "Misconfigured storage bucket exposed a customer data export" },
    "affected": {
      "dataSubjects": { "categories": ["customers"], "approxNumber": 12000 },
      "dataCategories": { "items": ["name", "email", "order history"], "approxNumber": 12000 }
    },
    "likelyConsequences": "Possible spam/phishing targeting affected customers; no credentials or financial data exposed",
    "riskLevel": "high",
    "measures": [
      "Bucket access secured 2026-02-18 10:30",
      "Access logs under review to determine exfiltration",
      "Credential reset not required (no credentials exposed)"
    ],
    "contact": { "dpo": "dpo@example.com" }
  },
  "article34": {
    "required": true,
    "communication": {
      "plainLanguageSummary": "Some of your contact details and order history may have been exposed.",
      "advice": "Be alert to unexpected emails; we will never ask for your password by email.",
      "contact": "privacy@example.com"
    }
  }
}
```

Checks shown: the 72-hour deadline `2026-02-21T09:00:00Z` is awareness + 72h; the risk is **high**, so `article34.required` is `true` and a plain-language individual notice is generated; numbers are approximate (~12,000); measures taken and proposed are recorded.

---

## Validation checklist

- [ ] **Awareness time** recorded; **72-hour deadline** computed; delay reason captured if late
- [ ] Breach type and a clear summary of what happened
- [ ] Data-subject and data categories with **approximate numbers**
- [ ] Likely consequences and risk level stated; Art. 34 trigger applied if **high risk**
- [ ] Measures taken/proposed recorded; DPO contact present
- [ ] Output is valid JSON; risk determination confirmed with the DPO/counsel

---

*Last updated: 2026-06-20 — breach-notification thresholds and content are set by GDPR Art. 33-34 and EDPB guidance, and supervisory-authority forms vary by Member State; confirm the risk assessment, the authority's form/portal and any sector rules with the DPO before notifying.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build a MiFIR Transaction Report (ESMA ISO 20022)

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `9394e650-2b3e-4df8-b5f6-a1d8ad14508a`

Convert executed-trade data into an ESMA MiFIR transaction report (auth.016 ISO 20022 XML) — executing/buyer/seller identification (LEI or national ID/CONCAT), instrument, price, venue MIC, short-sale and waiver flags, T+1, and a worked example

**Full skill instructions — Build a MiFIR Transaction Report (ESMA ISO 20022):**

# Build a MiFIR Transaction Report (ESMA ISO 20022)

## Skill: Convert executed-trade data into an ESMA MiFIR transaction report (auth.016)

**Region:** European Union (EU/EEA-wide)
**Category:** Finance — MiFIR transaction reporting (ESMA / NCA)
**Does:** Takes an investment firm's executed-order data and produces a **MiFIR transaction report** as the ESMA **ISO 20022 `auth.016.001.xx`** XML (Financial Instrument Reporting Transaction Report), submitted to the national competent authority (NCA) under Article 26 MiFIR.
**Standard:** Regulation (EU) 600/2014 (MiFIR) Art. 26 · Commission Delegated Regulation (EU) 2017/590 (RTS 22) · ESMA ISO 20022 reporting schema (`auth.016`) · ESMA validation rules

> Investment firms executing transactions in reportable financial instruments must send a **transaction report** to their NCA by **T+1**. The message is ESMA's **ISO 20022 `auth.016`**: a header plus one `Tx` block per transaction, identifying the **executing/submitting firm** (LEI), buyer and seller (LEI for legal persons, **national client identifier / CONCAT** for naturals), the instrument (ISIN or reference-data attributes), price, quantity, venue (MIC), and flags (short sale, waiver, OTC post-trade, commodity derivative). The schema version and **RTS 22 validation rules** are **versioned** — confirm the current `auth.016` version and ESMA validations before submission.

---

## When this applies

- Investment firms (and certain credit institutions/ARMs) reporting under MiFIR Art. 26.
- Transactions in instruments admitted to trading / traded on an EU venue, or whose underlying is.
- **T+1** reporting; corrections (CANC/NEWT) and the LEI "no LEI, no trade" rule apply.

---

## Input data required

| Group | Fields |
|---|---|
| Reporting parties | executing firm LEI, submitting entity LEI, NCA |
| Transaction | TxId (TRN), trading date-time (UTC), quantity, price, currency, venue (MIC), trading capacity (DEAL/MTCH/AOTC) |
| Buyer / seller | LEI (legal person) or national ID / **CONCAT** (natural person), country of branch |
| Decision makers | investment & execution decision within firm (LEI / national ID / algo) |
| Instrument | ISIN, or full reference data (CFI, notional, underlying, expiry) for non-ISIN |
| Flags | short-sale indicator, waiver, OTC post-trade, commodity-derivative, securities-financing |

If a required party identifier (LEI / national ID) or instrument identifier is missing, **ask** — under "no LEI, no trade" a legal-person trade cannot be reported without the LEI.

---

## Conversion procedure

1. **Read the source** — order/execution record (CSV/JSON/pasted).
2. **Identify parties** — LEI for legal persons; national identifier / CONCAT for naturals (per the country priority list in RTS 22 Annex II).
3. **Resolve the instrument** — ISIN where it exists; otherwise the reference-data attributes.
4. **Normalise** — date-times to **UTC ISO 8601**, prices/quantities to the schema's decimal rules, MIC for the venue (`XOFF`/`XXXX` where applicable).
5. **Emit** the `auth.016` document — `FinInstrmRptgTxRpt` with one `Tx/New` per transaction.
6. **Validate** — well-formedness, then ESMA / RTS 22 content rules.

---

## Source → auth.016 field map (representative)

| From the source | → Element |
|---|---|
| Transaction reference number | `Tx/New/TxId` |
| Executing firm LEI | `Tx/New/ExctgPty` |
| Buyer LEI / national ID | `Tx/New/Buyr/AcctOwnr/Id` |
| Seller LEI / national ID | `Tx/New/Sellr/AcctOwnr/Id` |
| Trading date-time (UTC) | `Tx/New/Tx/TradDt` |
| Price / currency | `Tx/New/Tx/Pric/Pric/MntryVal/Amt Ccy` |
| Quantity | `Tx/New/Tx/Qty/Unit` |
| Venue MIC | `Tx/New/Tx/TradVn` |
| ISIN | `Tx/New/FinInstrm/Id` |
| Short-sale indicator | `Tx/New/AddtlAttrbts/ShrtSellgInd` |

---

## Structure (ISO 20022 auth.016)

```
Document
└── FinInstrmRptgTxRpt
    └── Tx (1..n)
        └── New
            ├── TxId / ExctgPty / SubmitgPty
            ├── Buyr / Sellr            (AcctOwnr Id: LEI or Prsn/Othr CONCAT)
            ├── OrdrTrnsmssn
            ├── Tx                      (TradDt, TradgCpcty, Qty, Pric, TradVn, CtryOfBrnch)
            ├── FinInstrm               (Id = ISIN, or full Othr ref data)
            ├── InvstmtDcsnPrsn / ExctgPrsn
            └── AddtlAttrbts            (ShrtSellgInd, Wvr, OTCPstTradInd, CmmdtyDerivInd)
```

---

## Code tables (illustrative — confirm against RTS 22)

### Trading capacity

| Code | Meaning |
|---|---|
| `DEAL` | Dealing on own account |
| `MTCH` | Matched principal |
| `AOTC` | Any other capacity (agency) |

### Short-sale indicator

| Code | Meaning |
|---|---|
| `SESH` | Short sale |
| `SELL` | No short sale |
| `SSEX` | Short sale exempt |
| `UNDI` | Information not available |

---

## Calculation rules

- **TxId** unique per executing firm; corrections reference it via a `Cxl` then a new `New`.
- Trading **date-time in UTC** with microsecond/second granularity per venue type.
- Price as `MntryVal` (monetary), `Pctg`, `Yld`, or `BsisPts` per instrument; `NoNAmt`/`NotApplbl` only where allowed.
- Quantity expressed as `Unit`, `NmnlVal`, or `MntryVal` consistent with the instrument.

---

## Worked example (equity trade — end-to-end)

### Input — execution record

```
Executing firm LEI 529900T8BM49AURSDO55, client (legal person) buyer LEI 213800LBM6PT85IGM996
Sold by firm own account. ISIN DE0007100000, 500 shares @ 71.25 EUR, venue XETR (MIC XETR),
trade 2026-02-10T09:31:07.123456Z, capacity DEAL, not a short sale.
Transaction reference TRN20260210000123; submitting entity is the executing firm.
```

### Output — auth.016 (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:auth.016.001.01">
  <FinInstrmRptgTxRpt>
    <Tx>
      <New>
        <TxId>TRN20260210000123</TxId>
        <ExctgPty>529900T8BM49AURSDO55</ExctgPty>
        <SubmitgPty>529900T8BM49AURSDO55</SubmitgPty>
        <Buyr>
          <AcctOwnr><Id><LEI>213800LBM6PT85IGM996</LEI></Id></AcctOwnr>
        </Buyr>
        <Sellr>
          <AcctOwnr><Id><LEI>529900T8BM49AURSDO55</LEI></Id></AcctOwnr>
        </Sellr>
        <Tx>
          <TradDt>2026-02-10T09:31:07.123456Z</TradDt>
          <TradgCpcty>DEAL</TradgCpcty>
          <Qty><Unit>500</Unit></Qty>
          <Pric><Pric><MntryVal><Amt Ccy="EUR">71.25</Amt></MntryVal></Pric></Pric>
          <TradVn>XETR</TradVn>
        </Tx>
        <FinInstrm><Id>DE0007100000</Id></FinInstrm>
        <AddtlAttrbts>
          <ShrtSellgInd>SELL</ShrtSellgInd>
        </AddtlAttrbts>
      </New>
    </Tx>
  </FinInstrmRptgTxRpt>
</Document>
```

Normalisation shown: trade time as **UTC** ISO 8601 with microseconds; price as a monetary value with `Ccy="EUR"`; both parties identified by **LEI** (legal persons); venue carried as the **MIC** `XETR`; short-sale flag `SELL` (not a short sale).

---

## Validation checklist

- [ ] Correct **`auth.016` version** and ESMA / RTS 22 validation rules
- [ ] Executing and submitting firm **LEIs** present; buyer/seller identified by LEI or national ID/CONCAT
- [ ] **"No LEI, no trade"** respected for legal-person parties
- [ ] Trading date-time in **UTC**; price/quantity expressed in the correct schema type; venue MIC valid
- [ ] Flags (short sale, waiver, OTC post-trade, commodity derivative) set correctly
- [ ] Unique **TxId**; corrections modelled as cancel + new
- [ ] Document well-formed and passes ESMA content validation; **T+1** deadline met

---

*Last updated: 2026-06-20 — the ESMA `auth.016` schema version and RTS 22 validation rules evolve (and MiFIR review changes are pending); confirm the current schema version, national-identifier priority list and ESMA validation rules with your NCA before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build a Records of Processing Activities (ROPA) Register

**Type:** Skill  
**Region:** european-union  
**Skill ID:** `b71ef75f-2f39-4a3f-9365-53eb455a0e6a`

Convert processing data into a GDPR Article 30 ROPA register — controller/processor role, purposes, lawful basis, data-subject and data categories, recipients, third-country transfers and safeguards, retention and TOMs, and a worked example

**Full skill instructions — Build a Records of Processing Activities (ROPA) Register:**

# Build a Records of Processing Activities (ROPA) Register

## Skill: Convert processing data into a GDPR Article 30 ROPA register

**Region:** European Union (EU/EEA-wide)
**Category:** Data Protection — Records of Processing Activities (GDPR Art. 30)
**Does:** Takes an organisation's processing-activity data and produces a structured **Records of Processing Activities (ROPA)** register as required by **GDPR Article 30** — one row per processing activity with controller/processor, purposes, data-subject and data categories, recipients, third-country transfers and safeguards, retention, and technical & organisational measures (TOMs).
**Standard:** Regulation (EU) 2016/679 (GDPR) Article 30 · EDPB guidance · *Legal Data Intelligence model (Data Protection Compliance)*

> **Article 30** requires controllers (and processors) to maintain a written record of processing activities. The ROPA is the backbone for accountability, DSAR search, and breach scoping. The AI structures the register from the inputs; it does **not** invent purposes, lawful bases, or transfer safeguards — these must be supplied and confirmed by the data protection officer.

---

## When this applies

- Controllers/processors maintaining the Art. 30 record (mandatory above the small-organisation threshold, and in practice for most).
- Feeds DSAR fulfilment, DPIAs, breach assessment, and audits.

---

## Input data required

| Group | Fields |
|---|---|
| Activity | name, controller/processor role, business owner |
| Purpose & basis | processing purpose, lawful basis (Art. 6), special-category condition (Art. 9) if any |
| Data subjects | categories (employees, customers, …) |
| Data categories | personal data categories; special categories flagged |
| Recipients | internal/external recipients, processors |
| Transfers | third countries, transfer mechanism (adequacy, SCCs, BCRs) |
| Retention | retention period / criteria |
| Security | technical & organisational measures (TOMs) |

If a lawful basis or transfer mechanism is missing, **ask** — these are mandatory Art. 30 / accountability fields.

---

## Conversion procedure

1. **Read the source** — processing inventory (CSV/JSON/pasted).
2. **Normalise** — one row per processing activity.
3. **Map** purposes, lawful basis, data-subject and data categories, recipients.
4. **Record transfers** — third country + mechanism; flag special-category data.
5. **Capture retention and TOMs.**
6. **Emit the CSV register** and **validate** mandatory fields.

---

## Source → ROPA column map

| From the source | → Column |
|---|---|
| Activity name | `ACTIVITY` |
| Role | `ROLE` |
| Purpose | `PURPOSE` |
| Lawful basis | `LAWFUL_BASIS` |
| Data subjects | `DATA_SUBJECTS` |
| Data categories | `DATA_CATEGORIES` |
| Recipients | `RECIPIENTS` |
| Transfers + mechanism | `TRANSFERS` |
| Retention | `RETENTION` |
| TOMs | `TOMS` |

---

## Calculation rules

- **One row per processing activity**; the header column count is fixed and every row matches it.
- Every activity has a **lawful basis**; special-category processing also records an Art. 9 condition.
- Third-country transfers record a **mechanism** (adequacy / SCCs / BCRs / derogation).
- Fields containing commas are quoted.

---

## Worked example (end-to-end)

### Input — processing inventory

```
1) Payroll — controller — purpose: pay staff — basis: legal obligation/contract — subjects: employees —
   data: name, bank, salary, tax id — recipients: HMRC-equivalent, payroll processor (US) — transfer: US via SCCs —
   retention: 7 years — TOMs: encryption, access control
2) Marketing emails — controller — purpose: direct marketing — basis: consent — subjects: prospects —
   data: name, email — recipients: email platform (EU) — transfer: none — retention: until consent withdrawn — TOMs: access control
```

### Output — ROPA register (CSV)

```csv
ACTIVITY,ROLE,PURPOSE,LAWFUL_BASIS,DATA_SUBJECTS,DATA_CATEGORIES,RECIPIENTS,TRANSFERS,RETENTION,TOMS
Payroll,Controller,Pay staff,"Legal obligation; contract",Employees,"Name, bank details, salary, tax id","Tax authority, payroll processor","US — Standard Contractual Clauses",7 years,"Encryption, access control"
Marketing emails,Controller,Direct marketing,Consent,Prospects,"Name, email",Email platform (EU),None,Until consent withdrawn,Access control
```

Checks shown: one row per activity; every row carries a `LAWFUL_BASIS`; the payroll activity records a US transfer with the **SCCs** mechanism; comma-bearing fields (e.g. `"Name, bank details, salary, tax id"`) are quoted; every row has the same 10 columns.

---

## Validation checklist

- [ ] **One row per processing activity**; every row matches the header column count
- [ ] Every activity has a **lawful basis**; special-category activities record an Art. 9 condition
- [ ] Data-subject and data categories, recipients and retention populated
- [ ] Third-country **transfers record a mechanism** (adequacy/SCCs/BCRs/derogation)
- [ ] TOMs recorded; comma-bearing fields quoted; valid CSV
- [ ] Purposes/bases confirmed with the DPO; nothing invented

---

*Last updated: 2026-06-20 — Article 30 content and transfer mechanisms (adequacy decisions, SCCs) are updated by the EDPB/Commission; confirm the lawful bases, transfer safeguards and Art. 30 applicability with the DPO before relying on the register.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Risk, Compliance & Legal filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
