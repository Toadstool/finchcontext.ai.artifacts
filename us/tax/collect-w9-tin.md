# Build IRS Form W-9 (Request for Taxpayer Identification Number)

## Skill: Collect and validate a payee's W-9 for 1099 reporting and backup withholding

**Region:** United States
**Category:** Tax
**Does:** Takes a payee's identifying data and produces a complete, valid Form W-9 (Rev. March 2024) — correct name/TIN pairing, federal tax classification, exempt-payee and FATCA codes, and the signed certification — so the requester can issue 1099s and decide whether 24% backup withholding applies.
**Authority:** IRS Form W-9 (Rev. March 2024) and Instructions for the Requester of Form W-9

> The requester (payer) uses the W-9 to obtain the correct name/TIN to report payments on the 1099 series and to certify whether backup withholding is required. A missing, incorrect, or uncertified TIN forces the payer to withhold **24%** of reportable payments. The W-9 itself is not filed with the IRS; the payer keeps it. Confirm classifications and codes against the current instructions.

---

## Input data required

| Input | W-9 line |
|---|---|
| Name (as shown on the income tax return) | Line 1 |
| Business / disregarded-entity name (if different) | Line 2 |
| Federal tax classification | Line 3a (checkbox) |
| LLC tax classification letter (C/S/P) | Line 3a (LLC) |
| Partnership/trust/estate flow-through note | Line 3b |
| Exempt payee code | Line 4 (exempt payee) |
| FATCA exemption code | Line 4 (FATCA) |
| Address, city, state, ZIP | Lines 5–6 |
| Account number(s) | Line 7 (optional) |
| TIN (SSN or EIN) | Part I |
| Signature and date | Part II |

---

## Input → field mapping

| Field | Rule |
|---|---|
| Line 1 Name | must match what the IRS has for that TIN (individual's legal name for an SSN; entity's legal name for an EIN) |
| Line 3a Classification | exactly one of: Individual/sole proprietor, C corp, S corp, Partnership, Trust/estate, LLC, Other |
| Line 3a LLC | if LLC, enter C, S, or P; a single-member LLC that is disregarded enters the **owner's** classification, not "LLC" |
| Line 4 Exempt payee code | 1–13 for entities exempt from backup withholding (e.g., 1 = §501 organization, 5 = corporation in most cases) |
| Line 4 FATCA code | A–M for accounts maintained outside the U.S. |
| Part I TIN | SSN for individuals/sole props; EIN for most entities; 9 digits |
| Part II Signature | certifies TIN is correct, not subject to backup withholding, U.S. person, and FATCA code correct |

---

## Rules

- **Name/TIN must match IRS records.** For a sole proprietor, Line 1 is the individual's name (the business name goes on Line 2) and the TIN is normally the SSN.
- A **single-member disregarded LLC** uses the owner's name on Line 1 and the owner's TIN; do not check "LLC" unless the LLC itself files as a corporation/partnership.
- Backup withholding at **24%** applies when no TIN is furnished, the TIN is obviously incorrect, the IRS notifies of an incorrect TIN (B-notice) or under-reporting (C-notice), or the payee fails to certify.
- Most **corporations** are exempt from backup withholding but still complete the W-9 (the payer relies on it); medical/health-care and attorney payments are reportable even for corporations.
- The payer should run **IRS TIN Matching** on the furnished name/TIN before filing 1099s to avoid B-notices.

---

## Worked example — a single-member LLC consultant taxed as a disregarded entity

```
Form W-9 (Rev. 3-2024)
  Line 1  Name ............... Jane Doe              (owner's legal name)
  Line 2  Business name ...... Doe Analytics LLC
  Line 3a Classification ..... [x] Individual/sole proprietor or single-member LLC
  Line 4  Exempt payee code .. (blank)
          FATCA code ......... (blank)
  Line 5  Address ............ 42 Elm St
  Line 6  City/State/ZIP ..... Denver, CO 80202
  Part I  TIN (SSN) .......... 123-45-6789
  Part II Signature .......... /Jane Doe/    Date 2026-05-29
```

The payer stores this W-9 and uses the Line 1 name + SSN on the year's 1099-NEC; because a valid certified TIN was furnished, no 24% backup withholding applies.

---

## Validation checklist

- [ ] Line 1 carries the name that matches the TIN on IRS records
- [ ] Exactly one Line 3a federal tax classification is checked
- [ ] Single-member disregarded LLC uses the owner's name and TIN (not "LLC")
- [ ] TIN is a valid 9-digit SSN or EIN with no transposition
- [ ] Exempt payee / FATCA codes entered only where applicable
- [ ] Part II signed and dated by the payee
- [ ] Name/TIN run through IRS TIN Matching before issuing 1099s
- [ ] If no valid W-9, 24% backup withholding applied to reportable payments

---

## Evidence of demand

- Any business paying $600+ to a non-corporate contractor (and other reportable payments) must obtain a TIN, and the IRS directs payers to use Form W-9 for that purpose before issuing 1099s. (Source: IRS, Forms and associated taxes for independent contractors, https://www.irs.gov/businesses/small-businesses-self-employed/forms-and-associated-taxes-for-independent-contractors)
- Failure to obtain a correct, certified TIN forces the payer to apply 24% backup withholding to future payments, a direct financial consequence that drives W-9 collection. (Source: IRS, Backup withholding, https://www.irs.gov/businesses/small-businesses-self-employed/backup-withholding)
- W-9 collection is a precondition for the 1099 series, which the IRS receives in the hundreds of millions annually, making accurate name/TIN/classification capture a high-volume recurring task. (Source: IRS Instructions for the Requester of Form W-9 (03/2024), https://www.irs.gov/instructions/iw9)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
