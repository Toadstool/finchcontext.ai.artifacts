# UAE E-Invoicing Programme Guide
## Skill: E-Invoicing for UAE Businesses

---

## Skill Overview

**Name:** UAE E-Invoicing Programme Guide
**Region:** United Arab Emirates (الإمارات العربية المتحدة)
**Category:** E-Invoicing
**Applies to:** VAT-registered businesses operating in the UAE

---

## What This Skill Covers

The UAE is introducing a national e-invoicing programme led by the Ministry of Finance (MoF) and the Federal Tax Authority (FTA). It uses a Peppol-based "5-corner" (DCTCE — Decentralised Continuous Transaction Control and Exchange) model in which Accredited Service Providers (ASPs) exchange structured invoices and report data to the tax authority. This skill covers the model, format, timeline, and preparation steps.

---

## Current Legal Status

| Item | Status |
|---|---|
| Programme owner | UAE Ministry of Finance (MoF) with the Federal Tax Authority (FTA) |
| Model | Peppol-based 5-corner (DCTCE) continuous transaction control |
| Rollout | Phased; go-live for in-scope B2B/B2G transactions targeted around 2026 — confirm current MoF dates |
| Scope | Begins with B2B and B2G; B2C expected at a later phase |

Dates and scope follow MoF announcements; always verify the latest published timeline.

---

## The 5-Corner (DCTCE) Model

| Corner | Party |
|---|---|
| C1 | Supplier (issues the invoice) |
| C2 | Supplier's Accredited Service Provider (ASP) |
| C3 | Buyer's Accredited Service Provider (ASP) |
| C4 | Buyer (receives the invoice) |
| C5 | Tax authority (FTA) — receives reported invoice data |

The invoice travels supplier → ASP → ASP → buyer over the Peppol network, while a copy of the data is reported to the FTA in near real time.

---

## Accredited Service Providers (ASPs)

- Businesses do not connect to the tax authority directly; they transact through an **Accredited Service Provider**.
- The ASP must be accredited under the UAE programme (Peppol-certified and approved by the MoF).
- Selecting an ASP early is the single most important preparation step.

---

## Format — PINT AE

- The UAE data dictionary/format is based on **Peppol PINT** (Peppol International) localised as **PINT AE**.
- Invoices are structured (XML) and must carry the fields required by the UAE specification, including VAT details.
- PINT AE aligns with international Peppol BIS billing while adding UAE-specific requirements.

---

## VAT Context

- Standard UAE VAT rate is **5%**; certain supplies are zero-rated or exempt.
- E-invoices must reflect the correct VAT treatment, TRN (Tax Registration Number) of supplier and (where applicable) buyer, and tax amounts.
- E-invoicing complements, but does not replace, existing FTA VAT return obligations.

---

## Preparation Steps

1. **Select an Accredited Service Provider** — confirm they are approved for the UAE programme.
2. **Verify master data** — ensure TRNs and legal entity identifiers are accurate.
3. **Assess ERP/accounting readiness** — confirm the system can produce PINT AE structured invoices.
4. **Map in-scope transactions** — identify B2B and B2G flows that fall under the mandate first.
5. **Plan integration and testing** — connect to the ASP and run test exchanges before go-live.
6. **Update archival** — retain structured invoices per FTA record-keeping rules.

---

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| Cannot transmit invoice | No Accredited Service Provider connection | Onboard with an MoF-approved ASP |
| Validation failure | PINT AE mandatory field missing | Check TRNs, VAT breakdown, totals, and identifiers against the UAE spec |
| Wrong VAT treatment | Zero-rated/exempt supply taxed at 5% | Correct the tax category in the invoice data |
| Buyer not reachable | Buyer not registered on the network | Confirm the buyer's participant ID with their ASP |

---

## Compliance Checklist

- [ ] Accredited Service Provider selected and approved for the UAE programme
- [ ] Supplier (and buyer where needed) TRNs verified and accurate
- [ ] ERP/accounting system able to generate PINT AE structured invoices
- [ ] In-scope B2B/B2G transactions identified for the first rollout phase
- [ ] Connection to ASP tested before go-live
- [ ] VAT treatment (5% / zero-rated / exempt) correctly applied per invoice
- [ ] Structured invoices archived per FTA record-keeping requirements
- [ ] MoF/FTA announcements monitored for confirmed dates and scope

---

## Resources

- UAE Ministry of Finance (MoF): mof.gov.ae
- Federal Tax Authority (FTA): tax.gov.ae
- Peppol / OpenPeppol (PINT specification): peppol.org
- UAE e-invoicing programme documentation: published by the MoF

---

*Last updated: 2026-05-25 — the UAE e-invoicing rollout dates, scope, and PINT AE specification are evolving; confirm the current MoF/FTA position before implementation*
