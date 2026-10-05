# Build the Periodisk sammanställning (EC Sales List)

## Skill: Convert intra-EU supplies into the Swedish periodisk sammanställning dataset

**Region:** Sweden
**Category:** VAT — Periodisk sammanställning (EC Sales List, Skatteverket)
**Does:** Takes a period's intra-EU sales of goods and services and produces the **periodisk sammanställning** dataset — per-customer EU VAT number, value, and the goods/services/triangulation indicator — ready to file with **Skatteverket** and reconcile to the momsdeklaration.
**Standard:** Skatteverket periodisk sammanställning (EU sales report)

> The AI builds the listing from your sales data; it does **not** file. Submit via Skatteverket's e-service (or file upload) by the **20th** (e-service) / **25th** of the month following the period — monthly for goods, quarterly where only services are reported. The totals must reconcile to the intra-EU supplies in the momsdeklaration.

---

## When this applies

- A Swedish VAT-registered business making intra-Community supplies of goods (0%) or B2B services taxed in the customer's member state.
- Use it to list each EU customer and the value supplied for the period.
- Not for the momsdeklaration itself (see `indirect-tax-trade/skills/build-momsdeklaration.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON intra-EU sales ledger. Identify the period and the supplier's Swedish VAT number.
2. **Filter** to intra-EU goods (0%), reverse-charge services, and triangulation. Exclude domestic, non-EU export and B2C.
3. **Validate counterparties** — each customer VAT number must have a valid EU country prefix + number.
4. **Aggregate per customer** by indicator (goods, services, triangulation), values in whole **SEK**.
5. **Emit** one line per customer per indicator with the total.
6. **Validate** with the checklist — reconciling to the momsdeklaration.

---

## Source → EC sales field map

| From the source | → Field |
|---|---|
| Supplier Swedish VAT number | `supplier.vatNumber` |
| Period | `period` |
| Customer EU VAT number | `lines[].customerVatId` |
| Value of supplies (SEK) | `lines[].amount` |
| Indicator (goods/services/triangulation) | `lines[].indicator` |

---

## Worked example (end-to-end)

### Input — intra-EU sales ledger (CSV)

```
customer_vat,amount_sek,kind
DE811234565,500000,goods
FI98765430,150000,services
```

### After extraction + normalization (intermediate)

```json
{
  "supplier": { "vatNumber": "SE556123456701" },
  "period": "2026-03",
  "lines": [
    { "customerVatId": "DE811234565", "amount": 500000, "indicator": "goods" },
    { "customerVatId": "FI98765430", "amount": 150000, "indicator": "services" }
  ],
  "total": 650000
}
```

### Output — periodisk sammanställning dataset

The intermediate is the EC sales payload, keyed into (or uploaded to) the Skatteverket e-service. Each line carries the customer VAT number, value and supply indicator.

*Normalisation notes:* amounts are whole SEK; goods values must reconcile to the intra-EU supplies box of the momsdeklaration; every customer VAT number is checked for a valid EU prefix.

---

## Document structure

```
Periodisk sammanställning
├── supplier (vatNumber)
├── period
├── lines[]
│   ├── customerVatId (EU VAT, prefix-validated)
│   ├── amount (whole SEK)
│   └── indicator (goods | services | triangulation)
└── total
```

---

## Code tables

### Supply indicator

| Indicator | Meaning |
|---|---|
| `goods` | Intra-Community supply of goods |
| `triangulation` | Triangulation (intermediary) |
| `services` | Intra-Community supply of services (reverse charge) |

---

## Calculation rules

- **Per-customer amount** = sum of net values for that customer and indicator; whole SEK.
- **Total** = sum of all line amounts.
- **Reconciliation:** goods totals must equal the intra-EU supplies of goods in the momsdeklaration for the period.
- Every customer VAT number must pass the EU format check; recompute aggregates, never copy a printed total.

---

## Validation checklist

- [ ] Period and supplier VAT number present
- [ ] Only intra-EU goods/services/triangulation included
- [ ] Every customer EU VAT number present and format-valid
- [ ] Amounts aggregated per customer and indicator, whole SEK
- [ ] Total reconciled to the momsdeklaration intra-EU supplies
- [ ] Filing frequency (monthly/quarterly) correct; filed by the deadline

*Last updated: 2026-09-28 — verify the indicators, filing frequency and the momsdeklaration reconciliation against skatteverket.se before submitting.*
