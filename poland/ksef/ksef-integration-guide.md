# KSeF Integration Guide
## Skill: KSeF Integration for Small Businesses

---

## Skill Overview

**Name:** KSeF Integration Guide  
**Region:** Poland  
**Category:** KSeF (Krajowy System e-Faktur)  
**Applies to:** Small and medium businesses operating in Poland subject to VAT invoicing obligations

---

## What This Skill Covers

KSeF (Krajowy System e-Faktur) is Poland's national e-invoicing platform managed by the Ministry of Finance. This skill covers the knowledge and practical steps required to integrate business invoicing workflows with KSeF — including understanding the legal framework, technical setup, and day-to-day operation.

---

## Legal and Regulatory Context

- KSeF was introduced under the Act of 29 October 2021 amending the VAT Act (Dz.U. 2021 poz. 2076).
- Mandatory KSeF for B2B VAT payers was originally planned for 2024; the current mandatory timeline should be verified against the latest Ministry of Finance announcements.
- Structured invoices issued via KSeF (e-faktury ustrukturyzowane) have the same legal standing as traditional invoices.
- KSeF assigns each invoice a unique identifier (numer KSeF) that serves as proof of receipt.

---

## Core Concepts

| Concept | Description |
|---|---|
| Faktura ustrukturyzowana | Structured invoice in the FA(2) XML schema required by KSeF |
| Numer KSeF | Unique system-assigned invoice ID — required for payment matching |
| Token autoryzacyjny | Authorization token used to authenticate API calls |
| Tryb online | Real-time invoice submission during active session |
| Tryb offline | Batch submission allowed in defined scenarios |
| QR kod | QR code embedded in invoice PDF linking to KSeF record |

---

## Integration Approach Options

### Option 1: Accounting Software with Built-in KSeF Support
- Use accounting platforms (e.g., Symfonia, Comarch ERP, inFakt, wFirma) that have native KSeF connectors.
- Requires configuring authorization credentials within the software.
- Lowest technical burden — recommended for most small businesses.

### Option 2: API Integration (for custom or bespoke systems)
- Use the KSeF REST API (published by the Ministry of Finance).
- Authentication via qualified electronic signature, trusted profile (Profil Zaufany), or authorization token.
- Invoice schema: FA(2) XML — must validate against the official XSD before submission.
- Responses include the KSeF number and timestamp of acceptance.

### Option 3: Third-Party Middleware
- Providers offer KSeF gateways that accept simplified inputs (JSON, CSV, EDI) and handle XML transformation and submission.
- Useful when the existing system cannot produce FA(2) XML natively.

---

## Step-by-Step: Getting Started

1. **Verify VAT status** — confirm the business is a registered VAT payer (czynny podatnik VAT).
2. **Obtain authorization** — generate an authorization token in the KSeF taxpayer portal or delegate access to your accounting software.
3. **Validate the invoice schema** — ensure outgoing invoices conform to the FA(2) XSD schema before live submission.
4. **Test in the KSeF sandbox** — use the test environment (środowisko testowe) to verify the full send/receive cycle before going live.
5. **Configure your software** — enter the authorization token and production API endpoint in your accounting tool.
6. **Issue the first live invoice** — confirm the KSeF number is returned and stored against the invoice record.
7. **Update payment processes** — ensure the KSeF number appears on payment instructions and is logged in your accounts receivable system.

---

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| Schema validation error | Missing mandatory fields in FA(2) XML | Check required fields: P_1 (issue date), P_2 (invoice number), P_15 (total amount due) |
| Authorization rejected | Expired or incorrectly scoped token | Regenerate token; ensure it is scoped to the correct NIP |
| Invoice not found by recipient | Recipient not checking KSeF portal | Provide KSeF number on PDF invoice and payment notice |
| Duplicate invoice rejection | Invoice number already submitted | Use unique invoice numbering; never reuse numbers |

---

## Data and Record-Keeping Requirements

- KSeF invoices are stored by the Ministry of Finance for 10 years — businesses do not need to archive the XML separately, but should retain the KSeF number.
- Retain proof of submission (KSeF timestamp and reference number) in your accounting system.
- Access to historical invoices is available via the KSeF portal or API using the KSeF number or date range queries.

---

## Compliance Checklist

- [ ] VAT registration confirmed and NIP verified
- [ ] Authorization token generated and secured
- [ ] Invoice template validated against FA(2) XSD
- [ ] Sandbox testing completed with at least 3 invoice types (standard, corrective, advance)
- [ ] Accounting software configured for production KSeF endpoint
- [ ] KSeF number stored against each issued invoice in internal records
- [ ] Accounts payable process updated to capture incoming KSeF numbers
- [ ] Staff trained on new workflow and escalation path for failures

---

## Resources

- KSeF taxpayer portal: podatki.gov.pl (search "KSeF")
- FA(2) schema documentation: Ministry of Finance technical documentation portal
- KSeF sandbox: test environment available via the official portal
- API specification: published by the Ministry of Finance (openapi format)

---

*Last updated: 2026-05-24 — verify mandatory dates and schema version against current Ministry of Finance publications*
