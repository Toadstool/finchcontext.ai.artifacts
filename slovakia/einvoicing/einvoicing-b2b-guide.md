# Slovakia B2B E-Invoicing Guide
## Skill: B2B E-Invoicing for Slovak Businesses

---

## Skill Overview

**Name:** Slovak B2B E-Invoicing Guide  
**Region:** Slovakia  
**Category:** E-Invoicing  
**Applies to:** Businesses registered for VAT (DPH) in Slovakia; businesses supplying public sector entities

---

## What This Skill Covers

Slovakia has mandatory e-invoicing for B2G (business-to-government) transactions and is moving toward broader structured invoicing requirements aligned with the EU ViDA (VAT in the Digital Age) initiative. This skill covers current obligations, PEPPOL network integration, and preparation steps for future B2B mandates.

---

## Current Legal Status

| Track | Status |
|---|---|
| B2G (public procurement) | Mandatory — invoices to central government entities must use EN 16931 compatible format via IS EVO or PEPPOL |
| B2B voluntary | Not yet mandatory; structured invoicing via PEPPOL is possible and recommended |
| B2B mandatory | Dependent on EU ViDA timeline and Slovak national legislation — monitor Finančná správa SR |

---

## Slovak E-Invoicing Infrastructure

### IS EVO (Informačný systém elektronickej fakturácie)
- The Slovak government's e-invoicing platform for B2G transactions.
- Managed by the Ministry of Finance of the Slovak Republic.
- Supports PEPPOL BIS Billing 3.0 and UBL 2.1 formats.
- Suppliers to public entities must register and submit invoices through IS EVO or via PEPPOL.

### PEPPOL Network
- Slovakia is a PEPPOL authority member.
- Businesses can connect via certified PEPPOL access point providers operating in Slovakia.
- PEPPOL ID format: `0199:<ICO>` or the format specified by the access point.

---

## Formats Used in Slovakia

| Format | Context |
|---|---|
| PEPPOL BIS Billing 3.0 | Preferred for B2G and cross-border B2B; required for IS EVO submissions |
| UBL 2.1 | Underlying XML format; both PEPPOL BIS and IS EVO use it |
| EN 16931 | EU semantic standard underlying all structured invoice formats |
| PDF (non-structured) | Acceptable for voluntary B2B today; not future-proof |

---

## B2G Invoicing: Step-by-Step

1. **Register with IS EVO** — create a supplier account at the IS EVO portal (isevo.mfsr.sk or current URL from Finančná správa SR).
2. **Connect via PEPPOL or direct upload** — choose direct IS EVO upload for low volume; use a PEPPOL access point for automated high-volume submission.
3. **Obtain the purchase order reference** — always request the order reference from the contracting authority before issuing.
4. **Issue invoice in PEPPOL BIS 3.0** — ensure your accounting software or ERP can generate this format.
5. **Submit and retain confirmation** — IS EVO returns a receipt; store this alongside the invoice record.

---

## Preparing for Future B2B Mandate

1. **Assess current software** — confirm your accounting tool supports PEPPOL BIS 3.0 output. Major Slovak platforms (e.g., POHODA SK, Money SK, Omega) have added or are adding support.
2. **Register a PEPPOL ID** — even for voluntary use, being on the PEPPOL network positions you ahead of mandates.
3. **Pilot with a willing trading partner** — internal group companies or cooperative partners are good starting points.
4. **Track ViDA and Slovak transposition** — the EU ViDA directive will set the B2B mandatory timeline; Slovak Ministry of Finance will issue national transposition rules.

---

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| IS EVO registration blocked | Company not in RPVS / business register as supplier type | Verify company registration status and IS EVO eligibility |
| PEPPOL delivery failure | Recipient not on PEPPOL network | Confirm recipient PEPPOL ID; contact contracting authority for their access point details |
| Validation error on submission | Missing mandatory EN 16931 fields | Check: invoice number, issue/due dates, buyer/seller IDs, VAT rate and amount, total payable |
| Purchase order mismatch | PO number format differs from contracting authority expectation | Request explicit PO number format from authority's procurement contact |

---

## Compliance Checklist

- [ ] IS EVO supplier account registered (for all B2G invoicing)
- [ ] Accounting software updated to generate PEPPOL BIS 3.0 / UBL 2.1
- [ ] PEPPOL access point selected (recommended for automation)
- [ ] Test invoice submitted and confirmed in IS EVO test environment
- [ ] Purchase order reference workflow established with key public sector customers
- [ ] Invoice archival system retains structured files for 10 years (DPH requirement)
- [ ] Monitoring process in place for ViDA and Finančná správa SR updates

---

## Resources

- IS EVO portal: isevo.mfsr.sk (verify current URL)
- Finančná správa SR: financnasprava.sk
- PEPPOL: peppol.eu
- EU ViDA regulation: ec.europa.eu/taxation_customs
- Slovak Ministry of Finance: mfsr.sk

---

*Last updated: 2026-05-24 — verify IS EVO portal URL and mandatory B2B timeline against current Finančná správa SR publications before making implementation decisions*
