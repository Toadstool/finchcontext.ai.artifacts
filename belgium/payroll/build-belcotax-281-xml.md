# Build Belcotax-on-Web 281 Fiches (281.10 / 281.50)

## Skill: Convert annual pay and fee data into the Belcotax-on-Web XML (fiches 281.x)

**Region:** Belgium (België/Belgique)
**Category:** Payroll / Withholding — Belcotax-on-Web (BOW), FPS Finance; fiches 281.10 (wages) & 281.50 (fees/commissions)
**Does:** Takes the year's payroll totals per employee (281.10) and payments of fees/commissions per beneficiary (281.50) and produces the **Belcotax-on-Web XML** — sender, declarer, and one fiche per beneficiary with the numbered zones filled — ready for upload to BOW.
**Schema version:** Belcotax-on-Web XML (schema + zone catalogue republished per income year)

> The fiches are Belgium's year-end income certificates: **281.10** must reconcile to the four **DmfA** quarters' wage bases and the year's **précompte professionnel** payments; **281.50** is the deductibility condition for fees — an unfiled 281.50 can cost the payer the deduction plus a special assessment. The BOW XML zones are numbered per fiche type and drift with income years — map against the current year's zone documentation and run the BOW validation module before submitting. Deadlines: 281.10 by end of **February**; 281.50 by **29/30 June** following the income year (confirm current dates).

---

## When this applies

- Every Belgian employer (281.10 per employee) and every business that paid **commissions, fees, trade discounts or attendance fees** of the kind requiring a 281.50 above the de-minimis (and not already invoiced with VAT by a Belgian supplier — the self-billing/invoice exemption rules decide; ask when unclear).
- Corrections flow through BOW as modifying/cancelling shipments referencing the original fiche numbers.

---

## Conversion procedure

1. **Read the source.** Accept payroll year-end exports (CSV/JSON: employee NISS, name, address, taxable salary, précompte withheld, benefits, private use of car etc.) and an AP extract of fee payments per beneficiary (name, enterprise number/NISS, address, nature, amount).
2. **Extract sender/declarer data:** enterprise number (KBO/BCE), name, address, income year, shipment type (original/corrective).
3. **Build 281.10 fiches:** per employee the remuneration zones — gross taxable pay, benefits in kind, précompte professionnel withheld, NSSO personal contributions, exempt elements — per the current zone list.
4. **Build 281.50 fiches:** per beneficiary the nature-of-payment zones — commissions, fees, benefits, actual costs — with the beneficiary's identifiers; group multiple payments to one beneficiary into one fiche.
5. **Normalize:** amounts in euro cents (zones are integer cents); NISS 11-digit; enterprise numbers 10-digit; country codes per the BOW list; names/addresses uppercase where the schema expects.
6. **Reconcile:** Σ 281.10 taxable pay ↔ DmfA wage base for the year; Σ précompte ↔ the year's withholding payments (274 returns); Σ 281.50 ↔ the deductible fee accounts in the ledger. Flag residues.
7. **Emit the XML** per *Document structure*; validate with the BOW module; upload; store the shipment number for corrections.

---

## Source → BOW field map

| From the source | → BOW element/zone |
|---|---|
| Sender/declarer KBO, name, address | `Verzending`/`Aangifte` header blocks |
| Income year | header `Inkomstenjaar` |
| Employee NISS / beneficiary id | fiche identification zones |
| Name + address + country | fiche name/address zones |
| Gross taxable remuneration | 281.10 remuneration zone (e.g. zone 2.060-area) |
| Précompte professionnel | 281.10 withholding zone |
| Benefits in kind (car, other) | dedicated 281.10 zones |
| Commissions / fees / benefits / costs | 281.50 nature zones (commissions, honoraires, avantages, frais) |
| Fiche number / sequence | per-fiche numbering zones |
| Totals per declarer | control totals block |

Zone numbers are year-versioned — pin them to the current BOW documentation.

---

## Worked example (end-to-end)

### Input — year-end extracts (income year 2025)

```
Declarer: Voorbeeld BV, KBO 0412.345.678, Brussel
281.10 — DE SMET ANNA, NISS 85051512345, Gentsesteenweg 12, 1080 Brussel
  Taxable salary 40,800.00 · précompte 12,240.00 · company car BIK 2,400.00
281.50 — CONSULT & PARTNERS BV, KBO 0498.765.432, Leuven
  Fees (honoraires) paid 2025: 15,000.00 · costs reimbursed: 500.00
```

### After extraction + normalization (intermediate)

