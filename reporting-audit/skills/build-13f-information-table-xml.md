# Build SEC Form 13F Information Table XML

## Skill: Convert institutional holdings into a 13F-HR information table XML

**Region:** United States
**Category:** SEC — Form 13F Institutional Holdings (EDGAR 13F XML)
**Does:** Takes a quarter-end holdings extract (custodian or portfolio-system report) and produces the **Form 13F information table XML** — one entry per issuer/class/discretion bucket with CUSIP, recomputed fair-market value, share/principal amounts and voting authority — plus the recomputed summary-page totals for the 13F-HR cover.
**Standard:** EDGAR Form 13F XML technical specification (eis_13FDocument schema)

> The AI builds the table; filing is via EDGAR with filer codes. Form 13F is required from every institutional investment manager exercising discretion over **$100M+ in 13(f) securities**, due within **45 days of quarter end**. Only securities on the **official 13(f) list** are reportable — the AI must flag holdings it cannot confirm are on the list. Values are reported to the nearest dollar; the summary totals must equal the recomputed sum of the table.

---

## When this applies

- Quarterly 13F-HR for a manager whose 13(f) securities reached the $100M threshold on the last trading day of any month of a calendar year: the year-end report and the reports for the first three quarters of the next year are due even if the value falls.
- Building the information table + cover summary from custodian data; combining sub-account records into issuer-level entries.
- Not for Schedule 13D/13G ownership disclosure or Section 16 forms (separate skill).

---

## Conversion procedure

1. **Read the source.** Accept a holdings CSV/JSON: issuer name, class, CUSIP, shares (or principal for convertibles), market value, discretion bucket, other managers, and voting authority split. Ask for the manager's EDGAR identity and any *other included managers*.
2. **Filter to 13(f) securities** — exchange-listed equities, ETFs, certain options/convertibles; flag any position the user hasn't confirmed against the current official list. Options report as the **underlying** with `putCall` set.
3. **Aggregate** sub-accounts to one entry per (issuer, class, CUSIP, discretion, other-manager, putCall) key; sum shares and values.
4. **Recompute values** — value = shares × quarter-end price, rounded to the nearest **dollar** (current spec — older filings used thousands; do not mix conventions), and recompute the summary total from the table.
5. **Split voting authority** — sole / shared / none per entry; the three must sum to the share amount.
6. **Emit the information-table XML** and the cover summary (entry count, total value).
7. **Validate** with the checklist.

---

## Source → 13F field map

| From the source | → informationTable element |
|---|---|
| Issuer name | `nameOfIssuer` |
| Security class | `titleOfClass` |
| CUSIP (9-char) | `cusip` |
| Market value (recomputed, whole $) | `value` |
| Share count / principal | `shrsOrPrnAmt/sshPrnamt` + `sshPrnamtType` (`SH`/`PRN`) |
| Option type | `putCall` (`Put`/`Call`) |
| Discretion | `investmentDiscretion` (`SOLE`/`DFND`/`OTR`) |
| Other manager seq. nos. | `otherManager` |
| Voting split | `votingAuthority/Sole`, `Shared`, `None` |

---

## Worked example (end-to-end)

### Input — custodian extract (CSV)

```csv
issuer,class,cusip,shares,price,discretion,voting_sole,voting_shared,voting_none
Example Tech Inc,COM,99999E104,120000,42.10,SOLE,120000,0,0
Example Tech Inc,COM,99999E104,30000,42.10,SOLE,30000,0,0
Widget Industries,COM,98765R109,50000,18.00,SOLE,0,50000,0
```

### Output — 13F information table XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<informationTable xmlns="http://www.sec.gov/edgar/document/thirteenf/informationtable">
  <infoTable>
    <nameOfIssuer>Example Tech Inc</nameOfIssuer>
    <titleOfClass>COM</titleOfClass>
    <cusip>99999E104</cusip>
    <value>6315000</value>
    <shrsOrPrnAmt>
      <sshPrnamt>150000</sshPrnamt>
      <sshPrnamtType>SH</sshPrnamtType>
    </shrsOrPrnAmt>
    <investmentDiscretion>SOLE</investmentDiscretion>
    <votingAuthority>
      <Sole>150000</Sole>
      <Shared>0</Shared>
      <None>0</None>
    </votingAuthority>
  </infoTable>
  <infoTable>
    <nameOfIssuer>Widget Industries</nameOfIssuer>
    <titleOfClass>COM</titleOfClass>
    <cusip>98765R109</cusip>
    <value>900000</value>
    <shrsOrPrnAmt>
      <sshPrnamt>50000</sshPrnamt>
      <sshPrnamtType>SH</sshPrnamtType>
    </shrsOrPrnAmt>
    <investmentDiscretion>SOLE</investmentDiscretion>
    <votingAuthority>
      <Sole>0</Sole>
      <Shared>50000</Shared>
      <None>0</None>
    </votingAuthority>
  </infoTable>
</informationTable>
```

### Cover summary (recomputed)

```json
{ "tableEntryTotal": 2, "tableValueTotal": 7215000, "otherIncludedManagersCount": 0 }
```

*Normalisation notes:* the two Example Tech sub-account rows **aggregate** to one entry (150,000 sh); values **recomputed** as shares × price (150,000 × 42.10 = 6,315,000; 50,000 × 18.00 = 900,000) to whole dollars; summary total 6,315,000 + 900,000 = **7,215,000** equals the table sum; voting Sole+Shared+None = shares on every entry.

---

## Document structure

```
13F-HR submission
├── Cover page (manager identity, report type, other included managers)
├── Summary page (entry count, value total — recomputed from the table)
└── informationTable
    └── infoTable[] (issuer, class, CUSIP, value, shares/PRN, putCall?,
                     discretion, otherManager?, voting Sole/Shared/None)
```

---

## Code tables

### Investment discretion

| Code | Meaning |
|---|---|
| `SOLE` | Manager's sole discretion |
| `DFND` | Shared — defined by another manager's filing |
| `OTR` | Shared — other |

### Share/principal type

| Code | Meaning |
|---|---|
| `SH` | Shares |
| `PRN` | Principal amount (debt/convertibles) |

---

## Calculation rules

- **Value** = shares × quarter-end market price, nearest whole dollar (no thousands scaling under the current spec).
- **Aggregation key** = issuer + class + CUSIP + discretion + otherManager + putCall; never leave duplicate keys as separate entries.
- **Voting**: Sole + Shared + None = share amount per entry.
- **Summary**: entry count and value total recomputed from the table; a mismatch with the portfolio system is reported, not silently accepted.
- Report for the year-end and the first three quarters of the next year even if the value fell below $100M after a month-end that exceeded it.

---

## Validation checklist

- [ ] Every position confirmed (or flagged) against the current official 13(f) securities list
- [ ] CUSIPs 9 characters; options carried as the underlying with putCall set
- [ ] Sub-accounts aggregated on the full key; no duplicate entries
- [ ] Values recomputed to whole dollars; summary totals equal the table sums
- [ ] Voting authority splits sum to the share amounts
- [ ] Deadline (quarter end + 45 days) stated; XML validates against the EDGAR 13F schema

*Last updated: 2026-09-27 — verify the current EDGAR 13F XML schema, the whole-dollar value convention and the quarterly official 13(f) list at sec.gov before submitting.*
