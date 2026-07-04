# Build a Positive Pay Check-Issue File

## Skill: Convert a check run into a bank positive-pay issue file

**Region:** United States
**Category:** Banking — Positive Pay / Check Fraud Controls
**Does:** Takes the day's check register (issued and voided checks) and produces the **positive-pay issue file** your bank matches presented checks against — account, check number, amount, date, payee — in a canonical CSV layout with a mapping row for your bank's specific format, plus recomputed issue/void control totals.
**Standard:** Bank-specific issue-file layouts (canonical CSV shown; every major bank publishes a fixed-width or delimited variant of the same fields)

> The AI builds the file; transmission is through your bank's portal/SFTP. **Positive pay only protects you if every issued check is in the file before it can be presented** — send the file the same day checks are released. Unlike most skills in this library there is no single national schema: the field set is standard, the layout is per-bank. Build to the canonical layout, then apply your bank's spec from its implementation guide — and validate against that guide, not this document.

---

## When this applies

- Daily/every-check-run transmission of issued, voided and stop-payment items for checking accounts enrolled in positive pay.
- Payee positive pay (payee-name matching) uses the same file with the payee column mandatory.
- Not for ACH debit blocks/filters — that is a separate bank service configured, not filed.

---

## Conversion procedure

1. **Read the source.** Accept the check register as CSV/JSON or an AP-system export: account number, check number, issue date, amount, payee, and status (issued / voided / stop).
2. **Normalize** — account and check numbers digits-only (preserve leading zeros to the bank's width), amounts to 2 decimals, dates to the bank's format (canonical: `YYYY-MM-DD`), payee names uppercased and truncated to the bank's limit (canonical: 80 chars), one record per check.
3. **Classify each record** — `I` issued, `V` void, `S` stop-payment request. A reissued check appears as a `V` for the old number and an `I` for the new one.
4. **Recompute control totals** — count and dollar total per record type; these go in the trailer (or the portal's confirmation screen) and must equal the register.
5. **Emit the canonical CSV**, then restate the field order/widths per the target bank's spec if the user names one.
6. **Validate** with the checklist.

---

## Source → issue-file field map

| From the check register | → issue-file field |
|---|---|
| Bank account number | `account` |
| Check number | `check_number` (zero-padded to bank width) |
| Issue date | `issue_date` |
| Amount | `amount` (2 decimals, no $ or commas) |
| Payee line 1 | `payee` (mandatory for payee positive pay) |
| Status issued/void/stop | `record_type` = `I` / `V` / `S` |
| — recomputed — | trailer: counts + totals per type |

---

## Worked example (end-to-end)

### Input — AP check run export

```
Acct 0975312468. Run 2026-06-12:
#10441 $12,406.88 WIDGET SUPPLY CO
#10442 $3,150.00 SPRINGFIELD UTILITIES
#10443 $875.25 ACME JANITORIAL — VOIDED (printer jam), reissued as #10444 $875.25 ACME JANITORIAL
```

### Output — canonical positive-pay issue file

```csv
record_type,account,check_number,issue_date,amount,payee
I,0975312468,0000010441,2026-06-12,12406.88,WIDGET SUPPLY CO
I,0975312468,0000010442,2026-06-12,3150.00,SPRINGFIELD UTILITIES
V,0975312468,0000010443,2026-06-12,875.25,ACME JANITORIAL
I,0975312468,0000010444,2026-06-12,875.25,ACME JANITORIAL
```

### Control totals (trailer / portal confirmation)

```json
{
  "issued": { "count": 3, "total": 16432.13 },
  "voided": { "count": 1, "total": 875.25 },
  "stops": { "count": 0, "total": 0.00 },
  "netOutstandingAdded": 16432.13
}
```

*Normalisation notes:* check numbers zero-padded to 10 digits; the jammed check becomes a `V` record **and** its reissue an `I` record (same amount, new number); issued total **recomputed** 12,406.88 + 3,150.00 + 875.25 = 16,432.13.

---

## File structure

```
Issue file (canonical CSV)
├── header row (field names — some banks use none, or a H record)
├── detail rows: I / V / S, one per check
└── trailer (bank-specific): record counts + dollar totals per type
```

Common bank-variant differences to map: fixed-width vs delimited; date `MMDDYYYY`
vs ISO; amount in **implied cents** (no decimal point); separate void file;
account number left-zero-filled; payee limited to 40 chars.

---

## Code tables

### Record type

| Code | Meaning |
|---|---|
| `I` | Issued check — bank pays a matching presentment |
| `V` | Voided — bank must NOT pay this number |
| `S` | Stop payment request (often routed to the stop-pay service instead) |

---

## Calculation rules

- **Every issued check** in the run appears exactly once; a reissue = V (old) + I (new).
- Trailer counts/totals **recomputed** from the detail rows; never copied from the AP system's screen.
- Amounts are exact-match fields at the bank — a penny difference triggers an exception; never round.
- The file's issue dates must be ≤ today; a future-dated check stays in the register until its release date.

---

## Validation checklist

- [ ] One record per check; reissues carry both the V and the new I record
- [ ] Check numbers zero-padded to the bank's width; amounts 2-decimal, no symbols
- [ ] Payee present on every record when the account uses payee positive pay
- [ ] Control counts and totals recomputed from the rows and matching the register
- [ ] File format restated to the target bank's published layout (field order, widths, date/amount encoding)
- [ ] Transmitted before the checks can first be presented; bank confirmation totals match

*Last updated: 2026-07-04 — there is no national schema: always validate the layout, field widths and cut-off times against your bank's positive-pay implementation guide before transmitting.*