```json
{
  "declarer": {"kbo": "0412345678", "name": "VOORBEELD BV", "incomeYear": 2025},
  "fiches28110": [{
    "niss": "85051512345", "name": "DE SMET ANNA",
    "address": "GENTSESTEENWEG 12, 1080 BRUSSEL", "country": "BE",
    "taxableSalaryCents": 4080000, "bikCarCents": 240000,
    "precompteCents": 1224000
  }],
  "fiches28150": [{
    "kbo": "0498765432", "name": "CONSULT & PARTNERS BV",
    "commissionsCents": 0, "feesCents": 1500000,
    "benefitsCents": 0, "costsCents": 50000, "totalCents": 1550000
  }],
  "reconciliation": {
    "dmfaWageBase2025": 4080000, "matches28110": true,
    "precompte274Paid": 1224000, "matchesWithholding": true
  }
}
```

### Output — Belcotax-on-Web XML (schematic; validate with the BOW module)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Verzendingen xmlns="http://www.belcotaxonweb.be/schema">
  <Verzending>
    <Inkomstenjaar>2025</Inkomstenjaar>
    <Afzender><KboNr>0412345678</KboNr><Naam>VOORBEELD BV</Naam></Afzender>
    <Aangifte>
      <Aangever><KboNr>0412345678</KboNr><Naam>VOORBEELD BV</Naam></Aangever>
      <Fiche28110>
        <VolgNr>1</VolgNr>
        <NISS>85051512345</NISS>
        <Naam>DE SMET ANNA</Naam>
        <Adres>GENTSESTEENWEG 12, 1080 BRUSSEL</Adres>
        <BezoldigingCent>4080000</BezoldigingCent>
        <VoordeelAutoCent>240000</VoordeelAutoCent>
        <BedrijfsvoorheffingCent>1224000</BedrijfsvoorheffingCent>
      </Fiche28110>
      <Fiche28150>
        <VolgNr>2</VolgNr>
        <KboNr>0498765432</KboNr>
        <Naam>CONSULT AND PARTNERS BV</Naam>
        <ErelonenCent>1500000</ErelonenCent>
        <KostenCent>50000</KostenCent>
        <TotaalCent>1550000</TotaalCent>
      </Fiche28150>
      <Controletotalen>
        <AantalFiches>2</AantalFiches>
        <TotaalBedragCent>5870000</TotaalBedragCent>
      </Controletotalen>
    </Aangifte>
  </Verzending>
</Verzendingen>
```

Amounts are integer **cents**; the `&` in the beneficiary name was normalised to `AND` to keep the XML well-formed (BOW's character rules are stricter still — apply its transliteration). Element names here are schematic of the BOW structure; generate against the current year's schema and zone catalogue. Control totals are recomputed from the fiches.

---

## Document structure

```
Verzendingen (shipment)
└── Verzending          (sender, income year, shipment type)
    └── Aangifte        (declarer)
        ├── Fiche 281.10 ...   (per employee: identity + remuneration/withholding zones)
        ├── Fiche 281.50 ...   (per beneficiary: commissions/fees/benefits/costs)
        └── Control totals     (fiche count, amount totals)
```

---

## Code tables

### Fiche types (headline): `281.10` wages · `281.20` directors · `281.30` … · `281.50` fees/commissions
### 281.50 nature buckets: commissions · honoraires/erelonen (fees) · avantages (benefits) · frais (reimbursed costs) — one fiche per beneficiary, buckets summed separately
### Key reconciliations: 281.10 ↔ DmfA (4 quarters) and ↔ précompte payments; 281.50 ↔ ledger fee accounts

---

## Calculation rules

- One fiche per beneficiary per type per year; multiple payments aggregate into the nature buckets.
- Fiche total = Σ its buckets; declarer control totals = Σ fiches (count and cents) — recompute both.
- 281.10 taxable pay = gross − personal NSSO contributions (13.07%) ± the zone-specific items; précompte zone = actual withholding, not a recomputed theoretical value.
- 281.50 threshold and the invoice/VAT exemption applied per current rules; when in doubt whether a payment needs a fiche, **ask** — the deduction is at stake.

---

## Validation checklist

- [ ] Every employee has a 281.10; every qualifying fee beneficiary a 281.50 (threshold/exemption checked)
- [ ] Identifiers valid (NISS/KBO); names/addresses per BOW character rules
- [ ] Zones mapped against the current income year's catalogue; amounts in integer cents
- [ ] 281.10 totals reconcile to DmfA wage bases and précompte payments; 281.50 to the ledger
- [ ] Control totals recomputed; XML passes the BOW validation module
- [ ] Filed by the fiche type's deadline (281.10 end-Feb; 281.50 end-June — verify)

---

*Last updated: 2026-07-04 — verify the BOW schema, zone numbering, thresholds, and deadlines against the current FPS Finance Belcotax documentation.*
