# Skills Repository Index

Regional library of **actionable** regulatory/finance skills, organized by geography and topic category. Each skill *does something* — it converts ordinary invoice or return data into the exact structured format (XML/JSON) the local tax authority or e-invoicing system expects.

---

## Structure

```
<region>/
  <category>/
    <skill-name>.md
```

Each `.md` file is a self-contained conversion recipe: the input data required, target namespaces/identifiers, field-level mapping, code tables, calculation rules, a complete worked example, and a validation checklist.

---

## Regions and Skills

### Poland

| Category | Skill | Description |
|---|---|---|
| [ksef](poland/ksef/) | [generate-ksef-fa2-xml](poland/ksef/generate-ksef-fa2-xml.md) | Convert a source invoice (PDF/CSV/JSON) into upload-ready KSeF FA(2) XML — extraction (incl. PDF), normalization, source→FA(2) mapping, total recomputation, and an end-to-end PDF-in/XML-out example |

---

### United States

| Category | Skill | Description |
|---|---|---|
| [information-returns](us/information-returns/) | [build-1099-iris-csv](us/information-returns/build-1099-iris-csv.md) | Convert payee payment data into an IRIS-ready 1099 e-file — Taxpayer Portal CSV or A2A XML, field mapping, the 10-return threshold, deadlines, and a worked 1099-NEC example |
| [payroll](us/payroll/) | [build-w2-efw2](us/payroll/build-w2-efw2.md) | Convert annual payroll data into the SSA EFW2 512-byte fixed-width file (Publication 42-007) for Business Services Online — record sequence, W-2 box mapping, and reconciliation rules |
| [foia](us/foia/) | [foia-request-guide](us/foia/foia-request-guide.md) | Filing and managing federal FOIA requests — agency identification, request drafting, fee waivers, exemptions, appeals, and litigation |

---

### Czech Republic

| Category | Skill | Description |
|---|---|---|
| [einvoicing](czech/einvoicing/) | [generate-isdoc-xml](czech/einvoicing/generate-isdoc-xml.md) | Convert invoice data into a valid Czech ISDOC 6.0.1 invoice XML — party/line/tax mapping, IČO/DIČ handling, calculation rules, and a worked example |

---

### Slovakia

| Category | Skill | Description |
|---|---|---|
| [einvoicing](slovakia/einvoicing/) | [generate-en16931-ubl-xml](slovakia/einvoicing/generate-en16931-ubl-xml.md) | Convert invoice data into an EN 16931 UBL 2.1 invoice (Peppol BIS Billing 3.0) for IS EFA / Peppol — identifiers, party/line/tax mapping, calculation rules, and a worked example |

---

### United Kingdom

| Category | Skill | Description |
|---|---|---|
| [mtd](uk/mtd/) | [build-mtd-vat-return-json](uk/mtd/build-mtd-vat-return-json.md) | Convert the nine VAT-return box figures into the JSON body for HMRC's MTD VAT API — field mapping, computed boxes, decimal rules, periodKey/finalised handling, and a worked example |

---

### Germany

| Category | Skill | Description |
|---|---|---|
| [einvoicing](germany/einvoicing/) | [generate-xrechnung-xml](germany/einvoicing/generate-xrechnung-xml.md) | Convert invoice data into an EN 16931 XRechnung (UN/CEFACT CII) XML — BT-mapped fields, VAT category codes, totals rules, and a worked example ready for KoSIT validation |

---

### France

| Category | Skill | Description |
|---|---|---|
| [einvoicing](france/einvoicing/) | [generate-facturx-xml](france/einvoicing/generate-facturx-xml.md) | Convert invoice data into the Factur-X (UN/CEFACT CII) XML payload — profile identifiers, SIREN/SIRET and VAT mapping, totals rules, and a worked example ready for EN 16931 validation and PDP routing |

---

### Japan

| Category | Skill | Description |
|---|---|---|
| [qualified-invoice](japan/qualified-invoice/) | [generate-jp-pint-invoice-xml](japan/qualified-invoice/generate-jp-pint-invoice-xml.md) | Convert invoice data into a JP PINT (Peppol/UBL) qualified-invoice XML — registration number (T+13), 10%/8% per-rate subtotals, zero-decimal JPY rules, and a worked example |

---

### United Arab Emirates

| Category | Skill | Description |
|---|---|---|
| [einvoicing](uae/einvoicing/) | [generate-pint-ae-invoice-xml](uae/einvoicing/generate-pint-ae-invoice-xml.md) | Convert invoice data into a PINT AE (Peppol/UBL) invoice XML for the 5-corner (DCTCE) model — TRN handling, VAT category codes, calculation rules, and a worked example |

---

### Hungary

| Category | Skill | Description |
|---|---|---|
| [online-szamla](hungary/online-szamla/) | [build-nav-online-invoice-xml](hungary/online-szamla/build-nav-online-invoice-xml.md) | Convert invoice data into the NAV Online Invoice 3.0 invoiceData XML — tax-number splitting, line/summary mapping, decimal-fraction VAT rates, and a worked example ready to base64-encode and report |

---

### India

| Category | Skill | Description |
|---|---|---|
| [gst-einvoice](india/gst-einvoice/) | [build-gst-einvoice-json](india/gst-einvoice/build-gst-einvoice-json.md) | Convert a source invoice into an IRP-ready GST e-invoice JSON (NIC schema INV-01 v1.1) — transaction/document/party/item/value mapping, intra- vs inter-state CGST/SGST/IGST rules, the ₹5 crore threshold and 30-day reporting limit, and a worked B2B example that yields an IRN and signed QR |

---

## Adding New Skills

1. Create or reuse a region folder: `<region>/`
2. Create or reuse a category folder: `<region>/<category>/`
3. Add a skill file named after the skill: `<region>/<category>/<skill-name>.md`
4. Add a row to the relevant region table in this index

---

*Last updated: 2026-05-27*
