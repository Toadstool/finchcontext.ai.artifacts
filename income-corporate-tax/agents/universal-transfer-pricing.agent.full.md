# Agent: Universal Transfer Pricing & BEPS Documentation Agent

Complex, multi-step Transfer Pricing & BEPS Documentation process for Universal: the annual transfer-pricing file — the BEPS Action 13 Master File and Local File and the Pillar Two GloBE figures they feed, reconciled so the arm's-length results tie across all three tiers. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Universal  
**Process:** Transfer Pricing & BEPS Documentation  
**Skill steps:** 3  
**Agent ID:** `933245ba-a5fb-55a0-874d-801b20682924`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Universal Transfer Pricing & BEPS Documentation cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Transfer Pricing Master File (BEPS Action 13); Build a Transfer Pricing Local File (BEPS Action 13); Build the Pillar Two GloBE Information Return (GIR).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Transfer Pricing Master File (BEPS Action 13)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `b1d2c5b2-d9a4-4b4e-9802-d8dfefe9b3b3`

Convert group data into a structured OECD Master File — organisational structure, value drivers, intangibles ownership, intercompany financing and the consolidated position (Annex I)

**Full skill instructions — Build a Transfer Pricing Master File (BEPS Action 13):**

# Build a BEPS Action 13 Transfer Pricing Master File

## Skill: Convert group data into a structured OECD Master File

**Region:** Global
**Category:** Transfer Pricing — OECD BEPS Action 13 Master File
**Does:** Takes a multinational group's organisational, business, intangibles, financing and financial data and produces a structured **Master File** dataset — the group's structure, value drivers, intangibles ownership, intercompany financing and consolidated financial position — following the OECD Transfer Pricing Documentation (Annex I to Chapter V) outline.
**Standard:** OECD Transfer Pricing Guidelines, BEPS Action 13, Master File (Annex I, Chapter V)

> The AI assembles and structures the Master File from your data; it does **not** replace a qualified transfer-pricing analysis or local-law specifics. The Master File gives tax authorities a high-level overview of the MNE group; thresholds and the filing/retention deadline vary by country. Validate against local TP documentation rules.

---

## When this applies

- A multinational group preparing the Master File component of its transfer-pricing documentation for a fiscal year.
- Use it to organise the group's organisational structure, business description, intangibles, intercompany financing and financial position into the OECD outline.
- Pairs with each entity's Local File (see `income-corporate-tax/skills/build-tp-local-file.md`) and the CbCR.

---

## Conversion procedure

1. **Read the source.** Accept the group's legal/ownership structure, business descriptions, intangibles register, financing arrangements and consolidated financials as CSV/JSON/text. Identify the group and fiscal year.
2. **Organisational structure** — legal and ownership chart of all group entities and their geographic locations.
3. **Business description** — value drivers, supply chain for the largest products/services, service arrangements, and any business restructurings.
4. **Intangibles** — the group's overall IP strategy, ownership of key intangibles, and intercompany R&D / IP transfer arrangements.
5. **Intercompany financing** — how the group is financed, central financing entities, and group financing policy.
6. **Financial & tax position** — consolidated financial statements and existing APAs / rulings.
7. **Emit** the structured Master File dataset.
8. **Validate** with the checklist.

---

## Source → Master File field map

| From the source | → Master File element |
|---|---|
| Group legal/ownership structure | `organisationalStructure` |
| Value drivers, supply chains | `businessDescription` |
| Key intangibles + ownership | `intangibles` |
| Intercompany financing arrangements | `financing` |
| Consolidated financials + APAs | `financialAndTaxPosition` |

---

## Worked example (end-to-end)

### Input — group data (text)

```
Group: ACME Group, FY2025, parent ACME Holding plc (UK)
Entities: ACME Mfg (IE), ACME Distribution (DE, FR, US), ACME Finance (LU)
Value driver: patented manufacturing process; IP owned by ACME Mfg (IE)
Financing: central treasury at ACME Finance (LU); group loans
Consolidated revenue: EUR 1.2bn; one APA (US distribution margin)
```

### After extraction + normalization (intermediate)

