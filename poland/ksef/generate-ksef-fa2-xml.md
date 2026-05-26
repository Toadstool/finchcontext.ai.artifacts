# Generate KSeF FA(2) Invoice XML

## Skill: Convert invoice data into a valid KSeF FA(2) structured-invoice XML

**Region:** Poland (Polska)
**Category:** KSeF — Krajowy System e-Faktur
**Does:** Takes ordinary invoice data (parties, line items, VAT) and produces the FA(2) XML document that can be sent to KSeF.
**Schema version:** FA(2), `wersjaSchemy="1-0E"`

> Always validate the final XML against the official FA(2) XSD before sending. Field codes, the schema version, and the VAT-summary suffix mapping change between revisions — confirm against the current Ministerstwo Finansów publication.

---

## Input data required

| Input | Used for |
|---|---|
| Seller NIP, legal name, address | `Podmiot1` |
| Buyer NIP, legal name, address | `Podmiot2` |
| Invoice number, issue date, (sale date if different) | `Fa` header |
| Currency | `KodWaluty` |
| Line items: description, unit, quantity, net unit price, VAT rate | `FaWiersz` |
| Payment method and due date | `Platnosc` |

---

## Namespaces

| Prefix | URI |
|---|---|
| default | `http://crd.gov.pl/wzor/2023/06/29/12648/` |
| `xsi` | `http://www.w3.org/2001/XMLSchema-instance` |

Root element `<Faktura>` carries `xsi:schemaLocation` pointing at the published XSD (`fa_2-1-0e.xsd`).

---

## Document structure to emit

```
Faktura
├── Naglowek          (header)
├── Podmiot1          (seller)
├── Podmiot2          (buyer)
└── Fa                (invoice body)
    ├── FaWiersz ...  (one per line item)
    ├── P_13_x / P_14_x   (VAT totals per rate)
    ├── P_15          (gross total payable)
    ├── Adnotacje     (mandatory markers)
    └── Platnosc      (payment)
```

### Naglowek (header)

| Element | Value | Notes |
|---|---|---|
| `KodFormularza` | `FA` | attributes: `kodSystemowy="FA (2)"`, `wersjaSchemy="1-0E"` |
| `WariantFormularza` | `2` | |
| `DataWytworzeniaFa` | ISO datetime | moment XML generated, e.g. `2024-01-15T10:30:00` |
| `SystemInfo` | free text | name of issuing system |

### Podmiot1 / Podmiot2 (seller / buyer)

| Element | Notes |
|---|---|
| `DaneIdentyfikacyjne > NIP` | digits only — strip spaces and dashes |
| `DaneIdentyfikacyjne > Nazwa` | legal name |
| `Adres > KodKraju` | ISO country code, e.g. `PL` |
| `Adres > AdresL1` | street + building/unit number |
| `Adres > AdresL2` | postal code + city |
| `Rola` | `Sprzedawca` in Podmiot1, `Nabywca` in Podmiot2 |

### Fa — top-level fields

| Element | Meaning |
|---|---|
| `KodWaluty` | currency code, e.g. `PLN` |
| `P_1` | issue date |
| `P_1M` | sale date — include only when it differs from issue date |
| `P_2` | invoice number (must be unique; never reuse) |
| `RodzajFaktury` | invoice type — see table |
| `P_15` | total amount payable (gross) |
| `Uwagi` | free-text notes (optional) |

### FaWiersz (line item)

| Element | Meaning |
|---|---|
| `NrWierszaFa` | line number (from 1, sequential) |
| `UU_ID` | unique line identifier |
| `P_6A` | PKWiU classification (optional) |
| `P_7` | item name / description |
| `P_7_Gtu` | GTU code `GTU_01`..`GTU_13` (optional) |
| `P_8A` | unit of measure (`szt`, `godz`, `kg`, `usługa`, …) |
| `P_8B` | quantity |
| `P_9A` | net unit price |
| `P_11` | line net value = quantity × net unit price |
| `P_12` | VAT rate code — see table |

### Adnotacje (mandatory markers)

The `Adnotacje` element must be present. Each marker takes `1` (applies) or `2` (does not apply). For an ordinary VAT invoice with no special procedures, set all to `2`:
`P_16`, `P_17`, `P_18`, `P_18A`, `P_19`, `P_22`, `P_23`, `P_PMarzy`.

### Platnosc (payment)

| Element | Meaning |
|---|---|
| `FormaPlatnosci` | payment method code — see table |
| `TerminPlatnosci` | payment due date |

---

## Code tables

### Invoice type (`RodzajFaktury`)

| Code | Meaning |
|---|---|
| `VAT` | standard VAT invoice |
| `KOR` | correcting invoice |
| `ZAL` | advance-payment invoice |
| `ROZ` | settlement invoice |

### Payment method (`FormaPlatnosci`)

| Code | Method |
|---|---|
| `1` | cash |
| `3` | card |
| `5` | offset/compensation |
| `6` | bank transfer |

### VAT rate (`P_12`) and VAT-summary suffix (`P_13_x` / `P_14_x`)

`P_13_x` holds the net total and `P_14_x` the VAT total for a rate. The suffix `x` groups amounts by rate. Confirm the suffix↔rate mapping against the current XSD before relying on it.

| `P_12` value | Meaning | Summary suffix |
|---|---|---|
| `23` | 23% standard | `_1` |
| `8` | 8% reduced | `_2` |
| `5` | 5% reduced | `_3` |
| `0` | 0% | `_4` |
| `oo` | reverse charge | `_5` |
| `zw` | exempt | `_6` |
| `np` | not subject to VAT | `_7` |

---

## Calculation rules

- **Line net value (`P_11`)** = quantity × net unit price, rounded to 2 decimals.
- **Line VAT** = line net value × rate, rounded to 2 decimals. For `zw`, `np`, `oo` the VAT amount is `0.00`.
- **VAT summary** — sum net and VAT per rate into the matching `P_13_x` / `P_14_x`. Emit `P_14_x` only when that rate's VAT total is greater than zero.
- **Total payable (`P_15`)** = net total + VAT total, rounded to 2 decimals.
- Format every monetary value with exactly two decimal places.

---

## Worked example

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
      <P_7>Usługi programistyczne</P_7>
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

## Validation checklist

- [ ] Root namespace and `xsi:schemaLocation` set to the FA(2) schema in use
- [ ] Header `wersjaSchemy` and `DataWytworzeniaFa` match the current schema and generation moment
- [ ] Both parties have digits-only NIP, name, country code, and address lines
- [ ] Each `FaWiersz` has a sequential `NrWierszaFa`, unit, quantity, net unit price, computed `P_11`, and valid `P_12`
- [ ] `P_13_x` / `P_14_x` totals reconcile with the per-rate sum of lines
- [ ] `P_15` equals net total + VAT total
- [ ] `Adnotacje` present with all required markers
- [ ] Validated against the official FA(2) XSD before sending

---

*Last updated: 2026-05-26 — verify all field codes, schema version, and VAT-summary suffix mapping against the current Ministerstwo Finansów FA(2) XSD.*
