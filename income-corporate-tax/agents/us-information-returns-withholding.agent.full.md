# Agent: United States Information Returns & Withholding Agent

Complex, multi-step Information Returns & Withholding process for United States: the January information-return run — W-9/W-8 payee validation up front, then 1099 and 1042-S e-files, state CF/SF, corrections, bulk TIN matching and IRIS TCC onboarding, all reconciled to the ledger's vendor and payment totals. Orchestrates 9 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Information Returns & Withholding  
**Skill steps:** 9  
**Agent ID:** `cfd3246d-6243-542f-af0c-496a1cdf7174`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Information Returns & Withholding cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Validate W-9/W-8 Forms & Determine Withholding; Build IRIS Transmitter Control Code (TCC) Application Worksheet; Build IRS Bulk TIN Matching Request File; Build IRS 1099 E-File (IRIS CSV / A2A XML); Build Combined Federal/State Filing (CF/SF) 1099 CSV; Build IRS 1099 Correction (IRIS CSV); Migrate Publication 1220 (FIRE) File to IRIS CSV; Build IRS Form 1042-S E-File (IRIS); Build Form 1042-S E-File XML.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Validate W-9/W-8 Forms & Determine Withholding

**Type:** Skill  
**Region:** us  
**Skill ID:** `140377ef-3d0b-49cd-9c45-c48edbb3de3c`

Convert a payee W-9/W-8 form into a validated withholding determination — completeness checks, treaty-claim evaluation, the applied rate and the 1099-vs-1042-S routing with expiry date

**Full skill instructions — Validate W-9/W-8 Forms & Determine Withholding:**

# Validate W-9 / W-8 Series Forms & Determine Withholding

## Skill: Convert a payee tax form into a validated withholding determination record

**Region:** United States
**Category:** Information Returns & Withholding — Payee Documentation (W-9 / W-8BEN / W-8BEN-E / W-8IMY / W-8ECI)
**Does:** Takes a payee's W-9 or W-8-series form (extracted text or field data) plus the payment type and produces a **structured validation record** — completeness and consistency checks, chapter 3/4 status, treaty-claim evaluation, the resulting **withholding rate**, and the routing decision (**1099 vs 1042-S reporting**) — the intake step for the whole information-returns cycle.
**Standard:** IRS Forms W-9 / W-8 series and instructions; IRC chapters 3, 4 (FATCA), 24 (backup withholding)

> The AI validates and computes the documentation-driven outcome; it does not give tax advice, and an ambiguous treaty claim goes to a withholding-tax specialist, not to a guess. Rules of thumb the record must encode: an invalid or expired form means **presumption rules** (30% NRA withholding or 24% backup withholding, by context); W-8 forms expire the **third full calendar year** after signature; a US mailing address on a W-8 or a PO-box-only address is a **curable red flag** that blocks treaty benefits until cured.

---

## When this applies

- Vendor/payee onboarding, before the first reportable payment.
- Re-validation at expiry, on a change in circumstances, or in a documentation remediation project.
- Feeds the 1099-IRIS, TIN-matching and 1042-S skills: this record decides which of them applies.

---

## Validation procedure