```json
{
  "group": { "name": "ACME Group", "ultimateParent": "ACME Holding plc", "parentJurisdiction": "GB", "fiscalYear": 2025 },
  "organisationalStructure": {
    "entities": [
      { "name": "ACME Mfg Ltd", "jurisdiction": "IE", "role": "manufacturer / IP owner" },
      { "name": "ACME Distribution", "jurisdictions": ["DE", "FR", "US"], "role": "distributor" },
      { "name": "ACME Finance", "jurisdiction": "LU", "role": "central treasury" }
    ]
  },
  "businessDescription": { "valueDrivers": ["patented manufacturing process"], "restructurings": [] },
  "intangibles": { "keyIntangibles": ["manufacturing patents"], "owner": "ACME Mfg Ltd (IE)" },
  "financing": { "centralEntity": "ACME Finance (LU)", "policy": "intra-group loans at arm's length" },
  "financialAndTaxPosition": { "consolidatedRevenue": 1200000000.00, "currency": "EUR", "apas": ["US distribution margin APA"] }
}
```

### Output — structured Master File

The intermediate is the Master File dataset; rendered to the OECD Annex I outline (organisational structure → business → intangibles → financing → financial/tax position), it forms the group-level documentation filed/retained per local rules.

*Normalisation notes:* every group entity carries its jurisdiction and role; key intangibles are linked to their legal owner; the consolidated revenue carries its currency.

---

## Document structure

```
Master File (OECD Annex I)
├── organisationalStructure (legal/ownership chart, locations)
├── businessDescription (value drivers, supply chains, restructurings)
├── intangibles (strategy, ownership, IP transfers, R&D)
├── financing (group financing, central entities, policy)
└── financialAndTaxPosition (consolidated accounts, APAs/rulings)
```

---

## Code tables

### Master File sections (OECD)

| Section | Content |
|---|---|
| A | Organisational structure |
| B | Description of the MNE's business(es) |
| C | MNE's intangibles |
| D | MNE's intercompany financial activities |
| E | MNE's financial and tax positions |

---

## Calculation rules

- The Master File is **descriptive**, not a numeric return; consistency is the test: entity roles, IP ownership and financing must align with each Local File and the CbCR.
- Consolidated financial figures must match the group consolidated statements.
- Cross-check that the entities listed reconcile to the CbCR constituent-entity table.

---

## Validation checklist

- [ ] Group, ultimate parent and fiscal year identified
- [ ] Organisational/ownership structure complete with locations
- [ ] Business value drivers and supply chains described; restructurings noted
- [ ] Key intangibles and their legal owners documented
- [ ] Intercompany financing and central financing entities described
- [ ] Consolidated financials and APAs/rulings included
- [ ] Consistent with the Local Files and CbCR; meets local content/threshold/deadline rules

*Last updated: 2026-06-26 — verify local Master File requirements (content, thresholds, deadlines) against the relevant tax authority and the latest OECD Transfer Pricing Guidelines before relying on it.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a Transfer Pricing Local File (BEPS Action 13)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `cf4c04b7-5abc-4439-a29d-ff03b015235b`

Convert intercompany and benchmarking data into a structured OECD Local File — controlled transactions, functional analysis, method selection and the arm's-length range (Annex II)

**Full skill instructions — Build a Transfer Pricing Local File (BEPS Action 13):**

# Build a BEPS Action 13 Transfer Pricing Local File

## Skill: Convert intercompany data into a structured OECD Local File

**Region:** Global
**Category:** Transfer Pricing — OECD BEPS Action 13 Local File
**Does:** Takes an entity's intercompany transactions, functional analysis inputs and benchmarking data and produces a structured **Local File** dataset — the local entity, its controlled transactions, the functional/risk analysis, the selected transfer-pricing method and the arm's-length results — following the OECD Transfer Pricing Documentation (Annex II to Chapter V) outline.
**Standard:** OECD Transfer Pricing Guidelines, BEPS Action 13, Local File (Annex II, Chapter V)

> The AI assembles and structures the Local File from your data; it does **not** replace a qualified transfer-pricing analysis or local-law specifics. Content, thresholds and the filing/retention deadline vary by country (many require it with, or on demand after, the corporate tax return). Validate against local TP documentation rules and ensure the benchmarking supports the arm's-length conclusion.

---

## When this applies

- A group entity preparing the Local File component of its transfer-pricing documentation for a fiscal year.
- Use it to organise controlled transactions, the functional analysis, the method selection and the economic (benchmarking) analysis into the OECD outline.
- Pairs with the Master File (see `income-corporate-tax/skills/build-tp-master-file.md`) and the CbCR (see `income-corporate-tax/skills/build-cbcr-dac4-xml.md`) in the three-tier documentation set.

---

## Conversion procedure

1. **Read the source.** Accept the entity's management/structure data, an intercompany-transaction ledger, the functional-analysis inputs and benchmarking (comparables) results as CSV/JSON/text. Identify the entity and fiscal year.
2. **Describe the local entity** — management structure, business strategy, restructurings, and key competitors.
3. **Catalogue controlled transactions** — category, counterparties (and their jurisdictions), amounts, and the intercompany agreements.
4. **Functional analysis** — functions performed, assets used, risks assumed for each material transaction category.
5. **Method & economic analysis** — selected TP method, tested party, PLI, the comparables set and the arm's-length range; compare the tested result to the range.
6. **Emit** the structured Local File dataset.
7. **Validate** with the checklist.

