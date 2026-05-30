# Build FinCEN Beneficial Ownership Information (BOI) Report

## Skill: Convert company and beneficial-owner data into a FinCEN BOI Report (BOIR)

**Region:** United States
**Category:** Regulatory filings
**Does:** Takes a reporting company's identifying data and the personal data of its beneficial owners and company applicants and maps them onto the FinCEN Beneficial Ownership Information Report (BOIR), producing the field values for submission through the BOI E-Filing System (online form or the BOIR PDF / system-to-system API).

**Authority:** Corporate Transparency Act (31 U.S.C. § 5336); FinCEN Beneficial Ownership Information Reporting rule (31 CFR 1010.380) as amended by the interim final rule effective March 26, 2025

> Under the March 2025 interim final rule, FinCEN narrowed the definition of "reporting company": entities created under U.S. State/Tribal law (domestic entities) and U.S. persons are **exempt** from BOI reporting. The requirement now applies to **foreign reporting companies** registered to do business in a U.S. State or Tribal jurisdiction, and such companies do not report any U.S.-person beneficial owners. This rule is volatile — confirm current scope, exemptions, and deadlines on FinCEN's BOI page before filing. BOI data is sensitive; submit only through the official BOI E-Filing System.

---

## Input data required

| Input | BOIR field |
|---|---|
| Type of filing (initial / correct / update / newly exempt) | Filing type |
| Reporting company legal name | Part I — Legal name |
| Any trade names / DBAs | Part I — Alternate name(s) |
| Tax identification number (EIN/TIN) and type | Part I — TIN + type |
| Jurisdiction of formation (foreign country) and U.S. State/Tribal jurisdiction of first registration | Part I — Jurisdiction fields |
| Current U.S. street address | Part I — Reporting company address |
| Each beneficial owner: legal name, date of birth, residential address | Part III — Beneficial owner(s) |
| Each beneficial owner: acceptable ID type, number, issuing jurisdiction, and ID image | Part III — Identification + image |
| Company applicant(s) (only if registered on/after Jan 1, 2024) | Part II — Company applicant(s) |
| FinCEN ID (optional, in lieu of individual data) | FinCEN ID field |

---

## Input → field mapping and rules

| Field | Source | Rule |
|---|---|---|
| Filing type | User selection | "Initial report" for first filing; "Update" within 30 days of any change; "Correction" within 30 days of discovering an error |
| Legal name | Registration documents | Exact match to formation/registration record |
| TIN | EIN/foreign TIN | If foreign and no U.S. TIN, provide foreign TIN + issuing country |
| Jurisdiction of formation | Foreign jurisdiction | Foreign reporting company only; record country |
| First U.S. registration jurisdiction | State/Tribal filing | The State/Tribe where the foreign entity first registered |
| Beneficial owner | Each individual owning ≥25% or exercising substantial control | **Exclude U.S. persons** under the 2025 interim final rule |
| Date of birth | ID document | Format MM/DD/YYYY |
| Acceptable ID | Non-expired passport, State ID/driver's license, or foreign passport | Upload a clear image (JPG/PNG/PDF) |
| FinCEN ID | FinCEN-issued identifier | May be supplied instead of an individual's four PII fields + image |

---

## Calculation / format rules

- A **beneficial owner** is any individual who, directly or indirectly, exercises **substantial control** over the company or owns/controls **at least 25%** of its ownership interests.
- Under the interim final rule, a **foreign reporting company is not required to report any U.S. person** as a beneficial owner, and U.S. persons are not required to provide their information to such a company.
- **Company applicants** are reported only by entities first registered on or after **January 1, 2024**; they are the person who directly files the registration and the person primarily responsible for directing it.
- Addresses are full U.S.-format street addresses (no P.O. boxes for residential).
- Identifier images must be legible and match the ID type and number entered.
- The BOIR is filed electronically; there is **no filing fee**.

---

## Worked example

A company formed in the British Virgin Islands that registers to do business in Delaware on April 1, 2026, with one non-U.S. beneficial owner (a 100% foreign shareholder):

```
Filing type ............... Initial report
Part I  Legal name ........ Harbor Holdings (BVI) Ltd.
Part I  TIN type/number ... Foreign / BVI TIN 1234567 (issued by British Virgin Islands)
Part I  Country of formation .... British Virgin Islands
Part I  First U.S. jurisdiction . Delaware
Part I  U.S. address ...... 100 Market St, Wilmington, DE 19801
Part II Company applicant . Jane Agent — DOB 05/02/1980 — passport (BVI) P0099887
Part III Beneficial owner . Carlos Ruiz — DOB 11/15/1972
        Residential address  Calle 5, Panama City, Panama
        ID: Foreign passport (Panama) PA445566 + image attached
Deadline .................. within 30 days of registration becoming effective
```

Submit through the FinCEN BOI E-Filing System; retain the confirmation/transcript as proof of filing.

---

## Validation checklist

- [ ] Reporting company is in scope under the current (interim final) rule — a **foreign** reporting company, not an exempt domestic entity
- [ ] Legal name and TIN exactly match registration records
- [ ] No **U.S.-person** beneficial owner is reported (per the 2025 interim final rule)
- [ ] Every beneficial owner has name, DOB, residential address, ID type/number/jurisdiction, and a legible ID image
- [ ] Company applicants included only if first registered on/after Jan 1, 2024
- [ ] Filing type correct; updates/corrections filed within **30 days** of the change or discovery
- [ ] Submitted only through the official FinCEN BOI E-Filing System; confirmation retained

---

## Evidence of demand

- The Corporate Transparency Act created a mandatory beneficial-ownership reporting regime administered by FinCEN, with civil penalties (adjusted annually for inflation) and potential criminal penalties for willful failure to report, making compliance a legal obligation for in-scope companies. (Source: FinCEN, Beneficial Ownership Information, https://www.fincen.gov/boi)
- FinCEN's interim final rule effective March 26, 2025 removed domestic entities and U.S. persons from the reporting requirement and limited reporting to foreign reporting companies, with new deadlines — a change every potential filer must check before acting. (Source: FinCEN BOI FAQs, https://www.fincen.gov/boi-faqs)
- Reporting companies must file updates or corrections within 30 days of a change or of discovering an inaccuracy, creating an ongoing monitoring burden for in-scope entities. (Source: 31 CFR 1010.380, https://www.ecfr.gov/current/title-31/section-1010.380)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
