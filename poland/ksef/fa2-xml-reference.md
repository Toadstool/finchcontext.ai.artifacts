# KSeF FA(2) XML Reference
## Skill: Building a KSeF FA(2) Structured Invoice

---

## Skill Overview

**Name:** KSeF FA(2) XML Reference
**Region:** Poland
**Category:** KSeF (Krajowy System e-Faktur)
**Applies to:** Anyone hand-building or validating the FA(2) structured-invoice XML that KSeF requires

This is a field-level reference for the FA(2) invoice schema (version `1-0E`). Use it together with the [KSeF Integration Guide](ksef-integration-guide.md), which covers authorization, sandbox testing, and the wider workflow.

> Always validate the final XML against the official FA(2) XSD before submission. Field codes and the mandatory date/version change between schema revisions — verify against the current Ministry of Finance publication.

---

## Namespaces

| Prefix | URI |
|---|---|
| default | `http://crd.gov.pl/wzor/2023/06/29/12648/` |
| `xsi` | `http://www.w3.org/2001/XMLSchema-instance` |

The root `<Faktura>` element carries an `xsi:schemaLocation` pointing at the published XSD (`fa_2-1-0e.xsd`).

---

## Document Structure

```
Faktura
├── Naglowek          (header)
├── Podmiot1          (seller)
├── Podmiot2          (buyer)
└── Fa                (invoice body)
    ├── FaWiersz ...  (one per line item)
    ├── P_13_x / P_14_x   (VAT totals per rate)
    ├── P_15          (total amount due, gross)
    ├── Adnotacje     (mandatory flags)
    └── Platnosc      (payment)
```

### Naglowek (header)

| Element | Value | Notes |
|---|---|---|
| `KodFormularza` | `FA` | attributes: `kodSystemowy="FA (2)"`, `wersjaSchemy="1-0E"` |
| `WariantFormularza` | `2` | |
| `DataWytworzeniaFa` | ISO date-time | when the XML was produced, e.g. `2024-01-15T10:30:00` |
| `SystemInfo` | free text | name of the issuing system |

### Podmiot1 / Podmiot2 (seller / buyer)

| Element | Notes |
|---|---|
| `DaneIdentyfikacyjne > NIP` | digits only — strip spaces and dashes |
| `DaneIdentyfikacyjne > Nazwa` | legal name |
| `Adres > KodKraju` | ISO country code, e.g. `PL` |
| `Adres > AdresL1` | street + building/apartment number |
| `Adres > AdresL2` | postal code + city |
| `Rola` | `Sprzedawca` (seller) on Podmiot1, `Nabywca` (buyer) on Podmiot2 |

### Fa (invoice body) — top-level fields

| Element | Meaning |
|---|---|
| `KodWaluty` | currency code, e.g. `PLN` |
| `P_1` | issue date |
| `P_1M` | sale date — include only when it differs from the issue date |
| `P_2` | invoice number (must be unique; never reuse) |
| `RodzajFaktury` | invoice type — see table below |
| `P_15` | total amount due (gross) |
| `Uwagi` | free-text notes (optional) |

### FaWiersz (line item)

| Element | Meaning |
|---|---|
| `NrWierszaFa` | row number (1-based, sequential) |
| `UU_ID` | unique row identifier |
| `P_6A` | PKWiU classification (optional) |
| `P_7` | item name / description |
| `P_7_Gtu` | GTU code `GTU_01`..`GTU_13` (optional) |
| `P_8A` | unit of measure (`szt`, `godz`, `kg`, `usługa`, …) |
| `P_8B` | quantity |
| `P_9A` | unit net price |
| `P_11` | line net value = quantity × unit net price |
| `P_12` | VAT rate code — see table below |

### Adnotacje (mandatory flags)

`Adnotacje` must be present. Each flag is `1` (applies) or `2` (does not apply). For a plain VAT invoice with no special schemes, set all to `2`:
`P_16`, `P_17`, `P_18`, `P_18A`, `P_19`, `P_22`, `P_23`, `P_PMarzy`.

### Platnosc (payment)

| Element | Meaning |
|---|---|
| `FormaPlatnosci` | payment-method code — see table below |
| `TerminPlatnosci` | payment due date |

---

## Code Tables

### Invoice type (`RodzajFaktury`)

| Code | Meaning |
|---|---|
| `VAT` | standard VAT invoice |
| `KOR` | corrective invoice (korekta) |
| `ZAL` | advance invoice (zaliczkowa) |
| `ROZ` | settlement invoice (rozliczeniowa) |

### Payment method (`FormaPlatnosci`)

| Code | Method |
|---|---|
| `1` | cash (gotówka) |
| `3` | card (karta) |
| `5` | compensation (kompensata) |
| `6` | bank transfer (przelew) |

### VAT rate (`P_12`) and VAT-summary suffix (`P_13_x` / `P_14_x`)

