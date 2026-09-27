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
