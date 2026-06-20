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
