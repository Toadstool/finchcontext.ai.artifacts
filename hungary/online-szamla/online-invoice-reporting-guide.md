# Hungary Online Invoice Reporting (Online Számla) Guide
## Skill: Real-Time Invoice Data Reporting to NAV

---

## Skill Overview

**Name:** Hungary Online Invoice Reporting (Online Számla) Guide
**Region:** Hungary (Magyarország)
**Category:** Online Számla
**Applies to:** Businesses registered for Hungarian VAT (ÁFA) that issue invoices

---

## What This Skill Covers

Hungary operates one of Europe's strictest real-time invoice reporting regimes. Through the **Online Számla** system, invoice data must be transmitted electronically to the Hungarian tax authority (NAV) automatically and without delay when an invoice is issued. This skill covers registration, technical setup, the data schema, deadlines, and penalties.

---

## Current Legal Status

| Item | Status |
|---|---|
| System | Online Számla (Online Invoice Data Reporting) — mandatory |
| Scope | Effectively all invoices issued by VAT-registered businesses, regardless of value or counterparty (B2B, B2C, and to non-taxable persons) |
| Method | Real-time, automatic transmission of structured invoice **data** to NAV |
| Important distinction | This is data **reporting**, not e-invoice clearance — the invoice itself can still be issued separately, though the reported data can serve as an e-invoice |

---

## Registration and Technical Setup

1. **Register the company** on the Online Számla portal (onlineszamla.nav.gov.hu) using the company's NAV access.
2. **Create a technical user (technikai felhasználó)** — a machine account with a login, signature key, and exchange key used by invoicing software to authenticate to the API.
3. **Assign permissions** to the technical user for invoice data reporting.
4. **Configure invoicing software** with the technical user credentials so it can submit automatically via the API.
5. **Test in the test environment** before switching to production.

---

## What Must Be Reported

- Data from invoices, modification (credit/debit) invoices, and cancellations.
- The structured invoice data in the current NAV XML schema (the Online Számla data schema, currently the 3.x series — verify the exact version in force).
- Reporting applies to invoices issued by **any** invoicing program; manual invoices issued on paper must be entered into the portal manually within the required window.

---

## Reporting Workflow (Software-Issued Invoices)

1. Invoicing software finalises the invoice.
2. Software immediately generates the XML invoice data per the NAV schema.
3. The data is submitted to the NAV API authenticated with the technical user keys, **without delay** (in real time, automatically).
4. NAV returns a transaction token; the software queries the processing status.
5. The software resolves any warnings or errors returned by NAV.

---

## Deadlines

| Situation | Deadline |
|---|---|
| Invoice issued by invoicing software | Immediately and automatically, without human intervention, at issuance |
| Manual/handwritten invoice | Entered into the Online Számla portal within the statutory window after issuance — confirm the current deadline (historically tied to invoice value) |

---

## Penalties for Non-Compliance

- NAV can impose a default penalty (mulasztási bírság) **per missing or incorrect invoice report**, which can accumulate quickly across many invoices.
- Failure to register a technical user, late reporting, or schema-invalid data can all trigger penalties.
- Persistent non-compliance increases audit exposure.

---

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| Authentication rejected | Wrong technical user keys or expired credentials | Regenerate signature/exchange keys in the portal and update the software |
| Schema validation error | Outdated XML schema version | Update software to the current NAV Online Számla schema version |
| Report shows "ERROR" status | Mandatory data missing/invalid | Inspect the returned validation messages; correct the invoice data and resubmit |
| Manual invoice penalty | Paper invoice not entered in time | Enter manual invoices in the portal within the required window |
| Duplicate reporting | Software retried without checking status | Query the transaction token before resubmitting |

---

## Compliance Checklist

- [ ] Company registered on the Online Számla portal
- [ ] Technical user created with signature and exchange keys
- [ ] Invoicing software configured to report automatically via the NAV API
- [ ] Tested in the NAV test environment before production
- [ ] Software uses the current NAV XML schema version
- [ ] Real-time reporting confirmed for all software-issued invoices
- [ ] Process in place to enter manual invoices in the portal on time
- [ ] Transaction statuses monitored and errors resolved promptly
- [ ] Invoice records retained per Hungarian VAT rules (8 years)

---

## Resources

- National Tax and Customs Administration (NAV): nav.gov.hu
- Online Számla portal: onlineszamla.nav.gov.hu
- Online Számla developer documentation and XML schema: onlineszamla.nav.gov.hu (Documentation / Fejlesztőknek)

---

*Last updated: 2026-05-25 — schema versions, deadlines, and penalty amounts change; confirm the current NAV Online Számla rules before relying on this document*
