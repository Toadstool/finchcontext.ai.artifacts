# Build FBAR (FinCEN Form 114, Report of Foreign Bank and Financial Accounts)

## Skill: Convert foreign-account data into a FinCEN Form 114 (FBAR) filing

**Region:** United States
**Category:** Regulatory filings
**Does:** Takes a U.S. person's foreign financial-account data for a calendar year and maps it onto FinCEN Form 114, the FBAR, producing the field values for electronic submission through the BSA E-Filing System (individual online form or batch XML).

**Authority:** Bank Secrecy Act (31 U.S.C. § 5314); 31 CFR 1010.350; FinCEN Form 114 (filed via the BSA E-Filing System)

> The FBAR is filed with FinCEN, **not** with a federal income tax return. A U.S. person must file if the aggregate value of all foreign financial accounts exceeds **$10,000 at any time** during the calendar year. Maximum account value is reported in **U.S. dollars** using the Treasury year-end exchange rate. The FBAR is due **April 15** with an **automatic extension to October 15** — no extension request is needed. Penalties for non-willful and willful violations are severe; confirm the threshold, rate, and deadline before filing.

---

## Input data required

| Input | FBAR field |
|---|---|
| Filer type (individual / entity) and filing year | Part I — Filer information |
| Filer name, TIN (SSN/EIN), date of birth, address | Part I |
| Number of foreign accounts being reported | Part I — count |
| For each account: maximum value during the year (USD) | Part II/III — maximum account value |
| For each account: account number | Part II/III — account number |
| For each account: financial-institution name and address | Part II/III — institution |
| Account type (bank / securities / other) | Part II/III — type |
| Whether filer has financial interest or only signature authority | Part II vs Part IV |
| Joint owner / consolidated entity details, if applicable | Part III / Part V |

---

## Input → field mapping and rules

| Field | Source | Rule |
|---|---|---|
| Filer TIN | SSN (individual) or EIN (entity) | Required; select correct TIN type |
| Maximum account value | Highest balance during the year | Convert to USD using the **Treasury year-end** exchange rate; round **up** to the next whole dollar |
| Account number | Statement / institution | As shown by the institution; if none, use a description |
| Institution name & address | Statement | Full foreign address including country |
| Financial interest vs signature authority | Ownership analysis | Financial interest → Part II/III; signature authority only → Part IV |
| Value unknown | When max cannot be determined | Check the "value unknown" box and report best estimate |
| Joint accounts | Co-owner data | Report full maximum value; principal joint owner info in Part III |

---

## Calculation / format rules

- Filing is required when the **aggregate** maximum value of all foreign financial accounts exceeds **$10,000** at any point in the calendar year — even if no single account exceeds it.
- Report each account's **maximum value during the year** (not the year-end balance) converted to USD at the **Treasury Reporting Rates of Exchange** for the last day of the year; round each value **up to the next whole dollar**.
- Aggregate the **maximum values** of all accounts only to test the $10,000 threshold; do not net.
- "Foreign financial account" includes bank, securities, mutual-fund, and certain other accounts located outside the United States.
- The FBAR is **separate** from IRS Form 8938 (FATCA); filing one does not satisfy the other.

---

## Worked example

A U.S. citizen with two foreign accounts during 2025: a UK bank account peaking at £6,000 and a German securities account peaking at €5,000 (illustrative year-end rates GBP 1.27, EUR 1.10):

```
Part I  Filer ............. Individual, calendar year 2025
        Name / SSN ........ Mark Toadstool / 123-45-6789
        Accounts reported . 2
Part II Account 1 (financial interest)
        Type .............. Bank
        Max value ......... £6,000 x 1.27 = $7,620  -> report 7620
        Institution ....... Barclays Bank PLC, London, United Kingdom
Part II Account 2 (financial interest)
        Type .............. Securities
        Max value ......... EUR 5,000 x 1.10 = $5,500 -> report 5500
        Institution ....... Deutsche Bank AG, Frankfurt, Germany
Aggregate test ............ 7620 + 5500 = 13120 > 10000  -> FBAR required
Deadline .................. April 15, 2026 (automatic extension to Oct 15, 2026)
```

File through the BSA E-Filing System; save the BSA tracking ID / acknowledgement as proof of filing.

---

## Validation checklist

- [ ] Aggregate maximum value of all foreign accounts exceeds **$10,000** for the year
- [ ] Each maximum value converted to USD using the Treasury year-end rate and rounded up
- [ ] Correct filer TIN type (SSN for individuals, EIN for entities)
- [ ] Financial-interest accounts in Part II/III; signature-authority-only accounts in Part IV
- [ ] Institution name, address, and country complete for every account
- [ ] Filed by **April 15** (or by the automatic-extension date of **October 15**)
- [ ] Submitted via the BSA E-Filing System; BSA tracking ID retained as the receipt

---

## Evidence of demand

- The FBAR is a mandatory annual report under the Bank Secrecy Act for any U.S. person whose foreign accounts exceed $10,000 in aggregate, filed separately from the income-tax return through FinCEN's BSA E-Filing System. (Source: IRS, Report of Foreign Bank and Financial Accounts (FBAR), https://www.irs.gov/businesses/small-businesses-self-employed/report-of-foreign-bank-and-financial-accounts-fbar)
- The FBAR carries an automatic extension to October 15 each year, and millions of FBARs are filed annually given the breadth of the U.S.-person definition and the low $10,000 threshold. (Source: FinCEN, Report Foreign Bank and Financial Accounts, https://www.fincen.gov/report-foreign-bank-and-financial-accounts)
- Penalties are substantial — non-willful penalties apply per report and willful penalties can reach the greater of a fixed amount or 50% of account balances — making accurate, timely filing a serious compliance need. (Source: 31 U.S.C. § 5321, https://www.law.cornell.edu/uscode/text/31/5321)

---

*Last updated: 2026-05-29 — confirm field names, identifiers, thresholds, and deadlines against the official documentation before use.*
