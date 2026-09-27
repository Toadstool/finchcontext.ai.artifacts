# Convert an Invoice into KSeF FA(3) XML

## Skill: Convert a source invoice (PDF, CSV, or JSON) into upload-ready KSeF 2.0 FA(3) XML

**Region:** Poland (Polska)
**Category:** KSeF 2.0 — Krajowy System e-Faktur
**Does:** Reads a source invoice — a PDF, a CSV/JSON export, or pasted text — extracts the invoice data, and emits a valid **FA(3)** XML document ready to send to KSeF 2.0, the schema in force as the mandatory-KSeF phase-in runs through 2026.
**Schema version:** FA(3), `WariantFormularza=3`

> **Which schema?** During the 2026 phase-in both FA(2) and FA(3) circulate: FA(3) is the KSeF 2.0 schema that accompanies the mandatory rollout (large taxpayers first, then all VAT taxpayers, with the smallest issuers joining last). If the counterparty/system still expects FA(2), use the companion skill `generate-ksef-fa2-xml.md`. Always validate the emitted XML against the **current** FA(3) XSD published by Ministerstwo Finansów on ePUAP CRD (`crd.gov.pl`) — the namespace URI, `kodSystemowy`, and `wersjaSchemy` are frozen per publication and must be copied from it, and the phase-in dates should be confirmed before advising on obligation.

---

## What changed from FA(2) — read first

FA(3) keeps the FA(2) core (`Naglowek` → `Podmiot1/2` → `Fa` with `FaWiersz` lines, `P_13_x`/`P_14_x` per-rate totals, `Adnotacje`, `Platnosc`), so the FA(2) mapping discipline carries over. The headline FA(3) differences to apply:

| Area | FA(3) change |
|---|---|
| Header | `WariantFormularza` = `3`; `kodSystemowy="FA (3)"`; new schema namespace/`wersjaSchemy` from the current XSD |
| Attachment | New structured **`Zalacznik`** node — an optional attachment block for extended line/settlement data agreed with the buyer (replaces ad-hoc PDFs); requires prior notification to the tax office to use |
| VAT groups & JST | Extended party roles for VAT-group members and local-government units (`Podmiot2` subunit identification, share of a JST) |
| Payments | `TerminPlatnosci` may repeat and partial-payment description fields are extended |
| Sizes & counts | Larger limits (e.g. more `FaWiersz` rows) and clarified optionality on several `Fa` fields |

If the source invoice needs none of the new blocks, a valid FA(3) file differs from FA(2) mainly in the header and namespace.

---

## Conversion procedure

1. **Read the source.**
   - **PDF** → extract the text layer (e.g. `pdftotext -layout invoice.pdf -`); OCR scans first. Read tables column-by-column so line items stay aligned.
   - **CSV / JSON** → parse directly.
   - **Pasted text** → work from it as-is.
2. **Extract these fields:** seller NIP/name/address, buyer NIP/name/address, invoice number, issue date, sale date (if shown), currency, every line (description, unit, quantity, net unit price, VAT rate), payment method, due date, and — new for FA(3) — whether the parties agreed a structured attachment (`Zalacznik`) and whether either party acts as a VAT-group member. If a required field is missing or ambiguous, **stop and ask** rather than guessing.
3. **Normalize:**
   - NIP → digits only (strip spaces, dashes, `PL` prefix).
   - Dates → ISO `YYYY-MM-DD`.
   - Amounts → 2-decimal numbers (`1 234,56` → `1234.56`).
   - Map each line's VAT rate to a `P_12` code; map the payment method to a `FormaPlatnosci` code.
4. **Compute** line nets, per-rate VAT totals, and the gross total (see *Calculation rules*); recompute — never copy a printed total.
5. **Emit the XML** per *Document structure*, using the worked example as the template. Header: `WariantFormularza=3`, `kodSystemowy="FA (3)"`, `DataWytworzeniaFa` = generation timestamp.
6. **Validate** against the current FA(3) XSD and run the checklist.

---

## Source → FA(3) field map

| From the source invoice | → FA(3) element |
|---|---|
| Seller tax ID | `Podmiot1/DaneIdentyfikacyjne/NIP` |
| Seller name | `Podmiot1/DaneIdentyfikacyjne/Nazwa` |
| Seller street / postcode+city | `Podmiot1/Adres/AdresL1` / `AdresL2` |
| Buyer tax ID / name / address | `Podmiot2/…` (same shape) |
| Invoice number | `Fa/P_2` |
| Issue date | `Fa/P_1` |
| Sale/delivery date (if different) | `Fa/P_1M` |
| Currency | `Fa/KodWaluty` |
| Line description | `FaWiersz/P_7` |
| Line unit / quantity / net unit price | `FaWiersz/P_8A` / `P_8B` / `P_9A` |
| Line VAT rate | `FaWiersz/P_12` (code) |
| (computed) line net | `FaWiersz/P_11` |
| (computed) per-rate net / VAT | `Fa/P_13_x` / `P_14_x` |
| (computed) gross total | `Fa/P_15` |
| Payment method / due date | `Platnosc/FormaPlatnosci` / `TerminPlatnosci` |
| Agreed structured attachment | `Zalacznik/…` (only if agreed and notified) |