`P_13_x` holds the net total and `P_14_x` the VAT total for each rate. The `x` suffix groups amounts by rate. Confirm the suffix-to-rate mapping against the current XSD before relying on it.

| `P_12` value | Meaning | Summary suffix |
|---|---|---|
| `23` | 23% standard | `_1` |
| `8` | 8% reduced | `_2` |
| `5` | 5% reduced | `_3` |
| `0` | 0% | `_4` |
| `oo` | reverse charge (odwrotne obciążenie) | `_5` |
| `zw` | exempt (zwolniony) | `_6` |
| `np` | not subject to VAT (nie podlega) | `_7` |

---

## Amount Calculation Rules

- **Line net value (`P_11`)** = quantity × unit net price, rounded to 2 decimals.
- **Line VAT** = line net value × rate, rounded to 2 decimals. For `zw`, `np`, and `oo` the VAT amount is `0.00`.
- **VAT summary** — sum net and VAT per rate into the matching `P_13_x` / `P_14_x`. Emit `P_14_x` only when the VAT total for that rate is greater than zero.
- **Total due (`P_15`)** = total net + total VAT, rounded to 2 decimals.
- Format all monetary values with exactly two decimal places.

---

## Minimal Example

```xml
<?xml version='1.0' encoding='UTF-8'?>
<Faktura xmlns="http://crd.gov.pl/wzor/2023/06/29/12648/"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://crd.gov.pl/wzor/2023/06/29/12648/ fa_2-1-0e.xsd">
  <Naglowek>
    <KodFormularza kodSystemowy="FA (2)" wersjaSchemy="1-0E">FA</KodFormularza>
    <WariantFormularza>2</WariantFormularza>
    <DataWytworzeniaFa>2024-01-15T10:30:00</DataWytworzeniaFa>
    <SystemInfo>Example</SystemInfo>
  </Naglowek>
  <Podmiot1>
    <DaneIdentyfikacyjne>
      <NIP>1234567890</NIP>
      <Nazwa>Acme Sp. z o.o.</Nazwa>
    </DaneIdentyfikacyjne>
    <Adres>
      <KodKraju>PL</KodKraju>
      <AdresL1>ul. Programistyczna 42</AdresL1>
      <AdresL2>00-001 Warszawa</AdresL2>
    </Adres>
    <Rola>Sprzedawca</Rola>
  </Podmiot1>
  <Podmiot2>
    <DaneIdentyfikacyjne>
      <NIP>0987654321</NIP>
      <Nazwa>Client Sp. z o.o.</Nazwa>
    </DaneIdentyfikacyjne>
    <Adres>
      <KodKraju>PL</KodKraju>
      <AdresL1>ul. Biznesowa 7</AdresL1>
      <AdresL2>30-001 Kraków</AdresL2>
    </Adres>
    <Rola>Nabywca</Rola>
  </Podmiot2>
  <Fa>
    <KodWaluty>PLN</KodWaluty>
    <P_1>2024-01-15</P_1>
    <P_2>FV/001/2024</P_2>
    <RodzajFaktury>VAT</RodzajFaktury>
    <FaWiersz>
      <NrWierszaFa>1</NrWierszaFa>
      <UU_ID>1</UU_ID>
      <P_7>Software development services</P_7>
      <P_8A>godz</P_8A>
      <P_8B>40.00</P_8B>
      <P_9A>250.00</P_9A>
      <P_11>10000.00</P_11>
      <P_12>23</P_12>
    </FaWiersz>
    <P_13_1>10000.00</P_13_1>
    <P_14_1>2300.00</P_14_1>
    <P_15>12300.00</P_15>
    <Adnotacje>
      <P_16>2</P_16><P_17>2</P_17><P_18>2</P_18><P_18A>2</P_18A>
      <P_19>2</P_19><P_22>2</P_22><P_23>2</P_23><P_PMarzy>2</P_PMarzy>
    </Adnotacje>
    <Platnosc>
      <FormaPlatnosci>6</FormaPlatnosci>
      <TerminPlatnosci>2024-01-29</TerminPlatnosci>
    </Platnosc>
  </Fa>
</Faktura>
```

---

## Checklist

- [ ] Root namespace and `xsi:schemaLocation` set to the FA(2) schema in use
- [ ] Header `wersjaSchemy` and `DataWytworzeniaFa` match the current schema and issue moment
- [ ] Both parties carry digits-only NIP, name, country code, and address lines
- [ ] Every `FaWiersz` has sequential `NrWierszaFa`, unit, quantity, unit net price, computed `P_11`, and a valid `P_12`
- [ ] `P_13_x` / `P_14_x` totals reconcile with the sum of the line items per rate
- [ ] `P_15` equals total net + total VAT
- [ ] `Adnotacje` present with all required flags
- [ ] Validated against the official FA(2) XSD before submission

---

*Last updated: 2026-05-25 — verify all field codes, the schema version, and the VAT-summary suffix mapping against the current Ministry of Finance FA(2) XSD.*
