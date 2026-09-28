# Build the VAT IOSS Monthly Return (Import One-Stop Shop)

## Skill: Convert marketplace/order data into the monthly IOSS VAT return dataset

**Region:** European Union
**Category:** VAT — IOSS (Import One-Stop Shop, Council Directive (EU) 2017/2455 / 2019/1995)
**Does:** Takes order/sales exports for imported low-value consignments (≤ €150 intrinsic value) sold to EU consumers and produces the **monthly IOSS VAT return** — per-Member-State-of-consumption taxable amounts and VAT at the correct national rates, plus corrections of earlier periods — in the upload structure of the Member State of identification's portal.
**Schema version:** EU IOSS return structure (common fields per the OSS/IOSS implementing regulation; national portal XML/dataset variants)

> One IOSS return covers **all** the seller's (or the intermediary's client's) EU-wide imported distance sales for the calendar month — VAT is charged **at the buyer's Member State rate at the point of sale**, and the goods clear customs VAT-free against the IOSS number. The IOSS identification number itself is **never written into the return dataset's sales lines and never shared beyond customs declarations** — treat it as a credential. National portals differ in envelope (XML upload, CSV, form entry) but share the same data model; this skill produces the common dataset and an XML rendering — confirm the Member State of identification's exact upload format before filing.

---

## When this applies

- Sellers (or **intermediaries** acting for non-EU sellers) registered for IOSS, reporting **distance sales of goods imported from outside the EU in consignments ≤ €150**, sold to non-taxable persons in any Member State.
- Filed **monthly**, by the **end of the month following** the reporting month, in the Member State of identification; VAT paid there and redistributed.
- Excluded: consignments > €150 (normal import VAT), excise goods, B2B sales, and domestic/intra-EU supplies (those belong in the OSS union return — see `build-vat-oss-union-return-xml.md`).

---

## Conversion procedure

1. **Read the source.** Accept order exports (CSV/JSON) from shops/marketplaces, ERP sales extracts, or pasted summaries. Expect one row per order or per order line with: order date, destination country, item value, VAT rate charged, VAT amount, currency.
2. **Filter to IOSS scope:** imported goods, consignment intrinsic value ≤ €150, B2C, shipped to an EU Member State, **supply date within the reporting month** (the date payment was accepted). Exclude marketplace orders where the marketplace itself is the deemed supplier under its own IOSS — if the data is ambiguous about who is the deemed supplier, **stop and ask**.
3. **Group by Member State of consumption × VAT rate type × rate.** Standard and reduced rates are reported as separate lines.
4. **Normalize:** country to ISO alpha-2; amounts to euro (convert non-euro sales at the **ECB rate of the last day of the reporting month**, not the order-date rate); 2-decimal rounding at the line-group level.
5. **Compute** each group's taxable amount (VAT-exclusive) and VAT = taxable × rate; recompute from order lines — never trust a pre-summed export blindly. Reconcile: sum of groups = total IOSS-scope sales for the month.
6. **Corrections:** changes to previous months (returns/refunds, rate errors) go in the corrections section keyed by the original period, as a delta to that period's VAT per Member State — not netted into the current month's figures.
7. **Emit the dataset** per *Document structure* (XML rendering below) and map it onto the identification Member State's portal format.
8. **Validate** with the checklist; the user files in the national portal and pays the total by the deadline.

---

## Source → return field map

| From the source | → Return field |
|---|---|
| Trader IOSS registration (portal login context) | return header — **not** repeated per line |
| Reporting month | `Period/Year` + `Period/Month` |
| Destination country per order | `Supply/MemberStateOfConsumption` |
| VAT rate charged | `Supply/VatRateType` (`STANDARD`/`REDUCED`) + `Supply/VatRate` |
| Order line net amounts (grouped) | `Supply/TaxableAmount` |
| (computed) VAT per group | `Supply/VatAmount` |
| Refunds / prior-period changes | `Correction/Period` + `Correction/MemberStateOfConsumption` + `Correction/VatAmountDelta` |
| (computed) total VAT payable | `TotalVatAmount` |

---

## Worked example (end-to-end)

### Input — shop order export (CSV)

```csv
order_id,date,ship_country,net_eur,vat_rate,vat_eur
10021,2026-06-03,DE,120.00,19,22.80
10024,2026-06-07,DE,80.00,19,15.20
10025,2026-06-11,FR,50.00,20,10.00
10031,2026-06-15,FR,20.00,5.5,1.10
10035,2026-06-22,IT,140.00,22,30.80
```

Plus: refund of €40.00 net to a German customer against May 2026 (19%).

### After extraction + normalization (intermediate)

```json
{
  "period": {"year": 2026, "month": 6},
  "supplies": [
    {"msc": "DE", "rateType": "STANDARD", "rate": 19.0, "taxable": 200.00, "vat": 38.00},
    {"msc": "FR", "rateType": "STANDARD", "rate": 20.0, "taxable": 50.00, "vat": 10.00},
    {"msc": "FR", "rateType": "REDUCED", "rate": 5.5, "taxable": 20.00, "vat": 1.10},
    {"msc": "IT", "rateType": "STANDARD", "rate": 22.0, "taxable": 140.00, "vat": 30.80}
  ],
  "corrections": [
    {"period": {"year": 2026, "month": 5}, "msc": "DE", "vatDelta": -7.60}
  ],
  "totalVat": 72.30
}
```

