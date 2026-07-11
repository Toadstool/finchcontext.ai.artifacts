# Build an NPCI NACH Debit File

## Skill: Convert a collection batch into an NPCI NACH (ACH Debit) input file

**Region:** India
**Category:** Finance — NACH bulk payments (NPCI)
**Does:** Takes a batch of recurring collections and produces an **NPCI NACH** input file in the **fixed-width ACH Debit** layout (header + detail + trailer), for presentation through the sponsor bank to **National Automated Clearing House** for debiting customer accounts under registered mandates (UMRN).
**Standard:** NPCI NACH Procedural Guidelines · NACH ACH Debit file format · NACH/e-Mandate (UMRN) framework

> **NACH** (operated by **NPCI**) handles bulk, repetitive debits/credits — utility, loan EMI, SIP, insurance premium collections — against customer mandates identified by a **UMRN** (Unique Mandate Reference Number). A NACH **ACH Debit** input file is a **fixed-width** record set: a **header** record, one **detail** record per transaction, and a **trailer** with control totals. Field positions, the User/Sponsor codes and the MIS/return handling are defined by NPCI and the sponsor bank — confirm the **current NACH file specification and your sponsor bank's mapping** before generating.

---

## When this applies

- Corporates/aggregators ("Users") collecting recurring debits via a sponsor bank on NACH.
- Each debit must reference a live **UMRN** mandate within its amount/frequency limits.
- Files are presented per the NACH settlement calendar; responses/returns come back as MIS files.

---

## Input data required

| Group | Fields |
|---|---|
| File header | User name, User/Utility code, sponsor bank IFSC, settlement date, file/batch reference |
| Per transaction | UMRN, customer name, destination account no., destination bank IFSC, amount, transaction code, customer reference |
| Trailer | total records, total amount (control sum) |

If a required field (UMRN, destination IFSC, amount) is missing, **ask** — a debit cannot be presented without a valid mandate reference and destination.

---

## Conversion procedure

1. **Read the source** — collection list (CSV/JSON/pasted) with mandate and amount per customer.
2. **Validate mandates** — each row carries a live UMRN within limits; flag missing/expired.
3. **Build records** — one header, one fixed-width detail record per debit, one trailer.
4. **Normalise** — amounts in paise (no decimal point) right-justified zero-filled; IFSC 11-char; dates `DDMMYYYY`; pad/truncate every field to its fixed width.
5. **Compute control totals** — record count and total amount in the trailer.
6. **Validate** — field widths, IFSC format, and that the trailer totals reconcile.

---

## Source → NACH field map (detail record, representative)

| From the source | → NACH detail field |
|---|---|
| Transaction code | positions for ACH transaction code (e.g. `67` debit) |
| Destination account number | beneficiary account number field |
| Amount (paise) | amount field, right-justified zero-filled |
| UMRN | mandate reference field |
| Destination bank IFSC | destination IFSC field |
| Customer name | beneficiary name field |
| User reference | transaction reference / item seq |

---

## Document structure (fixed-width)

```
NACH ACH Debit input file
├── Header record   (record type, user code, sponsor IFSC, settlement date, batch ref)
├── Detail record   (1..n: txn code, account, amount, UMRN, IFSC, name, reference)
└── Trailer record  (record type, total count, total amount)
```

---

## Code tables (illustrative — confirm against the NACH spec)

### Transaction codes

| Code | Meaning |
|---|---|
| `67` | Debit (destination) |
| `06` | Credit (where used) |

---

## Calculation rules

- **Amounts in paise:** ₹1,250.00 → `125000`, right-justified, zero-filled to the field width (no decimal separator).
- **Trailer total amount** = Σ detail amounts (paise); **trailer count** = number of detail records.
- Every field padded (alphanumeric left-justified space-filled; numeric right-justified zero-filled) to its exact fixed width.

---

## Worked example (ACH Debit — end-to-end)

### Input — collection batch

```
User: ACME FINANCE (User code ACME0001), sponsor IFSC HDFC0000001, settlement 20260215
  1) UMRN HDFC6120260101000001, Rahul Sharma, a/c 50100123456789 @ ICIC0000123, ₹1,250.00
  2) UMRN HDFC6120260101000002, Priya Nair,   a/c 00112233445566 @ SBIN0000456, ₹3,499.50
```

### Output — NACH input file (fixed-width, illustrative widths)

```
HDR ACME0001            HDFC0000001 20260215 BATCH0001
67 50100123456789      ICIC0000123 000000125000 HDFC6120260101000001 RAHUL SHARMA              ITEM0001
67 00112233445566      SBIN0000456 000000349950 HDFC6120260101000002 PRIYA NAIR                ITEM0002
TRL 000002 000000474950
```

Normalisation shown: ₹1,250.00 → `000000125000` paise and ₹3,499.50 → `000000349950` paise (right-justified, zero-filled); trailer count `000002` and total `000000474950` = 125000 + 349950; IFSC kept at 11 characters; names left-justified space-filled.

---

## Validation checklist

- [ ] **Current NACH file specification** and the sponsor bank's field mapping used
- [ ] Header User/Utility code, sponsor IFSC and settlement date correct
- [ ] Every detail row has a live **UMRN**, valid 11-char destination IFSC and account number
- [ ] Amounts in **paise**, right-justified zero-filled; all fields at their exact fixed widths
- [ ] **Trailer count and total amount reconcile** with the detail records
- [ ] Mandate amount/frequency limits respected; missing/expired mandates flagged

---

*Last updated: 2026-06-20 — NACH file field positions, transaction codes and sponsor-bank mappings vary and are updated by NPCI; confirm the current NACH ACH Debit specification and your sponsor bank's layout before use.*
