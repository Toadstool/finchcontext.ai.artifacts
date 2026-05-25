# Skills Repository Index

Regional knowledge base of business skills, organized by geography and topic category.

---

## Structure

```
<region>/
  <category>/
    <skill-name>.md
```

Each `.md` file contains the full definition of one skill: context, step-by-step guidance, common issues, and a compliance or action checklist.

---

## Regions and Skills

### Poland

| Category | Skill | Description |
|---|---|---|
| [ksef](poland/ksef/) | [ksef-integration-guide](poland/ksef/ksef-integration-guide.md) | Integracja z ogólnopolską platformą e-fakturowania (Krajowy System e-Faktur) — autoryzacja, schemat XML FA(2), korzystanie z API oraz lista kontrolna zgodności |
| [ksef](poland/ksef/) | [fa2-xml-reference](poland/ksef/fa2-xml-reference.md) | Dokumentacja na poziomie pól dla XML faktury ustrukturyzowanej KSeF FA(2) — struktura elementów, tabele kodów (VAT, płatność, rodzaj faktury), zasady obliczania kwot oraz gotowy przykład |

---

### United States

| Category | Skill | Description |
|---|---|---|
| [foia](us/foia/) | [foia-request-guide](us/foia/foia-request-guide.md) | Filing and managing federal FOIA requests — agency identification, request drafting, fee waivers, exemptions, appeals, and litigation |

---

### Czech Republic

| Category | Skill | Description |
|---|---|---|
| [einvoicing](czech/einvoicing/) | [einvoicing-b2b-guide](czech/einvoicing/einvoicing-b2b-guide.md) | B2B and B2G e-invoicing obligations in the Czech Republic — ISDOC, PEPPOL, EN 16931, and preparation for the EU ViDA mandate |

---

### Slovakia

| Category | Skill | Description |
|---|---|---|
| [einvoicing](slovakia/einvoicing/) | [einvoicing-b2b-guide](slovakia/einvoicing/einvoicing-b2b-guide.md) | B2B and B2G e-invoicing in Slovakia — IS EVO platform, PEPPOL network integration, and preparation for future mandatory B2B e-invoicing |

---

### United Kingdom

| Category | Skill | Description |
|---|---|---|
| [mtd](uk/mtd/) | [making-tax-digital-vat-guide](uk/mtd/making-tax-digital-vat-guide.md) | Complying with HMRC Making Tax Digital (MTD) for VAT — digital record keeping, MTD-compatible software, digital links, VAT return submission via API, and penalties |

---

### Germany

| Category | Skill | Description |
|---|---|---|
| [einvoicing](germany/einvoicing/) | [einvoicing-b2b-guide](germany/einvoicing/einvoicing-b2b-guide.md) | Mandatory B2B e-invoicing in Germany — the phased rollout from 2025, EN 16931 formats (XRechnung and ZUGFeRD), receiving obligations, and system preparation |

---

### France

| Category | Skill | Description |
|---|---|---|
| [einvoicing](france/einvoicing/) | [einvoicing-b2b-guide](france/einvoicing/einvoicing-b2b-guide.md) | France's mandatory e-invoicing and e-reporting reform — the 2026–2027 rollout, Partner Dematerialisation Platforms (PDP), Factur-X, and e-reporting |

---

### Japan

| Category | Skill | Description |
|---|---|---|
| [qualified-invoice](japan/qualified-invoice/) | [qualified-invoice-system-guide](japan/qualified-invoice/qualified-invoice-system-guide.md) | Japan's Qualified Invoice System (インボイス制度) for consumption tax — issuer registration, mandatory invoice fields, input tax credit rules, and JP PINT / Peppol |

---

### United Arab Emirates

| Category | Skill | Description |
|---|---|---|
| [einvoicing](uae/einvoicing/) | [einvoicing-guide](uae/einvoicing/einvoicing-guide.md) | The UAE's e-invoicing programme — the Peppol-based 5-corner (DCTCE) model, Accredited Service Providers, PINT AE format, and the phased rollout |

---

### Hungary

| Category | Skill | Description |
|---|---|---|
| [online-szamla](hungary/online-szamla/) | [online-invoice-reporting-guide](hungary/online-szamla/online-invoice-reporting-guide.md) | Hungary's mandatory real-time invoice data reporting to NAV via Online Számla — registration, the XML schema, technical user setup, deadlines, and penalties |

---

## Adding New Skills

1. Create or reuse a region folder: `<region>/`
2. Create or reuse a category folder: `<region>/<category>/`
3. Add a skill file named after the skill: `<region>/<category>/<skill-name>.md`
4. Add a row to the relevant region table in this index

---

*Last updated: 2026-05-25*