### Output — IOSS return XML (common-dataset rendering)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<IossVatReturn xmlns="urn:eu:ioss:return:v1">
  <Period><Year>2026</Year><Month>06</Month></Period>
  <Supplies>
    <Supply>
      <MemberStateOfConsumption>DE</MemberStateOfConsumption>
      <VatRateType>STANDARD</VatRateType>
      <VatRate>19.00</VatRate>
      <TaxableAmount>200.00</TaxableAmount>
      <VatAmount>38.00</VatAmount>
    </Supply>
    <Supply>
      <MemberStateOfConsumption>FR</MemberStateOfConsumption>
      <VatRateType>STANDARD</VatRateType>
      <VatRate>20.00</VatRate>
      <TaxableAmount>50.00</TaxableAmount>
      <VatAmount>10.00</VatAmount>
    </Supply>
    <Supply>
      <MemberStateOfConsumption>FR</MemberStateOfConsumption>
      <VatRateType>REDUCED</VatRateType>
      <VatRate>5.50</VatRate>
      <TaxableAmount>20.00</TaxableAmount>
      <VatAmount>1.10</VatAmount>
    </Supply>
    <Supply>
      <MemberStateOfConsumption>IT</MemberStateOfConsumption>
      <VatRateType>STANDARD</VatRateType>
      <VatRate>22.00</VatRate>
      <TaxableAmount>140.00</TaxableAmount>
      <VatAmount>30.80</VatAmount>
    </Supply>
  </Supplies>
  <Corrections>
    <Correction>
      <Period><Year>2026</Year><Month>05</Month></Period>
      <MemberStateOfConsumption>DE</MemberStateOfConsumption>
      <VatAmountDelta>-7.60</VatAmountDelta>
    </Correction>
  </Corrections>
  <TotalVatAmount>72.30</TotalVatAmount>
</IossVatReturn>
```

Normalisations shown: the two German 19% orders grouped into one line (`120+80 → 200.00`, VAT `38.00` recomputed); the May refund reported as a **correction delta** (`-7.60`) against period 2026-05, not netted against June; `TotalVatAmount` = current supplies VAT (`38.00+10.00+1.10+30.80` = `79.90`) + corrections (`−7.60`) = `72.30`. The namespace above is a placeholder for the identification Member State's upload schema — map elements 1:1 onto the portal's format.

---

## Document structure

```
IossVatReturn
├── Period                    (year + month — calendar month)
├── Supplies
│   └── Supply ...            (one per MS-of-consumption × rate type × rate)
│       ├── MemberStateOfConsumption
│       ├── VatRateType / VatRate
│       └── TaxableAmount / VatAmount
├── Corrections
│   └── Correction ...        (original period + MSC + VAT delta, up to 3 years back)
└── TotalVatAmount            (supplies + correction deltas; may not go below zero per MS rules)
```

---

## Code tables

### VAT rate types

| Code | Meaning |
|---|---|
| `STANDARD` | Member State standard rate |
| `REDUCED` | A reduced rate of the MSC |

Use the **rate in force in the Member State of consumption on the supply date** — check the Commission's "VAT rates in the Member States" publication at filing time; do not hard-code rates.

### Key scope tests

| Test | In IOSS return? |
|---|---|
| Consignment intrinsic value ≤ €150, imported, B2C | Yes |
| Marketplace is deemed supplier (its IOSS used) | No — marketplace reports it |
| Consignment > €150 | No — normal import VAT at customs |
| Intra-EU distance sale (goods already in EU) | No — OSS union return |

---

## Calculation rules

- **Group taxable amount** = Σ line net amounts for (MSC, rate type, rate), rounded to 2 decimals after summation.
- **Group VAT** = taxable × rate ÷ 100, rounded to 2 decimals; must also equal Σ per-order VAT within a cent — investigate if not.
- **FX**: non-euro sales convert at the ECB reference rate of the **last day of the reporting month**.
- **Corrections** adjust the original period per MSC; current-month figures stay gross of them; the payable total = current VAT + Σ correction deltas.
- Reconcile the return's total taxable amount to the order-export total for IOSS-scope orders; flag any residue.

---

## Validation checklist

- [ ] Scope filter applied (≤ €150, imported, B2C, deemed-supplier rules) and ambiguous orders queried, not guessed
- [ ] One supply line per MSC × rate type × rate; rates checked against the MSC's current rates
- [ ] All amounts in euro, ECB month-end rate used for conversions, 2-decimal rounding at group level
- [ ] VAT recomputed from taxable × rate and reconciled to per-order VAT
- [ ] Prior-period changes reported as corrections with the original period, not netted
- [ ] Total VAT = supplies + correction deltas; matches the amount the user will pay
- [ ] Dataset mapped onto the Member State of identification's portal format and filed by the end of the following month

---

*Last updated: 2026-09-27 — verify the identification Member State's upload format, the MSC VAT rates, and the correction-window rules against current EU/national guidance.*
