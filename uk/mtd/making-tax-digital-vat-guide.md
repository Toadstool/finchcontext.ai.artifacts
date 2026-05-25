# UK Making Tax Digital for VAT Guide
## Skill: Making Tax Digital (MTD) for VAT Compliance

---

## Skill Overview

**Name:** UK Making Tax Digital for VAT Guide
**Region:** United Kingdom
**Category:** MTD
**Applies to:** All VAT-registered businesses in the United Kingdom

---

## What This Skill Covers

Making Tax Digital (MTD) for VAT is HMRC's mandatory regime requiring businesses to keep digital VAT records and submit VAT returns using MTD-compatible software through HMRC's API. This skill covers what records must be kept, how the "digital links" requirement works, software options, and how to avoid penalties.

---

## Current Legal Status

| Group | Status |
|---|---|
| VAT-registered businesses | Mandatory for all VAT-registered businesses for VAT periods starting on or after 1 April 2022 (previously only those above the £85,000 threshold) |
| Voluntarily registered (below threshold) | Also mandatory — voluntary VAT registration does not exempt a business from MTD |
| New VAT registrations | Enrolled into MTD automatically as part of the VAT registration process |

---

## Core Requirements

1. **Keep digital records** — maintain VAT records digitally in "functional compatible software".
2. **Use MTD-compatible software** — software that can connect to HMRC's API to submit returns.
3. **Preserve digital links** — data must flow between software programs by digital link, not manual re-keying or copy-paste.
4. **Submit via API** — VAT returns must be filed through software, not the old HMRC online portal.

---

## Records That Must Be Kept Digitally

| Record | Detail |
|---|---|
| Business name and address | Plus VAT registration number |
| VAT accounting scheme | E.g. standard, flat rate, cash accounting |
| Supplies made | Time of supply, value, rate of VAT charged (output tax) |
| Supplies received | Time of supply, value, input VAT to be reclaimed |
| Adjustments and summary totals | VAT account linking records to the return (box totals) |

Note: copies of individual invoices do not all have to be stored in the software, but the transaction-level data above does.

---

## Digital Links Explained

A digital link is an electronic transfer or exchange of data between software programs without manual intervention.

| Acceptable | Not acceptable |
|---|---|
| Linked cells/formulas in a spreadsheet | Re-typing figures from one system into another |
| API transfer between systems | Copy and paste between programs |
| Import/export of CSV or XML files | Manually consolidating totals by hand |
| Bridging software pulling from a spreadsheet | Hand-written notes transcribed into the return |

If you use multiple programs (e.g. a spreadsheet plus bookkeeping software), each link in the chain from source data to submitted return must be digital.

---

## Software Options

| Option | Best for |
|---|---|
| Full MTD accounting software | Businesses wanting end-to-end bookkeeping and submission in one tool |
| Bridging software | Businesses keeping records in spreadsheets that need an API connection to HMRC |
| API-enabled spreadsheets/add-ins | Spreadsheet-based record keepers wanting minimal workflow change |

Check HMRC's published list of recognised MTD-compatible software before committing.

---

## Submission Workflow

1. Maintain transaction-level VAT data in compatible software throughout the period.
2. Reconcile the VAT account and confirm box totals (boxes 1–9).
3. Authenticate the software with HMRC (Government Gateway / OAuth grant).
4. Submit the return through the software before the deadline (usually one calendar month and 7 days after the period end).
5. Confirm the submission receipt and store the obligation/return reference.

---

## Penalties for Non-Compliance

HMRC's points-based penalty system applies to MTD VAT:
- **Late submission:** each late return earns a penalty point; a fixed £200 penalty applies once the points threshold for your filing frequency is reached.
- **Late payment:** charged as a percentage of outstanding VAT, increasing the longer it remains unpaid, plus interest.
- **Record-keeping failures:** penalties can apply for not keeping records digitally or not using digital links.

---

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| Submission rejected by HMRC | Software not authorised / expired authorisation | Re-grant authority via the Government Gateway OAuth flow |
| "Manual adjustment" flagged | Copy-paste between systems | Replace with a digital link (formula, import/export, or API) |
| Wrong period shown | Return submitted against the wrong open obligation | Retrieve obligations from HMRC API and match the correct period |
| Figures don't match VAT account | Adjustments not recorded digitally | Record all adjustments in the software, not outside it |

---

## Compliance Checklist

- [ ] Business confirmed as enrolled in MTD for VAT with HMRC
- [ ] All VAT records kept digitally in functional compatible software
- [ ] Digital links in place across every program in the data chain
- [ ] MTD-compatible or bridging software selected and authorised with HMRC
- [ ] VAT returns submitted via API, not the legacy online portal
- [ ] Submission and payment deadlines tracked to avoid penalty points
- [ ] Records retained for at least 6 years

---

## Resources

- HMRC Making Tax Digital for VAT: gov.uk/government/collections/making-tax-digital-for-vat
- Find MTD-compatible software: gov.uk/guidance/find-software-thats-compatible-with-making-tax-digital-for-vat
- VAT record keeping rules: gov.uk/vat-record-keeping
- HMRC penalty points system: gov.uk/guidance/penalty-points-and-penalties-if-you-submit-your-vat-return-late

---

*Last updated: 2026-05-25 — thresholds, penalty figures, and deadlines are subject to change; verify current HMRC guidance before relying on this document*
