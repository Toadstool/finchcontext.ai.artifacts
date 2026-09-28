# Validate Payee Bank Details Before a Payment Run

## Skill: Screen a payee bank-detail file for structural, national and fraud-control failures before the payment file is built

**Region:** Global (IBAN/ISO 13616, BIC/ISO 9362, plus national account schemes)
**Category:** Payments — beneficiary master-data validation and payment-fraud control
**Does:** Takes a payee master extract or a payment-run proposal and validates every beneficiary's bank details **before** a payment file is built: IBAN check digits and country length, BIC format and country agreement, US ABA routing check digit, UK sort code, Australian BSB, Canadian transit, currency/scheme compatibility, and the bank-detail **change controls** that stop business-email-compromise payments. Emits a pass / fail / hold register with a machine-readable reason per payee.
**Schema version:** `payee-validation v1`

> The AI validates structure, checksums and change-control evidence. It cannot confirm that an account *belongs to* the payee — only a confirmation-of-payee service or an out-of-band callback to a number from your own records can do that. Never treat a `pass` here as authorisation to release a payment to newly changed details.

---

## When this applies

- **Before every payment run** — a failed IBAN is a returned payment, a bank charge and a delayed supplier; a *valid* IBAN belonging to a fraudster is far worse.
- **Vendor master onboarding and change requests** — the moment a supplier's bank details change is the single highest-risk event in accounts payable.
- **Migrating a payee master** between ERP or banking platforms.
- **After a returned payment** — re-validating the details that caused an `AC01`/`AC04`/`RC01` reject.

---

## Validation procedure

