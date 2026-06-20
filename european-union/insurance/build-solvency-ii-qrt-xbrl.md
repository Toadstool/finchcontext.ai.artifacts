# Build a Solvency II QRT (EIOPA XBRL Instance)

## Skill: Convert an insurer's prudential figures into a Solvency II Quantitative Reporting Template (QRT) XBRL instance

**Region:** European Union (EU/EEA-wide)
**Category:** Insurance — Solvency II prudential reporting (EIOPA)
**Does:** Takes an insurance/reinsurance undertaking's balance sheet, technical provisions, own funds and capital figures and produces a **Solvency II QRT** filing as a valid **XBRL instance** tagged with the **EIOPA Solvency II taxonomy** (DPM), for submission to the national competent authority (NCA) under Directive 2009/138/EC.
**Standard:** Directive 2009/138/EC (Solvency II) · Commission Implementing Regulation (EU) 2023/894 (ITS on reporting) · EIOPA Solvency II XBRL taxonomy / DPM (versioned, e.g. 2.8.0)

> Insurers report a defined set of **Quantitative Reporting Templates** (S.02.01 balance sheet, S.23.01 own funds, S.25/S.28 SCR/MCR, and others) on a **quarterly** and **annual** cadence. Each template cell is one XBRL **fact** addressed by the EIOPA **Data Point Model**: a metric concept plus the explicit/typed **dimensions** that locate the cell. The taxonomy is **versioned and updated regularly** — always generate against the EIOPA taxonomy version your NCA currently accepts, and validate with the EIOPA tool (or Arelle + EIOPA filing rules) before submission.

---

## When this applies

- EU/EEA (re)insurance undertakings subject to Solvency II (not those below the Art. 4 thresholds).
- **Quarterly** QRTs (subset, e.g. S.02.01, S.05.01, S.06.02, S.23.01, S.28.01) within the quarterly deadline; **annual** QRTs (full set) within the annual deadline.
- Solo and, separately, **group** reporting (different entry point / templates).

---

## Input data required

| Group | Fields |
|---|---|
| Undertaking | LEI, undertaking name, NCA, reporting reference date, currency, solo vs group, accounting standard |
| Balance sheet (S.02.01) | Solvency II values of assets and liabilities by line (investments, technical provisions, reinsurance recoverables, own funds) |
| Own funds (S.23.01) | basic/ancillary own funds by tier (1 unrestricted, 1 restricted, 2, 3), eligible own funds for SCR/MCR |
| Capital (S.25/S.28) | SCR by risk module (or SCR amount under internal model), MCR (linear, combined, with cap/floor) |
| Premiums/claims (S.05.01) | by line of business: premiums written/earned, claims incurred, expenses |
| Dimensions | line-of-business code, country, currency, tier, valuation basis — as required per template |

If a required template cell or its addressing dimension is missing or ambiguous, **ask** — do not default a value or omit a mandatory fact.

---

## Conversion procedure

1. **Read the source** — accept the trial balance / Solvency II balance sheet, own-funds and SCR/MCR workings as CSV, JSON or pasted figures.
2. **Select the entry point** — quarterly vs annual, solo vs group; this fixes which templates (and therefore which metrics/dimensions) are in scope.
3. **Map each value to a DPM data point** — a metric concept (`s2md_met:*`) plus the dimensional members (`s2c_dim:*`) that identify the template cell.
4. **Build contexts** — one XBRL context per unique entity + period + dimensional combination; instants for balance-sheet/own-funds, durations for flows.
5. **Emit the instance** — `xbrli:xbrl` with the `schemaRef` to the EIOPA entry point, contexts, the `iso4217` unit, and one fact per reported cell.
6. **Validate** — well-formedness, then the EIOPA taxonomy + filing/validation rules (BV/EV codes).

---

## Source → QRT field map (representative)

