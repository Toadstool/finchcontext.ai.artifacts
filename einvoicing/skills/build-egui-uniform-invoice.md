# Build a Taiwan eGUI Uniform Invoice (MIG 4.0)

## Skill: Convert invoice data into a Taiwan electronic Government Uniform Invoice (eGUI / 電子發票) XML

**Region:** Taiwan (臺灣)
**Category:** E-invoicing — electronic Government Uniform Invoice (統一發票) via the MOF e-Invoice Platform
**Does:** Takes invoice data and produces an **eGUI** MIG XML message — B2B (`C0401` Invoice) or B2C — with the seller/buyer 統一編號 (BAN), invoice track/number, line items, 5% business tax and the totals required for upload to the **Ministry of Finance e-Invoice Integrated Service Platform** (財政部電子發票整合服務平台).
**Standard:** MOF Message Implementation Guideline (MIG 4.0) electronic uniform invoice; turnover taxed at the 5% business tax (營業稅) rate.

> Taiwan's uniform invoice is **government-controlled**: numbers come from MOF-assigned **track codes** (字軌) issued bimonthly, and B2C invoices carry the consumer lottery. B2B invoices (`C0401`) must be **uploaded within 48 hours**; B2C within 7 days. Amounts are in **TWD (integers — no cents)**. Tax type drives the calculation: 1 = taxable (5%), 2 = zero-rated, 3 = exempt. Never invent a BAN or track number.

---

## When this applies

- A Taiwan business issues a **uniform invoice** for a sale and must transmit it electronically as an eGUI (mandatory for most VAT-registered businesses).
- B2B (`C0401`) — buyer has a 統一編號 (8-digit BAN); B2C — to a consumer, optionally with a carrier (載具) or donated to charity.
- Business tax is filed **bimonthly** on Form 401 by the 15th of the following odd month; the eGUI data feeds that return.
- Excluded: small businesses taxed at 1%/0.1% under the special scheme (not 5%); these still issue invoices but compute tax differently.

---

## Conversion procedure

1. **Read the source.** Accept invoice data as CSV/JSON/PDF (seller BAN, buyer BAN or carrier, date, line items with qty/unit price, tax type). OCR scanned invoices first.
2. **Pick the message type.** `C0401` for B2B; B2C invoice with carrier/lottery handling otherwise.
3. **Assign the invoice number.** Use the MOF-issued track (字軌, 2 letters) + 8 digits for the current period; never fabricate.
4. **Build line items.** Per line: description, quantity, unit price, amount, and tax type (1/2/3).
5. **Compute tax.** For tax type 1, `SalesAmount × 5%` = `TaxAmount`; `TotalAmount = SalesAmount + TaxAmount`. Decide tax-inclusive vs exclusive per the seller's convention.
6. **Emit the MIG XML.** Build the `Invoice` element with `Main` (header), `Details` (lines) and `Amount` (totals) per MIG 4.0.
7. **Validate.** Run the checklist; confirm totals and the BAN check digit.

---

## Source → MIG field map

| From the source | → MIG element | Note |
|---|---|---|
| Invoice track + number | `Main/InvoiceNumber` | 2 letters + 8 digits, MOF-assigned |
| Invoice date | `Main/InvoiceDate` | YYYY-MM-DD (or ROC era per profile) |
| Seller BAN | `Main/Seller/Identifier` | 8-digit 統一編號 |
| Buyer BAN (B2B) | `Main/Buyer/Identifier` | 8 digits; `0000000000` for B2C |
| Carrier (B2C) | `Main/CarrierType` / `CarrierId` | Mobile barcode / certificate carrier |
| Line description/qty/price | `Details/ProductItem/*` | One per line |
| Tax type | `Amount/TaxType` | 1 taxable / 2 zero / 3 exempt |
| Net of all lines | `Amount/SalesAmount` | Sum of taxable lines |
| 5% business tax | `Amount/TaxAmount` | SalesAmount × 0.05 |
| Grand total | `Amount/TotalAmount` | SalesAmount + TaxAmount |

