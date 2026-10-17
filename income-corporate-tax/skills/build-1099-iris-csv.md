# Build IRS 1099 E-File (IRIS CSV / A2A XML)

## Skill: Convert payee payment data into an IRIS-ready information-return file

**Region:** United States
**Category:** Information Returns
**Does:** Takes the payer's payee/payment data and maps it onto the IRS Information Returns Intake System (IRIS) intake format — a CSV upload through the IRIS Taxpayer Portal or an XML transmission via IRIS A2A — for electronically filing the 1099 series and related forms.
**System:** IRIS (Information Returns Intake System)

> **Filing season 2027 (tax year 2026) onward, IRIS is the only intake system** — the legacy FIRE system retires and **IRIS does not accept Publication 1220 fixed-width files**. Data must be CSV (portal) or XML (A2A). The IRIS CSV template is **form-specific and tax-year-specific**: download the official template for your form/year and map onto its exact column headers. The columns below are representative groupings, not the verbatim header row.

---

## When e-filing is required

- A filer submitting **10 or more** information returns **in aggregate across all form types** for the year must file electronically. Corrected returns do not count toward the threshold.
- Forms supported by IRIS include the 1099 series (1099-NEC, -MISC, -DIV, -INT, -K, -R, -B, -C, -S, …) and 1097, 1098, 3921, 3922, 5498, and W-2G.

---

## Who gets a 1099-NEC or 1099-MISC (payments made in 2026 onward)

- **The reporting threshold is $2,000, up from $600**, for payments made on or after **January 1, 2026** (IRC §6041 as amended by the One Big Beautiful Bill Act, §70433). It applies to 1099-NEC nonemployee compensation and to the 1099-MISC categories that used the $600 line (rents, prizes and awards, other income, medical and health care payments). Filing season 2027 (tax year 2026) is the **first** season it applies to; 2025 payments filed in 2026 still used $600.
- **The test is the year's total per payee**, not each payment: add every reportable payment to the same payee for the calendar year, then compare the total with the threshold.
- **The threshold is indexed for inflation for payments after 2026.** Use the figure in the instructions for the tax year being filed; do not carry $2,000 forward blindly.
- **Categories with their own thresholds keep them** (for example royalties at $10). Some categories, such as gross proceeds paid to an attorney, follow their own rules: check the current Form 1099-MISC / 1099-NEC instructions rather than applying $2,000 to every box.
- **If you withheld federal income tax under the backup-withholding rules** (for example, a payee who never gave you a valid TIN), the form instructions require a return for that payee **regardless of the amount**. Report the withholding in the form's federal-tax-withheld box.
- **States may not follow.** A state that requires its own 1099 filing can keep a lower threshold; check each state's rule before dropping a payee from a state file.
- Payments to most **corporations** remain exempt. The usual exceptions are attorneys' fees (1099-NEC) and medical and health care payments (1099-MISC). Rely on the payee's Form W-9 tax classification, not on "LLC" or "Inc." in the name.

Screen the payee list with these rules **before** building the CSV, and keep the screening table with the filing so the decision behind every excluded payee can be shown later.

---

## Intake channels

| Channel | Format | Notes |
|---|---|---|
| IRIS Taxpayer Portal | CSV (or manual entry) | Up to **250 returns per CSV file**; one CSV template per form type. **Only the IRS's own template is accepted**: download it from the portal's CSV upload tile for the form and tax year, and fill that file. A CSV in any other layout is rejected. Corrections are keyed in the portal, not uploaded |
| IRIS A2A | XML | System-to-system transmission for high volume; requires a Transmitter Control Code (TCC) and ATS testing |

Both require an IRIS **Transmitter Control Code (TCC)** (apply via the IR Application for TCC).

---

## Input data required (per return)

| Group | Fields |
|---|---|
| Issuer / Payer | EIN, name, address, phone; transfer-agent flag |
| Recipient / Payee | TIN (SSN/EIN/ITIN), TIN type, name, address, account number |
| Form selection | form type (e.g. 1099-NEC) and tax year — fixes which boxes apply |
| Amounts | the form's numbered boxes (e.g. 1099-NEC Box 1 nonemployee comp, Box 4 federal income tax withheld) |
| Indicators | corrected, void, 2nd TIN notice, FATCA filing requirement |
| State (CF/SF) | state code, state ID, state income, state tax withheld |

---

## CSV column groups (representative)

A single CSV row = one recipient's return for the chosen form. Map your source onto the official template's headers, which fall into these blocks:

