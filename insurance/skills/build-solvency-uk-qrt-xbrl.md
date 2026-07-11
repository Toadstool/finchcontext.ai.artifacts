# Build a Solvency UK Return (PRA XBRL Instance)

## Skill: Convert a UK insurer's prudential figures into a Solvency UK / National Specific Template XBRL return

**Region:** United Kingdom
**Category:** Insurance — Solvency UK prudential reporting (PRA / Bank of England)
**Does:** Takes a UK (re)insurer's balance sheet, own funds and capital figures and produces the **Solvency UK** regulatory return as a valid **XBRL instance** tagged with the **Bank of England Insurance (Solvency UK) taxonomy** — the retained-EU QRTs plus the PRA **National Specific Templates (NSTs)** — for submission via **BEEDS / RegData**.
**Standard:** Financial Services and Markets Act 2000 · PRA Rulebook (Solvency II Firms / Reporting) · Solvency UK reforms (2024 onward) · Bank of England Insurance XBRL taxonomy (versioned)

> After Brexit the UK runs its **own** insurance reporting framework: the familiar QRTs (S.02.01, S.23.01, S.25/S.28…) are retained but maintained by the **PRA**, augmented by **National Specific Templates (NS.xx)** and reshaped by the **Solvency UK** reforms (e.g. changes to the risk margin and reporting burden). Filing is to the **Bank of England** through BEEDS, with RegData used for some returns. The PRA taxonomy is **separate from EIOPA's and versioned** — generate against the BoE Insurance taxonomy version currently in force and validate before submission.

---

## When this applies

- UK Solvency II firms (and, where relevant, groups) reporting to the PRA.
- Quarterly and annual returns; **NSTs** (e.g. NS.00–NS.10 covering business model, with-profits, financial stability) filed at the PRA-specified frequency.
- Branches of third-country insurers per their PRA reporting requirements.

---

## Input data required

| Group | Fields |
|---|---|
| Firm | LEI / Firm Reference Number (FRN), firm name, reporting reference date, currency (GBP), solo vs group |
| Balance sheet (S.02.01) | Solvency UK values of assets and liabilities by line |
| Own funds (S.23.01) | basic/ancillary own funds by tier; eligible own funds for SCR/MCR |
| Capital (S.25/S.28) | SCR by module (standard formula or internal model); MCR (linear, combined) |
| National Specific Templates | the NS.xx data points the firm is in scope for (business model analysis, with-profits, etc.) |
| Dimensions | line of business, currency, tier, valuation basis as required per template |

If a required cell or addressing dimension is missing, **ask** — never default or omit a mandatory data point.

---

## Conversion procedure

1. **Read the source** — trial balance, own-funds and SCR/MCR workings, and NST source data (CSV/JSON/pasted).
2. **Select the entry point** — solo vs group, quarterly vs annual; this fixes the QRT + NST scope.
3. **Map values to data points** — each QRT/NST cell is a metric concept plus its dimensional members in the BoE taxonomy.
4. **Build contexts** — one per entity + period + dimensional combination; FRN/LEI as the entity identifier.
5. **Emit the instance** — `xbrli:xbrl`, `schemaRef` to the BoE Insurance entry point, GBP unit, one fact per cell.
6. **Validate** — well-formedness, then BoE taxonomy + PRA validation rules, then BEEDS pre-submission checks.

---

## Source → return field map (representative)