---

## Source → Local File field map

| From the source | → Local File element |
|---|---|
| Local entity identity / structure | `localEntity` |
| Controlled transaction (category, amount, counterparty) | `controlledTransactions[]` |
| Intercompany agreement reference | `controlledTransactions[].agreement` |
| Functions / assets / risks | `controlledTransactions[].far` |
| Selected method + PLI | `controlledTransactions[].method` |
| Comparables / arm's-length range | `controlledTransactions[].economicAnalysis` |
| Tested result | `controlledTransactions[].testedResult` (+ computed `withinRange`) |

---

## Worked example (end-to-end)

### Input — intercompany + benchmarking (text)

```
Entity: ACME Distribution GmbH (Germany), FY2025, limited-risk distributor
Transaction: purchase of finished goods from ACME Mfg (Ireland), EUR 40,000,000
Method: TNMM, tested party = GmbH, PLI = EBIT/Sales (operating margin)
Tested margin: 2.1%; benchmark interquartile range 1.8%–4.5%, median 3.0%
```

### After extraction + normalization (intermediate)

```json
{
  "localEntity": { "name": "ACME Distribution GmbH", "jurisdiction": "DE", "fiscalYear": 2025, "characterization": "limited-risk distributor" },
  "controlledTransactions": [
    {
      "category": "purchase of finished goods",
      "counterparty": { "name": "ACME Mfg Ltd", "jurisdiction": "IE" },
      "amount": 40000000.00,
      "currency": "EUR",
      "agreement": "Distribution Agreement 2019",
      "far": { "functions": ["marketing", "local sales"], "assets": ["local working capital"], "risks": ["limited market risk"] },
      "method": { "name": "TNMM", "testedParty": "ACME Distribution GmbH", "pli": "operating margin (EBIT/Sales)" },
      "economicAnalysis": { "rangeLow": 1.8, "median": 3.0, "rangeHigh": 4.5 },
      "testedResult": 2.1,
      "withinRange": true
    }
  ]
}
```

### Output — structured Local File

The intermediate is the Local File dataset; rendered to the OECD Annex II outline (local entity → controlled transactions → financial information), it forms the documentation filed/retained per local rules.

*Normalisation notes:* the tested operating margin (2.1%) sits within the interquartile range (1.8%–4.5%) → `withinRange: true`; amounts carry their currency; each transaction links to its intercompany agreement.

---

## Document structure

```
Local File (OECD Annex II)
├── localEntity (structure, strategy, competitors)
├── controlledTransactions[]
│   ├── category, counterparty (+jurisdiction), amount/currency
│   ├── agreement
│   ├── far (functions, assets, risks)
│   ├── method (name, tested party, PLI)
│   ├── economicAnalysis (range low/median/high)
│   └── testedResult / withinRange
└── financialInformation (tie to statutory accounts)
```

---

## Code tables

### OECD transfer-pricing methods

| Method | Use |
|---|---|
| `CUP` | Comparable Uncontrolled Price |
| `RPM` | Resale Price Method |
| `CPM` | Cost Plus Method |
| `TNMM` | Transactional Net Margin Method |
| `PSM` | Profit Split Method |

---

## Calculation rules

- **Within range:** tested PLI must fall within the arm's-length interquartile range; if outside, quantify the adjustment to the median (or appropriate point).
- **Financial information** in the Local File must tie to the entity's statutory accounts.
- Each material transaction category gets its own functional analysis and method selection.
- Recompute the tested PLI from the financial data; never copy an asserted margin.

---

## Validation checklist

- [ ] Local entity, fiscal year and characterization described
- [ ] All material controlled transactions catalogued with counterparties and amounts
- [ ] Functional analysis (functions/assets/risks) per transaction category
- [ ] Method selected and justified, with tested party and PLI
- [ ] Comparables set and arm's-length range documented; tested result compared
- [ ] Financial information ties to statutory accounts
- [ ] Documentation meets local-law content, threshold and deadline rules

*Last updated: 2026-06-26 — verify local transfer-pricing documentation requirements (content, thresholds, deadlines, penalty-protection rules) against the relevant tax authority and the latest OECD Transfer Pricing Guidelines before relying on it.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Pillar Two GloBE Information Return (GIR)

