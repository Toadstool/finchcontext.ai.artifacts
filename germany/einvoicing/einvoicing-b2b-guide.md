# German B2B E-Invoicing Guide
## Skill: B2B E-Invoicing (E-Rechnung) for German Businesses

---

## Skill Overview

**Name:** German B2B E-Invoicing Guide
**Region:** Germany (Deutschland)
**Category:** E-Invoicing
**Applies to:** Businesses established in Germany that issue or receive invoices for domestic B2B transactions

---

## What This Skill Covers

Germany introduced a mandatory B2B e-invoicing regime under the Wachstumschancengesetz (Growth Opportunities Act). From 2025 a structured electronic invoice (E-Rechnung) compliant with EN 16931 becomes the default for domestic B2B transactions, replacing paper and unstructured PDF. This skill covers the rollout timeline, accepted formats, and how to prepare.

---

## Current Legal Status

| Phase | Effective | Obligation |
|---|---|---|
| Receiving obligation | From 1 January 2025 | All domestic B2B businesses must be able to **receive** EN 16931 compliant e-invoices |
| Transition period | 2025–2026 | Paper and (with recipient consent) other electronic formats such as PDF still permitted for **issuing** |
| Issuing obligation (larger firms) | From 1 January 2027 | Businesses above the defined prior-year turnover threshold must **issue** structured e-invoices |
| Full issuing obligation | From 1 January 2028 | All domestic B2B issuers must use structured e-invoices |

Note: exact thresholds and dates follow the federal legislation and BMF guidance — verify the current position before planning.

---

## What Counts as an E-Invoice

From 2025 the term "electronic invoice" legally means a **structured** invoice in a format conforming to the EU standard EN 16931. A simple PDF is treated as a "paper-equivalent" (sonstige Rechnung), not an e-invoice.

| Format | Type | Notes |
|---|---|---|
| XRechnung | Pure XML | German national standard; used for B2G and fully EN 16931 compliant |
| ZUGFeRD (2.x) | Hybrid PDF/A-3 + embedded XML | Human-readable PDF carrying structured XML; profiles EN 16931 and above qualify |
| Factur-X | Hybrid | French-German equivalent of ZUGFeRD; interoperable |
| Plain PDF / paper | Not an e-invoice | Allowed only during the transition and with recipient consent |

---

## Receiving Obligation (Action Required From 2025)

Every domestic B2B business must be able to receive and process EN 16931 e-invoices from 1 January 2025. At minimum:

1. Provide a means of receipt — an email inbox dedicated to invoices is sufficient as a baseline.
2. Ensure software can read XRechnung XML and ZUGFeRD hybrid files.
3. Store the structured original (not just a printout) for the statutory retention period.

A supplier may send a compliant e-invoice from 2025, and the recipient cannot refuse it on format grounds — so readiness to receive is the immediate priority.

---

## Issuing Workflow

1. Capture invoice data in your ERP/accounting system.
2. Generate output in XRechnung (XML) or ZUGFeRD (hybrid) at an EN 16931 compliant profile.
3. Validate against EN 16931 business rules and the German CIUS (country-specific implementation).
4. Transmit by an agreed channel (email, portal, or PEPPOL).
5. Archive the structured file in unaltered, machine-readable form.

---

## Retention Requirements

- Structured e-invoices must be archived in their original electronic format (GoBD principles): complete, unalterable, and machine-readable.
- Standard retention period for invoices in Germany is **10 years**.
- A printed copy does not satisfy the obligation to retain the structured original.

---

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| Incoming e-invoice cannot be opened | No XML/ZUGFeRD reader | Adopt software that parses XRechnung and ZUGFeRD; do not rely on PDF viewers alone |
| Invoice rejected on validation | EN 16931 mandatory field missing | Check seller/buyer IDs, VAT breakdown, invoice number, and dates against the German CIUS |
| ZUGFeRD profile too low | "Basic-WL" or comfort-only profile | Use a profile that fully meets EN 16931 (e.g. EN 16931 / Comfort or higher) |
| Archived only the PDF render | Stored printout instead of XML | Archive the structured original to satisfy GoBD |

---

## Compliance Checklist

- [ ] Able to receive EN 16931 e-invoices (XRechnung and ZUGFeRD) from 1 January 2025
- [ ] Accounting/ERP software can read and generate structured formats
- [ ] Validation against EN 16931 and the German CIUS in place before sending
- [ ] Issuing capability planned ahead of the 2027/2028 mandate dates
- [ ] Structured originals archived per GoBD for 10 years
- [ ] Turnover threshold for the issuing obligation assessed against prior-year figures
- [ ] BMF guidance monitored for updated dates and thresholds

---

## Resources

- Federal Ministry of Finance (Bundesministerium der Finanzen, BMF): bundesfinanzministerium.de
- XRechnung standard (KoSIT): xeinkauf.de/xrechnung
- ZUGFeRD / FeRD: ferd-net.de
- EN 16931 European standard: ec.europa.eu/digital-building-blocks
- GoBD (digital record-keeping principles): published by the BMF

---

*Last updated: 2026-05-25 — the phased dates and turnover thresholds derive from the Wachstumschancengesetz and subsequent BMF letters; confirm current rules before implementation*
