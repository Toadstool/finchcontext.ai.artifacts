# Complete Form I-9 and Create an E-Verify Case

## Skill: Convert new-hire identity/work-authorization data into a Form I-9 and an E-Verify case

**Region:** United States
**Category:** Government services — employment eligibility
**Does:** Takes a new employee's identity and employment-authorization data and maps it onto USCIS Form I-9 (Employment Eligibility Verification), then assembles the data needed to create an E-Verify case, producing the field values and the timing/decision rules for both.

**Authority:** Immigration Reform and Control Act (8 U.S.C. § 1324a); USCIS Form I-9 (current edition) and Handbook for Employers (M-274); E-Verify (DHS/USCIS + SSA)

> Every U.S. employer must complete Form I-9 for each new hire. The employee completes **Section 1 no later than the first day of employment**, and the employer completes **Section 2 within three business days** of the start date by examining acceptable documents (one List A document, or one List B + one List C document). E-Verify is voluntary for most employers but **mandatory** for federal contractors with the FAR E-Verify clause and in some states; an E-Verify case must be created **by the third business day** after the start date. Use only the current Form I-9 edition. Confirm the edition date, lists, and timing against USCIS before use.

---

## Input data required

| Input | Form I-9 field |
|---|---|
| Employee legal name, other names used | Section 1 |
| Address, date of birth, SSN (SSN required if using E-Verify) | Section 1 |
| Citizenship/immigration status attestation | Section 1 (status box 1–4) |
| For noncitizens authorized to work: A-Number/USCIS number, Form I-94, or foreign passport + expiry | Section 1 |
| Preparer/translator certification, if used | Supplement A |
| Document(s) presented (List A, or List B + List C) | Section 2 |
| Document title, issuing authority, number, expiration | Section 2 |
| Employee first day of employment | Section 2 |
| Employer/representative name, title, signature, date | Section 2 |
| (Reverification/rehire) updated authorization | Supplement B |

---

## Input → field mapping and rules

| Field | Source | Rule |
|---|---|---|
| Section 1 status | Employee attestation | Exactly one of: U.S. citizen; noncitizen national; lawful permanent resident; noncitizen authorized to work |
| A-Number / I-94 / passport | LPR or work-authorized noncitizen | Required for status 3/4; include expiration where applicable |
| Section 2 documents | Employee's choice from the Lists of Acceptable Documents | **One List A** OR **one List B + one List C**; the employer may not specify which documents |
| Document fields | Original document | Record title, issuing authority, number, expiration; do not accept expired documents |
| First day of employment | Hire record | Drives the three-business-day Section 2 deadline |
| Employer attestation | Authorized representative | Sign/date after physically (or via authorized alternative procedure) examining documents |
| E-Verify case | Section 1 + Section 2 data | Enter after Section 2 is complete; SSN required |

---

## Calculation / timing and decision rules

- **Section 1**: completed and signed by the employee **no later than the first day of employment** (may be done after acceptance of the job offer, not before).
- **Section 2**: completed by the employer **within three business days** of the first day of employment (if the job lasts fewer than three days, by the first day).
- Documents must be **unexpired** and reasonably appear genuine and to relate to the person; accept either **one List A** document or a **List B + List C** combination.
- **E-Verify** case creation deadline: by the **third business day** after the employee starts work. Possible results: **Employment Authorized**, **Tentative Nonconfirmation (Mismatch)** — give the employee the Further Action Notice and the chance to contest — or **Final Nonconfirmation**.
- Retain the I-9 for the **later of three years after the date of hire or one year after employment ends**.

---

## Worked example

A U.S. citizen hired with a start date of June 1, 2026, who presents a U.S. passport (a List A document):

```
Section 1 (by employee, on/before 06/01/2026)
  Name ................... Toadstool, Mark
  Citizenship status .... 1 - A citizen of the United States
  SSN ................... 123-45-6789  (provided; required for E-Verify)
  Signature / date ...... [signed] 05/30/2026

Section 2 (by employer, by 06/03/2026 - within 3 business days)
  First day of employment  06/01/2026
  List A document ....... U.S. Passport
    Issuing authority ... U.S. Department of State
    Document number ..... 5100xxxxx
    Expiration .......... 04/2031
  Employer rep / title .. HR Manager
  Signature / date ...... [signed] 06/01/2026

E-Verify case (by 06/03/2026)
  Result ................ Employment Authorized
```

Store the completed I-9 securely (separate from the personnel file) and record the E-Verify case number.

---

## Validation checklist

- [ ] Current Form I-9 edition used
- [ ] Section 1 completed/signed by the employee no later than the first day of employment
- [ ] Section 2 completed within three business days of the start date
- [ ] Exactly one List A document, or one List B + one List C, recorded; all unexpired
- [ ] Citizenship/immigration status box and any A-Number/I-94/passport data consistent
- [ ] Employer attestation signed and dated after examining original documents
- [ ] E-Verify case created by the third business day (where E-Verify applies); SSN present
- [ ] Any Tentative Nonconfirmation handled with the Further Action Notice and contest rights
- [ ] I-9 retained for the later of 3 years after hire or 1 year after separation

---

## Evidence of demand

- Federal law requires every U.S. employer to verify the identity and employment authorization of each person hired by completing Form I-9, with civil and criminal penalties for noncompliance. (Source: USCIS, I-9 Central, https://www.uscis.gov/i-9-central)
- Section 1 must be completed by the first day of employment and Section 2 within three business days, fixed deadlines that apply to every new hire. (Source: USCIS, Form I-9 Acceptable Documents / Completing Form I-9, https://www.uscis.gov/i-9-central/form-i-9-resources)
- E-Verify is mandatory for federal contractors subject to the FAR E-Verify clause and for employers in several states, and cases must be created by the third business day after the start date — a recurring, time-bound obligation. (Source: E-Verify, Create a Case, https://www.e-verify.gov/employers/verification-process)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