**Type:** Skill  
**Region:** universal  
**Skill ID:** `d1237584-e846-4d71-941c-420b266f8ff7`

Convert MNE constituent-entity data into the OECD GIR XML — jurisdictional ETR and top-up tax computation, safe-harbour elections, corporate-structure section, first filings due 30 June 2026, and a worked example

**Full skill instructions — Build the Pillar Two GloBE Information Return (GIR):**

# Build the Pillar Two GloBE Information Return (GIR)

## Skill: Convert MNE constituent-entity data into the OECD GloBE Information Return XML

**Region:** Global (OECD/G20 Inclusive Framework — Pillar Two)
**Category:** Tax — OECD GloBE Information Return (GIR), Pillar Two global minimum tax (15%)
**Does:** Takes multinational-enterprise (MNE) group data — constituent entities, jurisdictional financials, covered taxes — and produces the **OECD GloBE Information Return (GIR)** XML: the corporate-structure section, the per-jurisdiction effective-tax-rate (ETR) and top-up-tax computation, and safe-harbour elections.
**Schema version:** OECD GIR XML Schema v1.0 (GloBE Model Rules; first filings generally due **30 June 2026** for FY2024)

> The AI assembles the return from the figures you provide; it does not perform an audit or replace a tax adviser. Pillar Two is highly complex (CbCR Transitional Safe Harbour, QDMTT, IIR, UTPR interactions). Confirm the jurisdiction of filing, the GIR schema version, and local transposition before submission — Pillar Two computations should be reviewed by a qualified adviser.

---

## When this applies

- An **MNE group with consolidated revenue ≥ €750m** in ≥2 of the prior 4 years (the CbCR threshold).
- Filing the central **GIR** with the Ultimate Parent Entity's tax authority (or a Designated Filing Entity), exchanged with other jurisdictions.
- Asserting a **Transitional CbCR Safe Harbour** to switch off the full computation for qualifying jurisdictions.

---

## Build procedure

1. **Read the source** — constituent-entity register (name, TIN, jurisdiction, entity type), per-jurisdiction GloBE income/loss, covered taxes, and any safe-harbour test inputs (CbCR revenue/PBT, simplified ETR).
2. **Build the corporate structure** — UPE identity, the ownership tree, and each constituent entity with its tax jurisdiction.
3. **Group by jurisdiction** — aggregate GloBE income and adjusted covered taxes per jurisdiction.
4. **Compute the jurisdictional ETR** — `ETR = adjusted covered taxes ÷ net GloBE income`.
5. **Compute top-up tax** — if `ETR < 15%`, `top-up % = 15% − ETR`; apply to *excess profit* (GloBE income − Substance-Based Income Exclusion); reduce by any QDMTT paid.
6. **Apply safe harbours** — where a Transitional CbCR Safe Harbour test is met, record the election and the qualifying test (de minimis / simplified ETR / routine profits) instead of the full computation.
7. **Emit the GIR XML** — corporate structure + jurisdictional sections, per the worked example.
8. **Validate** — work through the checklist.

---

## Source → GIR field map

| From the source | → GIR element |
|---|---|
| Sending entity / transmitting country / message type | `GIR/MessageSpec` (`SendingEntityIN`, `TransmittingCountry`, `MessageType`) |
| Filing MNE group name / UPE | `GIR/MNEGroup/UPE/Name`, `.../TIN` |
| Reporting fiscal year | `GIR/MessageSpec/ReportingPeriod` |
| Constituent entity name/TIN/jurisdiction/type | `CEDetails/ConstituentEntity` (`Name`, `TIN`, `ResCountryCode`, `EntityType`) |
| Per-jurisdiction GloBE income | `JurisdictionalReporting/.../GloBEIncome` |
| Adjusted covered taxes | `JurisdictionalReporting/.../AdjustedCoveredTaxes` |
| Computed ETR | `.../ETR` |
| Substance-based income exclusion | `.../SBIE` |
| Excess profit (net GloBE income − SBIE) | `.../ExcessProfit` |
| Top-up tax | `.../TopUpTaxAmount` |
| QDMTT paid | `.../QDMTT` |
| Safe-harbour election | `.../SafeHarbour/Type` |

---

## Document structure (GIR)

```
GIR
├── MessageSpec        (SendingEntityIN, TransmittingCountry, ReportingPeriod, MessageType)
└── MNEGroup
    ├── UPE            (Name, TIN, ResCountryCode)
    ├── CEDetails      (each ConstituentEntity: Name, TIN, ResCountryCode, EntityType)
    └── JurisdictionalReporting ...   (one per jurisdiction)
        ├── ResCountryCode
        ├── SafeHarbour (optional — Type, Test)
        ├── GloBEIncome
        ├── AdjustedCoveredTaxes
        ├── ETR
        ├── SBIE
        ├── ExcessProfit
        ├── QDMTT
        └── TopUpTaxAmount
```

