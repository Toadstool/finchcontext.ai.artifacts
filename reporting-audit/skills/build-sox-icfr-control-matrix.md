# Build a SOX 404 ICFR Risk-Control Matrix (RCM)

## Skill: Convert process and control narratives into a SOX 404 risk-control matrix

**Region:** United States
**Category:** Audit & Assurance — SOX 404 ICFR risk-control matrix (RCM)
**Does:** Takes process narratives, a risk list and control descriptions and produces a **SOX 404 risk-control matrix** (CSV + JSON) — one row per control mapped to the financial-statement assertion(s) and risk it addresses, with control attributes (key/non-key, preventive/detective, manual/automated, frequency), the COSO component, and the planned test of design and operating effectiveness.
**Schema version:** Generic SOX 404 RCM (COSO 2013 framework aligned); not an SEC-filed format.

> The AI structures the RCM from the descriptions provided; it does not assess whether controls actually operate effectively (that is the test result, recorded later). Key-control designation and assertion mapping must be confirmed by the control owner / SOX PMO.

---

## When this applies

- A SOX 404 (or internal-controls) program documenting ICFR over a significant process (revenue, procure-to-pay, payroll, financial close, etc.).
- Output is one RCM covering the process's risks and controls, ready to load into a GRC tool or testing workbook.
- Excluded: the test execution and the control-deficiency evaluation/aggregation.

---

## Build procedure

1. **Read the source.** Accept process narratives, a risk register and control descriptions (text/CSV/JSON). Parse process steps, risks (what could go wrong), and the controls that mitigate them.
2. **Map.** For each control, link the risk(s) it addresses and the FS assertion(s) (E/O, C, A/V, RO, P&D, cut-off). If a risk has no mapped control, record a `Control gap` row — do not omit it.
3. **Classify.** Set attributes: `keyControl` (true/false), `nature` (Preventive/Detective), `type` (Manual/Automated/ITDC), `frequency`, COSO component, and the owner.
4. **Normalize.** Stable ids: risks `R-NN`, controls `C-NN`. Dates `YYYY-MM-DD`.
5. **Plan testing.** For each key control, set the test of design (ToD) approach and the operating-effectiveness sample size by frequency (code tables).
6. **Emit & validate.** Produce CSV + JSON per *Document structure*; run the *Validation checklist*.

---

## Source → RCM field map

| From the source | → Target field |
|---|---|
| Process / sub-process | `meta.process`, `controls[].subProcess` |
| Risk statement | `risks[].statement`, `controls[].riskIds` |
| Assertion(s) | `controls[].assertions` |
| Control description | `controls[].description` |
| Key / non-key | `controls[].keyControl` |
| Preventive / detective | `controls[].nature` |
| Manual / automated / ITDC | `controls[].type` |
| Frequency | `controls[].frequency` |
| COSO component | `controls[].coso` |
| Owner | `controls[].owner` |
| Test approach / sample size | `controls[].testOfDesign`, `controls[].sampleSize` |

---

## Document structure

```
RiskControlMatrix
├── meta (entity, process, framework: "COSO 2013", period)
├── risks[]  (R-NN, statement, assertions[])
├── controls[]  (1..n)
│   ├── controlId          (C-NN)
│   ├── subProcess / description
│   ├── riskIds[]          (the risks mitigated; ["GAP"] = unmitigated risk row)
│   ├── assertions[]       (EO, C, AV, RO, PD, CO)
│   ├── keyControl         (true | false)
│   ├── nature             (Preventive | Detective)
│   ├── type               (Manual | Automated | ITDC)
│   ├── frequency          (see code tables)
│   ├── coso               (COSO component)
│   ├── owner
│   ├── testOfDesign
│   └── sampleSize         (operating-effectiveness sample, by frequency)
└── summary (riskCount, controlCount, keyControlCount, automatedCount, gaps)
```

---

## Code tables

### Assertion codes (`assertions`)

| Code | Assertion |
|---|---|
| `EO` | Existence / occurrence |
| `C` | Completeness |
| `AV` | Accuracy / valuation |
| `RO` | Rights & obligations |
| `PD` | Presentation & disclosure |
| `CO` | Cut-off |

### Operating-effectiveness sample size by frequency (typical)

| Frequency | Population/yr | Test sample |
|---|---|---|
| `Annual` | 1 | `1` |
| `Quarterly` | 4 | `2` |
| `Monthly` | 12 | `2–5` |
| `Weekly` | 52 | `5–15` |
| `Daily` | ~250 | `25–40` |
| `Multiple/day` | many | `25–60` |