| From the source | → Return cell |
|---|---|
| Total assets (Solvency UK value) | S.02.01 R0500 |
| Technical provisions | S.02.01 R0510/R0600 |
| Total eligible own funds to meet SCR | S.23.01 R0540 (by tier) |
| Solvency Capital Requirement | S.25.01 R0220 |
| Minimum Capital Requirement | S.28.01 |
| Business model / with-profits data | NS.00 … NS.07 (as in scope) |

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef        → BoE Insurance entry point (Solvency UK solo/group, quarterly/annual)
├── xbrli:context (1..n)  → entity (LEI/FRN) + period + dimensional scenario/segment
├── xbrli:unit            → iso4217:GBP (pure for ratios)
└── facts (1..n)          → <met:mNNNN contextRef unitRef decimals>value</…>  (QRT + NST cells)
```

---

## Code tables (illustrative — confirm against the active BoE taxonomy)

### Own-funds tiers

| Member | Meaning |
|---|---|
| Tier 1 unrestricted | highest-quality capital |
| Tier 1 restricted | subject to the restricted T1 limit |
| Tier 2 | ancillary / subordinated within limits |
| Tier 3 | lowest-quality eligible capital |

### Filing channels

| Channel | Use |
|---|---|
| BEEDS | insurance regulatory returns (QRTs, NSTs) |
| RegData | certain firm returns / data collections |

---

## Calculation rules

- **Excess of assets over liabilities** = total assets − total liabilities (Solvency UK values); ties to basic own funds (S.23.01).
- **SCR ratio** = eligible own funds to meet SCR ÷ SCR; **MCR ratio** = eligible own funds to meet MCR ÷ MCR (report the components).
- **MCR** = min(max(linear MCR, 25% SCR), 45% SCR), subject to the absolute floor for the firm type.
- Recompute totals from components; flag any mismatch with the source.

---

## Worked example (S.28.01 MCR — end-to-end)

### Input — capital working

```
Firm LEI 213800LBM6PT85IGM996 (FRN 123456), reference date 2025-12-31, currency GBP
  Linear MCR = 3,100,000 ; SCR = 11,000,000
  MCR floor (25% SCR) = 2,750,000 ; MCR cap (45% SCR) = 4,950,000 ; AMCR = 4,000,000 (non-life)
  → Combined MCR = max(min(3,100,000 ; 4,950,000) ; 2,750,000) = 3,100,000
  → MCR = max(Combined MCR ; AMCR) = 4,000,000
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:met="http://www.bankofengland.co.uk/xbrl/insurance/dict/met">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.bankofengland.co.uk/xbrl/insurance/solvency2/mod/qrs.xsd"/>
  <xbrli:context id="c1">
    <xbrli:entity>
      <xbrli:identifier scheme="http://standards.iso.org/iso/17442">213800LBM6PT85IGM996</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="GBP"><xbrli:measure>iso4217:GBP</xbrli:measure></xbrli:unit>
  <met:LinearMCR contextRef="c1" unitRef="GBP" decimals="-3">3100000</met:LinearMCR>
  <met:CombinedMCR contextRef="c1" unitRef="GBP" decimals="-3">3100000</met:CombinedMCR>
  <met:MinimumCapitalRequirement contextRef="c1" unitRef="GBP" decimals="-3">4000000</met:MinimumCapitalRequirement>
</xbrli:xbrl>
```

Normalisation shown: LEI as the `iso/17442` identifier (FRN held in firm reference data); amounts in whole GBP at `decimals="-3"`; MCR floored at the AMCR (4,000,000) because the combined MCR (3,100,000) falls below it.

---

## Validation checklist

- [ ] Correct **BoE Insurance (Solvency UK) taxonomy version** and entry point (solo/group, quarterly/annual)
- [ ] Firm **LEI / FRN** used as the entity identifier; reference date correct
- [ ] All in-scope **QRT and NST** cells emitted with correct metrics and dimensions
- [ ] GBP units; instant vs duration contexts correct
- [ ] Own funds ↔ excess of assets over liabilities reconcile; **MCR** respects floor/cap/AMCR
- [ ] Instance well-formed and passes PRA validation rules; BEEDS pre-submission checks clear
- [ ] Recomputed totals match the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — the PRA Bank of England Insurance taxonomy, the NST set and the Solvency UK rules are evolving (post-2024 reforms); confirm the current taxonomy version, template scope, BEEDS/RegData channel and validation rules against the PRA Rulebook and Bank of England guidance before use.*