---

## Worked example (end-to-end)

### Input — text extracted from a PDF invoice

```
FAKTURA VAT  nr FV/104/2026
Data wystawienia: 10.02.2026

Sprzedawca: Acme Sp. z o.o., NIP 123-456-78-83
            ul. Programistyczna 42, 00-001 Warszawa
Nabywca:    Client Sp. z o.o., NIP 987-654-32-10
            ul. Biznesowa 7, 30-001 Kraków

Lp  Nazwa                    J.m.  Ilość  Cena netto   VAT   Wartość netto
1   Usługi programistyczne   godz   40    250,00 zł    23%   10 000,00 zł
2   Licencja roczna          szt     1    2 000,00 zł  23%    2 000,00 zł

Razem netto: 12 000,00 zł   VAT 23%: 2 760,00 zł   Do zapłaty: 14 760,00 zł
Forma płatności: przelew      Termin: 24.02.2026
```

### After extraction + normalization (intermediate)

```json
{
  "seller": {"nip": "1234567883", "name": "Acme Sp. z o.o.",
             "addrL1": "ul. Programistyczna 42", "addrL2": "00-001 Warszawa"},
  "buyer":  {"nip": "9876543210", "name": "Client Sp. z o.o.",
             "addrL1": "ul. Biznesowa 7", "addrL2": "30-001 Kraków"},
  "number": "FV/104/2026", "issueDate": "2026-02-10", "currency": "PLN",
  "lines": [
    {"desc": "Usługi programistyczne", "unit": "godz", "qty": "40.00", "netUnit": "250.00", "vat": "23"},
    {"desc": "Licencja roczna", "unit": "szt", "qty": "1.00", "netUnit": "2000.00", "vat": "23"}
  ],
  "payment": {"method": "6", "due": "2026-02-24"}
}
```

### Output — FA(3) XML to upload

```xml
<?xml version='1.0' encoding='UTF-8'?>
<Faktura xmlns="http://crd.gov.pl/wzor/2025/06/25/13775/"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <Naglowek>
    <KodFormularza kodSystemowy="FA (3)" wersjaSchemy="1-0E">FA</KodFormularza>
    <WariantFormularza>3</WariantFormularza>
    <DataWytworzeniaFa>2026-02-10T09:30:00</DataWytworzeniaFa>
    <SystemInfo>Example</SystemInfo>
  </Naglowek>
  <Podmiot1>
    <DaneIdentyfikacyjne><NIP>1234567883</NIP><Nazwa>Acme Sp. z o.o.</Nazwa></DaneIdentyfikacyjne>
    <Adres><KodKraju>PL</KodKraju><AdresL1>ul. Programistyczna 42</AdresL1><AdresL2>00-001 Warszawa</AdresL2></Adres>
  </Podmiot1>
  <Podmiot2>
    <DaneIdentyfikacyjne><NIP>9876543210</NIP><Nazwa>Client Sp. z o.o.</Nazwa></DaneIdentyfikacyjne>
    <Adres><KodKraju>PL</KodKraju><AdresL1>ul. Biznesowa 7</AdresL1><AdresL2>30-001 Kraków</AdresL2></Adres>
  </Podmiot2>
  <Fa>
    <KodWaluty>PLN</KodWaluty>
    <P_1>2026-02-10</P_1>
    <P_2>FV/104/2026</P_2>
    <RodzajFaktury>VAT</RodzajFaktury>
    <FaWiersz>
      <NrWierszaFa>1</NrWierszaFa>
      <P_7>Usługi programistyczne</P_7>
      <P_8A>godz</P_8A>
      <P_8B>40.00</P_8B>
      <P_9A>250.00</P_9A>
      <P_11>10000.00</P_11>
      <P_12>23</P_12>
    </FaWiersz>
    <FaWiersz>
      <NrWierszaFa>2</NrWierszaFa>
      <P_7>Licencja roczna</P_7>
      <P_8A>szt</P_8A>
      <P_8B>1.00</P_8B>
      <P_9A>2000.00</P_9A>
      <P_11>2000.00</P_11>
      <P_12>23</P_12>
    </FaWiersz>
    <P_13_1>12000.00</P_13_1>
    <P_14_1>2760.00</P_14_1>
    <P_15>14760.00</P_15>
    <Adnotacje>
      <P_16>2</P_16><P_17>2</P_17><P_18>2</P_18><P_18A>2</P_18A>
      <Zwolnienie><P_19N>1</P_19N></Zwolnienie>
      <NoweSrodkiTransportu><P_22N>1</P_22N></NoweSrodkiTransportu>
      <P_23>2</P_23>
      <PMarzy><P_PMarzyN>1</P_PMarzyN></PMarzy>
    </Adnotacje>
    <Platnosc>
      <FormaPlatnosci>6</FormaPlatnosci>
      <TerminPlatnosci>2026-02-24</TerminPlatnosci>
    </Platnosc>
  </Fa>
</Faktura>
```

