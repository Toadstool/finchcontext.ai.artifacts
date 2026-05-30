# Build ACA 1095-B / 1094-B AIR E-File (XML)

## Skill: Convert minimum-essential-coverage data into ACA AIR XML for Forms 1094-B / 1095-B

**Region:** United States
**Category:** Health insurance
**Does:** Takes coverage data from a provider of minimum essential coverage (insurer, self-insured small employer, or government program) and maps it onto Forms 1095-B (statements) and 1094-B (transmittal), producing the ACA Information Returns (AIR) XML for IRS electronic filing.

**Authority:** IRC § 6055; IRS Form 1095-B and Form 1094-B with instructions; IRS ACA Information Returns (AIR) e-file program

> Forms 1094-B/1095-B report **minimum essential coverage** under IRC § 6055 so the IRS can administer the individual coverage provisions. They are filed by **health insurance issuers, self-insured employers that are NOT Applicable Large Employers, and government programs** (ALEs that self-insure report on 1095-C Part III instead). Filers of **10 or more information returns in aggregate must e-file** through AIR, which requires a Transmitter Control Code (TCC). This skill builds the return content; it does not perform the AIR authentication handshake. Confirm forms, schema version, and deadlines against the current AIR Publications before transmitting.

---

## Input data required

| Input | Form field |
|---|---|
| Responsible individual (covered person) name, SSN/DOB | 1095-B Part I |
| Coverage origin code (A–G: SHOP, government, issuer, self-insured, other) | 1095-B Part I, Line 8 |
| Issuer/other coverage provider name, EIN, contact, address | 1095-B Part III |
| Each covered individual: name, SSN (or DOB if no SSN) | 1095-B Part IV |
| Months of coverage per covered individual | 1095-B Part IV (all-12 or monthly boxes) |
| Filer (transmitter) name, EIN, contact | 1094-B transmittal |
| Total number of 1095-B forms transmitted | 1094-B, Line 5 |
| Tax year | Header / transmittal |
| Transmitter Control Code (TCC) | AIR submission metadata |

---

## Input → field mapping and rules

| Field | Source | Rule |
|---|---|---|
| Origin of coverage (Line 8) | Coverage type | A = SHOP; B = employer self-insured; C = government (Medicaid/CHIP/Medicare/etc.); D = individual market; E/F/G as defined |
| Covered individual SSN | Member record | Provide SSN (TIN); use **date of birth only if** the SSN is genuinely unavailable after solicitation |
| Covered all 12 months | Eligibility record | Check the "Covered all 12 months" box when applicable; otherwise mark each covered month |
| Coverage provider (Part III) | Issuer/employer data | Name, EIN, and contact for the entity reporting the coverage |
| 1094-B total forms (Line 5) | Count of 1095-B | Must equal the number of 1095-B records transmitted |
| TransmissionType (AIR) | Filing kind | "O" original, "C" correction, "R" replacement in the AIR manifest |

---

## Calculation / format rules

- A person has **minimum essential coverage** for a month if covered on **any one day** of that month; report that month as covered.
- "Covered all 12 months" is a shortcut for individuals covered every month; otherwise mark the specific monthly boxes.
- The **10-return e-file threshold** aggregates across nearly all information-return types (W-2, 1099 series, 1095, etc.); meeting it requires AIR e-file.
- AIR submissions are XML built to the published schema and carry a **Receipt ID**; a transmission can come back **Accepted**, **Accepted with Errors**, or **Rejected**, and errors must be corrected and resubmitted.
- Recipient statements (the 1095-B) must be furnished to covered individuals; under the alternative method, providers may post a clear notice and furnish on request by the applicable date.

---

## Worked example

A self-insured small employer (not an ALE) reporting one employee covered all 12 months of 2025, filing one 1095-B:

```xml
<Form1094BUpstreamDetail>
  <TaxYr>2025</TaxYr>
  <SubmissionId>1</SubmissionId>
  <FilerName>Maple Self-Insured Co</FilerName>
  <FilerEIN>123456789</FilerEIN>
  <TotalForm1095BCnt>1</TotalForm1095BCnt>
  <Form1095BUpstreamDetail>
    <RecordId>1</RecordId>
    <ResponsibleIndividualGrp>
      <PersonName><PersonFirstNm>Mark</PersonFirstNm><PersonLastNm>Toadstool</PersonLastNm></PersonName>
      <SSN>123456789</SSN>
    </ResponsibleIndividualGrp>
    <OriginOfHlthCvrCd>B</OriginOfHlthCvrCd>
    <EmployerSponsoredCvrGrp>
      <BusinessName><BusinessNameLine1Txt>Maple Self-Insured Co</BusinessNameLine1Txt></BusinessName>
      <EmployerEIN>123456789</EmployerEIN>
    </EmployerSponsoredCvrGrp>
    <CoveredIndividualGrp>
      <CoveredIndividualName><PersonFirstNm>Mark</PersonFirstNm><PersonLastNm>Toadstool</PersonLastNm></CoveredIndividualName>
      <SSN>123456789</SSN>
      <CoveredIndividualAllMonthsInd>1</CoveredIndividualAllMonthsInd>
    </CoveredIndividualGrp>
  </Form1095BUpstreamDetail>
</Form1094BUpstreamDetail>
```

Element names are illustrative — build to the current AIR XML schema. Transmit through AIR with a valid TCC and keep the Receipt ID.

---

## Validation checklist

- [ ] Filer is a § 6055 reporter (issuer, non-ALE self-insured employer, or government program) — ALE self-insured uses 1095-C instead
- [ ] Origin-of-coverage code (Line 8) correct for the coverage type
- [ ] Each covered individual has an SSN (DOB only if SSN unavailable after solicitation)
- [ ] "Covered all 12 months" vs monthly boxes set correctly for each person
- [ ] 1094-B total (Line 5) equals the number of 1095-B records transmitted
- [ ] E-file required if 10+ aggregate information returns; valid TCC obtained
- [ ] XML validates against the current AIR schema; TransmissionType correct (O/C/R)
- [ ] Receipt ID stored; any Accepted-with-Errors items corrected and resubmitted
- [ ] Recipient statements furnished by the applicable deadline

---

## Evidence of demand

- IRC § 6055 requires every provider of minimum essential coverage to report it to the IRS and furnish statements to covered individuals using Forms 1094-B and 1095-B. (Source: IRS, About Form 1095-B, https://www.irs.gov/forms-pubs/about-form-1095-b)
- Filers of 10 or more information returns in aggregate must file electronically, and ACA returns are filed through the IRS AIR system using a Transmitter Control Code. (Source: IRS, Affordable Care Act Information Returns (AIR), https://www.irs.gov/e-file-providers/affordable-care-act-information-returns-air)
- Health insurance issuers and self-insured employers file large volumes of 1095-B statements each year, and AIR transmissions that come back "Accepted with Errors" or "Rejected" must be corrected, creating a recurring, schema-driven filing workload. (Source: IRS, Instructions for Forms 1094-B and 1095-B, https://www.irs.gov/instructions/i109495b)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
