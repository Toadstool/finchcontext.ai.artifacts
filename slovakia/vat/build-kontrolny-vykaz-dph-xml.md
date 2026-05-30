# Build the Slovak VAT Control Statement XML (Kontrolný výkaz DPH)

## Skill: Convert per-invoice VAT data into the Kontrolný výkaz DPH XML

**Region:** Slovakia (Slovensko)
**Category:** Tax — VAT (DPH) reporting
**Does:** Takes the period's invoice-level VAT data and produces the structured XML for the *kontrolný výkaz DPH* (form KVDPHv21) — the transaction-level VAT ledger filed alongside the VAT return with the Finančná správa.
**API/Authority/Standard:** Finančná správa SR — kontrolný výkaz (§ 78a zákona č. 222/2004 Z. z. o DPH); XML/XSD per the published KVDPH schema.

> The control statement is mandatory for every VAT payer for every period in which a VAT return is filed (and is submitted electronically). It lists individual invoices grouped into sections A–D. This skill builds the body; it does not perform the authenticated submission. Figures must reconcile with the VAT return for the same period.

---

## Input data required

| Input | XML section |
|---|---|
| Taxpayer IČ DPH, DIČ; period, year | header |
| Issued invoices with output VAT (domestic) | A.1 (`A1`) |
| Issued invoices under domestic reverse charge (§ 69) | A.2 (`A2`) |
| Received invoices with deduction | B.1 / B.2 (`B1`/`B2`) |
| Received invoices — simplified deduction / aggregate | B.3 (`B3`) |
| Credit/debit notes (issued and received) | C.1 / C.2 |
| Receipts from eKasa / simplified invoices (aggregate) | D.1 / D.2 |

---

## Field mapping (per invoice line in section A.1)

| Concept | Element | Rule |
|---|---|---|
| Customer IČ DPH | `Odb` (icDphOdberatela) | recipient VAT number |
| Invoice number | `F` (poradoveCisloFaktury) | as on the invoice |
| Date of supply / tax point | `Den` (datDodania) | YYYY-MM-DD |
| Taxable base | `Z` (zaklad) | net base, 2 dp |
| VAT amount | `D` (dan) | tax, 2 dp |
| VAT rate | `S` (sadzba) | 23 / 19 / 5 |

---

## Calculation rules

- Each invoice in A.1 contributes one line: base (`Z`), tax (`D`), rate (`S`); tax = base × rate.
- Section totals (Σ base, Σ tax) must reconcile with the corresponding VAT-return rows for the same period.
- Reverse-charge supplies go in A.2 (no `D`/`S` from the supplier side); the buyer reports them in B.1.
- Aggregate cash-register supplies (eKasa receipts) and simplified invoices are reported as totals in D.1 / D.2 rather than line by line.
- Period (month or quarter) must equal the VAT-return period; deadline is the **25th day** after period end.

---

## Worked example (one issued domestic standard-rate invoice in A.1)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<kvdph:KVDPH xmlns:kvdph="http://www.financnasprava.sk/forms/KVDPHv21">
  <kvdph:Identifikacia>
    <kvdph:DIC>2020123456</kvdph:DIC>
    <kvdph:IcDPH>SK2020123456</kvdph:IcDPH>
    <kvdph:Obdobie><kvdph:Mesiac>04</kvdph:Mesiac><kvdph:Rok>2026</kvdph:Rok></kvdph:Obdobie>
    <kvdph:Druh>R</kvdph:Druh>
  </kvdph:Identifikacia>
  <kvdph:A1>
    <kvdph:Veta>
      <kvdph:Odb>SK2020654321</kvdph:Odb>
      <kvdph:F>2026-001</kvdph:F>
      <kvdph:Den>2026-04-15</kvdph:Den>
      <kvdph:Z>10000.00</kvdph:Z>
      <kvdph:D>2300.00</kvdph:D>
      <kvdph:S>23</kvdph:S>
    </kvdph:Veta>
  </kvdph:A1>
</kvdph:KVDPH>
```

---

## Validation checklist

- [ ] `IcDPH` valid `SK########`; `DIC` matches the taxpayer
- [ ] Period and `Druh` (R/O/D) match the VAT return for the same period
- [ ] Every A.1 line has customer VAT, invoice number, supply date, base, tax, rate
- [ ] `D` = `Z` × `S`% per line; section totals reconcile to the VAT return
- [ ] Reverse-charge supplies in A.2; received invoices in B.1/B.2/B.3
- [ ] Aggregate cash-register (eKasa) and simplified invoices in D.1/D.2
- [ ] Validates against the published KVDPHv21 XSD before submission
- [ ] Filed electronically by the 25th day after period end

---

## Evidence of demand

- Every VAT payer must file a control statement for each tax period for which a VAT return is filed, electronically, by the deadline for the VAT return (the 25th day after the period). (Source: Finančná správa SR — Kontrolný výkaz DPH, https://www.financnasprava.sk/sk/podnikatelia/dane/dan-z-pridanej-hodnoty/kontrolny-vykaz)
- Failure to file the control statement, or filing it late or with errors, can be penalised up to €10,000 (and up to €100,000 for repeated breaches). (Source: Finančná správa SR — Sankcie pri kontrolnom výkaze / § 78a zákona o DPH, https://www.financnasprava.sk/sk/podnikatelia/dane/dan-z-pridanej-hodnoty/kontrolny-vykaz)
- The control statement reports invoices in sections A–D and must reconcile with the VAT return, making automated XML generation from accounting data a routine necessity for VAT payers. (Source: Finančná správa SR — Poučenie na vyplnenie kontrolného výkazu, https://www.financnasprava.sk/sk/podnikatelia/dane/dan-z-pridanej-hodnoty/kontrolny-vykaz)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
