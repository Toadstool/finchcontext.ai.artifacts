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
