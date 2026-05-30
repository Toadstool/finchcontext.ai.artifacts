# Build IRS Form SS-4 (Application for Employer Identification Number)

## Skill: Convert entity formation data into a Form SS-4 EIN application

**Region:** United States
**Category:** Government services — tax registration
**Does:** Takes an entity's formation and responsible-party data and maps it onto IRS Form SS-4, producing the field values to obtain an Employer Identification Number (EIN) through the IRS online EIN Assistant, by fax, by mail, or by phone (international applicants).

**Authority:** IRS Form SS-4 and Instructions for Form SS-4; IRS EIN online application (EIN Assistant)

> An EIN is the federal tax identification number for a business entity. The IRS issues **one EIN per responsible party per day**, and the **responsible party** must be an individual (a natural person) who controls the entity, not another entity — except for government entities. The online EIN Assistant issues an EIN immediately for applicants whose principal business is in the U.S. or U.S. territories and whose responsible party has an SSN, ITIN, or EIN; international applicants without one apply by phone. Confirm eligibility, line numbers, and processing channels against the current instructions before applying.

---

## Input data required

| Input | Form SS-4 line |
|---|---|
| Legal name of entity | Line 1 |
| Trade name / DBA, if different | Line 2 |
| Responsible party name and SSN/ITIN/EIN | Lines 7a / 7b |
| Mailing address | Lines 4a–4b |
| Street (physical) address, if different | Lines 5a–5b |
| County and state where principal business is located | Line 6 |
| Type of entity (sole proprietor, LLC, corporation, partnership, etc.) | Line 8a / Line 9a |
| Number of LLC members (if LLC) | Line 8b |
| Reason for applying (new business, hiring employees, banking, etc.) | Line 10 |
| Date business started or acquired | Line 11 |
| Closing month of accounting year | Line 12 |
| Highest number of employees expected in next 12 months | Line 13 |
| First date wages were/will be paid | Line 15 |
| Principal activity and products/services | Lines 16–17 |

---

## Input → field mapping and rules

| Line | Field | Rule |
|---|---|---|
| 1 | Legal name | Exact legal name from formation documents |
| 7a/7b | Responsible party + TIN | Must be a **natural person** (except government entities) with SSN, ITIN, or EIN |
| 8a–8c | LLC indicator | Mark "Yes" for LLC; enter member count; note if foreign-owned |
| 9a | Entity type | Check exactly one; LLC chooses its federal tax classification |
| 10 | Reason for applying | Started new business, hired employees, banking purposes, compliance with withholding, etc. |
| 12 | Accounting year | Closing month (e.g., December for calendar year) |
| 13 | Employees expected | Split agricultural / household / other; drives Form 941 vs 944 |
| 14 | Form 944 election | Check if expecting ≤ $1,000 annual employment-tax liability and wanting to file annually |
| 15 | First wages date | Required if applying because of employees |

---

## Calculation / format rules

- The IRS limits issuance to **one EIN per responsible party per day**, regardless of application method.
- The **online EIN Assistant** issues the EIN immediately and is available to entities whose principal business, office, or legal residence is in the U.S./U.S. territories and whose responsible party has an SSN, ITIN, or EIN; the session must be completed in one sitting.
- **International applicants** without an SSN/ITIN/EIN apply by **phone** to the IRS; mail/fax channels are available for others (fax typically returns the EIN in ~4 business days, mail in ~4 weeks).
- Line 14 (Form 944) lets eligible small employers file an **annual** employment-tax return instead of quarterly Form 941 when expected annual liability is **$1,000 or less**.
- Enter "N/A" rather than leaving required lines blank where the instruction directs.

---

## Worked example

A single-member LLC formed in Texas on March 1, 2026, that plans to hire two employees, owned/controlled by an individual with an SSN:

```
Line 1  Legal name ................. Toadstool Design LLC
Line 2  Trade name ................. (none)
Line 4a Mailing address ........... 200 Congress Ave, Austin, TX 78701
Line 6  County/State .............. Travis / TX
Line 7a Responsible party ......... Mark Toadstool
Line 7b SSN ....................... 123-45-6789
Line 8a Is this an LLC? ........... Yes   8b Members: 1
Line 9a Type ...................... Other LLC (disregarded entity / as elected)
Line 10 Reason .................... Started new business; hiring employees
Line 11 Business start date ....... 03/01/2026
Line 12 Accounting year .......... December
Line 13 Employees (12 mo) ........ Other: 2
Line 15 First wages date ......... 04/15/2026
Line 16 Principal activity ....... Professional services (design)
Result: apply via online EIN Assistant -> EIN issued immediately
```

Apply through the IRS online EIN Assistant (immediate) or by fax/mail; retain the EIN confirmation notice (CP 575).

---

## Validation checklist

- [ ] Legal name on Line 1 matches the formation document exactly
- [ ] Responsible party (Line 7a) is a natural person with a valid SSN/ITIN/EIN (except government entities)
- [ ] Exactly one entity type checked on Line 9a; LLC classification consistent with Lines 8a–8b
- [ ] Reason for applying (Line 10) stated; wages date (Line 15) provided if hiring
- [ ] Form 944 box (Line 14) checked only if expected annual liability ≤ $1,000
- [ ] Correct application channel chosen (online for U.S.-based with TIN; phone for international)
- [ ] Only one EIN requested per responsible party per day
- [ ] EIN confirmation notice (CP 575) saved as the entity's record

---

## Evidence of demand

- An EIN is required for most business entities to hire employees, open business bank accounts, and file federal tax returns, and the IRS provides a free online application that issues the number immediately. (Source: IRS, Apply for an Employer Identification Number (EIN) Online, https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online)
- The IRS enforces a strict limit of one EIN per responsible party per day and requires the responsible party to be a natural person, rules that every applicant must follow. (Source: IRS, Responsible Parties and Nominees, https://www.irs.gov/businesses/small-businesses-self-employed/responsible-parties-and-nominees)
- With millions of new businesses registering each year, Form SS-4 is a foundational, high-volume government-services filing, and international applicants must use a distinct phone-based channel. (Source: IRS, About Form SS-4, https://www.irs.gov/forms-pubs/about-form-ss-4)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