Normalisations shown: `123-456-78-83` → `1234567883`; `10.02.2026` → `2026-02-10`; `2 000,00 zł` → `2000.00`; `przelew` → `FormaPlatnosci 6`; the printed `Do zapłaty 14 760,00` was **recomputed** as `P_15` before being trusted. The namespace URI above is illustrative of the CRD pattern — copy the exact URI and `wersjaSchemy` from the current published FA(3) XSD.

---

## Document structure

```
Faktura                       (FA(3) namespace from the current CRD publication)
├── Naglowek                  (KodFormularza FA / kodSystemowy "FA (3)" / WariantFormularza 3)
├── Podmiot1                  (seller)
├── Podmiot2                  (buyer; VAT-group / JST subunit fields when applicable)
├── Fa
│   ├── FaWiersz ...          (one per line item)
│   ├── P_13_x / P_14_x       (per-rate net / VAT totals)
│   ├── P_15                  (gross total payable)
│   ├── Adnotacje             (mandatory markers — 1 applies / 2 does not)
│   └── Platnosc              (payment)
└── Zalacznik                 (optional structured attachment — only if agreed + notified)
```

---

## Code tables

### VAT rate (`P_12`) and VAT-summary suffix (`P_13_x` net / `P_14_x` VAT)

| `P_12` | Meaning | Summary fields (net / VAT) |
|---|---|---|
| `23` | 23% standard rate | `P_13_1` / `P_14_1` |
| `8` | 8% first reduced rate | `P_13_2` / `P_14_2` |
| `5` | 5% second reduced rate | `P_13_3` / `P_14_3` |
| `4` | flat-rate taxi scheme (ryczałt dla taksówek) | `P_13_4` / `P_14_4` |
| `0` | 0% — domestic supply (not WDT, not export) | `P_13_6_1` (net only) |
| `0` | 0% — intra-Community supply of goods (WDT) | `P_13_6_2` (net only) |
| `0` | 0% — export of goods | `P_13_6_3` (net only) |
| `zw` | exempt | `P_13_7` (net only) |
| `np` | not taxable in Poland (supply outside the country) | `P_13_8` (net only); services under art. 100 ust. 1 pkt 4 → `P_13_9` |
| `oo` | domestic reverse charge — the buyer accounts for the VAT | `P_13_10` (net only) |

OSS sales (special procedure, dział XII rozdział 6a) go to `P_13_5` / `P_14_5`, and margin-scheme sales (art. 119–120) to `P_13_11`. The summary fields follow the nature of the supply, not the rate code alone: a `0` line lands in `P_13_6_1`, `P_13_6_2` or `P_13_6_3` depending on whether it is a domestic supply, a WDT or an export.

FA(3) keeps these summary fields but splits the ambiguous rate codes in `P_12` itself — `0 KR` (domestic), `0 WDT` and `0 EX` instead of a bare `0`, and `np I` / `np II` for the `P_13_8` and `P_13_9` cases. Confirm the exact enumeration against the current FA(3) XSD before emitting them.

### Invoice type (`RodzajFaktury`): `VAT` standard · `KOR` correcting · `ZAL` advance · `ROZ` settlement
### Payment method (`FormaPlatnosci`): `1` cash · `3` card · `5` offset · `6` transfer

---

## Calculation rules

- **Line net (`P_11`)** = quantity × net unit price, rounded to 2 decimals.
- **Line VAT** = line net × rate, rounded to 2 decimals; `zw`/`np`/`oo` → `0.00`.
- **Per-rate summary** — sum net and VAT per rate into `P_13_x` / `P_14_x`; emit `P_14_x` only when that rate's VAT > 0.
- **Gross total (`P_15`)** = net total + VAT total, rounded to 2 decimals.
- Recompute every total from lines; flag any mismatch with the source.

---

## Validation checklist

- [ ] Confirmed FA(3) (not FA(2)) is the schema the recipient/KSeF environment expects for this filing date
- [ ] All required fields extracted; asked about anything missing/ambiguous
- [ ] NIPs digits-only; dates ISO; amounts 2-decimal; VAT rates and payment method mapped to codes
- [ ] Header carries `WariantFormularza=3`, `kodSystemowy="FA (3)"`, and the namespace/`wersjaSchemy` copied from the current XSD
- [ ] Each `FaWiersz` sequentially numbered with unit, quantity, unit price, computed `P_11`, valid `P_12`
- [ ] `P_13_x`/`P_14_x` reconcile with per-line sums; `P_15` = net + VAT; discrepancies with the source flagged
- [ ] `Zalacznik` emitted only if the parties agreed it and the tax-office notification was made
- [ ] Validated against the official FA(3) XSD before sending

---

*Last updated: 2026-09-27 — verify the FA(3) namespace URI, `wersjaSchemy`, field codes, and the KSeF 2.0 mandatory phase-in dates against the current Ministerstwo Finansów publication.*