---

## Code tables

### Tax type

| Code | Meaning | Rate |
|---|---|---|
| 1 | 應稅 Taxable | 5% |
| 2 | 零稅率 Zero-rated | 0% (exports) |
| 3 | 免稅 Exempt | — |

### Message / invoice type

| Type | Use |
|---|---|
| `C0401` | B2B invoice issue |
| `C0501` | B2B allowance (credit note) |
| B2C invoice | Consumer sale (carrier or printed) |

---

## Calculation rules

- **Business tax** = `SalesAmount × 5%`, rounded to whole TWD. e.g. 5% × 100,000 = 5,000.
- **TotalAmount** = SalesAmount + TaxAmount (tax-exclusive) or equals SalesAmount (tax-inclusive, with tax backed out).
- **Tax-inclusive back-out**: `SalesAmount = round(Total ÷ 1.05)`, `TaxAmount = Total − SalesAmount`.
- **All amounts are integers** — Taiwan uniform invoices carry no decimals.
- **Zero-rated (type 2)** exports carry `TaxAmount = 0` and feed a refund position in Form 401.
- **BAN check**: the 8-digit 統一編號 has a checksum; validate before issuing.

---

## Worked example (end-to-end)

A B2B sale by seller BAN **12345675** to buyer BAN **53212539**, one line, tax-exclusive:

| Line | Qty | Unit price | Amount |
|---|---|---|---|
| 顧問服務 (consulting) | 1 | 100,000 | 100,000 |

Tax = 100,000 × 5% = **5,000**; Total = **105,000**.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:GEINV:eInvoiceMessage:C0401:4.0">
  <Main>
    <InvoiceNumber>AB10000001</InvoiceNumber>
    <InvoiceDate>2026-03-15</InvoiceDate>
    <Seller><Identifier>12345675</Identifier><Name>範例股份有限公司</Name></Seller>
    <Buyer><Identifier>53212539</Identifier><Name>客戶股份有限公司</Name></Buyer>
  </Main>
  <Details>
    <ProductItem>
      <Description>顧問服務</Description>
      <Quantity>1</Quantity>
      <UnitPrice>100000</UnitPrice>
      <Amount>100000</Amount>
    </ProductItem>
  </Details>
  <Amount>
    <SalesAmount>100000</SalesAmount>
    <TaxType>1</TaxType>
    <TaxRate>0.05</TaxRate>
    <TaxAmount>5000</TaxAmount>
    <TotalAmount>105000</TotalAmount>
  </Amount>
</Invoice>
```

Normalisations shown: tax recomputed (5% × 100,000 = 5,000); TotalAmount = 105,000; amounts kept as integers; tax type 1 (taxable). The invoice number uses a MOF-assigned track.

---

## Validation checklist

- [ ] Message type matches the transaction (B2B `C0401` vs B2C); nothing invented (no fabricated BAN or track number)
- [ ] Seller/buyer 統一編號 are 8 digits and pass the checksum; B2C uses the placeholder buyer id
- [ ] Invoice number uses a valid MOF-issued track (字軌) for the current period
- [ ] Each line has description, quantity, unit price and amount; line sum = SalesAmount
- [ ] Tax type set correctly (1/2/3); 5% applied only to type 1
- [ ] TaxAmount = SalesAmount × 5%; TotalAmount = SalesAmount + TaxAmount; all integers
- [ ] B2C carrier / lottery / donation handled where applicable
- [ ] Uploaded within the platform deadline (B2B 48h, B2C 7 days); data ties to the Form 401 bimonthly return
- [ ] XML well-formed and namespaces correct

---

*Last updated: 2026-06-24 — verify the current MOF MIG version, message types, the 5% business-tax rate and e-Invoice platform upload rules against the active Ministry of Finance specification before use.*
