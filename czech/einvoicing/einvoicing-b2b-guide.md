# Czech Republic B2B E-Invoicing Guide
## Skill: B2B E-Invoicing for Czech Businesses

---

## Skill Overview

**Name:** Czech B2B E-Invoicing Guide  
**Region:** Czech Republic  
**Category:** E-Invoicing  
**Applies to:** Businesses registered for VAT (DPH) in the Czech Republic; businesses trading with public sector entities

---

## What This Skill Covers

E-invoicing obligations in the Czech Republic span two distinct tracks: B2G (business-to-government, already mandatory) and the evolving B2B (business-to-business) landscape shaped by the EU e-invoicing directive (2014/55/EU) and the upcoming ViDA (VAT in the Digital Age) regulation. This skill covers what is required now and how to prepare for mandatory B2B e-invoicing.

---

## Current Legal Status

| Track | Status |
|---|---|
| B2G (public procurement invoicing) | Mandatory — invoices to public entities must use EN 16931 standard (ISDOC or PEPPOL BIS formats accepted) |
| B2B voluntary | Not yet mandatory; voluntary structured invoicing possible via PEPPOL network |
| B2B mandatory (ViDA / national rollout) | Timeline subject to EU and Czech legislative process — monitor Finanční správa announcements |

---

## Formats Used in Czech Republic

| Format | Context |
|---|---|
| ISDOC (v6.0.2+) | Czech national standard; widely supported by Czech accounting software |
| PEPPOL BIS Billing 3.0 | EU standard; required for cross-border and public procurement |
| EN 16931 | Underlying EU semantic standard — both ISDOC and PEPPOL BIS implement it |
| PDF (non-structured) | Acceptable for voluntary B2B invoicing today; not future-proof |

---

## PEPPOL Network Access

PEPPOL is the preferred route for structured B2B and B2G invoicing in the Czech context.

1. **Register with a PEPPOL Access Point** — choose a certified access point provider operating in Czech Republic.
2. **Obtain a PEPPOL ID** — typically formatted as `0106:<ICO>` (ICO = Czech company registration number).
3. **Configure your accounting software** — most major Czech ERP and accounting tools (Money S3/S5, Pohoda, ABRA) support PEPPOL send/receive.
4. **Test with a trading partner** — send a test invoice through the PEPPOL test network before going live.

---

## B2G Invoicing Requirements

For invoices addressed to Czech public authorities:
- Use PEPPOL BIS Billing 3.0 or ISDOC format.
- Deliver via PEPPOL network or the contracting authority's designated portal.
- Include the purchase order reference number provided by the contracting authority.
- Validate invoice against EN 16931 rules before submission.

---

## Preparing for Future B2B Mandate

Steps to take now to avoid a last-minute scramble:

1. Audit current invoicing software — confirm ISDOC or PEPPOL BIS output capability.
2. Connect to a PEPPOL access point (even voluntarily) to build operational familiarity.
3. Review key trading partner readiness — especially large customers who may impose their own timelines.
4. Establish an internal invoice numbering and archival system compatible with structured formats.
5. Monitor Finanční správa (Czech Financial Administration) and EU ViDA implementation news quarterly.

---

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| ISDOC rejected by recipient | Version mismatch (older than 6.0.2) | Upgrade accounting software to generate ISDOC 6.0.2+ |
| PEPPOL delivery failure | Recipient not registered on PEPPOL | Confirm recipient PEPPOL ID; fall back to agreed alternative |
| EN 16931 validation error | Missing mandatory fields | Check: invoice number, issue date, buyer/seller identifiers, VAT breakdown |
| B2G portal rejection | Incorrect purchase order reference | Confirm PO number format with the contracting authority before submission |

---

## Compliance Checklist

- [ ] B2G invoicing workflow confirmed and tested with at least one public authority
- [ ] Accounting software supports ISDOC 6.0.2+ and/or PEPPOL BIS 3.0
- [ ] PEPPOL access point selected and configured (recommended even if voluntary)
- [ ] PEPPOL ID registered and resolvable in the PEPPOL directory
- [ ] Invoice archival system retains structured files for 10 years (DPH requirement)
- [ ] Staff aware of ViDA timeline and monitoring process in place

---

## Resources

- Czech Financial Administration (Finanční správa): financnisprava.cz
- PEPPOL authority for Czech Republic: OpenPEPPOL / ANF AC (check current designated authority)
- ISDOC standard: isdoc.cz
- EU ViDA regulation updates: ec.europa.eu/taxation_customs

---

*Last updated: 2026-05-24 — mandatory B2B e-invoicing timeline is subject to EU ViDA finalization; verify current status before making implementation decisions*
