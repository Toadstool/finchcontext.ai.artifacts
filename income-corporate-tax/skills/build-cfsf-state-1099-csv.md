# Build a Combined Federal/State Filing (CF/SF) 1099 CSV

## Skill: Map 1099 state withholding onto the IRIS CF/SF state columns

**Region:** United States
**Category:** Information Returns (IRIS — Combined Federal/State Filing)
**Does:** Takes 1099 returns that carry state income and state tax withheld and populates the IRIS Taxpayer Portal CSV **state block** for the Combined Federal/State Filing (CF/SF) program — so the IRS forwards the data to participating states — while flagging recipients in states that require direct filing instead.
**System:** IRIS (Information Returns Intake System) — CF/SF program

> **CF/SF lets one IRIS submission satisfy both the IRS and a participating state** — the IRS forwards the return to the state's revenue department. Not every state participates, and some participating states still require **direct** filing when state tax was withheld. Populating the state columns does **not** replace a state's own filing where the state mandates it. The participating-state list below is representative — confirm current CF/SF participation and any direct-filing/withholding rules with each state before relying on forwarding.

---

## How CF/SF works

- The IRS receives the 1099 through IRIS and **forwards** the return to the recipient's state if that state participates in CF/SF and the return carries the state block.
- The state block adds **state code, state payer ID, state income, and state tax withheld** to the federal row.
- A single recipient with income split across two states needs **two state entries** (one per state).
- States **not** in CF/SF, or states that require direct filing of withholding, must be filed with the state separately — CF/SF forwarding is not enough.

---

## Input data required (state block, per return)

| Field | Notes |
|---|---|
| State code | 2-letter USPS code of the recipient's state |
| State payer ID | The payer's state withholding/registration number for that state |
| State income | Amount of the box income attributable to that state |
| State tax withheld | State income tax withheld (often Box 5/16 depending on form) |

---

## Source → IRIS CSV state-block field map

| From the source | → IRIS CSV column |
|---|---|
| Recipient state | `StateCode` |
| Payer's state withholding ID | `StateIDNumber` |
| State portion of income | `StateIncome` |
| State income tax withheld | `StateTaxWithheld` |
| (second state, if split) | a second `StateCode`/`StateIDNumber`/`StateIncome`/`StateTaxWithheld` set |

---

## Worked example (end-to-end)

### Input — a 1099-NEC with Colorado withholding and a two-state recipient

```
Payer: Acme LLC, EIN 12-3456789, Austin TX 78701; CO state withholding ID CO-998877
Recipient 1: Beta Consulting LLC (EIN 98-7654321), Dallas TX 75201, acct A1001
  Box1 15000.00; Texas has no income tax → no state withholding, CF/SF not needed
Recipient 2: Jane Doe (SSN 123-45-6789), Denver CO 80202, acct A1002
  Box1 4200.00; Colorado tax withheld 210.00; CO participates in CF/SF
```

### After normalization (intermediate)

- Recipient 1 (TX): no state income tax — leave the state block empty; nothing to forward.
- Recipient 2 (CO): CO participates in CF/SF → populate `StateCode` `CO`, `StateIDNumber` `CO-998877`, `StateIncome` `4200.00`, `StateTaxWithheld` `210.00`.

### Output — IRIS 1099-NEC CSV with the CF/SF state block

```csv
IssuerTIN,IssuerName,IssuerCity,IssuerState,IssuerZip,RecipientTINType,RecipientTIN,RecipientName,RecipientCity,RecipientState,RecipientZip,AccountNumber,Box1,StateCode,StateIDNumber,StateIncome,StateTaxWithheld
123456789,Acme LLC,Austin,TX,78701,EIN,987654321,Beta Consulting LLC,Dallas,TX,75201,A1001,15000.00,,,,
123456789,Acme LLC,Austin,TX,78701,SSN,123456789,Jane Doe,Denver,CO,80202,A1002,4200.00,CO,CO-998877,4200.00,210.00
```

Transformations shown: `IssuerTIN`/`RecipientTIN` hyphens stripped to 9 digits (`12-3456789` → `123456789`, `98-7654321` → `987654321`, `123-45-6789` → `123456789`), matching the IRIS CSV TIN rule; the Texas recipient's state columns stay empty (no state income tax, nothing to forward); the Colorado recipient's state block is populated with the payer's CO withholding ID and the state income/withholding as 2-decimal dollars. If Jane Doe's income were split CO/NM, a second state set (`NM`, its payer ID, its income, its withholding) would be added.

---

## Code tables

### CF/SF participation (representative — verify current year)

| Status | Examples |
|---|---|
| Participates in CF/SF | CO, GA, AZ, NE, WI, and others |
| No state income tax (no CF/SF need) | TX, FL, WA, NV, SD, WY, AK, TN, NH |
| Often requires **direct** filing when tax is withheld | CA, PA, and others — confirm per state |

Treat this as a starting point; CF/SF membership and direct-filing rules change — check each state's current requirements.

---

## Calculation / data rules

- **State income ≤ federal box income:** the sum of state income across a recipient's state entries should not exceed the federal amount for that box; flag a mismatch.
- **Withholding implies a state block:** if state tax was withheld, the state code, payer state ID, and state income are all required — ask if any is missing.
- **No-tax states:** leave the state block empty for recipients in states with no income tax.
- **Direct-filing flag:** when a participating state still mandates direct filing of withholding, mark the recipient for a separate state filing even though the CF/SF block is populated.
- **Amounts** are 2-decimal dollars-and-cents, no symbols.

---

## Validation checklist

- [ ] State block populated only for recipients with state income/withholding
- [ ] Each populated block has state code, payer state ID, state income, and state tax withheld
- [ ] Multi-state recipients carry one state set per state
- [ ] Recipient's state confirmed to participate in CF/SF; non-participating/direct-filing states flagged for separate filing
- [ ] State income does not exceed the federal box income; amounts 2-decimal, no symbols
- [ ] No-income-tax-state recipients left with an empty state block
- [ ] Correct current-year IRIS CSV template used; filer enrolled with an IRIS TCC

---

*Last updated: 2026-09-27 — CF/SF forwarding runs through IRIS as FIRE retires after TY2026. Confirm current CF/SF state participation, direct-filing requirements, and the IRIS CSV state-block headers against IRS and each state's guidance before use.*