---

## Code tables

### Safe-harbour type (Transitional CbCR)

| Type | Test |
|---|---|
| `DeMinimis` | Revenue < €10m **and** PBT < €1m in the jurisdiction |
| `SimplifiedETR` | Simplified ETR ≥ 15% (2024), 16% (2025), 17% (2026) |
| `RoutineProfits` | PBT ≤ the Substance-Based Income Exclusion amount |

### Charging mechanism

| Code | Meaning |
|---|---|
| `IIR` | Income Inclusion Rule (top-down at the parent) |
| `UTPR` | Undertaxed Profits Rule (backstop) |
| `QDMTT` | Qualified Domestic Minimum Top-up Tax (local first claim) |

---

## Calculation rules

- `ETR = Adjusted Covered Taxes ÷ Net GloBE Income` (per jurisdiction, not per entity).
- `Top-up % = max(0, 15% − ETR)`.
- `Excess Profit = Net GloBE Income − SBIE`, where `SBIE = payroll carve-out % × eligible payroll + tangible-asset carve-out % × eligible assets` (transition percentages apply).
- `Jurisdictional Top-up Tax = Top-up % × Excess Profit − QDMTT`.
- A valid safe-harbour election sets the jurisdiction's top-up tax to **zero** without the full computation.

---

## Worked example (end-to-end)

### Input — one low-taxed jurisdiction (Country X)

Net GloBE income €20,000,000; adjusted covered taxes €2,400,000; SBIE €5,000,000; no QDMTT.

### After computation (intermediate)

- ETR = 2,400,000 ÷ 20,000,000 = **12%** → below 15%.
- Top-up % = 15% − 12% = **3%**.
- Excess profit = 20,000,000 − 5,000,000 = €15,000,000.
- Top-up tax = 3% × 15,000,000 = **€450,000**.

### Output — GIR XML (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<GIR xmlns="urn:oecd:ties:gir:v1" version="1.0">
  <MessageSpec>
    <SendingEntityIN>UPE-TIN-001</SendingEntityIN>
    <TransmittingCountry>IE</TransmittingCountry>
    <ReportingPeriod>2024-12-31</ReportingPeriod>
    <MessageType>GIR</MessageType>
  </MessageSpec>
  <MNEGroup>
    <UPE>
      <Name>Global Holdings plc</Name>
      <TIN issuedBy="IE">IE1234567T</TIN>
      <ResCountryCode>IE</ResCountryCode>
    </UPE>
    <CEDetails>
      <ConstituentEntity>
        <Name>GH Country X Ltd</Name>
        <TIN issuedBy="XX">XX99887766</TIN>
        <ResCountryCode>XX</ResCountryCode>
        <EntityType>StandardCE</EntityType>
      </ConstituentEntity>
    </CEDetails>
    <JurisdictionalReporting>
      <ResCountryCode>XX</ResCountryCode>
      <GloBEIncome currCode="EUR">20000000.00</GloBEIncome>
      <AdjustedCoveredTaxes currCode="EUR">2400000.00</AdjustedCoveredTaxes>
      <ETR>0.1200</ETR>
      <SBIE currCode="EUR">5000000.00</SBIE>
      <ExcessProfit currCode="EUR">15000000.00</ExcessProfit>
      <QDMTT currCode="EUR">0.00</QDMTT>
      <TopUpTaxAmount currCode="EUR">450000.00</TopUpTaxAmount>
    </JurisdictionalReporting>
  </MNEGroup>
</GIR>
```

---

## Validation checklist

- [ ] €750m revenue threshold confirmed; reporting fiscal year correct
- [ ] UPE and every constituent entity listed with TIN and `ResCountryCode`
- [ ] GloBE income and adjusted covered taxes aggregated **per jurisdiction**
- [ ] ETR = taxes ÷ income; top-up % = 15% − ETR (floored at 0)
- [ ] SBIE deducted to reach excess profit; QDMTT credited
- [ ] Safe-harbour elections carry a valid test and zero the top-up
- [ ] Validated against the OECD GIR XML schema and the filing jurisdiction's rules
- [ ] Computation reviewed by a qualified Pillar Two adviser

---

*Last updated: 2026-06-12 — confirm the OECD GIR XML schema version, the local transposition (IIR/QDMTT/UTPR) and the safe-harbour ETR thresholds for the relevant year before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Transfer Pricing & BEPS Documentation filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
