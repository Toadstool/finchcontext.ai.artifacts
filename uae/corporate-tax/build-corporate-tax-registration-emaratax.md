# Build a UAE Corporate Tax Registration (EmaraTax)

## Skill: Assemble the Corporate Tax registration application for EmaraTax

**Region:** United Arab Emirates (الإمارات)
**Category:** Tax — Corporate Tax (ضريبة الشركات)
**Does:** Collects and structures the data needed to register a taxable person for UAE Corporate Tax on the FTA EmaraTax portal — entity identity, licence(s), business activities, owners, authorised signatory, and first tax period — producing a ready-to-enter application payload.
**API/Authority/Standard:** Federal Tax Authority (FTA) — Corporate Tax registration on EmaraTax; Federal Decree-Law No. 47 of 2022 on the Taxation of Corporations and Businesses.

> Corporate Tax registration is mandatory for taxable persons (including most free-zone entities and many natural persons conducting business). Registration is submitted on EmaraTax and yields a **Corporate Tax TRN**. This skill prepares the application data; it does not replace EmaraTax login (UAE Pass / FTA account). Confirm the registration deadline applicable to the entity — late registration carries a fixed penalty.

---

## Input data required

| Input | Used for |
|---|---|
| Entity legal name (EN + AR), legal form | taxable person identity |
| Trade licence number(s), issuing authority, issue/expiry dates | licence details |
| Establishment / incorporation date | first tax period determination |
| Existing VAT/Excise TRN (if any) | linked tax records |
| Business activities (per licence) | activity section |
| Registered & business address, emirate | address details |
| Owners / shareholders (name, share %, nationality) | ownership |
| Authorised signatory (name, Emirates ID/passport, contact, proof) | authorised signatory |
| Financial year end (e.g. 31 December) | first tax period |

---

## Application → field mapping

| Section | Field | Notes |
|---|---|---|
| Entity | `legalNameEnglish`, `legalNameArabic`, `legalForm` | legal form drives the question set |
| Licence | `licenceNumber`, `issuingAuthority`, `licenceIssueDate`, `licenceExpiryDate` | one block per licence; main licence flagged |
| Identification | `vatTRN` / `exciseTRN` (if held) | links existing FTA records |
| Activity | `mainActivityCode`, `activityList` | from the trade licence |
| Address | `emirate`, `addressLine`, `poBox` | registered place of business |
| Ownership | `ownerName`, `ownershipPercentage`, `nationality` | natural and legal owners |
| Signatory | `signatoryName`, `idType` (Emirates ID/passport), `idNumber`, `email`, `mobile` | proof of authorisation attached |
| Tax period | `financialYearEndDate`, `firstTaxPeriodStart`, `firstTaxPeriodEnd` | derived from FY end |

---

## Calculation / format rules

- **Tax rates:** 0% on taxable income up to **AED 375,000**; **9%** above. (A separate 15% Domestic Minimum Top-up Tax applies to large multinationals in scope of OECD Pillar Two.)
- **First tax period:** the entity's first financial year on/after 1 June 2023; the CT return is due **9 months** after the end of the relevant tax period.
- **Small Business Relief:** electable where revenue ≤ AED 3,000,000 in the tax period (transitional, available for periods ending on or before 31 December 2026).
- Dates in `YYYY-MM-DD`. Ownership percentages sum to 100% across owners. Emirates ID/passport numbers validated for format.
- A successful registration returns a **Corporate Tax TRN** — store it; it is required for every CT return.

---

## Worked example

A Dubai mainland LLC, incorporated 12 March 2021, financial year ending 31 December, two shareholders:

```json
{
  "legalNameEnglish": "Falcon Trading LLC",
  "legalNameArabic": "فالكون للتجارة ش.ذ.م.م",
  "legalForm": "LLC",
  "licence": {
    "licenceNumber": "CN-1234567",
    "issuingAuthority": "Department of Economy and Tourism - Dubai",
    "licenceIssueDate": "2021-03-12",
    "licenceExpiryDate": "2026-03-11"
  },
  "vatTRN": "100123456700003",
  "mainActivityCode": "4690",
  "address": { "emirate": "Dubai", "poBox": "12345" },
  "owners": [
    { "ownerName": "Ahmed Al Mansoori", "ownershipPercentage": 60, "nationality": "AE" },
    { "ownerName": "Sara Khan", "ownershipPercentage": 40, "nationality": "PK" }
  ],
  "authorisedSignatory": {
    "signatoryName": "Ahmed Al Mansoori",
    "idType": "EmiratesID",
    "idNumber": "784-1985-1234567-1",
    "email": "ahmed@falcon.ae",
    "mobile": "+9715XXXXXXXX"
  },
  "financialYearEndDate": "2024-12-31",
  "firstTaxPeriodStart": "2024-01-01",
  "firstTaxPeriodEnd": "2024-12-31"
}
```

First CT return for this period would be due by **30 September 2025**.

---

## Validation checklist

- [ ] Legal name (EN + AR) and legal form match the trade licence
- [ ] All trade licences listed; main licence flagged; dates in `YYYY-MM-DD`
- [ ] Existing VAT/Excise TRN linked where held
- [ ] Ownership percentages total 100%
- [ ] Authorised signatory ID and proof of authorisation attached
- [ ] First tax period derived correctly from the financial year end
- [ ] Registration submitted before the entity's applicable deadline
- [ ] Corporate Tax TRN from the confirmation stored for return filing

---

## Evidence of demand

- UAE Corporate Tax applies at 9% on taxable income above AED 375,000 (0% below), and registration on EmaraTax is mandatory for taxable persons; nearly all companies and many free-zone entities must register. (Source: DIAC — UAE Corporate Tax 2026 guide, https://diac.ae/blog/uae-corporate-tax-guide/)
- The Corporate Tax return must be filed within 9 months of the financial year end via EmaraTax; e.g. a 31 Dec 2024 year end is due by 30 September 2025, driving a registration-then-filing pipeline for every entity. (Source: Paci — UAE Corporate Tax Return Filing 2026, https://paci.ae/blogs/ct-return-filing-uae/)
- Late filing penalties are AED 500 per month for the first 12 months then AED 1,000 per month, and a fixed penalty applies for late registration, making correct, timely registration a high-demand compliance task. (Source: Afridi & Angell — Corporate Tax Return Filing, https://afridi-angell.com/corporate-tax-return-filing-key-considerations-and-challenges/)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