1. **Read the source.** Accept a payee master or payment proposal as CSV, JSON, XML or pasted table. Required per payee: payee ID, legal name, country, account identifier (IBAN or national account number), bank identifier (BIC, routing number, sort code, BSB, transit), payment currency and payment method. Optional but important: the **change evidence** block (date changed, changed by, verification method, verifier, verification date).
2. **Classify the account scheme.** From the payee country and the shape of the account identifier decide which scheme applies: IBAN, US ACH/wire, UK domestic, AU domestic, CA domestic, or *other national* (validated for length/character class only, with the limitation stated).
3. **Validate the IBAN** where the scheme is IBAN: strip spaces, upper-case, check the country code is a real ISO 3166-1 alpha-2 registered for IBAN, check the length matches the country's registered IBAN length, then run the **mod-97-10 check** — move the first four characters to the end, replace each letter with its number (`A`=10 … `Z`=35), and the resulting integer mod 97 must equal **1**.
4. **Validate the BIC** where present: 8 or 11 characters, `AAAAKKLL[BBB]` — 4 alphabetic bank code, 2 alphabetic ISO country code, 2 alphanumeric location code, optional 3 alphanumeric branch. The BIC country **must equal** the IBAN country unless the payee explicitly banks cross-border; a mismatch is a `warn`, not a silent pass.
5. **Validate national schemes.**
   - **US ABA routing number** — 9 digits, and the weighted checksum `3(d1+d4+d7) + 7(d2+d5+d8) + (d3+d6+d9) mod 10 = 0`. The first two digits must fall in a valid Federal Reserve range (`01`–`12`, `21`–`32`, `61`–`72`, `80`).
   - **UK sort code** — exactly 6 digits; account number 8 digits (6- or 7-digit accounts must be zero-padded left by the bank's own rule, which the user must confirm). Full modulus checking requires the VocaLink weight table; where it is not supplied, report `structural-only` rather than claiming a modulus pass.
   - **Australian BSB** — 6 digits, `BBB-BBB`, first digit a valid institution range.
   - **Canadian transit** — 5-digit transit + 3-digit institution; account 7–12 digits.
6. **Check scheme / currency / method compatibility.** SEPA credit transfer and SEPA direct debit require an IBAN in a SEPA country and EUR; a US ACH payment requires a routing number and USD; a Bacs payment requires a sort code and GBP. A currency the scheme cannot carry is a `fail`, not a warning.
7. **Apply the change controls.** For any payee whose bank details changed within the **lookback window** (default 90 days — confirm with the user), require documented evidence: the verification method (`callback-to-known-number`, `confirmation-of-payee`, `penny-test`, `in-person`), the verifier's name, and the verification date. Missing or self-certified evidence produces a `hold`, never a `pass`. Details changed **and** paid in the same cycle, or a change arriving by email only, are always `hold`.
8. **Detect the classic fraud patterns.** Flag: the same account number appearing under two different payee names; a payee name and an account name that do not match; a domestic supplier suddenly banking in a different country; a change request whose email domain differs by one character from the supplier's known domain; and a new payee created and paid within the same run.
9. **Emit.** One record per payee with `status` (`pass` / `warn` / `hold` / `fail`), the failed checks with codes, and a plain-sentence remediation. Summarise the run: counts by status and the total value blocked.

---

## Source → validation field map

| From the source | → Output field |
|---|---|
| Payee ID | `payees[].payeeId` |
| Legal name | `payees[].name` |
| Country (ISO 3166-1 alpha-2) | `payees[].country` |
| IBAN / national account number | `payees[].account`, `payees[].scheme` |
| BIC / routing / sort code / BSB / transit | `payees[].bankId` |
| Payment currency | `payees[].currency` |
| Payment method | `payees[].method` |
| Payment amount this run | `payees[].amount` (drives `valueBlocked`) |
| Bank-detail change date | `payees[].change.changedOn` |
| Verification method / verifier / date | `payees[].change.verification` |

---

## Output structure

```
payee-validation v1
├── header    (runId, validatedAt, lookbackDays, payeeCount)
├── payees[]  (per payee: scheme, checks[], status, remediation)
├── patterns[] (cross-payee findings: duplicate accounts, name mismatches)
├── summary   (counts by status, value blocked, value released)
└── limitations (what this skill did NOT verify)
```

---

## Code tables

### Check codes

| Code | Check | Severity when failed |
|---|---|---|
| `IBAN_LENGTH` | IBAN length matches the country's registered length | fail |
| `IBAN_MOD97` | mod-97-10 check digits resolve to 1 | fail |
| `IBAN_COUNTRY` | Country code is registered for IBAN | fail |
| `BIC_FORMAT` | 8 or 11 characters, correct character classes | fail |
| `BIC_COUNTRY_MATCH` | BIC country equals account country | warn |
| `ABA_CHECKSUM` | 3-7-1 weighted checksum ≡ 0 mod 10 | fail |
| `ABA_PREFIX` | First two digits in a valid Federal Reserve range | fail |
| `SORTCODE_FORMAT` | 6 digits, account 8 digits | fail |
| `BSB_FORMAT` | 6 digits, valid institution range | fail |
| `TRANSIT_FORMAT` | 5-digit transit + 3-digit institution | fail |
| `SCHEME_CURRENCY` | Currency is carriable by the chosen scheme | fail |
| `METHOD_MATCH` | Bank identifier type matches the payment method | fail |
| `CHANGE_UNVERIFIED` | Details changed in the window with no verification evidence | hold |
| `CHANGE_SAME_CYCLE` | Details changed and paid in the same run | hold |
| `DUP_ACCOUNT` | Same account under two payee names | hold |
| `NAME_ACCOUNT_MISMATCH` | Payee name ≠ account holder name | hold |
| `NEW_PAYEE_IMMEDIATE_PAY` | Payee created and paid in the same run | hold |

### Status

| Status | Meaning | Payment file? |
|---|---|---|
| `pass` | All checks clear | Include |
| `warn` | Non-blocking anomaly, documented | Include, note on the approval pack |
| `hold` | Structurally valid but a control failed | **Exclude** until a human clears it |
| `fail` | Structurally invalid; the bank would reject it | **Exclude** and correct the master |

### Verification method (bank-detail changes)

| Code | Acceptable alone? |
|---|---|
| `callback-to-known-number` | Yes — number taken from your own records, never from the change request |
| `confirmation-of-payee` | Yes, where the scheme supports it |
| `penny-test` | Yes, where the payee confirms the exact amount received |
| `in-person` | Yes, documented |
| `email-confirmation` | **No** — the compromised channel cannot verify itself |
| `letterhead` | **No** — trivially forged |

---

## Calculation rules

- **IBAN mod-97-10**: rearrange `CCkkBBAN` → `BBANCCkk`; map `A`→10 … `Z`→35; interpret as a decimal integer; the integer **mod 97 must equal 1**. Compute the modulus piecewise (take the remainder every 9 digits) rather than building one enormous number.
- **ABA checksum**: with digits `d1…d9`, `(3(d1+d4+d7) + 7(d2+d5+d8) + (d3+d6+d9)) mod 10` must be `0`.
- **Value blocked** = Σ `amount` of every payee whose status is `hold` or `fail`, recomputed from the payee rows.
- **Value released** = Σ `amount` of every `pass` and `warn` payee. `valueBlocked + valueReleased` must equal the proposal's control total; if it does not, a payee was dropped and the run must stop.
- A payee is `hold` if **any** hold-severity check fails, `fail` if any fail-severity check fails, `warn` if only warn-severity checks fail, otherwise `pass`. `fail` outranks `hold` outranks `warn`.

---

## Worked example (end-to-end)

### Input — payee extract for payment run PR-2608

```csv
payee_id,name,country,account,bank_id,currency,method,amount,changed_on,verification_method,verifier,verified_on
V-1041,Northwind Components GmbH,DE,DE89370400440532013000,COBADEFFXXX,EUR,sepa-credit-transfer,96400.00,,,,
V-1088,Halden Precision Ltd,GB,GB29NWBK60161331926819,NWBKGB2L,GBP,bacs,18250.00,2026-08-26,email-confirmation,a.reyes,2026-08-26
V-1120,Pemberton Tooling Inc,US,0001234567,021000021,USD,ach,44000.00,,,,
V-1131,Vector Logistics BV,NL,NL91ABNA0417164300,ABNANL2A,EUR,sepa-credit-transfer,12750.00,,,,
V-1140,Kestrel Facilities Ltd,GB,GB29NWBK60161331926819,NWBKGB2L,GBP,bacs,22000.00,,,,
V-1152,Arclight Engineering SL,ES,ES9121000418450200051332,CAIXESBB,USD,sepa-credit-transfer,31000.00,,,,
```

### After validation (intermediate)

| Payee | Scheme | Failing checks | Status |
|---|---|---|---|
| V-1041 | IBAN | — | pass |
| V-1088 | UK domestic | `CHANGE_UNVERIFIED`, `CHANGE_SAME_CYCLE`, `DUP_ACCOUNT` | hold |
| V-1120 | US ACH | — | pass |
| V-1131 | IBAN | — | pass |
| V-1140 | UK domestic | `DUP_ACCOUNT` | hold |
| V-1152 | IBAN | `SCHEME_CURRENCY` | fail |

`021000021` splits into digits `0-2-1-0-0-0-0-2-1`, so the 3-7-1 checksum is `3(0+0+0) + 7(2+0+2) + (1+0+1)` = `0 + 28 + 2` = `30`, and `30 mod 10 = 0` → valid.

### Output — `payee-validation v1`

```json
{
  "schema": "payee-validation v1",
  "header": {
    "runId": "PR-2608",
    "validatedAt": "2026-08-28T10:20:00Z",
    "lookbackDays": 90,
    "payeeCount": 6,
    "proposalControlTotal": 224400.00
  },
  "payees": [
    {
      "payeeId": "V-1041",
      "name": "Northwind Components GmbH",
      "country": "DE",
      "scheme": "iban",
      "account": "DE89370400440532013000",
      "bankId": "COBADEFFXXX",
      "currency": "EUR",
      "method": "sepa-credit-transfer",
      "amount": 96400.00,
      "checks": [
        { "code": "IBAN_LENGTH", "result": "pass", "detail": "22 characters, DE registered length 22" },
        { "code": "IBAN_MOD97", "result": "pass", "detail": "remainder 1" },
        { "code": "BIC_FORMAT", "result": "pass" },
        { "code": "BIC_COUNTRY_MATCH", "result": "pass", "detail": "BIC country DE = IBAN country DE" },
        { "code": "SCHEME_CURRENCY", "result": "pass", "detail": "EUR over SEPA credit transfer" }
      ],
      "status": "pass",
      "remediation": null
    },
    {
      "payeeId": "V-1088",
      "name": "Halden Precision Ltd",
      "country": "GB",
      "scheme": "uk-domestic",
      "account": "31926819",
      "bankId": "601613",
      "currency": "GBP",
      "method": "bacs",
      "amount": 18250.00,
      "checks": [
        { "code": "SORTCODE_FORMAT", "result": "pass", "detail": "6 digits; account 8 digits; structural-only, no VocaLink weight table supplied" },
        { "code": "CHANGE_UNVERIFIED", "result": "fail", "detail": "Details changed 2026-08-26, verified only by email-confirmation, which cannot verify itself." },
        { "code": "CHANGE_SAME_CYCLE", "result": "fail", "detail": "Changed 2026-08-26 and included in the 2026-08-28 run." },
        { "code": "DUP_ACCOUNT", "result": "fail", "detail": "Account 601613/31926819 also appears under V-1140 Kestrel Facilities Ltd." }
      ],
      "status": "hold",
      "remediation": "Call Halden Precision on the number held in the vendor master (not the one on the change email), confirm sort code and account, record the verifier and date, then re-run. Investigate why the same account is attached to two payees before releasing either."
    },
    {
      "payeeId": "V-1120",
      "name": "Pemberton Tooling Inc",
      "country": "US",
      "scheme": "us-ach",
      "account": "0001234567",
      "bankId": "021000021",
      "currency": "USD",
      "method": "ach",
      "amount": 44000.00,
      "checks": [
        { "code": "ABA_PREFIX", "result": "pass", "detail": "02 is a valid Federal Reserve range" },
        { "code": "ABA_CHECKSUM", "result": "pass", "detail": "3(0+0+0)+7(2+0+2)+(1+0+1) = 30; 30 mod 10 = 0" },
        { "code": "METHOD_MATCH", "result": "pass", "detail": "routing number supplied for an ACH payment" },
        { "code": "SCHEME_CURRENCY", "result": "pass", "detail": "USD over ACH" }
      ],
      "status": "pass",
      "remediation": null
    },
    {
      "payeeId": "V-1131",
      "name": "Vector Logistics BV",
      "country": "NL",
      "scheme": "iban",
      "account": "NL91ABNA0417164300",
      "bankId": "ABNANL2A",
      "currency": "EUR",
      "method": "sepa-credit-transfer",
      "amount": 12750.00,
      "checks": [
        { "code": "IBAN_LENGTH", "result": "pass", "detail": "18 characters, NL registered length 18" },
        { "code": "IBAN_MOD97", "result": "pass", "detail": "remainder 1" },
        { "code": "BIC_COUNTRY_MATCH", "result": "pass" },
        { "code": "SCHEME_CURRENCY", "result": "pass" }
      ],
      "status": "pass",
      "remediation": null
    },
    {
      "payeeId": "V-1140",
      "name": "Kestrel Facilities Ltd",
      "country": "GB",
      "scheme": "uk-domestic",
      "account": "31926819",
      "bankId": "601613",
      "currency": "GBP",
      "method": "bacs",
      "amount": 22000.00,
      "checks": [
        { "code": "SORTCODE_FORMAT", "result": "pass", "detail": "structural-only" },
        { "code": "DUP_ACCOUNT", "result": "fail", "detail": "Account 601613/31926819 also appears under V-1088 Halden Precision Ltd." }
      ],
      "status": "hold",
      "remediation": "Two unrelated payees share one account. Establish which is correct from source documents before either is paid."
    },
    {
      "payeeId": "V-1152",
      "name": "Arclight Engineering SL",
      "country": "ES",
      "scheme": "iban",
      "account": "ES9121000418450200051332",
      "bankId": "CAIXESBB",
      "currency": "USD",
      "method": "sepa-credit-transfer",
      "amount": 31000.00,
      "checks": [
        { "code": "IBAN_LENGTH", "result": "pass", "detail": "24 characters, ES registered length 24" },
        { "code": "IBAN_MOD97", "result": "pass", "detail": "remainder 1" },
        { "code": "SCHEME_CURRENCY", "result": "fail", "detail": "SEPA credit transfer carries EUR only; this instruction is in USD." }
      ],
      "status": "fail",
      "remediation": "Either pay in EUR over SEPA, or route as a cross-border payment (pain.001 with charge bearer and correspondent details) in USD. The bank will reject the file as it stands."
    }
  ],
  "patterns": [
    {
      "code": "DUP_ACCOUNT",
      "detail": "Account 601613/31926819 is attached to two payees: V-1088 (Halden Precision Ltd) and V-1140 (Kestrel Facilities Ltd).",
      "payees": ["V-1088", "V-1140"],
      "value": 40250.00
    }
  ],
  "summary": {
    "pass": 3,
    "warn": 0,
    "hold": 2,
    "fail": 1,
    "valueReleased": 153150.00,
    "valueBlocked": 71250.00,
    "tiesToControlTotal": true
  },
  "limitations": [
    "Account ownership was not verified — no confirmation-of-payee or callback was performed by this skill.",
    "UK accounts were checked structurally only; no VocaLink modulus weight table was supplied.",
    "Sanctions and PEP screening of the payee is a separate control and was not performed here."
  ]
}
```

Transformations shown explicitly: `GB29NWBK60161331926819` → sort code `601613`, account `31926819` (positions 9–14 and 15–22 of the UK IBAN); `021000021` → checksum `30`, `30 mod 10 = 0`; released `96 400.00 + 44 000.00 + 12 750.00` → `153 150.00`; blocked `18 250.00 + 22 000.00 + 31 000.00` → `71 250.00`; `153 150.00 + 71 250.00` → `224 400.00` = the proposal control total.

---

## Validation checklist

- [ ] Every payee classified into a scheme; `other-national` payees carry an explicit limitation note
- [ ] IBAN length checked against the country's registered length **and** mod-97-10 computed, not assumed
- [ ] BIC format checked and its country compared with the account country
- [ ] ABA checksum computed digit by digit and the prefix range checked
- [ ] Scheme / currency / method compatibility tested for every payee
- [ ] Bank-detail changes inside the lookback window carry documented, non-email verification
- [ ] Same-cycle change-and-pay, duplicate accounts and new-payee-immediate-pay all surfaced
- [ ] `valueReleased + valueBlocked` equals the proposal's control total
- [ ] Every `hold` and `fail` carries a plain-sentence remediation a clerk can act on
- [ ] The limitations block states what was **not** verified — ownership, sanctions, modulus

---

*Last updated: 2026-09-27 — IBAN country lengths and Federal Reserve routing ranges change as registries are updated; confirm against the current ISO 13616 IBAN registry and your bank's own validation service before relying on a pass.*