```
Issuer block:    IssuerTIN, IssuerName, IssuerAddress, IssuerCity, IssuerState, IssuerZip, IssuerPhone
Recipient block: RecipientTINType, RecipientTIN, RecipientName, RecipientAddress, RecipientCity, RecipientState, RecipientZip, AccountNumber
Amount block:    Box1, Box2, ... (form-specific — e.g. 1099-NEC: Box1 NonemployeeComp, Box4 FedTaxWithheld)
Indicator block: CorrectedInd, VoidInd, SecondTINNotice, FATCAFilingRequirement
State block:     StateCode, StateIDNumber, StateIncome, StateTaxWithheld
```

### Worked example — 1099-NEC CSV (illustrative columns)

Tax year 2026. Acme LLC's payments ledger has three contractors. Screen them first:

| Payee (from Form W-9) | Tax classification | 2026 payments, total | 1099-NEC? |
|---|---|---|---|
| Beta Consulting LLC, EIN 98-7654321 | LLC taxed as a partnership | 15,000.00 | **Yes**: over $2,000, not a corporation |
| Jane Doe, SSN 123-45-6789 | Individual / sole proprietor | 4,200.00 | **Yes**: over $2,000 |
| Carl Ruiz, SSN on file | Individual / sole proprietor | 1,850.00 | **No**: under the $2,000 threshold for 2026, and no backup withholding applied |

Under the pre-2026 $600 rule Carl Ruiz would have received a 1099-NEC; for tax year 2026 he does not. Only the two qualifying payees go into the file:

```csv
IssuerTIN,IssuerName,IssuerCity,IssuerState,IssuerZip,RecipientTINType,RecipientTIN,RecipientName,RecipientAddress,RecipientCity,RecipientState,RecipientZip,AccountNumber,Box1,Box4,StateCode,StateTaxWithheld
12-3456789,Acme LLC,Austin,TX,78701,EIN,98-7654321,Beta Consulting LLC,7 Market St,Dallas,TX,75201,A1001,15000.00,0.00,TX,0.00
12-3456789,Acme LLC,Austin,TX,78701,SSN,123-45-6789,Jane Doe,42 Elm St,Denver,CO,80202,A1002,4200.00,0.00,CO,0.00
```

Amounts are decimal dollars-and-cents. Use the form's own box numbering — `Box1` on 1099-NEC is nonemployee compensation; on 1099-INT it is interest income. Always match the template for the exact form and year.

---

## Key deadlines (typical)

| Form | To recipient | To IRS (e-file) |
|---|---|---|
| 1099-NEC | January 31 | January 31 |
| Most other 1099s | January 31 (some Feb 15) | March 31 (e-file) |

Confirm the current year's dates; weekend/holiday dates roll to the next business day. For tax year 2026, January 31, 2027 falls on a Sunday, so 1099-NEC is due **Monday, February 1, 2027**.

---

## Calculation / data rules

- TIN must be 9 digits; set `RecipientTINType` correctly (`SSN`, `EIN`, or `ITIN`). Consider TIN matching before filing to avoid B-notices.
- Money fields are dollars and cents (2 decimals); do not include `$` or thousands separators.
- A **corrected** return sets the corrected indicator and is filed as its own submission; corrections do not count toward the 10-return threshold.
- For combined federal/state filing, include the state block; IRIS forwards to participating states (verify CF/SF participation for the form).

---

## Validation checklist

- [ ] Filer enrolled with an IRIS TCC; channel chosen (portal CSV ≤ 250/file, or A2A XML)
- [ ] Correct **form-specific, current-year** IRIS CSV template, downloaded from the Taxpayer Portal, used as the file (not a home-made layout, and not a Publication 1220 file)
- [ ] Issuer EIN, name, and address complete
- [ ] Payees screened against the tax year's threshold ($2,000 for 2026 payments; inflation-indexed after 2026), with per-payee annual totals, corporation exemptions and backup-withholding cases applied
- [ ] Each recipient has a valid 9-digit TIN with the right TIN type
- [ ] Form box amounts mapped to the correct numbered boxes; 2-decimal money, no symbols
- [ ] Corrected/void/FATCA indicators set where applicable
- [ ] State block populated when filing combined federal/state
- [ ] Aggregate return count and deadlines checked (1099-NEC: Jan 31)

---

*Last updated: 2026-10-17 — FIRE retired at the end of 2026, so tax-year-2026 returns filed in 2027 go through IRIS; the 1099-NEC/MISC reporting threshold is $2,000 for payments made in 2026 (inflation-indexed after 2026). Confirm the IRIS CSV template column headers, supported forms, A2A XML schema, thresholds and deadlines for your form and tax year against the current IRS instructions and IRIS guidance before use.*
