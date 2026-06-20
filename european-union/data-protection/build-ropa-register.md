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
Payroll,Controller,Pay staff and meet tax obligations,"Legal obligation; contract",Employees,"Name, bank details, salary, tax id","Tax authority, payroll processor","US — Standard Contractual Clauses",7 years,"Encryption, access control"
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
