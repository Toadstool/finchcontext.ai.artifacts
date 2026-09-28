# Build the VIES Statement (EC Sales List)

## Skill: Convert intra-EU supplies into the Irish VIES statement dataset

**Region:** Ireland
**Category:** VAT — VIES statement (EC Sales List, Revenue ROS)
**Does:** Takes a period's intra-EU supplies and produces the **VIES statement** dataset — per-customer EU VAT number, total value, and the goods/services/triangulation indicator — ready to file on **Revenue Online Service (ROS)**.
**Standard:** Revenue VIES statement (VIES return), filed via ROS

> The AI builds the listing from your sales data; it does **not** file. File the VIES statement on ROS by the **23rd** of the month following the period (monthly for goods above the threshold; quarterly otherwise). The totals must reconcile to the intra-EU supplies declared on your VAT3 (and RTD).

---

## When this applies

- An Irish VAT-registered trader making intra-Community supplies of goods or B2B services to VAT-registered customers in other EU member states.
- Use it to list each customer and the value supplied for the period.
- Not for the VAT3 return or the annual RTD (see `indirect-tax-trade/skills/build-rtd-return.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON sales ledger of intra-EU transactions. Identify the period and the supplier's Irish VAT number.
2. **Filter** to intra-EU supplies of goods (0%), reverse-charge B2B services, and triangulation. Exclude domestic, non-EU exports and B2C.
3. **Validate counterparties.** Each customer VAT number must have a valid EU country prefix + number; flag format failures.
4. **Aggregate per customer** by indicator (goods = 0, triangulation = 1, services = 2).
5. **Emit** one line per customer per indicator, with the period total.
6. **Validate** with the checklist — reconciling to the VAT3.

---

## Source → VIES field map

| From the source | → VIES field |
|---|---|
| Supplier Irish VAT number | `supplier.vatNumber` |
| Period | `period` |
| Customer EU VAT (country + number) | `lines[].customerVatId` |
| Total value of supplies | `lines[].amount` |
| Indicator (goods/triangulation/services) | `lines[].indicator` |

---

## Worked example (end-to-end)

### Input — intra-EU sales ledger (CSV)

```
customer_vat,amount,kind
DE811234565,50000,goods
FR40303265045,15000,services
```

### After extraction + normalization (intermediate)

```json
{
  "supplier": { "vatNumber": "IE1234567T" },
  "period": "2026-03",
  "lines": [
    { "customerVatId": "DE811234565", "amount": 50000.00, "indicator": 0 },
    { "customerVatId": "FR40303265045", "amount": 15000.00, "indicator": 2 }
  ],
  "total": 65000.00
}
```

### Output — VIES statement dataset

The intermediate is the VIES payload, keyed into (or uploaded to) the ROS VIES return. Each line carries the customer VAT number, value and supply indicator.

*Normalisation notes:* amounts are whole euros; the indicator distinguishes goods (`0`), triangulation (`1`) and services (`2`); the goods total must tie to the intra-EU supplies on the VAT3 / RTD.

---

## Document structure

```
VIES statement
├── supplier (vatNumber)
├── period
├── lines[]
│   ├── customerVatId (EU VAT, prefix-validated)
│   ├── amount (whole euros)
│   └── indicator (0 goods | 1 triangulation | 2 services)
└── total
```

---

## Code tables

### Supply indicator

| Indicator | Meaning |
|---|---|
| `0` | Intra-Community supply of goods |
| `1` | Triangulation (intermediary supply) |
| `2` | Intra-Community supply of services (reverse charge) |

---

## Calculation rules

- **Per-customer amount** = sum of net values for that customer and indicator in the period; whole euros.
- **Total** = sum of all line amounts.
- **Reconciliation:** goods totals must equal intra-EU supplies of goods on the VAT3 for the period.
- Every customer VAT number must pass the EU format check; recompute aggregates, never copy a printed total.

---

## Validation checklist

- [ ] Period and supplier VAT number present
- [ ] Only intra-EU goods/services/triangulation included
- [ ] Every customer EU VAT number present and format-valid
- [ ] Amounts aggregated per customer and indicator, whole euros
- [ ] Total reconciled to the VAT3 intra-EU supplies
- [ ] Filing frequency (monthly/quarterly) correct; filed by the 23rd on ROS

*Last updated: 2026-09-28 — verify the VIES indicators, filing frequency/thresholds and the VAT3 reconciliation against revenue.ie before submitting.*
