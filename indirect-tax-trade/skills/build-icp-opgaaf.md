# Build the ICP Declaration (EC Sales List)

## Skill: Convert intra-EU supplies into the Dutch ICP declaration (Opgaaf ICP)

**Region:** Netherlands
**Category:** VAT — Opgaaf intracommunautaire prestaties (ICP / EC Sales List)
**Does:** Takes a period's intra-EU sales of goods and services and produces the **ICP declaration** dataset — per-customer EU VAT number, taxable amount, and the goods/services/triangulation indicator — ready to file with the **Belastingdienst** and reconcile to the BTW-aangifte.
**Standard:** Opgaaf intracommunautaire prestaties (ICP), filed via the Belastingdienst portal / SBR (Digipoort)

> The AI builds the listing from your sales data; it does **not** file. Submit the ICP through the Belastingdienst (Mijn Belastingdienst Zakelijk or SBR) for the same period as your VAT return — by default monthly, quarterly where permitted — generally by the **last day of the month following the period**. The total of intra-EU supplies must **equal** rubriek 3b of the BTW-aangifte; a mismatch triggers a query.

---

## When this applies

- A Dutch VAT-registered business that makes intra-Community supplies of goods (0% to another EU VAT-registered customer) or B2B services taxed in the customer's member state (reverse charge).
- Use it to list each EU customer and the value supplied for the period.
- Not for the VAT return itself (see `indirect-tax-trade/skills/build-btw-aangifte.md`) — the ICP supplements it.

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON sales ledger of intra-EU transactions. Identify the period and the supplier's Dutch VAT number (BTW-id).
2. **Filter** to intra-EU supplies: goods at 0% to VAT-registered customers, qualifying triangulation, and reverse-charge services to EU businesses. Exclude domestic, export (non-EU), and B2C.
3. **Validate counterparties.** Each customer must have a valid EU VAT number (country prefix + number); flag any that fail the VIES format check.
4. **Aggregate per customer** by transaction type (goods / services / triangulation) for the period.
5. **Emit** one line per customer per type, plus the total.
6. **Validate** with the checklist — including reconciliation to rubriek 3b.

---

## Source → ICP field map

| From the source | → ICP field |
|---|---|
| Supplier Dutch VAT number | `supplier.vatId` |
| Period | `period` (`YYYY-MM` or `YYYY-Qn`) |
| Customer EU VAT number | `lines[].customerVatId` |
| Net value of intra-EU supply | `lines[].amount` |
| Type of supply | `lines[].type` (`goods` / `services` / `triangulation`) |
| — computed — | `total` |

---

## Worked example (end-to-end)

### Input — intra-EU sales ledger (CSV)

```
customer_vat,country,amount,type
DE811234565,DE,50000,goods
FR40303265045,FR,15000,services
BE0123456789,BE,8000,triangulation
```

### After extraction + normalization (intermediate)

```json
{
  "supplier": { "vatId": "NL001234567B01" },
  "period": "2026-Q1",
  "lines": [
    { "customerVatId": "DE811234565", "amount": 50000.00, "type": "goods" },
    { "customerVatId": "FR40303265045", "amount": 15000.00, "type": "services" },
    { "customerVatId": "BE0123456789", "amount": 8000.00, "type": "triangulation" }
  ],
  "total": 73000.00,
  "reconciliation": { "btw_rubriek_3b": 65000.00, "note": "goods+triangulation 58000 vs 3b; services reported separately" }
}
```

### Output — ICP declaration dataset

The intermediate is the ICP payload, keyed into the Belastingdienst ICP form (or transmitted via SBR). Each line carries the customer VAT number, amount and supply-type indicator.

*Normalisation notes:* amounts are whole euros; the goods + triangulation total must tie to rubriek **3b** of the VAT return (services taxed via reverse charge are listed in the ICP but reconcile to 3b separately depending on type). Validate each VAT number's country prefix against the VIES format.

---

## Document structure

```
ICP declaration
├── supplier (vatId)
├── period
├── lines[]
│   ├── customerVatId (EU VAT, prefix-validated)
│   ├── amount (whole euros)
│   └── type (goods | services | triangulation)
└── total
```

---

## Code tables

### Supply-type indicator

| Type | Meaning |
|---|---|
| `goods` | Intra-Community supply of goods (0%) |
| `services` | B2B services taxed in the customer's state (reverse charge) |
| `triangulation` | ABC triangulation — Dutch party as intermediary (B) |

---

## Calculation rules

- **Per-customer amount** = sum of net values for that customer and supply type in the period; whole euros.
- **Total** = sum of all line amounts.
- **Reconciliation:** intra-EU supplies of goods (+ triangulation) must equal rubriek **3b** of the BTW-aangifte for the period.
- Each customer VAT number must pass the EU format check; recompute every aggregate, never copy a printed total.

---

## Validation checklist

- [ ] Period and supplier VAT number present
- [ ] Only intra-EU goods/services/triangulation included (domestic, export and B2C excluded)
- [ ] Every customer EU VAT number present and format-valid (VIES)
- [ ] Amounts aggregated per customer and supply type, in whole euros
- [ ] Total recomputed and reconciled to rubriek 3b of the BTW-aangifte
- [ ] Period and frequency match the VAT return; filed by the deadline

*Last updated: 2026-09-28 — verify the ICP supply-type indicators, filing frequency and the rubriek 3b reconciliation rule against belastingdienst.nl before submitting.*
