# Build a Swiss QR-Bill Payment Part

## Skill: Convert invoice data into a Swiss QR-bill data record

**Region:** Switzerland
**Category:** Payments — QR-bill (QR-Rechnung, Swiss Payment Standards)
**Does:** Takes an invoice's payment details (creditor, QR-IBAN or IBAN, amount, debtor, reference) and produces the **Swiss QR Code data record** — the exact 30+ line payload the QR symbol encodes — plus the computed **QR reference with check digit** and the payment-part field layout, ready for any QR generator/print pipeline.
**Standard:** Swiss Payment Standards — Implementation Guidelines QR-bill (SIX); ISO 20022-aligned

> The AI builds and validates the data record; rendering the Swiss-cross QR symbol and the A6 payment part layout is your print step. Hard rules: a **QR-IBAN** (IID 30000–31999) **requires** a QR reference (QRR — 26 digits + recursive mod-10 check digit); a normal IBAN uses a Creditor Reference (SCOR, ISO 11649) or no reference (NON). Every QR-bill in Switzerland/Liechtenstein uses this one standard — banks reject malformed records, so the checklist is the gate.

---

## When this applies

- Every CHF/EUR invoice with a Swiss payment part — B2B and B2C, from a one-line freelancer bill to ERP batch runs.
- Rebuilding/validating the payload of a received QR-bill before paying it.
- Pairs with the MWST skills (the referenced invoices feed the VAT return) and pain.001 (paying received QR-bills).

---

## Conversion procedure

1. **Read the source.** Accept invoice data as text/JSON/CSV: creditor name + address + (QR-)IBAN, amount + currency, debtor, and the reference basis (customer/invoice number). Ask for the IBAN type if unclear.
2. **Pick the reference type** — QR-IBAN → `QRR` (build the 26+1-digit reference); plain IBAN → `SCOR` (RF-reference with ISO 11649 check) or `NON`.
3. **Compute the QR reference** — left-pad the numeric basis to 26 digits, append the **recursive mod-10** check digit.
4. **Normalize parties** — structured address type `S` (name / street / number / postal code / town / country), field lengths per the guideline, permitted character set (Latin subset).
5. **Assemble the data record** — fixed line order: header (`SPC`, version `0200`, coding `1`), creditor account + address, empty ultimate-creditor block, amount + currency, debtor address, reference block, additional information, trailer `EPD` (+ optional billing information `//S1/...`).
6. **Emit** the record and the payment-part field summary; run the checklist.

---

## Source → QR data record field map

| From the invoice | → data-record line |
|---|---|
| — fixed — | `SPC` / `0200` / `1` (header) |
| QR-IBAN or IBAN | line 4 (account) |
| Creditor name/address | lines 5–11 (type `S`, structured) |
| Ultimate creditor | lines 12–18 (empty — reserved) |
| Amount / currency | `Amount`, `Ccy` (CHF/EUR) |
| Debtor name/address | debtor block (type `S`) |
| Reference type + reference | `QRR`/`SCOR`/`NON` + reference line |
| Unstructured message | additional information |
| — fixed — | `EPD` trailer |
| Swico billing info (optional) | `//S1/10/...` line |

---

## Worked example (end-to-end)

### Input — invoice data (pasted)

```
Muster Treuhand AG, Bahnhofstrasse 7, 8001 Zürich, QR-IBAN CH44 3199 9123 0008 8901 2.
Invoice 2026-0455 to Beispiel Gastro GmbH, Seestrasse 12, 8802 Kilchberg.
Amount CHF 3,949.75. Reference basis: customer 10502, invoice 20260455.
```

### After extraction + normalization (intermediate)

```json
{
  "account": { "iban": "CH4431999123000889012", "type": "QR-IBAN", "iid": "31999", "referenceTypeRequired": "QRR" },
  "creditor": { "name": "Muster Treuhand AG", "street": "Bahnhofstrasse", "number": "7", "zip": "8001", "town": "Zürich", "country": "CH" },
  "debtor": { "name": "Beispiel Gastro GmbH", "street": "Seestrasse", "number": "12", "zip": "8802", "town": "Kilchberg", "country": "CH" },
  "amount": 3949.75,
  "currency": "CHF",
  "reference": { "type": "QRR", "basis": "10502-20260455", "padded26": "00000000000001050220260455", "checkDigit": 0, "value": "000000000000010502202604550" },
  "additionalInfo": "Rechnung 2026-0455"
}
```

### Output — Swiss QR Code data record

```
SPC
0200
1
CH4431999123000889012
S
Muster Treuhand AG
Bahnhofstrasse
7
8001
Zürich
CH







3949.75
CHF
S
Beispiel Gastro GmbH
Seestrasse
12
8802
Kilchberg
CH
QRR
000000000000010502202604550
Rechnung 2026-0455
EPD
```

*Normalisation notes:* IBAN despaced; IID `31999` ∈ 30000–31999 → QR-IBAN → reference type **QRR mandatory**; the 26-digit base `00000000000001050220260455` gets recursive **mod-10 check digit 0** (verify by recomputation — the payment fails on a wrong digit); amount uses a dot decimal, no thousands separator; the seven empty lines are the reserved ultimate-creditor block.

---

## Data-record structure

```
Header        SPC / 0200 / 1
CdtrInf       (QR-)IBAN + creditor structured address (S)
UltmtCdtr     7 empty lines (reserved)
CcyAmt        Amount + Ccy
UltmtDbtr     debtor structured address (S)
RmtInf        reference type (QRR/SCOR/NON) + reference
              additional information (unstructured, ≤140)
Trailer       EPD
Billing info  optional //S1/… (Swico syntax)
```

---

## Code tables

### Reference types

| Type | With | Format |
|---|---|---|
| `QRR` | QR-IBAN only | 26 digits + 1 recursive-mod-10 check digit |
| `SCOR` | IBAN | `RF` + 2 check digits + ≤21 alphanumeric (ISO 11649) |
| `NON` | IBAN | no reference |

### Recursive mod-10 carry table

| Carry + digit → new carry | via table `[0,9,4,6,8,2,7,1,3,5]` |
|---|---|
| check digit | `(10 − final carry) mod 10` |

---

## Calculation rules

- **QR reference check digit**: start carry 0; for each of the 26 digits, carry = table[(carry + digit) mod 10]; check digit = (10 − carry) mod 10.
- **Amount**: 0.01–999,999,999.99, dot decimal, 2 decimals, or empty for open-amount bills (notification use).
- **Field lengths**: name ≤70, street ≤70, number ≤16, zip ≤16, town ≤35; unsupported characters must be transliterated, not dropped.
- QR-IBAN ⇔ QRR and IBAN ⇔ SCOR/NON pairings are absolute.

---

## Validation checklist

- [ ] IBAN valid (ISO 13616 mod-97) and correctly classified as QR-IBAN vs IBAN
- [ ] Reference type legal for the account type; QRR/SCOR check digits recomputed
- [ ] Data record line order and the 7 reserved empty lines exact
- [ ] Addresses structured (type S), lengths and character set respected
- [ ] Amount format valid; currency CHF or EUR
- [ ] Rendered payment part follows the layout spec (Swiss cross, fonts, A6) before printing

*Last updated: 2026-09-28 — verify the current SIX Implementation Guidelines QR-bill version (data record version, Swico billing-info syntax) at six-group.com before generating at scale.*
