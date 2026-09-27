# Build a BECS (ABA) Direct Entry File

## Skill: Convert a payment run into an Australian BECS / ABA direct-entry file

**Region:** Australia
**Category:** Finance — BECS direct entry (ABA / Cemtext)
**Does:** Takes a batch of payments (or direct debits) and produces an **ABA file** (also called Direct Entry / Cemtext) in the fixed **120-character** record layout used by the **Bulk Electronic Clearing System (BECS)**, for upload to an Australian bank to credit or debit accounts via BSB-addressed entries.
**Standard:** AusPayNet BECS procedures (CS2) · the ABA / Direct Entry file format · BSB (Bank-State-Branch) numbering

> The **ABA file** is Australia's long-standing batch payment format: a **Type 0 descriptive** record, one or more **Type 1 detail** records (each a credit or debit), and a **Type 7 file-total** record — every record exactly **120 characters**. Entries are addressed by **BSB** (NNN-NNN) and account number, with transaction codes (e.g. `50` general credit, `13` debit). Banks vary slightly in optional fields (e.g. the self-balancing trailer), so confirm **your bank's ABA specification** before generating.

---

## When this applies

- Businesses paying salaries/suppliers or collecting direct debits in bulk through an Australian bank.
- Each entry addressed by BSB + account number; amounts in cents.
- Some banks require a **balancing** Type 1 record so total credits = total debits.

---

## Input data required

| Group | Fields |
|---|---|
| Descriptive (Type 0) | bank (3-letter APCA), user name, user/APCA ID number, description, processing date |
| Per entry (Type 1) | BSB, account number, transaction code, amount, account title, lodgement reference, trace BSB/account, remitter name |
| File total (Type 7) | net total, total credits, total debits, record count |

If a required field (BSB, account number, amount) is missing, **ask** — an entry cannot be addressed without a valid BSB and account.

---

## Conversion procedure

1. **Read the source** — payment list (CSV/JSON/pasted).
2. **Build the Type 0** descriptive record — user/APCA details and processing date `DDMMYY`.
3. **Build Type 1** detail records — one per payment/debit, with transaction code and amount in cents.
4. **Normalise** — BSB as `NNN-NNN`; amounts right-justified zero-filled cents; titles/references space-filled; each record padded to **120 chars**.
5. **Compute the Type 7** totals — net, credit, debit totals and the entry count.
6. **Validate** — record widths, BSB format, and that Type 7 totals reconcile.

---

## Source → ABA field map (Type 1 detail, representative)

| From the source | → ABA field (positions) |
|---|---|
| Record type `1` | pos 1 |
| BSB (NNN-NNN) | pos 2–8 |
| Account number | pos 9–17 |
| Indicator (blank, or `N`/`W`/`X`/`Y`) | pos 18 |
| Transaction code | pos 19–20 |
| Amount (cents) | pos 21–30 (right-justified, zero-filled) |
| Account title | pos 31–62 |
| Lodgement reference | pos 63–80 |
| Trace BSB + account | pos 81–96 |
| Remitter name | pos 97–112 |
| Withholding tax amount (cents; `00000000` if none) | pos 113–120 (right-justified, zero-filled) |

---

## Document structure (fixed-width, 120 chars/record)

```
ABA file
├── Type 0  Descriptive record   (bank, user, APCA id, description, processing date)
├── Type 1  Detail record (1..n) (BSB, account, txn code, amount, title, reference, trace, remitter)
└── Type 7  File total record    (net total, total credits, total debits, entry count)
```

---

## Code tables (illustrative — confirm against your bank's spec)

### Transaction codes

| Code | Meaning |
|---|---|
| `50` | General credit |
| `53` | Pay (salary) |
| `13` | Externally initiated debit |
| `51`–`57` | Other credits: 51 Australian Government security interest, 52 family allowance, 54 pension, 55 allotment, 56 dividend, 57 debenture/note interest |

---

## Calculation rules

- **Amounts in cents:** $1,234.56 → `123456`, right-justified zero-filled to 10 digits.
- **Type 7 net total** = |total credits − total debits|; **total credits** = Σ credit amounts; **total debits** = Σ debit amounts; **count** = number of Type 1 records.
- For a balanced file (where the bank requires it), include a self-balancing entry so credits = debits.
- Every record padded to exactly **120 characters**.

---

## Worked example (salary run — end-to-end)

### Input — payment batch

```
User: ACME PTY LTD, APCA 181924, bank CBA, description SALARIES, processing date 150226
  1) BSB 062-000 acct 12345678, J Smith, $2,500.00, ref PAYRUN0226
  2) BSB 013-006 acct 98765432, A Lee,   $3,250.50, ref PAYRUN0226
  Trace: BSB 062-001 acct 11112222, remitter ACME PTY LTD
```

### Output — ABA file (illustrative; each line is a 120-char record)

```
0                 01CBA       ACME PTY LTD              181924SALARIES    150226                                        
1062-000 12345678 500000250000J SMITH                         PAYRUN0226        062-001 11112222ACME PTY LTD    00000000
1013-006 98765432 500000325050A LEE                           PAYRUN0226        062-001 11112222ACME PTY LTD    00000000
7999-999            000057505000005750500000000000                        000002                                        
```

Normalisation shown: $2,500.00 → `0000250000` and $3,250.50 → `0000325050` cents (right-justified, zero-filled to 10 digits); withholding tax `00000000` (none); Type 7 total credits `0000575050` = 250000 + 325050 cents and entry count `000002`; BSBs in `NNN-NNN` format; the Type 7 BSB field fixed as `999-999`.

---

## Validation checklist

- [ ] **Your bank's ABA specification** confirmed (optional fields, balancing requirement)
- [ ] Every record is exactly **120 characters**; Type 0 / Type 1 / Type 7 in order
- [ ] BSBs in `NNN-NNN` format; account numbers valid; transaction codes correct
- [ ] Amounts in **cents**, right-justified zero-filled
- [ ] **Type 7 totals (net / credits / debits / count) reconcile** with the detail records
- [ ] Self-balancing entry included where the bank requires credits = debits

---

*Last updated: 2026-09-26 — ABA/Direct Entry field positions and optional fields vary by bank and are governed by AusPayNet BECS procedures; confirm your bank's ABA file specification and current BECS rules before use.*