1. **Read the source.** Accept the form's fields (extracted PDF text, JSON, or keyed values) and the payment context (income type, source, gross amount). Identify which form was provided.
2. **Check form completeness** — required lines per form type (name, entity type, TIN/FTIN, certifications, signature + date); W-8BEN-E additionally needs a chapter 4 (FATCA) status box and, for treaty claims, the limitation-on-benefits (LOB) box.
3. **Check consistency** — name vs TIN type, country of residence vs treaty claimed, US indicia (US address, US phone) vs foreign status; flag every contradiction with its cure.
4. **Evaluate the claim** — W-9: US person → no NRA withholding, backup withholding only if no TIN / B-notice; W-8: is the income **US-source and FDAP**? Does the treaty article claimed cover the income type? Is the LOB certified? Is a US TIN (or FTIN) present where the treaty rate requires one?
5. **Determine the rate** — statutory 30% NRA; reduced treaty rate when the claim validates; 0% for foreign-source or ECI (W-8ECI with US TIN); 24% backup withholding for a US payee with missing/incorrect TIN.
6. **Route the reporting** — W-9 payees → 1099 family (and TIN matching); W-8 payees receiving US-source FDAP → **1042-S** with the right income and exemption codes.
7. **Set the expiry** — signature date → December 31 three full years later (W-9s don't expire absent change).
8. **Emit the record** and the checklist.

---

## Source → validation-record field map

| From the source | → record field |
|---|---|
| Form type | `form` |
| Payee name / entity type | `payee.name`, `payee.entityType` |
| TIN / FTIN | `payee.tin`, `payee.ftin` |
| Country of tax residence | `payee.country` |
| Treaty article + rate claimed | `treatyClaim.article`, `claimedRate` |
| LOB box (W-8BEN-E) | `treatyClaim.lob` |
| Chapter 4 status box | `fatca.status` |
| Signature date | `signed`, `expires` |
| Payment context | `payment.incomeType`, `source`, `amount` |
| — computed — | `checks[]`, `withholding.rate`, `reporting.route` |

---

## Worked example (end-to-end)

### Input — W-8BEN-E extract + payment context

```
Form W-8BEN-E: Beispiel Software GmbH, corporation, Germany.
Chapter 4 status: Active NFFE. FTIN DE123456788 (no US TIN).
Part III treaty claim: Germany treaty, royalties article 12, 0% rate,
LOB box checked: company with an item of income meeting the derivative benefits test... [box: publicly traded corporation].
Signed 2024-09-12 by CFO.
Payment: software license royalties, US-source, $80,000/year.
```

### Output — validation & withholding determination record

```json
{
  "form": "W-8BEN-E",
  "payee": { "name": "Beispiel Software GmbH", "entityType": "corporation", "country": "DE", "tin": null, "ftin": "DE123456788" },
  "fatca": { "status": "active_nffe", "withholdable30pct": false },
  "payment": { "incomeType": "royalties", "sourceUS": true, "fdap": true, "amount": 80000 },
  "treatyClaim": { "treaty": "US-Germany", "article": "12", "claimedRate": 0, "lob": "publicly_traded_corporation" },
  "checks": [
    { "check": "required_lines_complete", "result": "pass" },
    { "check": "signature_within_validity", "result": "pass", "detail": "signed 2024-09-12; valid through 2027-12-31" },
    { "check": "us_indicia", "result": "pass", "detail": "no US address or phone" },
    { "check": "ftin_present_for_treaty_claim", "result": "pass" },
    { "check": "income_type_matches_article", "result": "pass", "detail": "royalties -> Art. 12" },
    { "check": "lob_certified", "result": "pass" }
  ],
  "withholding": { "statutoryRate": 30, "appliedRate": 0, "basis": "valid treaty claim, Art. 12 royalties, LOB certified" },
  "reporting": { "route": "1042-S", "incomeCode": "12", "exemptionCode": "04", "chapter": 3 },
  "expires": "2027-12-31",
  "escalations": []
}
```

*Normalisation notes:* validity = signature year 2024 + three full calendar years → **2027-12-31**; income code `12` (other royalties) and exemption code `04` (treaty) drive the downstream **1042-S** skill; had the FTIN been missing, `appliedRate` would revert to **30** and an escalation would list the cure.

---

## Record structure

```
Validation record
├── Form + payee identity (TIN/FTIN, entity type, country)
├── FATCA (chapter 4) status
├── Payment context (income type, source, FDAP)
├── Treaty claim (article, rate, LOB)
├── checks[] (pass/fail + cure per failure)
├── Withholding determination (statutory vs applied + basis)
├── Reporting route (1099 family / 1042-S + codes)
└── Expiry + escalations
```

---

## Code tables

### Form selector

| Payee | Form |
|---|---|
| US person (individual or entity) | `W-9` |
| Foreign individual | `W-8BEN` |
| Foreign entity (beneficial owner) | `W-8BEN-E` |
| Foreign intermediary / flow-through | `W-8IMY` (+ withholding statement) |
| Foreign person, income effectively connected | `W-8ECI` (US TIN mandatory) |

### Default rates when documentation fails

| Situation | Rate |
|---|---|
| Foreign payee, US-source FDAP, no valid W-8 | `30%` NRA (presumption rules) |
| US payee, missing/incorrect TIN | `24%` backup withholding |
| Valid treaty claim | Treaty rate (0–15% typical) |
| W-8ECI valid with US TIN | `0%` (payee reports on a US return) |

---

## Calculation rules

- **Expiry** = 2027-12-31 for a form signed any day in 2024 (signature year + 3 full years); a change in circumstances invalidates earlier.
- **Treaty rate applies only if**: form valid + income type matches the article + residence country has the treaty + LOB certified (entities) + TIN/FTIN requirement met.
- **FATCA first**: a chapter 4 withholdable payment to a non-participating FFI takes 30% regardless of treaty; document the chapter applied (3 vs 4).
- Withholding on gross; no netting.

---

## Validation checklist

- [ ] Correct form for the payee type; all required lines and signature present
- [ ] TIN/FTIN format valid; W-9 TINs queued for the bulk TIN-matching skill
- [ ] US indicia contradictions surfaced with cures, treaty benefits withheld until cured
- [ ] Income type ↔ treaty article ↔ LOB chain verified for every reduced rate
- [ ] Applied rate + chapter + 1042-S income/exemption codes (or 1099 route) stated
- [ ] Expiry date computed; re-solicitation calendar entry suggested
- [ ] Ambiguous claims escalated — never resolved by assumption

*Last updated: 2026-09-27 — verify current form revisions, treaty rates/LOB provisions (IRS Tax Treaty Tables) and 1042-S code lists against the current instructions before relying on a determination.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build IRIS Transmitter Control Code (TCC) Application Worksheet

**Type:** Skill  
**Region:** us  
**Skill ID:** `6b0feb17-6385-444a-961f-259068df2d8a`

Convert a firm's organizational, official, and filing details into a complete IRIS IR-Application-for-TCC worksheet — firm block, roles, transmission method, Responsible Officials and Contacts with their minimums, forms, and the ID.me/e-signature out-of-band steps (a new IRIS TCC is required and a FIRE TCC does not carry over)

**Full skill instructions — Build IRIS Transmitter Control Code (TCC) Application Worksheet:**

# Build an IRIS Transmitter Control Code (TCC) Application Worksheet

## Skill: Convert a firm's onboarding details into a complete IRIS IR-Application-for-TCC worksheet

**Region:** United States
**Category:** Information Returns (IRIS enrollment)
**Does:** Takes a firm's organizational, official, and filing details and assembles them into a structured, validated worksheet that mirrors every section of the IRS **IR Application for TCC** for IRIS — so the online application can be completed in one pass and the firm can e-file before FIRE shuts down.
**System:** IRIS (Information Returns Intake System)

> **A TCC is required before any IRIS filing, and a FIRE TCC does not carry over to IRIS** — filers must apply for a new IRIS TCC through the IR Application for TCC. The application itself is an **online, ID.me-authenticated form** (there is no file to upload), so this skill produces a *preparation worksheet*, not a transmittable artifact: it organizes and checks the data so each Responsible Official can enter and e-sign it without missing a section. Verify required fields, role minimums, and the application flow against current IRS IRIS guidance before submitting — the portal's requirements change between cycles.

---

## What the IR Application for TCC asks for

| Section | What it captures |
|---|---|
| **Firm / organization** | Legal business name, DBA, EIN, business structure, business address, phone |
| **Application roles** | Which IRIS roles the firm needs: **Issuer** (file your own returns or for others), **Transmitter** (send for others), **Software Developer** (build IRIS software) |
| **Transmission method** | **Taxpayer Portal** (manual entry / CSV upload) or **A2A** (system-to-system XML); A2A adds ATS testing |
| **Responsible Officials (ROs)** | The individuals responsible for the application and authority to act; identity-verified and they e-sign. Generally **at least two** unless the firm is a sole proprietor |
| **Authorized Delegates** | Optional individuals an RO authorizes to act on the application |
| **Contacts** | Day-to-day contacts (generally **at least two**): name, title, phone, email |
| **Forms** | Which information returns the firm will file through IRIS (1099 series, 1098, 5498, W-2G, etc.) |
| **Software Developer details** | Only if the Software Developer role is selected (software name, type, etc.) |

Each RO must complete **ID.me** identity verification and **e-sign** the application with their PIN before the TCC is issued.

---

## Build procedure

1. **Read the source.** Accept the firm's details as pasted text, a form/key-value list, or a JSON/CSV of people and roles.
2. **Extract the firm block** — legal name, DBA, EIN, structure, address, phone.
3. **Determine roles** — Issuer and/or Transmitter and/or Software Developer, based on whether the firm files only its own returns, files for others, and/or develops software.
4. **Choose transmission method** — Portal or A2A (flag that A2A requires ATS testing before production).
5. **Collect the people** — every Responsible Official and Contact with the required identifying and contact fields; enforce the **role minimums** (≥ 2 ROs unless sole proprietor; ≥ 2 Contacts).
6. **List the forms** the firm will file.
7. **Emit the worksheet** as the JSON structure below, plus a readiness checklist of the steps that happen *outside* the data (ID.me, e-signature).
8. **Validate** against the checklist; if any required field or the minimum number of ROs/Contacts is missing, **ask** rather than guess.

---

## Source → worksheet field map

| From the firm's details | → Worksheet field |
|---|---|
| Legal business name | `firm.legalName` |
| Doing-business-as name | `firm.dba` |
| Employer Identification Number | `firm.ein` |
| Entity type (LLC, S-corp, sole prop, …) | `firm.businessStructure` |
| Business mailing address | `firm.address` |
| Files own returns / for others / builds software | `roles[]` |
| Portal vs system-to-system | `transmissionMethod` |
| Each responsible person | `responsibleOfficials[]` (name, title, ssn, dob, usCitizen, phone, email) |
| Each day-to-day contact | `contacts[]` (name, title, phone, email) |
| Returns to be filed | `forms[]` |

---

## Worked example (end-to-end)

### Input — firm details (pasted)

```
Firm: Acme Compliance LLC (DBA: AcmeFile), EIN 12-3456789, single-member LLC.
Address: 100 Congress Ave, Suite 400, Austin, TX 78701. Phone 512-555-0100.
We file 1099-NEC and 1099-MISC for our own clients (so we transmit for others).
We will upload CSVs through the Taxpayer Portal.
Responsible Officials: Maria Lopez (Owner) and Sam Chen (Operations Director).
Contacts: Maria Lopez (Owner, 512-555-0100, maria@acmefile.example) and
          Priya Patel (Filing Lead, 512-555-0188, priya@acmefile.example).
Will file: 1099-NEC, 1099-MISC.
```

### Output — IRIS TCC application worksheet (JSON)

```json
{
  "application": "IRIS IR Application for TCC",
  "firm": {
    "legalName": "Acme Compliance LLC",
    "dba": "AcmeFile",
    "ein": "12-3456789",
    "businessStructure": "Single-member LLC",
    "address": {
      "line1": "100 Congress Ave",
      "line2": "Suite 400",
      "city": "Austin",
      "state": "TX",
      "zip": "78701"
    },
    "phone": "512-555-0100"
  },
  "roles": ["Issuer", "Transmitter"],
  "transmissionMethod": "Taxpayer Portal (CSV)",
  "responsibleOfficials": [
    {
      "name": "Maria Lopez",
      "title": "Owner",
      "ssn": "REQUIRED - collect securely",
      "dateOfBirth": "REQUIRED - collect securely",
      "usCitizen": "MISSING - not provided in source, ask the firm",
      "phone": "512-555-0100",
      "email": "maria@acmefile.example",
      "idMeVerified": false,
      "willESign": true
    },
    {
      "name": "Sam Chen",
      "title": "Operations Director",
      "ssn": "REQUIRED - collect securely",
      "dateOfBirth": "REQUIRED - collect securely",
      "usCitizen": "MISSING - not provided in source, ask the firm",
      "phone": "MISSING - not provided in source, ask the firm",
      "email": "MISSING - not provided in source, ask the firm",
      "idMeVerified": false,
      "willESign": true
    }
  ],
  "contacts": [
    {
      "name": "Maria Lopez",
      "title": "Owner",
      "phone": "512-555-0100",
      "email": "maria@acmefile.example"
    },
    {
      "name": "Priya Patel",
      "title": "Filing Lead",
      "phone": "512-555-0188",
      "email": "priya@acmefile.example"
    }
  ],
  "forms": ["1099-NEC", "1099-MISC"],
  "softwareDeveloper": null,
  "outOfBandSteps": [
    "Each Responsible Official completes ID.me identity verification",
    "Each Responsible Official e-signs with their 5-digit PIN",
    "If A2A were chosen: complete ATS testing before production"
  ]
}
```

Note: SSN and date of birth for each RO are required by the application for identity verification but are sensitive — the worksheet flags them for secure collection rather than guessing. Sam Chen's phone and email were never given in the source (only Maria Lopez's and Priya Patel's contact details were), so the worksheet flags them as missing rather than inventing a number — the same "ask, don't guess" rule applied to the SSN/DOB fields. The source doesn't state either RO's U.S. citizenship status either, so `usCitizen` is flagged as missing for both. Because Acme transmits returns for its own clients it needs both **Issuer** and **Transmitter** roles; a firm filing only its own corporate returns would list only **Issuer**.

---

## Worksheet structure

```
worksheet
├── firm                  (legalName, dba, ein, businessStructure, address, phone)
├── roles[]               (Issuer | Transmitter | Software Developer)
├── transmissionMethod    (Taxpayer Portal | A2A)
├── responsibleOfficials[]  ≥ 2 unless sole proprietor; each ID-verified + e-signs
├── contacts[]            ≥ 2; day-to-day
├── forms[]               (information returns to be filed)
├── softwareDeveloper     (only if that role selected; else null)
└── outOfBandSteps[]      (ID.me, e-signature, ATS testing)
```

Mandatory: `firm`, `roles`, `transmissionMethod`, `responsibleOfficials`, `contacts`, `forms`. Optional/conditional: `softwareDeveloper` (Software Developer role only).

---

## Code tables

### IRIS roles

| Role | Choose when |
|---|---|
| `Issuer` | The firm files information returns under its own EIN (its own or its clients') |
| `Transmitter` | The firm sends returns to IRIS on behalf of other filers |
| `Software Developer` | The firm builds software that formats IRIS Portal CSV or A2A XML |

### Transmission method

| Method | Notes |
|---|---|
| `Taxpayer Portal` | Manual entry or CSV upload (≤ 250 returns/CSV); fastest to start |
| `A2A` | System-to-system XML for high volume; requires ATS testing before production |

---

## Data rules

- **Role minimums:** require at least two Responsible Officials unless the firm is a sole proprietorship; require at least two Contacts. If fewer are supplied, ask.
- **No invented identity data:** never fabricate an SSN, date of birth, or PIN — flag them for secure collection.
- **EIN format:** 9 digits (`NN-NNNNNNN`); the firm must use an EIN, not an SSN, for the organization.
- **A2A implies testing:** if `transmissionMethod` is A2A, include the ATS testing step in `outOfBandSteps`.
- **One application per firm/EIN:** consolidate all roles and forms into a single worksheet rather than producing duplicates.

---

## Validation checklist

- [ ] Firm block complete: legal name, EIN (9 digits), business structure, full address, phone
- [ ] At least one role selected; `Software Developer` details present only if that role is chosen
- [ ] Transmission method chosen; ATS testing step included when A2A
- [ ] At least two Responsible Officials (unless sole proprietor), each with name, title, contact, and identity fields flagged for secure collection
- [ ] At least two Contacts with phone and email
- [ ] Forms to be filed listed
- [ ] Out-of-band steps captured: ID.me verification and e-signature for each RO
- [ ] Nothing invented — any missing required field surfaced as a question

---

*Last updated: 2026-09-27 — a new IRIS TCC is required before filing and a FIRE TCC does not transfer. The IR Application for TCC is an online ID.me-authenticated form; confirm the current required sections, role minimums, identity-verification flow, and signature requirements against IRS IRIS guidance before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build IRS Bulk TIN Matching Request File

**Type:** Skill  
**Region:** us  
**Skill ID:** `07c1ee29-fa1c-4628-8c69-97ad08322b9d`

Convert a payee list into an IRS e-Services Bulk TIN Matching request — semicolon-delimited TIN Type/TIN/Name/Account lines (≤100,000 records), TIN normalization, name-to-TIN-kind rules, and interpretation of the response match-indicator codes to catch mismatches before filing 1099s and avoid CP2100/B-notices

**Full skill instructions — Build IRS Bulk TIN Matching Request File:**

# Build an IRS Bulk TIN Matching Request File

## Skill: Convert a payee list into an IRS e-Services Bulk TIN Matching request file

**Region:** United States
**Category:** Information Returns (IRS TIN Matching)
**Does:** Takes a list of payees (TIN, name, and TIN type) and assembles the semicolon-delimited text file the IRS e-Services **Bulk TIN Matching** program accepts — up to 100,000 records per file — so a filer can verify TIN/name combinations before filing 1099s and avoid CP2100/B-notices and proposed penalties.
**System:** IRS e-Services — TIN Matching (Bulk)

> **TIN Matching is a pre-filing control, not a filing.** It checks each TIN/name pair against IRS records and returns a match-indicator code; it does not submit any return. Use it before building 1099/IRIS files so mismatches are fixed first. The request is a plain text file (no header row); the field order, delimiter, and 100,000-record cap below reflect the e-Services Bulk TIN Matching specification — confirm the current format and the response match-code list against IRS Publication 2108A before use.

---

## Request file format

- **One record per line**, fields separated by **semicolons** (`;`), no header row, plain `.txt`.
- **Up to 100,000 records** per file (split larger lists into multiple files).
- Field order per line: **`TIN Type;TIN;Name;Account Number`** (account number optional — echoed back on the response so you can match results to your rows).

| Field | Rule |
|---|---|
| TIN Type | `1` = EIN, `2` = SSN, `3` = unknown (let the IRS match against both) |
| TIN | 9 digits, **no hyphens** |
| Name | The name associated with the TIN (business name for an EIN; individual for an SSN), up to 40 characters |
| Account Number | Optional free-text key you assign to tie the result back to your record |

---

## Conversion procedure

1. **Read the source** — a CSV/JSON/pasted list of payees with each one's TIN, name, and (if known) whether the TIN is an EIN or SSN.
2. **Set the TIN type** per payee: `1` (EIN), `2` (SSN), or `3` (unknown).
3. **Normalize the TIN** — strip hyphens and spaces to 9 digits; if it is not 9 numeric digits, flag it (it will return code `1`).
4. **Normalize the name** — use the name that matches the TIN (legal business name for an EIN; person's name for an SSN); truncate to 40 characters.
5. **Assign an account number** (optional) so each response line maps back to a source row.
6. **Emit** one semicolon-delimited line per payee; split into files of ≤ 100,000 records.
7. **Validate** against the checklist; interpret the returned codes with the table below.

---

## Source → request-line field map

| From the source | → Request field (position) |
|---|---|
| EIN vs SSN flag | TIN Type (1) |
| Taxpayer ID number | TIN (2) — hyphens stripped |
| Payee legal/individual name | Name (3) |
| Your internal payee key | Account Number (4, optional) |

---

## Worked example (end-to-end)

### Input — payee list

```
Beta Consulting LLC, EIN 98-7654321, internal id A1001
Jane Doe, SSN 123-45-6789, internal id A1002
Gamma Holdings (TIN type unknown), TIN 45-6789012, internal id A1003
```

### Output — Bulk TIN Matching request file (`tinmatch_request.txt`)

```
1;987654321;Beta Consulting LLC;A1001
2;123456789;Jane Doe;A1002
3;456789012;Gamma Holdings;A1003
```

Transformations shown: TIN type set per payee (`1`/`2`/`3`); hyphens stripped (`98-7654321` → `987654321`); your internal id carried in the optional account-number field so the response lines map back. The IRS returns a response file appending a **match indicator code** to each line.

---

## Code tables

### Response match-indicator codes

| Code | Meaning | Action |
|---|---|---|
| `0` | TIN and name **match** | OK to file |
| `1` | TIN missing or not 9-digit numeric | Fix the TIN and resubmit |
| `2` | TIN not currently issued | Re-confirm the TIN with the payee |
| `3` | TIN and name **do not match** | Solicit a corrected W-9; do not rely on this pair |
| `4` | Invalid request | Correct the record format |
| `5` | Duplicate request | Remove the duplicate |
| `6` | Matched on **SSN** (TIN type was unknown) | Treat as SSN going forward |
| `7` | Matched on **EIN** (TIN type was unknown) | Treat as EIN going forward |
| `8` | Matched on **both** EIN and SSN | Review which to use |

---

## Data rules

- **No invented identifiers:** never fabricate or guess a TIN or name — flag missing values and ask.
- **Name must match the TIN kind:** a business legal name for an EIN, an individual name for an SSN; a person's name against an EIN will return code `3`.
- **Strip formatting:** TINs are exactly 9 digits with no hyphens or spaces.
- **Cap and split:** no more than 100,000 records per file.
- **Pre-filing only:** run this before building the 1099/IRIS CSV; resolve every `1`/`2`/`3` before filing.

---

## Validation checklist

- [ ] Each line is `TIN Type;TIN;Name;Account Number`, semicolon-delimited, no header
- [ ] TIN type is `1`, `2`, or `3` per payee
- [ ] Every TIN is exactly 9 numeric digits (hyphens stripped)
- [ ] Name matches the TIN kind (business for EIN, individual for SSN) and ≤ 40 chars
- [ ] Optional account number assigned to map responses back to source rows
- [ ] File holds ≤ 100,000 records; larger lists split across files
- [ ] Plan in place to resolve response codes `1`/`2`/`3` before filing

---

*Last updated: 2026-06-12 — Bulk TIN Matching is an IRS e-Services pre-filing check. Confirm the current request-file field order, delimiter, record cap, and the response match-code list against IRS Publication 2108A before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build IRS 1099 E-File (IRIS CSV / A2A XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f1c0a2d4-5b6e-4a3c-9d8f-2e7b1c0a4d59`

Convert payee payment data into an IRIS-ready information-return file for the 1099 series — the IRIS Taxpayer Portal CSV (≤250/file) or A2A XML, the 10-return e-file threshold, issuer/recipient/amount/state field mapping, deadlines, and the $2,000 1099-NEC/MISC threshold for payments made in 2026, and a worked 1099-NEC example with payee screening (FIRE retired at the end of 2026, so tax year 2026 files through IRIS)

**Full skill instructions — Build IRS 1099 E-File (IRIS CSV / A2A XML):**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Combined Federal/State Filing (CF/SF) 1099 CSV

**Type:** Skill  
**Region:** us  
**Skill ID:** `5c1ac2c4-415f-4a19-9566-6880e70beda0`

Map 1099 state income and withholding onto the IRIS CSV state block for the Combined Federal/State Filing program — state code, payer state ID, state income and tax withheld, multi-state splits, and flagging non-participating or direct-filing states so the IRS forwards data to participating states

**Full skill instructions — Build Combined Federal/State Filing (CF/SF) 1099 CSV:**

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
12-3456789,Acme LLC,Austin,TX,78701,EIN,98-7654321,Beta Consulting LLC,Dallas,TX,75201,A1001,15000.00,,,,
12-3456789,Acme LLC,Austin,TX,78701,SSN,123-45-6789,Jane Doe,Denver,CO,80202,A1002,4200.00,CO,CO-998877,4200.00,210.00
```

Transformations shown: the Texas recipient's state columns stay empty (no state income tax, nothing to forward); the Colorado recipient's state block is populated with the payer's CO withholding ID and the state income/withholding as 2-decimal dollars. If Jane Doe's income were split CO/NM, a second state set (`NM`, its payer ID, its income, its withholding) would be added.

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

*Last updated: 2026-06-12 — CF/SF forwarding runs through IRIS as FIRE retires after TY2026. Confirm current CF/SF state participation, direct-filing requirements, and the IRIS CSV state-block headers against IRS and each state's guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build IRS 1099 Correction (IRIS CSV)

**Type:** Skill  
**Region:** us  
**Skill ID:** `87114723-e5bf-49d0-b11f-8d03488496d5`

Convert a previously filed 1099 and its error into an IRIS corrected-return CSV — classify one-step (Type 1, wrong amount/code) vs two-step (Type 2, wrong TIN/name/payer) corrections, set the corrected indicator, carry forward unchanged identifiers, and emit the void-then-replace pair where the recipient could not be matched (corrections route through IRIS, not FIRE)

**Full skill instructions — Build IRS 1099 Correction (IRIS CSV):**

# Build an IRS 1099 Correction (IRIS CSV)

## Skill: Convert an original return plus its error into an IRIS corrected-return CSV

**Region:** United States
**Category:** Information Returns (IRIS corrections)
**Does:** Takes a previously filed 1099 return and the nature of its error, classifies the error as a one-step or two-step correction, and produces the IRIS Taxpayer Portal corrected CSV row(s) — setting the corrected indicator, carrying forward the unchanged identifiers, and (for a wrong TIN/name/payer) emitting the void-then-replace pair.
**System:** IRIS (Information Returns Intake System)

> **Corrections for information returns now flow through IRIS, not FIRE** — once FIRE shuts down after TY2026 it cannot accept corrections (current or prior year). You may only correct a return that was **originally filed and accepted**; a rejected return is re-filed as an original. **Corrected returns do not count toward the 10-return e-file threshold.** The one-step/two-step error model below mirrors Publication 1220 Part C — confirm the exact corrected-indicator handling against the current IRIS guidance and CSV template for your form and tax year.

> **How the correction is submitted depends on how the original was filed.** For returns filed through the **IRIS Taxpayer Portal**, IRS guidance says corrections are made **in the portal itself**: the CSV upload is for original returns only, so key the corrected values into the portal's correction screens (Publication 5717, "Make a correction"). For returns filed by **IRIS A2A**, the correction is transmitted as A2A XML. In both cases the output below is the exact set of values to enter or transmit: which return, which fields change, and to what. Check the current Publication 5717 before relying on either route.

---

## Classify the error first

| Error type | What was wrong | How many submissions |
|---|---|---|
| **Type 1 — one-step** | Wrong **money amount**, wrong code/checkbox, or a return filed that should not have been (payee TIN **and** name were correct) | **One** corrected return |
| **Type 2 — two-step** | Wrong or missing **payee TIN**, wrong **payee name**, or wrong **payer/issuer** (the IRS could not match the recipient) | **Two** transactions: (1) void the original by repeating it with **zero amounts**, then (2) a fresh return with the correct identifiers |

The classifier rule: if the recipient identity (TIN + name) on the original was correct, it is Type 1; if the recipient could not be identified from the original, it is Type 2.

---

## Conversion procedure

1. **Read the source** — the originally filed return (its IRIS CSV row or the underlying data) and a description of what was wrong.
2. **Classify** the error as Type 1 or Type 2 using the rule above. If it is ambiguous whether the payee TIN/name was correct on the original, **ask**.
3. **Carry forward** every field that is not changing from the original (issuer block, account number, and for Type 1 the recipient identity).
4. **Apply the fix** — Type 1: correct the wrong amount/code on a single row. Type 2: row A repeats the original identifiers with **all amounts zeroed**; row B is the correct return with the right TIN/name and the real amounts.
5. **Set the corrected indicator** on every correction row.
6. **Normalize** amounts to 2-decimal dollars-and-cents; never carry a printed total — recompute from the corrected source.
7. **Emit** one corrected CSV per form type, using the official current-year IRIS template headers.
8. **Validate** against the checklist.

---

## Source → IRIS corrected-CSV field map

| From the source | → IRIS CSV column |
|---|---|
| Original issuer EIN / name / address | `IssuerTIN`, `IssuerName`, `IssuerCity`, `IssuerState`, `IssuerZip` (unchanged) |
| Recipient TIN type / TIN | `RecipientTINType`, `RecipientTIN` (Type 1: unchanged; Type 2: row A original, row B corrected) |
| Recipient name / address | `RecipientName`, `RecipientAddress`, … |
| Account number | `AccountNumber` (unchanged — helps the IRS match the correction to the original) |
| Corrected box amounts | `Box1`, `Box4`, … (Type 1: corrected values; Type 2 row A: `0.00`; row B: correct values) |
| Correction flag | `CorrectedInd` = corrected on every correction row |

---

## Worked example (end-to-end)

### Input — original return and the error

```
Originally filed (accepted) 1099-NEC:
  Issuer:    Acme LLC, EIN 12-3456789, Austin TX 78701
  Recipient: Beta Consulting LLC, EIN 98-7654321, Dallas TX 75201, acct A1001
  Box1 (nonemployee comp): 15000.00   Box4: 0.00

Error: Box1 should have been 13500.00 (overstated by 1500). Payee TIN and name were correct.
```

### Classification

Recipient TIN + name were correct → **Type 1 (one-step)**. A single corrected return with the right Box1.

### Output — IRIS 1099-NEC corrected CSV

```csv
IssuerTIN,IssuerName,IssuerCity,IssuerState,IssuerZip,RecipientTINType,RecipientTIN,RecipientName,RecipientAddress,RecipientCity,RecipientState,RecipientZip,AccountNumber,Box1,Box4,CorrectedInd
12-3456789,Acme LLC,Austin,TX,78701,EIN,98-7654321,Beta Consulting LLC,7 Market St,Dallas,TX,75201,A1001,13500.00,0.00,1
```

Had this instead been a **wrong TIN** (Type 2), the output would be two rows — first the original identifiers with `Box1` = `0.00` and `CorrectedInd` set (voiding it), then a second row with the **correct** TIN and `Box1` = `15000.00` — submitted together as the correction.

---

## Code tables

### Corrected indicator

| Value | Meaning |
|---|---|
| (blank) | Original return — not a correction |
| set | Corrected return (use the template's corrected-indicator value for your form/year) |

### Decision: how many rows?

| Recipient identity on the original | Result |
|---|---|
| TIN **and** name correct | 1 row (Type 1) — fix the amount/code |
| TIN missing/wrong, name wrong, or payer wrong | 2 rows (Type 2) — zero-out original, then correct return |

---

## Calculation / data rules

- **Recompute** corrected amounts from the corrected source; flag any mismatch with what was originally filed.
- **Type 2 zeroing:** the void row repeats the *original* (wrong) identifiers exactly, with every amount `0.00`, so the IRS can back out the original; the replacement row carries the corrected identity and the true amounts.
- **Account number stability:** keep the original `AccountNumber` on the correction so the IRS can match it to the original filing.
- **Threshold:** corrected returns are excluded from the 10-return electronic-filing count.
- **Only accepted originals:** if the original was rejected (never accepted), file it as a new original, not a correction.

---

## Validation checklist

- [ ] Original return confirmed **filed and accepted** (not a rejected return)
- [ ] Error classified Type 1 (one-step) vs Type 2 (two-step); asked if recipient identity correctness was ambiguous
- [ ] Type 2 produced **two** rows — original zeroed-out, then corrected — submitted together
- [ ] Corrected indicator set on every correction row
- [ ] Unchanged fields (issuer, account number) carried forward exactly
- [ ] Corrected amounts recomputed and 2-decimal formatted; no `$`/commas
- [ ] Correct current-year IRIS CSV template used; one CSV per form type
- [ ] Correction filed through IRIS (not FIRE): **keyed in the Taxpayer Portal** if the original went in through the portal, or sent by A2A XML if it went in by A2A

---

*Last updated: 2026-10-17 — portal-filed returns are corrected in the portal, not by CSV upload; A2A-filed returns by A2A XML. Corrections route through IRIS after FIRE's TY2026 shutdown. Confirm the corrected-indicator value, one-step/two-step handling, and template headers against the current IRS IRIS guidance and Publication 1220 Part C for your form and tax year before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Migrate Publication 1220 (FIRE) File to IRIS CSV

**Type:** Skill  
**Region:** us  
**Skill ID:** `b83de7ff-f060-4c8f-bdfb-64f0a1b83e60`

Convert an existing IRS Publication 1220 fixed-width FIRE file into IRIS Taxpayer Portal CSV files — un-imputing implied-decimal money fields, splitting by A-record Type of Return into one CSV per form, mapping amount codes to numbered boxes, and dropping the T/C/K/F records IRIS no longer uses (FIRE retires after TY2026)

**Full skill instructions — Migrate Publication 1220 (FIRE) File to IRIS CSV:**

# Migrate a Legacy Publication 1220 (FIRE) File into IRIS CSV

## Skill: Convert a Publication 1220 fixed-width FIRE file into IRIS Taxpayer Portal CSV files

**Region:** United States
**Category:** Information Returns (FIRE → IRIS migration)
**Does:** Takes an existing IRS Publication 1220 fixed-width information-return file (the format the retiring FIRE system accepted) and converts each payee record into the corresponding IRIS Taxpayer Portal CSV row — un-imputing the implied-decimal money fields, mapping each A-record "Type of Return" to its own per-form IRIS CSV, and dropping the records IRIS no longer uses.
**System:** IRIS (Information Returns Intake System) — replaces FIRE

> **FIRE shuts down after tax year 2026; IRIS does not accept Publication 1220 fixed-width files.** Beginning with TY2026 filings (filing season 2027) the only intake paths are IRIS Taxpayer Portal CSV or IRIS A2A XML. This skill migrates an *existing* 1220 file you already generate — it does not file it. The 1220 byte positions below are **representative**: positions shift by tax year and form. Always confirm the exact record layout against the current **Publication 1220** and map onto the official **IRIS CSV template** for each form and tax year.

---

## Why a straight copy does not work

A Publication 1220 file and an IRIS CSV differ in four ways that the conversion must reconcile:

| Aspect | Publication 1220 (FIRE) | IRIS Taxpayer Portal CSV |
|---|---|---|
| Layout | One 750-byte fixed-width record per line, positional | Comma-delimited, one row per return, header-named columns |
| Money fields | Right-justified, zero-filled, **implied 2 decimals**, no point (`000001500000` = 15000.00) | Decimal dollars-and-cents (`15000.00`), no `$`, no thousands separators |
| Multiple forms | Many form types in one file, separated by **A (Payer) records** carrying a "Type of Return" code | **One CSV per form type** — the file must be split by form |
| Control/structure records | T (Transmitter), C (payer totals), K (state totals), F (end) records carry counts | IRIS computes its own totals; only issuer + payee data is uploaded (state via the CF/SF columns) |

---

## 1220 record types and what happens to each

| 1220 record | Meaning | In the IRIS CSV |
|---|---|---|
| **T** | Transmitter | **Dropped** — IRIS identifies the transmitter by TCC at upload, not in the file |
| **A** | Payer / Issuer + "Type of Return" + "Amount Codes" | Becomes the issuer columns; its **Type of Return selects which form's CSV** the following B records go to; its **Amount Codes** say which payment-amount slots map to which numbered box |
| **B** | Payee return (the data) | **One IRIS CSV row** |
| **C** | End-of-payer control totals | **Dropped** — IRIS recomputes totals |
| **K** | State totals (CF/SF) | **Dropped** as a record; per-payee state values come from the B record into the CSV state columns |
| **F** | End of transmission | **Dropped** |

---

## Conversion procedure

1. **Read the source.** Accept the raw 1220 file as fixed-width text (each record 750 positions). Parse by record-type code in position 1 (`T`, `A`, `B`, `C`, `K`, `F`). Ignore `T`, `C`, `K`, `F` for row data.
2. **Group by payer/form.** Each `A` record opens a block of `B` records. Read the A record's **Type of Return** (form code) and **Amount Codes** (which of the 16 payment-amount fields are used, and their box meaning for that form). Start a **new IRIS CSV per distinct form type**.
3. **Extract issuer fields** from the `A` record (and the payer name/address that 1220 carries) → the issuer columns.
4. **Extract each payee** from every `B` record: TIN type, TIN, name, address, the populated payment-amount fields, and the corrected/indicator flags.
5. **Normalize.** Un-imply the decimals on every amount (integer value ÷ 100 → 2-decimal string); strip name-control and office-code fields IRIS does not use; map TIN-type `1`→`EIN`, `2`→`SSN`/`ITIN`; carry the corrected indicator into `CorrectedInd`.
6. **Map amount slots to boxes.** Use the A-record Amount Codes to place each 1220 payment amount under the right IRIS `BoxN` column for that form (e.g. 1099-NEC Amount Code 1 → `Box1` Nonemployee comp, Amount Code 4 → `Box4` Fed tax withheld).
7. **Emit one CSV per form**, header row from the official IRIS template, one row per `B` record. Split any file with more than **250 returns** into multiple CSVs.
8. **Validate** against the checklist below before uploading to the IRIS Taxpayer Portal.

---

## Source (1220 B/A record) → IRIS CSV field map

| From the 1220 file | → IRIS CSV column |
|---|---|
| A record · Payer TIN | `IssuerTIN` |
| A record · Payer Name | `IssuerName` |
| A record · Payer address (from payer "A"/payer name records) | `IssuerCity`, `IssuerState`, `IssuerZip` |
| A record · Type of Return (form code) | *selects the form's CSV template* (e.g. `NE`→1099-NEC) |
| A record · Amount Codes | *selects which `BoxN` each payment amount maps to* |
| B record · Type of TIN (pos 11: `1`=EIN, `2`=SSN/ITIN) | `RecipientTINType` (`EIN` / `SSN` / `ITIN`) |
| B record · Payee TIN (9 digits) | `RecipientTIN` |
| B record · Corrected Return Indicator (pos 6) | `CorrectedInd` |
| B record · Payment Amount 1…G (12-pos, implied 2 dec) | `Box1`, `Box2`, … (÷ 100, per Amount Codes) |
| B record · Payee Name line(s) | `RecipientName` |
| B record · Payee Mailing Address / City / State / Zip | `RecipientAddress`, `RecipientCity`, `RecipientState`, `RecipientZip` |
| B record · Payer's Account Number For Payee | `AccountNumber` |
| B record · State income / state tax withheld / state code (CF/SF) | `StateCode`, `StateIncome`, `StateTaxWithheld` |
| B record · Name Control (pos 7-10) | *dropped — not used by IRIS CSV* |
| T / C / K / F records | *dropped* |

---

## Worked example (end-to-end)

### Input — Publication 1220 fixed-width (representative positions, one payer, two 1099-NEC payees)

A legend, then the records. Money fields are 12 positions, zero-filled, implied 2 decimals.

```
LEGEND (B record, representative):
  pos 1      record type  = "B"
  pos 2-5    payment year = 2026
  pos 6      corrected    = " " (blank) | "G"/"C"
  pos 11     TIN type     = 1 (EIN) | 2 (SSN/ITIN)
  pos 12-20  payee TIN    (9 digits)
  pos 55-66  Payment Amount 1 (NEC Amount Code 1 = nonemployee comp)
  pos 67-78  Payment Amount 4 (NEC Amount Code 4 = fed tax withheld)
  name/address blocks follow

A  2026 ...  Payer EIN 123456789  Payer "ACME LLC"  Type of Return "NE"  Amount Codes "14"
B  2026   1 987654321 ... Payment1=000001500000 Payment4=000000000000 ... "BETA CONSULTING LLC" "7 MARKET ST" "DALLAS" "TX" "75201"
B  2026   2 123456789 ... Payment1=000000420000 Payment4=000000000000 ... "JANE DOE" "42 ELM ST" "DENVER" "CO" "80202"
C  ...  payer totals (dropped)
F  ...  end of transmission (dropped)
```

### After parse + normalization (intermediate)

- Form selected from A-record Type of Return `NE` → **1099-NEC** CSV template.
- Amount Codes `1` and `4` → `Box1` (nonemployee comp) and `Box4` (fed tax withheld).
- `000001500000` ÷ 100 → `15000.00`; `000000420000` ÷ 100 → `4200.00`; `000000000000` → `0.00`.
- TIN type `1` → `EIN` for the company's B record; TIN type `2` → `SSN` for the individual's B record.

### Output — IRIS 1099-NEC Taxpayer Portal CSV

```csv
IssuerTIN,IssuerName,IssuerCity,IssuerState,IssuerZip,RecipientTINType,RecipientTIN,RecipientName,RecipientAddress,RecipientCity,RecipientState,RecipientZip,AccountNumber,Box1,Box4,CorrectedInd
12-3456789,Acme LLC,Austin,TX,78701,EIN,98-7654321,Beta Consulting LLC,7 Market St,Dallas,TX,75201,A1001,15000.00,0.00,
12-3456789,Acme LLC,Austin,TX,78701,SSN,123-45-6789,Jane Doe,42 Elm St,Denver,CO,80202,A1002,4200.00,0.00,
```

Transformations shown: implied-decimal `000001500000` → `15000.00`; 1220 TIN type `1` → `EIN` (Beta Consulting LLC) and `2` → `SSN` (Jane Doe); A-record `NE` → the 1099-NEC template; Amount Codes `1`/`4` → `Box1`/`Box4`; T/C/F records dropped. If the original file mixed forms (e.g. an A record with Type of Return `6` for 1099-MISC after the NEC block), emit a **separate** 1099-MISC CSV — never combine form types in one IRIS CSV.

---

## File structure

```
1220 file (single)                 IRIS upload (split by form)
├── T  transmitter        ─drop─
├── A  payer · "NE"        ──────►  1099-NEC.csv  (header + B rows)
│   ├── B payee
│   └── B payee
├── A  payer · "6"  (MISC) ──────►  1099-MISC.csv (header + B rows)
│   └── B payee
├── C  payer totals       ─drop─
└── F  end                ─drop─
```

Mandatory: every `B` row becomes one CSV line under the CSV matching its governing `A` record's form. Optional: the state (CF/SF) columns, populated only when the B record carried state data.

---

## Code tables

### 1220 Type of Return → IRIS form (representative)

| 1220 code | Form | IRIS CSV template |
|---|---|---|
| `NE` | 1099-NEC | 1099-NEC |
| `6` | 1099-MISC | 1099-MISC |
| `1` | 1099-INT | 1099-INT |
| `2` | 1099-DIV | 1099-DIV |
| `A` | 1099-K | 1099-K |
| `9` | 1099-R | 1099-R |

### 1220 TIN type (B record pos 11) → IRIS `RecipientTINType`

| 1220 | IRIS |
|---|---|
| `1` | `EIN` |
| `2` | `SSN` or `ITIN` (an ITIN is a 9XX-7X/8X SSN-formatted number) |

Confirm both tables against the current Publication 1220 — codes are tax-year specific.

---

## Calculation / data rules

- **Money:** IRIS value = 1220 integer amount ÷ 100, formatted to exactly 2 decimals; no `$`, no commas. A blank/zero 1220 amount becomes `0.00` (or is left empty per the template's rule for that box).
- **No invented data:** if a 1220 field the IRIS template requires is blank (e.g. a missing recipient ZIP), stop and ask — do not default it.
- **250-row cap:** split each per-form CSV into multiple files of ≤ 250 returns; multiple files for the same form/tax year are allowed.
- **Corrections:** a 1220 corrected record (`G`/`C` in pos 6) maps to the IRIS corrected indicator and is filed through IRIS — FIRE will not accept corrections after shutdown.
- **Totals:** never carry C/K record totals into the CSV; IRIS recomputes. Use them only to reconcile your converted row counts and amount sums against the source.

---

## Validation checklist

- [ ] File split into **one CSV per form type** (driven by each A-record Type of Return)
- [ ] Correct **current-year IRIS CSV template** headers used for each form (not the 1220 layout)
- [ ] Every B record produced exactly one CSV row; T/C/K/F records dropped
- [ ] All amounts un-implied (÷ 100) to 2-decimal dollars-and-cents, no symbols
- [ ] TIN type mapped (`1`→EIN, `2`→SSN/ITIN); each TIN is 9 digits
- [ ] Corrected indicator carried over where the 1220 record was a correction
- [ ] State (CF/SF) columns populated only where the B record carried state data
- [ ] Each CSV ≤ 250 rows; converted row count and amount totals reconcile to the 1220 C-record totals
- [ ] Filer enrolled with an **IRIS TCC** before upload (FIRE TCC does not carry over)

---

*Last updated: 2026-09-27 — FIRE retires after TY2026 and IRIS rejects Publication 1220 files. Confirm exact 1220 record byte positions, Type-of-Return and Amount-Code tables against the current Publication 1220, and map onto the official IRIS CSV template headers for each form and tax year before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build IRS Form 1042-S E-File (IRIS)

**Type:** Skill  
**Region:** us  
**Skill ID:** `549875c5-2c1d-4093-a61d-9bae0feb63a3`

Convert US-source payments to foreign persons into a Form 1042-S IRIS CSV — income code, chapter 3 vs chapter 4 indicators, exemption/status codes, treaty and withholding rates, gross-income and withholding amounts, and Form 1042 reconciliation (1042-S e-filing moves to IRIS as FIRE retires after TY2026)

**Full skill instructions — Build IRS Form 1042-S E-File (IRIS):**

# Build IRS Form 1042-S E-File (IRIS)

## Skill: Convert US-source payments to foreign persons into an IRIS 1042-S CSV

**Region:** United States
**Category:** Information Returns (IRIS — 1042-S)
**Does:** Takes a withholding agent's records of US-source income paid to foreign persons and maps each payment onto a Form 1042-S (Foreign Person's U.S. Source Income Subject to Withholding) IRIS Taxpayer Portal CSV row — the income code, chapter 3 vs chapter 4 indicators, exemption and status codes, treaty/withholding rates, and the gross-income/withholding amounts.
**System:** IRIS (Information Returns Intake System)

> **1042-S electronic filing moves to IRIS as FIRE retires after TY2026.** 1042-S is governed by a distinct code set (income, exemption, status, and chapter 3/4 indicators) and is **reconciled annually on Form 1042** — total withholding reported across all 1042-S forms must tie to the 1042. The columns and codes below are representative; confirm the exact IRIS 1042-S CSV template headers and the current-year code tables against the IRS 1042-S instructions before use.

---

## What a 1042-S reports

- **Who:** a US **withholding agent** (payer) and a **foreign recipient** (the beneficial owner or intermediary).
- **What:** US-source FDAP income — interest, dividends, royalties, services, scholarships, etc. — and the tax withheld on it under **chapter 3** (NRA withholding) and/or **chapter 4** (FATCA).
- **Why a 1042-S vs a 1099:** payments to **foreign** persons use 1042-S; payments to US persons use the 1099 series. A payee on a valid Form W-8 is a 1042-S recipient.

---

## Input data required (per 1042-S)

| Group | Fields |
|---|---|
| Withholding agent | EIN, name, address, chapter 3 & chapter 4 status codes |
| Recipient | name, address, **country code**, TIN/foreign TIN, chapter 3 & chapter 4 status codes |
| Income | **income code**, gross income, withholding allowance, net income |
| Chapter / rates | chapter indicator (3 or 4), tax rate, **exemption code**, treaty country |
| Withholding | US tax withheld, withholding by other agents, total withholding credit |
| Identifiers | unique form identifier, amendment indicator |

---

## Source → IRIS 1042-S CSV field map

| From the source | → IRIS CSV column |
|---|---|
| Withholding agent EIN / name | `WithholdingAgentTIN`, `WithholdingAgentName` |
| Agent chapter 3 / chapter 4 status | `WAChap3StatusCode`, `WAChap4StatusCode` |
| Income type | `IncomeCode` |
| Chapter under which withheld (3/4) | `ChapterIndicator` |
| Tax rate applied | `TaxRate` |
| Reason income is exempt/reduced | `ExemptionCode` (chapter 3) / `Chap4ExemptionCode` |
| Recipient name / country | `RecipientName`, `RecipientCountryCode` |
| Recipient chapter 3 / chapter 4 status | `RecipientChap3StatusCode`, `RecipientChap4StatusCode` |
| Recipient US/foreign TIN | `RecipientTIN`, `RecipientForeignTIN` |
| Gross income | `GrossIncome` |
| US tax withheld | `FederalTaxWithheld` |
| Total withholding credit | `TotalWithholdingCredit` |
| Unique form id / amended | `UniqueFormId`, `AmendedInd` |

---

## Worked example (end-to-end)

### Input — royalty payment to a UK resident

```
Withholding agent: Acme Media LLC, EIN 12-3456789 (Chap3 status 01, Chap4 status 01)
Recipient: Example Content UK Ltd, United Kingdom (GB), foreign TIN GB123456789
           (Chap3 status 15 - corporation, Chap4 status 05)
Income: royalties (income code 12), gross 10000.00
Chapter 3 NRA withholding; US-UK treaty caps copyright royalties at 0% →
  tax rate 00.00, exemption code 04 (exempt under tax treaty)
US tax withheld: 0.00
```

### After normalization (intermediate)

- Income code `12` (royalties), chapter indicator `3`.
- Treaty rate `00.00`; exemption code `04` (exempt under tax treaty) because the rate is reduced to zero by treaty.
- Gross income `10000.00`; federal tax withheld `0.00`.
- Recipient country `GB`; status codes per the recipient's W-8BEN-E.

### Output — IRIS 1042-S CSV

```csv
WithholdingAgentTIN,WithholdingAgentName,WAChap3StatusCode,WAChap4StatusCode,IncomeCode,ChapterIndicator,TaxRate,ExemptionCode,RecipientName,RecipientCountryCode,RecipientForeignTIN,RecipientChap3StatusCode,RecipientChap4StatusCode,GrossIncome,FederalTaxWithheld,TotalWithholdingCredit,UniqueFormId
12-3456789,Acme Media LLC,01,01,12,3,00.00,04,Example Content UK Ltd,GB,GB123456789,15,05,10000.00,0.00,0.00,0001
```

Transformations shown: royalties → income code `12`; treaty 0% → `TaxRate` `00.00` plus `ExemptionCode` `04`; amounts as 2-decimal dollars. A taxable dividend instead (income code `06`, 15% treaty rate) would carry `TaxRate` `15.00`, no exemption code, and `FederalTaxWithheld` = gross × 0.15.

---

## Code tables (representative — confirm current-year values)

### Income code (subset)

| Code | Income |
|---|---|
| `01` | Interest paid by US obligors — general |
| `06` | Dividends paid by US corporations — general |
| `12` | Royalties — copyrights |
| `16` | Scholarship or fellowship grants |
| `17` | Compensation for independent personal services |

### Chapter 3 exemption code (subset)

| Code | Meaning |
|---|---|
| `00` | Not exempt (tax withheld at the stated rate) |
| `02` | Exempt under the Internal Revenue Code (income not from US sources) |
| `04` | Exempt under tax treaty |

### Chapter indicator

| Value | Meaning |
|---|---|
| `3` | Withheld / reported under chapter 3 (NRA withholding) |
| `4` | Withheld / reported under chapter 4 (FATCA) |

---

## Calculation / data rules

- **Withholding** = gross income × applicable rate, unless an exemption code zeroes it; recompute, do not copy a printed figure.
- **Rate format** is a percentage with 2 decimals (e.g. `15.00`, `30.00`, `00.00`).
- **Exemption vs rate:** a non-zero exemption code generally pairs with a `00.00` rate; a positive rate generally pairs with exemption `00`. Flag any combination that contradicts this.
- **Country code required:** every recipient needs a valid country code; a missing or `US` country on a 1042-S is an error — ask.
- **1042 reconciliation:** the sum of withholding across all 1042-S forms must reconcile to the annual Form 1042; surface any variance.

---

## Validation checklist

- [ ] Recipient is a **foreign person** (W-8 on file); US persons go on a 1099, not a 1042-S
- [ ] Income code, chapter indicator, and exemption code are consistent with the rate
- [ ] Recipient country code present and valid (not `US`)
- [ ] Chapter 3 and chapter 4 status codes set for both agent and recipient
- [ ] Withholding recomputed = gross × rate (or zero with a valid exemption code)
- [ ] Rate formatted as a 2-decimal percentage; amounts as 2-decimal dollars
- [ ] Unique form identifier assigned; amended indicator set only for amendments
- [ ] Total withholding across all 1042-S reconciles to Form 1042
- [ ] Filer enrolled with an IRIS TCC; correct current-year 1042-S template used

---

*Last updated: 2026-09-27 — 1042-S electronic filing moves to IRIS as FIRE retires after TY2026. Confirm the IRIS 1042-S CSV template headers and the current-year income/exemption/status code tables against the IRS Form 1042-S instructions before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build Form 1042-S E-File XML

**Type:** Skill  
**Region:** us  
**Skill ID:** `12157d32-a518-4f8f-89aa-3899eeeeaa98`

Convert US-source FDAP payments to foreign persons into the IRS Form 1042-S electronic file XML — income and exemption codes, chapter 3 vs chapter 4 withholding, treaty rates, recipient TIN rules, and 1042 reconciliation

**Full skill instructions — Build Form 1042-S E-File XML:**

# Build Form 1042-S E-File (IRS 1042-S XML)

## Skill: Convert US-source FDAP payments to foreign persons into a 1042-S electronic file

**Region:** United States
**Category:** Information Returns — Withholding on Foreign Persons (Form 1042-S)
**Does:** Takes a withholding agent's records of US-source **FDAP** (Fixed, Determinable, Annual, or Periodical) income paid to foreign persons and produces the **Form 1042-S electronic file** — one `Form1042S` record per recipient mapping income code, chapter 3 / chapter 4 status, gross income, withholding rate, exemption codes, treaty/LOB data, and tax withheld for transmission through the IRS IRIS (or legacy FIRE) system.
**System:** IRS IRIS / FIRE — Form 1042-S, "Foreign Person's U.S. Source Income Subject to Withholding"

> The IRS accepts Form 1042-S electronically through **IRIS** (the modern XML intake) and, for transition years, the legacy **FIRE** system (Publication 1187 fixed-width). A withholding agent filing **10 or more** information returns in aggregate must file electronically. The 1042-S reconciles to the annual **Form 1042** (the aggregate withholding return). This skill produces a well-formed XML record; confirm the exact IRIS 1042-S schema element names, the current-year income/exemption/status code lists, and the Form 1042 reconciliation against the IRS instructions and Publication 1187 before transmission. The AI does not file; it builds the data.

---

## When this applies

- A **withholding agent** (US payer, financial institution, university, broker, or partnership) pays US-source FDAP income — interest, dividends, royalties, rents, scholarships, compensation for personal services, pension distributions — to a **nonresident alien**, foreign corporation, or other foreign person.
- A separate 1042-S is required **per recipient, per income code, per tax rate, per chapter** — split a recipient into multiple records when income types or rates differ.
- Not for wages reported on a W-2, payments to US persons (1099 series), or effectively connected income reported elsewhere.

---

## Conversion procedure

1. **Read the source** — accept CSV/JSON/pasted payment records. Each record needs: recipient name and address, country, US TIN and/or foreign TIN, chapter 3 status code, chapter 4 status code, income code, gross income, withholding rate, tax withheld, exemption code(s), and (if treaty-based) the country and LOB code.
2. **Extract the withholding agent block once** — agent EIN, name, address, chapter 3 and chapter 4 status codes, and (for an FFI) the **GIIN**.
3. **Classify the income** — assign the 2-digit **income code** (Box 1) and decide whether withholding falls under **chapter 3** (NRA withholding) or **chapter 4** (FATCA). One record per income code/rate/chapter.
4. **Determine the rate and exemption** — set the chapter 3 tax rate and exemption code (Box 3a/3b) and the chapter 4 status/exemption (Box 4a/4b). A reduced treaty rate uses exemption code `04` plus the recipient's treaty country and LOB code.
5. **Compute the tax** — federal tax withheld = gross income × rate (whole-dollar). Reconcile total withholding across all 1042-S records to the Form 1042.
6. **Emit the XML** — build the transmission/withholding-agent header and one `Form1042S` element per recipient record, using the worked example as the template.
7. **Validate** — run the checklist; confirm against the current IRIS schema and Publication 1187.

---

## Source → 1042-S field map

| From the source | → Element / Box |
|---|---|
| Withholding agent EIN | `WithholdingAgent/EIN` |
| Withholding agent name/address | `WithholdingAgent/Name`, `.../USAddress` |
| Agent chapter 3 status code | `WithholdingAgent/Ch3StatusCode` (Box 12b) |
| Agent chapter 4 status code | `WithholdingAgent/Ch4StatusCode` (Box 12c) |
| Agent GIIN (if FFI) | `WithholdingAgent/GIIN` |
| Income code | `Form1042S/IncomeCode` (Box 1) |
| Gross income paid | `Form1042S/GrossIncome` (Box 2) |
| Chapter indicator (3 or 4) | `Form1042S/ChapterIndicator` (Box 3) |
| Chapter 3 tax rate | `Form1042S/Ch3TaxRate` (Box 3b) |
| Chapter 3 exemption code | `Form1042S/Ch3ExemptionCode` (Box 3a) |
| Chapter 4 exemption code | `Form1042S/Ch4ExemptionCode` (Box 4a) |
| Chapter 4 tax rate | `Form1042S/Ch4TaxRate` (Box 4b) |
| Federal tax withheld | `Form1042S/FederalTaxWithheld` (Box 7a) |
| Total withholding credit | `Form1042S/TotalWithholdingCredit` (Box 10) |
| Recipient name | `Form1042S/Recipient/Name` (Box 13a) |
| Recipient country code | `Form1042S/Recipient/CountryCode` (Box 13b) |
| Recipient US TIN | `Form1042S/Recipient/USTIN` (Box 13e) |
| Recipient foreign TIN | `Form1042S/Recipient/ForeignTIN` (Box 13i) |
| Recipient chapter 3 status code | `Form1042S/Recipient/Ch3StatusCode` (Box 13f) |
| Recipient chapter 4 status code | `Form1042S/Recipient/Ch4StatusCode` (Box 13g) |
| Treaty country / LOB code | `Form1042S/Recipient/CountryCode`, `.../LOBCode` (Box 13b/13j) |
| Unique form identifier | `Form1042S/UniqueFormIdentifier` |

---

## Document structure

```
Form1042STransmission
├── WithholdingAgent                  ← once per file
│   ├── EIN / Name / USAddress
│   ├── Ch3StatusCode / Ch4StatusCode (Box 12b / 12c)
│   └── GIIN                          ← if a Foreign Financial Institution
└── Form1042S (one per recipient/income-code/rate/chapter, repeatable)
    ├── UniqueFormIdentifier          ← 10-char unique ID per form
    ├── IncomeCode                    (Box 1)
    ├── GrossIncome                   (Box 2)
    ├── ChapterIndicator              (Box 3 — "3" or "4")
    ├── Ch3ExemptionCode / Ch3TaxRate (Box 3a / 3b)
    ├── Ch4ExemptionCode / Ch4TaxRate (Box 4a / 4b)
    ├── FederalTaxWithheld            (Box 7a)
    ├── TotalWithholdingCredit        (Box 10)
    └── Recipient
        ├── Name / ForeignAddress     (Box 13a / 13c–13d)
        ├── CountryCode               (Box 13b)
        ├── Ch3StatusCode / Ch4StatusCode (Box 13f / 13g)
        ├── USTIN / ForeignTIN        (Box 13e / 13i)
        └── LOBCode                   (Box 13j — treaty Limitation on Benefits)
```

Note: `Ch3TaxRate`/`Ch4TaxRate` are expressed as the percentage applied (e.g. `15.00`, `30.00`, `00.00`). A record claiming a treaty rate must carry both the recipient's treaty `CountryCode` and an `LOBCode`. The aggregate of all `FederalTaxWithheld` reconciles to Form 1042.

---

## Code tables

### Income codes (Box 1, selected)

| Code | Income type |
|---|---|
| `01` | Interest paid by US obligors — general |
| `06` | Dividends paid by US corporations — general |
| `12` | Other royalties (e.g. copyright, software, recordings) |
| `16` | Scholarship or fellowship grants |
| `17` | Compensation for independent personal services |
| `18` | Compensation for dependent personal services |
| `20` | Compensation during studying and training |
| `29` | Deposit interest |
| `40` | Other income |
| `51` | Other income — distributions |

### Chapter 3 exemption codes (Box 3a, selected)

| Code | Meaning |
|---|---|
| `00` | Not exempt (tax withheld at the stated rate) |
| `01` | Income effectively connected with a US trade or business |
| `02` | Exempt under an Internal Revenue Code section (income other than portfolio interest) |
| `03` | Income is not from US sources |
| `04` | Exempt under tax treaty |
| `05` | Portfolio interest exempt under the IRC |
| `06` | Qualified intermediary that assumes primary withholding responsibility |
| `07` | Withholding foreign partnership or withholding foreign trust |

### Chapter 4 exemption codes (Box 4a, selected)

| Code | Meaning |
|---|---|
| `13` | Grandfathered payment |
| `14` | Effectively connected income |
| `15` | Payee not subject to chapter 4 withholding |
| `16` | Excluded nonfinancial payment |
| `21` | Other — payment not subject to chapter 4 withholding |

### Chapter 3 status codes (Box 13f, selected)

| Code | Recipient status |
|---|---|
| `01` | U.S. withholding agent — FI |
| `09` | Qualified intermediary |
| `15` | Corporation |
| `16` | Individual |
| `17` | Estate |
| `20` | Private foundation |

### Chapter 4 status codes (Box 13g, selected)

| Code | Recipient status |
|---|---|
| `01` | U.S. withholding agent — FI |
| `05` | Participating FFI — other |
| `23` | Section 501(c) organization |
| `27` | Passive NFFE |
| `34` | Direct reporting NFFE |

### LOB codes (Box 13j, selected — treaty Limitation on Benefits)

| Code | Basis |
|---|---|
| `01` | Individual |
| `02` | Government — contracting state/political subdivision/local authority |
| `04` | Tax-exempt pension trust or pension fund |
| `06` | Publicly-traded corporation |
| `08` | Company that meets the ownership and base-erosion test |
| `09` | Company that meets the derivative-benefits test |
| `12` | Company that meets the active-trade-or-business test |

---

## Calculation rules

- **Federal tax withheld** (Box 7a) = `GrossIncome` × applicable rate, rounded to whole dollars. Statutory NRA rate is **30%**; a treaty may reduce it (e.g. 15% on dividends, 0% on certain interest/royalties).
- A **chapter 4 (FATCA) 30%** withholding applies first if the payee is a recalcitrant account holder or nonparticipating FFI; otherwise withholding falls under chapter 3. Box 3 (Chapter Indicator) shows which chapter the withholding was done under.
- A **reduced treaty rate** requires exemption code `04` (Box 3a), the recipient's treaty country (Box 13b), an applicable **LOB code** (Box 13j), and usually a valid Form W-8BEN/W-8BEN-E on file.
- **Total withholding credit** (Box 10) = Box 7a + Box 8 (withheld by other agents) + Box 9 (overwithholding repaid), per the form's arithmetic.
- **Form 1042 reconciliation:** Σ of all `GrossIncome` and Σ of all `FederalTaxWithheld` across the 1042-S records must tie to the totals reported on the annual **Form 1042**. Flag any mismatch.
- Money fields are whole US dollars (no cents on 1042-S boxes 2/7a/10); rates are percentages with 2 decimals (`30.00`, `15.00`, `00.00`).
- Always recompute the tax and the 1042 reconciliation; never copy an asserted total.

---

## Worked example (end-to-end)

Withholding agent **GLOBAL CUSTODY BANK** (EIN `98-7654321`, chapter 3 status `01`, chapter 4 status `01`) pays a **dividend** (income code `06`) of **$10,000** to **HANS MÜLLER**, an individual resident of **Germany** (country code `DE`), foreign TIN on file, chapter 3 status `16` (individual), chapter 4 status `15` (payee not subject to ch.4 withholding). Germany's treaty reduces the dividend rate to **15%**, claimed under exemption code `04` with LOB code `01` (individual). Federal tax withheld = 10,000 × 15% = **$1,500**.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Form1042STransmission xmlns="urn:us:gov:treasury:irs:ext:form1042s">
  <WithholdingAgent>
    <EIN>987654321</EIN>
    <Name>GLOBAL CUSTODY BANK</Name>
    <USAddress>
      <AddressLine>200 Park Avenue</AddressLine>
      <City>New York</City>
      <State>NY</State>
      <ZIPCode>10166</ZIPCode>
    </USAddress>
    <Ch3StatusCode>01</Ch3StatusCode>
    <Ch4StatusCode>01</Ch4StatusCode>
  </WithholdingAgent>
  <Form1042S>
    <UniqueFormIdentifier>0000000001</UniqueFormIdentifier>
    <IncomeCode>06</IncomeCode>
    <GrossIncome>10000</GrossIncome>
    <ChapterIndicator>3</ChapterIndicator>
    <Ch3ExemptionCode>04</Ch3ExemptionCode>
    <Ch3TaxRate>15.00</Ch3TaxRate>
    <Ch4ExemptionCode>15</Ch4ExemptionCode>
    <Ch4TaxRate>00.00</Ch4TaxRate>
    <FederalTaxWithheld>1500</FederalTaxWithheld>
    <TotalWithholdingCredit>1500</TotalWithholdingCredit>
    <Recipient>
      <Name>HANS MULLER</Name>
      <ForeignAddress>
        <AddressLine>Hauptstrasse 12</AddressLine>
        <City>Munich</City>
        <CountryCode>DE</CountryCode>
        <PostalCode>80331</PostalCode>
      </ForeignAddress>
      <CountryCode>DE</CountryCode>
      <Ch3StatusCode>16</Ch3StatusCode>
      <Ch4StatusCode>15</Ch4StatusCode>
      <ForeignTIN>DE123456788</ForeignTIN>
      <LOBCode>01</LOBCode>
    </Recipient>
  </Form1042S>
</Form1042STransmission>
```

Normalisations shown: EIN `98-7654321` → `987654321` (hyphen stripped); recipient name folded to plain ASCII for the XML record (`HANS MÜLLER` → `HANS MULLER`); income code dividend → `06`; treaty rate `15%` → `15.00`; federal tax recomputed `10,000 × 15% = 1500` (whole dollars); chapter indicator `3` (withheld under chapter 3); ch.4 status `15` carries a `00.00` ch.4 rate; recipient country and LOB set to claim the Germany treaty benefit. The `GrossIncome` (10000) and `FederalTaxWithheld` (1500) feed the agent's Form 1042 reconciliation.

---

## Validation checklist

- [ ] One `Form1042S` per recipient, income code, tax rate, and chapter; AI asked about anything missing rather than guessing
- [ ] Withholding agent EIN, name, address, and chapter 3 / chapter 4 status codes present; GIIN included if an FFI
- [ ] Income code (Box 1) valid for the payment; gross income in whole dollars
- [ ] Chapter Indicator (Box 3) set to `3` or `4` consistent with the withholding done
- [ ] Chapter 3 / chapter 4 exemption codes and rates consistent (treaty rate uses exemption `04` + country + LOB code)
- [ ] Recipient TIN (US TIN and/or foreign TIN), country code, and chapter 3 / chapter 4 status codes present
- [ ] Federal tax withheld recomputed = gross income × rate (whole dollars); Total Withholding Credit reconciles
- [ ] Σ gross income and Σ tax withheld across all records tie to the annual **Form 1042**
- [ ] Filer enrolled (TCC) and threshold checked (10+ returns ⇒ e-file); output validated against the current IRIS 1042-S schema / Publication 1187
- [ ] XML well-formed with the correct namespace declared

---

*Last updated: 2026-09-27 — verify the current IRIS Form 1042-S XML schema element names, the income/exemption/chapter-3/chapter-4 status and LOB code lists, the 10-return e-file threshold, and the Form 1042 reconciliation against the current IRS instructions and Publication 1187 before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Information Returns & Withholding filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
