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
| [ksef](poland/ksef/) | [ksef-integration-guide](poland/ksef/ksef-integration-guide.md) | Integration with Poland's national e-invoicing platform (Krajowy System e-Faktur) — authorization, FA(2) XML schema, API usage, and compliance checklist |
| [ksef](poland/ksef/) | [fa2-xml-reference](poland/ksef/fa2-xml-reference.md) | Field-level reference for the KSeF FA(2) structured-invoice XML — element structure, code tables (VAT, payment, invoice type), amount-calculation rules, and a worked example |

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

## Adding New Skills

1. Create or reuse a region folder: `<region>/`
2. Create or reuse a category folder: `<region>/<category>/`
3. Add a skill file named after the skill: `<region>/<category>/<skill-name>.md`
4. Add a row to the relevant region table in this index

---

*Last updated: 2026-05-25*