### COSO 2013 components

| Code | Component |
|---|---|
| `CE` | Control environment |
| `RA` | Risk assessment |
| `CA` | Control activities |
| `IC` | Information & communication |
| `MA` | Monitoring activities |

---

## Calculation rules

- **Coverage:** every risk in `risks[]` must be referenced by at least one control's `riskIds`; any unmitigated risk produces a control row with `riskIds: ["GAP"]` and `description: "Control gap — no control identified"`.
- **Sample size** is set from `frequency` per the table (use the firm's exact sizes); only `keyControl = true` rows get an operating-effectiveness sample.
- **Key-control count** and **automated-control count** in the summary are recomputed from the rows.

---

## Worked example (end-to-end)

### Input — process narrative + risks + controls

```
Entity: Meridian Manufacturing Inc | Process: Revenue (order-to-cash) | FY2025
Risks:
  - Revenue recorded for goods not shipped (occurrence).
  - Sales invoices priced incorrectly (accuracy).
Controls:
  - System matches each invoice to a shipping document before posting; no match blocks posting (automated, each transaction).
  - Pricing pulled from the approved price master; master changes need CFO approval (manual review, monthly).
```

### After extraction + normalization (intermediate)

```json
{
  "process": "Revenue (order-to-cash)",
  "risks": [
    { "id": "R-01", "statement": "Revenue recorded for goods not shipped", "assertions": ["EO"] },
    { "id": "R-02", "statement": "Sales invoices priced incorrectly", "assertions": ["AV"] }
  ],
  "controls": [
    { "id": "C-01", "riskIds": ["R-01"], "type": "Automated", "frequency": "Multiple/day" },
    { "id": "C-02", "riskIds": ["R-02"], "type": "Manual", "frequency": "Monthly" }
  ]
}
```

### Output — risk-control matrix (JSON)

```json
{
  "meta": { "entity": "Meridian Manufacturing Inc", "process": "Revenue (order-to-cash)",
            "framework": "COSO 2013", "period": "FY2025" },
  "risks": [
    { "id": "R-01", "statement": "Revenue recorded for goods not shipped", "assertions": ["EO"] },
    { "id": "R-02", "statement": "Sales invoices priced incorrectly", "assertions": ["AV"] }
  ],
  "controls": [
    { "controlId": "C-01", "subProcess": "Invoicing",
      "description": "System matches invoice to shipping document before posting; no match blocks the post",
      "riskIds": ["R-01"], "assertions": ["EO","CO"], "keyControl": true, "nature": "Preventive",
      "type": "Automated", "frequency": "Multiple/day", "coso": "CA", "owner": "Controller",
      "testOfDesign": "Inspect configuration and attempt to post an unmatched invoice", "sampleSize": 25 },
    { "controlId": "C-02", "subProcess": "Pricing",
      "description": "Invoice pricing drawn from approved price master; master changes require CFO approval",
      "riskIds": ["R-02"], "assertions": ["AV"], "keyControl": true, "nature": "Preventive",
      "type": "Manual", "frequency": "Monthly", "coso": "CA", "owner": "Sales Operations",
      "testOfDesign": "Inspect price-master change log and CFO approvals", "sampleSize": 2 }
  ],
  "summary": { "riskCount": 2, "controlCount": 2, "keyControlCount": 2, "automatedCount": 1, "gaps": 0 }
}
```

Normalisations shown: ids assigned (`R-01/R-02`, `C-01/C-02`); each risk mapped to a control (no gaps → `gaps: 0`); assertions tagged (`C-01` adds `CO` cut-off); automated multiple/day control gets sample `25`, monthly manual control gets `2` (per the frequency table); key-control and automated counts recomputed.

---

## Validation checklist

- [ ] Every risk mapped to ≥1 control; unmitigated risks shown as `GAP` rows (never dropped)
- [ ] Each control has assertion(s), key/non-key, nature, type, frequency, COSO component and owner
- [ ] Sample size set from frequency for key controls only; firm's sizes used
- [ ] Stable ids (`R-NN`, `C-NN`); dates `YYYY-MM-DD`
- [ ] Summary counts (risks, controls, key, automated, gaps) recomputed
- [ ] CSV and JSON agree; ToD approach stated for each key control
- [ ] Effectiveness conclusions NOT asserted here (test results recorded separately)

---

*Last updated: 2026-06-23 — verify the COSO mapping, key-control designations and the firm's sample-size table; assertion mapping is the control owner's to confirm.*