| From the source | → QRT cell (template / DPM) |
|---|---|
| Total assets (SII value) | S.02.01 R0500 / metric `mi302`, dimension *balance-sheet item = assets total* |
| Technical provisions — non-life | S.02.01 R0510, dimension *TP / LoB* |
| Total eligible own funds to meet SCR | S.23.01 R0540, dimension *tier* |
| Solvency Capital Requirement | S.25.01 R0220 |
| Minimum Capital Requirement | S.28.01 (linear MCR, combined MCR) |
| Gross premiums written, LoB | S.05.01, dimension *line of business* |

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef        → EIOPA entry point (qrs.xsd for solo quarterly, ars.xsd annual, …)
├── xbrli:context (1..n)  → entity (LEI) + period (instant/duration) + xbrldi dimensional scenario
├── xbrli:unit            → iso4217:EUR (or reporting currency); pure for ratios
└── facts (1..n)          → <s2md_met:miNNN contextRef unitRef decimals>value</…>
```

Dimensional cells carry their members inside the context's `xbrli:scenario` as `xbrldi:explicitMember` (or `xbrldi:typedMember`).

---

## Code tables (illustrative — confirm against the active taxonomy)

### Own-funds tiers (S.23.01)

| Member | Meaning |
|---|---|
| `s2c_TB:x1` | Tier 1 — unrestricted |
| `s2c_TB:x2` | Tier 1 — restricted |
| `s2c_TB:x3` | Tier 2 |
| `s2c_TB:x4` | Tier 3 |

### Reporting entry points

| Entry point | Use |
|---|---|
| `qrs.xsd` | Solo — quarterly |
| `ars.xsd` | Solo — annual |
| `qrg.xsd` / `arg.xsd` | Group — quarterly / annual |

---

## Calculation rules

- **Excess of assets over liabilities** = total assets (SII value) − total liabilities (SII value); must tie to basic own funds reconciliation (S.23.01).
- **SCR ratio** = eligible own funds to meet SCR ÷ SCR; **MCR ratio** = eligible own funds to meet MCR ÷ MCR. Report the components; the ratio is derived.
- **MCR** = min(max(linear MCR, MCR floor = 25% SCR), MCR cap = 45% SCR), subject to the absolute floor (AMCR) by undertaking type.
- Recompute every total from its components; flag any mismatch with the source rather than copying a printed figure.

---

## Worked example (S.23.01 own funds — one tiered fact, end-to-end)

### Input — own-funds working

```
Undertaking LEI 529900T8BM49AURSDO55, reference date 2025-12-31, currency EUR
  Total eligible own funds to meet the SCR (Tier 1 unrestricted) = 18,400,000
  SCR = 12,000,000   MCR = 3,600,000
```

### After mapping (intermediate)

```
context c-tier1u : entity=LEI 529900T8BM49AURSDO55 ; instant=2025-12-31 ;
                   dimension OF-tier = Tier 1 unrestricted
fact s2md_met:mi363 (eligible OF to meet SCR) = 18400000  unit EUR  decimals -3
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:xbrldi="http://xbrl.org/2006/xbrldi"
            xmlns:s2md_met="http://eiopa.europa.eu/xbrl/s2md/dict/met"
            xmlns:s2c_dim="http://eiopa.europa.eu/xbrl/s2c/dict/dim"
            xmlns:s2c_TB="http://eiopa.europa.eu/xbrl/s2c/dict/dom/TB">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://eiopa.europa.eu/eu/xbrl/s2md/fws/solvency/solvency2/2024-07-15/mod/qrs.xsd"/>
  <xbrli:context id="c-tier1u">
    <xbrli:entity>
      <xbrli:identifier scheme="http://standards.iso.org/iso/17442">529900T8BM49AURSDO55</xbrli:identifier>
      <xbrli:segment>
        <xbrldi:explicitMember dimension="s2c_dim:TB">s2c_TB:x1</xbrldi:explicitMember>
      </xbrli:segment>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="EUR"><xbrli:measure>iso4217:EUR</xbrli:measure></xbrli:unit>
  <s2md_met:mi363 contextRef="c-tier1u" unitRef="EUR" decimals="-3">18400000</s2md_met:mi363>
</xbrli:xbrl>
```

Normalisation shown: LEI used verbatim as the `iso/17442` identifier; amount in whole EUR with `decimals="-3"` (reported to the thousand); the tier is carried as an explicit dimensional member, not baked into the metric.

---

## Validation checklist

- [ ] Correct **EIOPA taxonomy version** and **entry point** (solo/group, quarterly/annual) selected
- [ ] Undertaking **LEI** used as the entity identifier; reference date correct
- [ ] Every in-scope template cell emitted as a fact with the right metric **and** dimensional members
- [ ] Contexts use instant vs duration correctly; units are `iso4217` (or `pure` for ratios)
- [ ] Balance sheet, own funds and SCR/MCR reconcile (excess of assets over liabilities ↔ basic own funds; MCR within floor/cap)
- [ ] Instance is well-formed and passes EIOPA taxonomy validation + filing rules (no failing BV/EV checks)
- [ ] Recomputed totals match the source, or discrepancies are flagged

---

*Last updated: 2026-06-20 — the EIOPA Solvency II taxonomy/DPM and template set change with each release (and with the 2025 Solvency II review); confirm the current taxonomy version, entry points, template scope and validation rules against the EIOPA reporting framework and your NCA before use.*
