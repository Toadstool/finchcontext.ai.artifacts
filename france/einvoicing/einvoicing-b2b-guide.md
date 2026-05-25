# French E-Invoicing Reform Guide
## Skill: B2B E-Invoicing and E-Reporting (Facturation Électronique) in France

---

## Skill Overview

**Name:** French E-Invoicing Reform Guide
**Region:** France
**Category:** E-Invoicing
**Applies to:** VAT-registered (assujettis à la TVA) businesses established in France

---

## What This Skill Covers

France is rolling out a mandatory e-invoicing (facturation électronique) and e-reporting (e-reporting) reform for domestic B2B transactions. Invoices will flow through certified Partner Dematerialisation Platforms (Plateformes de Dématérialisation Partenaires, PDP), and transaction/payment data will be reported to the tax administration. This skill covers the architecture, timeline, formats, and preparation steps.

---

## Current Legal Status

| Phase | Effective | Obligation |
|---|---|---|
| Receiving obligation (all businesses) | From 1 September 2026 | All companies must be able to **receive** e-invoices |
| Issuing — large and mid-sized enterprises | From 1 September 2026 | Must **issue** structured e-invoices and perform e-reporting |
| Issuing — small and micro enterprises (PME/TPE) | From 1 September 2027 | Must **issue** structured e-invoices and perform e-reporting |

Dates reflect the current French Finance Law schedule; the DGFiP may adjust them, so verify before planning.

---

## Reform Architecture

The French model is a "Y" architecture built around accredited platforms:

| Element | Role |
|---|---|
| PDP (Plateforme de Dématérialisation Partenaire) | Privately operated, state-accredited platform that issues, transmits, and receives invoices and reports data to the administration |
| PPF (Portail Public de Facturation) | The public portal; its role narrowed to a directory and data-concentration hub rather than a free invoicing platform |
| Annuaire (directory) | Central registry routing each invoice to the recipient's chosen platform |

Note: the original plan for a free invoicing service via the public portal was scaled back — businesses are expected to use a PDP.

---

## E-Invoicing vs E-Reporting

| Mechanism | Scope |
|---|---|
| E-invoicing (facturation électronique) | Domestic B2B transactions between French VAT-registered businesses — invoice exchanged in structured form |
| E-reporting | Transaction data for flows **outside** mandatory e-invoicing: B2C sales, and B2B with foreign parties (export/import/intra-EU), plus payment status data |

---

## Accepted Formats

France requires structured or hybrid formats based on EN 16931:

| Format | Type |
|---|---|
| Factur-X | Hybrid PDF/A-3 with embedded XML (French-German standard) |
| UBL 2.1 | Structured XML |
| UN/CEFACT CII | Structured XML |

All three are part of the mandated "socle" (base) of interoperable formats.

---

## Preparation Steps

1. **Choose a PDP** — select an accredited Partner Dematerialisation Platform (or confirm your software vendor partners with one).
2. **Ensure receiving capability by September 2026** — every business must be able to receive, regardless of size.
3. **Map your flows** — classify transactions into e-invoicing vs e-reporting categories.
4. **Confirm format output** — ensure your system can produce Factur-X, UBL, or CII.
5. **Validate master data** — SIREN/SIRET identifiers must be accurate for directory routing.
6. **Plan e-reporting** — establish how B2C and cross-border transaction and payment data will be reported.

---

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| Invoice not routed to recipient | Recipient/issuer not correctly listed in the annuaire | Verify SIREN/SIRET registration and platform choice in the directory |
| Validation failure | Missing EN 16931 mandatory data | Check seller/buyer IDs, VAT rates, totals, and dates against the format spec |
| Cross-border flow missed | Treated as e-invoicing instead of e-reporting | Reclassify foreign B2B and B2C flows under e-reporting |
| Relying on plain PDF | Unstructured invoice | Move to Factur-X, UBL, or CII via your PDP |

---

## Compliance Checklist

- [ ] Accredited PDP selected (directly or via software vendor)
- [ ] Able to receive structured e-invoices from 1 September 2026
- [ ] Issuing capability planned for the applicable 2026/2027 date by company size
- [ ] Output supports Factur-X, UBL 2.1, or UN/CEFACT CII
- [ ] Transaction flows classified into e-invoicing vs e-reporting
- [ ] SIREN/SIRET master data verified for directory routing
- [ ] E-reporting process defined for B2C and cross-border transactions
- [ ] Invoices archived in structured form for the statutory retention period

---

## Resources

- Direction Générale des Finances Publiques (DGFiP): impots.gouv.fr
- Official e-invoicing portal information: impots.gouv.fr/professionnel/facturation-electronique
- Factur-X / FNFE-MPE: fnfe-mpe.org
- List of registered PDPs: published by the DGFiP
- EN 16931 European standard: ec.europa.eu/digital-building-blocks

---

*Last updated: 2026-05-25 — the rollout calendar and platform rules follow the French Finance Law and DGFiP specifications; confirm current dates before implementation*
