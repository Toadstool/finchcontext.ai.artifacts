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
