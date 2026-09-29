# Agent: United States Payments & Treasury Agent

Complex, multi-step Payments & Treasury process for United States: treasury disbursement — building bank-ready payment and collection files in the market's clearing formats. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Payments & Treasury  
**Skill steps:** 4  
**Agent ID:** `5534704b-61ce-5b02-b10d-85bc55141e10`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Payments & Treasury cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a Fedwire ISO 20022 Funds Transfer (pacs.008); Build a NACHA ACH Payment File; Build a Positive Pay Check-Issue File; Parse a BAI2 Bank Balance/Transaction Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a Fedwire ISO 20022 Funds Transfer (pacs.008)

**Type:** Skill  
**Region:** us  
**Skill ID:** `cd1d6109-9645-4b09-908a-eebef609ac02`

Convert a wire instruction into a Fedwire pacs.008 customer credit transfer XML — USABA clearing members, UETR and remittance that sums to the settlement amount

**Full skill instructions — Build a Fedwire ISO 20022 Funds Transfer (pacs.008):**

# Build a Fedwire ISO 20022 Funds Transfer (pacs.008)

## Skill: Convert a wire-payment instruction into a Fedwire pacs.008 customer credit transfer

**Region:** United States
**Category:** Payments — Fedwire Funds Service (ISO 20022)
**Does:** Takes an ordinary wire instruction (debtor, creditor, banks, amount, remittance detail) and produces the **Fedwire Funds Service pacs.008** customer credit transfer XML under the ISO 20022 message set Fedwire adopted in **July 2025** — routing numbers as clearing-system member IDs, the Fedwire business function code, and structured remittance — ready for your bank's or service participant's channel.
**Standard:** ISO 20022 `pacs.008.001.08` per the Fedwire Funds Service MyStandards usage guidelines

> The AI builds the message; submission runs through your Fedwire participant bank or FedLine channel. Fedwire replaced its proprietary tag format with ISO 20022 — the same pacs.008 grammar as the Global pain.001/SEPA skills, but with **Fedwire-specific usage**: 9-digit ABA routing numbers as `USABA` clearing members, `LiquidityCreditTransfer`-style rules out of scope, amounts in USD with same-day settlement. Wires are **irrevocable once settled** — verify the creditor account against a trusted source before sending.

---

## When this applies

- A US-dollar wire (vendor payment, closing funds, intercompany funding) sent over Fedwire.
- Not for ACH (use the NACHA skill), SEPA (pain.008/pain.001 skills), or cross-border SWIFT MX messages that your bank originates from a pain.001.

---

## Conversion procedure

1. **Read the source.** Accept the instruction as pasted text, JSON, or a payment-request form: debtor (name, account, address), debtor agent (sender bank ABA), creditor, creditor agent (receiver bank ABA), amount, value date, and remittance information. Ask for anything missing — especially the **creditor account and ABA**, which must never be inferred.
2. **Normalize identifiers** — ABA routing numbers to 9 digits (validate the checksum), account numbers stripped of spaces/hyphens, names/addresses to the ISO 140/70-char limits.
3. **Set the Fedwire envelope fields** — instruction ID, end-to-end ID, UETR (UUIDv4), business function (customer transfer = `CTR`), settlement method `CLRG` with clearing system `FDW`, and the interbank settlement amount/date.
4. **Build the parties** — debtor / debtor agent / creditor agent / creditor with `ClrSysMmbId` (`USABA` + routing number) for the agents.
5. **Carry remittance** — unstructured (max 140 chars ×  lines allowed by the guideline) or structured (invoice numbers/amounts) so the beneficiary can apply the cash.
6. **Emit the XML** and run the checklist.

---

## Source → pacs.008 field map

| From the source | → pacs.008 element |
|---|---|
| Sender reference | `GrpHdr/MsgId`, `CdtTrfTxInf/PmtId/InstrId` |
| End-to-end reference | `PmtId/EndToEndId` |
| Generated UUID | `PmtId/UETR` |
| Amount + currency | `IntrBkSttlmAmt Ccy="USD"` |
| Value date | `IntrBkSttlmDt` |
| Sender bank ABA | `InstgAgt` & `DbtrAgt/FinInstnId/ClrSysMmbId/MmbId` |
| Receiver bank ABA | `InstdAgt` & `CdtrAgt/FinInstnId/ClrSysMmbId/MmbId` |
| Originator | `Dbtr/Nm`, `PstlAdr`; account → `DbtrAcct/Id/Othr/Id` |
| Beneficiary | `Cdtr/Nm`, `PstlAdr`; account → `CdtrAcct/Id/Othr/Id` |
| Payment purpose / invoice detail | `RmtInf/Ustrd` or `RmtInf/Strd` |

---

## Worked example (end-to-end)

### Input — wire request (pasted)

```
Please wire $250,000.00 today (2026-06-15) from Example Manufacturing Inc,
operating account 1122334455 at First Example Bank (ABA 122099999),
to Widget Supply Co, account 998877665 at Second Sample Bank (ABA 021000089),
reference: settlement of invoices INV-4501 ($150,000) and INV-4502 ($100,000).
Our ref EMI-20260615-01.
```

### After extraction + normalization (intermediate)

```json
{
  "msgId": "EMI-20260615-01",
  "endToEndId": "INV-4501-4502",
  "uetr": "7dd12f35-2a60-4f9d-9a1b-3c0e6f5a8b21",
  "settlementDate": "2026-06-15",
  "amount": 250000.00,
  "currency": "USD",
  "debtor": { "name": "Example Manufacturing Inc", "account": "1122334455", "agentAba": "122099999" },
  "creditor": { "name": "Widget Supply Co", "account": "998877665", "agentAba": "021000089" },
  "remittance": [
    { "invoice": "INV-4501", "amount": 150000.00 },
    { "invoice": "INV-4502", "amount": 100000.00 }
  ],
  "checks": { "abaChecksumsValid": true, "remittanceSumsToAmount": true }
}
```

### Output — Fedwire pacs.008 XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08">
  <FIToFICstmrCdtTrf>
    <GrpHdr>
      <MsgId>EMI-20260615-01</MsgId>
      <CreDtTm>2026-06-15T09:30:00</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <SttlmInf>
        <SttlmMtd>CLRG</SttlmMtd>
        <ClrSys><Cd>FDW</Cd></ClrSys>
      </SttlmInf>
    </GrpHdr>
    <CdtTrfTxInf>
      <PmtId>
        <InstrId>EMI-20260615-01</InstrId>
        <EndToEndId>INV-4501-4502</EndToEndId>
        <UETR>7dd12f35-2a60-4f9d-9a1b-3c0e6f5a8b21</UETR>
      </PmtId>
      <IntrBkSttlmAmt Ccy="USD">250000.00</IntrBkSttlmAmt>
      <IntrBkSttlmDt>2026-06-15</IntrBkSttlmDt>
      <ChrgBr>SLEV</ChrgBr>
      <Dbtr>
        <Nm>Example Manufacturing Inc</Nm>
      </Dbtr>
      <DbtrAcct><Id><Othr><Id>1122334455</Id></Othr></Id></DbtrAcct>
      <DbtrAgt>
        <FinInstnId><ClrSysMmbId><ClrSysId><Cd>USABA</Cd></ClrSysId><MmbId>122099999</MmbId></ClrSysMmbId></FinInstnId>
      </DbtrAgt>
      <CdtrAgt>
        <FinInstnId><ClrSysMmbId><ClrSysId><Cd>USABA</Cd></ClrSysId><MmbId>021000089</MmbId></ClrSysMmbId></FinInstnId>
      </CdtrAgt>
      <Cdtr>
        <Nm>Widget Supply Co</Nm>
      </Cdtr>
      <CdtrAcct><Id><Othr><Id>998877665</Id></Othr></Id></CdtrAcct>
      <RmtInf>
        <Ustrd>Settlement INV-4501 USD150000.00 INV-4502 USD100000.00</Ustrd>
      </RmtInf>
    </CdtTrfTxInf>
  </FIToFICstmrCdtTrf>
</Document>
```

*Normalisation notes:* both ABA numbers pass the position-weighted checksum (3-7-1 rule); the remittance invoices are **recomputed** (150,000 + 100,000 = 250,000 = wire amount); the UETR is a freshly generated UUIDv4 — never reuse one from a prior wire.

---

## Document structure

```
Document (pacs.008.001.08)
└── FIToFICstmrCdtTrf
    ├── GrpHdr (MsgId, CreDtTm, NbOfTxs, SttlmInf: CLRG + FDW)
    └── CdtTrfTxInf
        ├── PmtId (InstrId, EndToEndId, UETR)
        ├── IntrBkSttlmAmt / IntrBkSttlmDt
        ├── Dbtr / DbtrAcct / DbtrAgt (USABA member ID)
        ├── CdtrAgt (USABA member ID) / Cdtr / CdtrAcct
        └── RmtInf (Ustrd or Strd)
```

---

## Code tables

### Fedwire-relevant codes

| Field | Value | Meaning |
|---|---|---|
| `SttlmMtd` | `CLRG` | Settled through a clearing system |
| `ClrSys/Cd` | `FDW` | Fedwire Funds Service |
| `ClrSysId/Cd` | `USABA` | US ABA routing number scheme |
| `ChrgBr` | `SLEV` | Charges per service-level agreement |
| Business function | `CTR` | Customer transfer (maps from the legacy tag {3600}) |

---

## Calculation rules

- **ABA checksum**: 3(d1+d4+d7) + 7(d2+d5+d8) + (d3+d6+d9) mod 10 = 0. Reject any routing number that fails.
- **Amount**: exactly 2 decimals, USD; structured/unstructured remittance amounts must **sum to the settlement amount** — recompute, flag any mismatch.
- **UETR**: generate a new UUIDv4 per transaction.
- Same-day value only — if the requested date is in the past, ask; never roll it silently.

---

## Validation checklist

- [ ] Creditor account and ABA taken verbatim from the instruction and flagged for out-of-band verification (wires are irrevocable)
- [ ] Both routing numbers pass the ABA checksum
- [ ] Remittance detail sums to the wire amount
- [ ] UETR generated fresh; MsgId/InstrId unique per the sender's scheme
- [ ] Names/addresses within ISO length limits; no unsupported characters
- [ ] XML validates against the Fedwire pacs.008 usage guideline (MyStandards) before release to the bank channel

*Last updated: 2026-07-04 — verify the current Fedwire ISO 20022 usage-guideline version (pacs.008 variant, business-function code usage, character set) on the Federal Reserve's MyStandards portal before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a NACHA ACH Payment File

**Type:** Skill  
**Region:** us  
**Skill ID:** `98972a22-d6f2-4681-9f71-599bf0e4ae04`

Convert a payment batch into a NACHA-formatted ACH file — 94-character fixed records (1/5/6/7/8/9), PPD/CCD/WEB SEC codes, routing-number check digit, batch/file control totals, and balanced vs unbalanced files

**Full skill instructions — Build a NACHA ACH Payment File:**

# Build a NACHA ACH Payment File

## Skill: Convert a payment batch into a NACHA-formatted ACH file

**Region:** United States
**Category:** Payments — ACH (NACHA Operating Rules)
**Does:** Takes a payment batch (originator, ODFI, and one or more receiver entries) and produces a **NACHA-formatted ACH file** — a fixed-width, 94-character-per-line flat file built from File Header (1), Batch Header (5), Entry Detail (6), Addenda (7), Batch Control (8), and File Control (9) records, balanced by entry hash and debit/credit totals and padded to a 10-record block.
**Standard:** NACHA Operating Rules & Guidelines — ACH file specification (94-character records, blocking factor 10)

> An ACH file is a **fixed-width flat file** delivered to your ODFI (Originating Depository Financial Institution) or a payment processor, not an XML or JSON document and not something you submit directly to a Federal Reserve / clearing operator yourself. Every record line is **exactly 94 characters**; the file's total record count must be a multiple of **10** (padded with all-`9` filler lines). Always confirm the exact format (immediate origin/destination, SEC code, effective entry date, batch numbering) with your bank's implementation guide before transmission, and verify routing numbers with the ABA mod-10 check digit. The NACHA Rules change annually — confirm the current edition.

---

## When this applies

- An **Originator** (employer, biller, lender, platform) wants to push or pull funds electronically through the ACH network and must hand its bank (the **ODFI**) a NACHA file.
- Typical uses: payroll **direct deposit** (PPD credits), vendor payments (CCD credits), consumer **debits** for bill payment or web-authorized one-time pulls (WEB), and cross-border entries (IAT).
- Not for wire transfers (Fedwire/CHIPS), RTP/FedNow instant payments, or card networks — those use entirely different formats.

---

## Record types (file layout)

Each NACHA file is a strict sequence of fixed-width records. Record Type Code is position 1 of every line.

| Type | Record | Count per file |
|---|---|---|
| `1` | File Header | exactly 1 (first line) |
| `5` | Batch Header | 1 per batch |
| `6` | Entry Detail | 1 per transaction |
| `7` | Addenda | 0–1 per entry (CCD/PPD); IAT requires several |
| `8` | Batch Control | 1 per batch (closes the batch) |
| `9` | File Control | exactly 1 (after the last `8`) |
| `9…9` | Block padding | all-`9` filler lines so total lines ÷ 10 = whole number |

---

## Conversion procedure

1. **Read the source** — accept CSV/JSON/pasted payment rows. Each row needs: receiver name, receiving DFI routing number (9 digits), account number, account type (checking/savings), amount, and credit/debit direction. Read the originator/ODFI block once (company name, company ID, ODFI routing number, immediate origin/destination).
2. **Extract & validate identifiers** — verify every 9-digit routing number against the **ABA mod-10 check digit** (see Calculation rules). If a routing number fails, stop and ask; do not guess a digit.
3. **Choose the SEC code** — PPD for consumer prearranged (payroll, bill pay with standing authorization), CCD for corporate/vendor, WEB for internet-authorized consumer debits, IAT for international. The SEC code goes in the Batch Header and dictates addenda rules.
4. **Assign transaction codes** — map each entry's account type + direction to a 2-digit transaction code (22/32 checking/savings credit, 27/37 checking/savings debit; see Code tables).
5. **Compute the entry hash** — sum the first 8 digits of each entry's RDFI routing number across the batch (and file), keeping the rightmost 10 digits.
6. **Compute batch totals** — entry/addenda count, total debit dollar amount, total credit dollar amount, for the Batch Control (8) record; repeat the same totals at file level for the File Control (9).
7. **Emit fixed-width records** — every line exactly 94 characters, right-justified zero-filled numerics, left-justified space-filled alphanumerics. Reference the worked example as the byte-for-byte template.
8. **Block the file** — append all-`9` filler lines until the total number of physical records is a multiple of **10** (blocking factor 10).
9. **Validate** — run the validation checklist before handing the file to the ODFI.

---

## Source → NACHA field map

| From the source | → Record / field (position) |
|---|---|
| ODFI routing number (immediate destination) | File Header (1) Immediate Destination, pos 4–13 (leading space + 9 digits) |
| Company ID (immediate origin) | File Header (1) Immediate Origin, pos 14–23 |
| File creation date / time | File Header (1) pos 24–29 (YYMMDD) / 30–33 (HHMM) |
| Bank name | File Header (1) Immediate Destination Name, pos 41–63 |
| Originator name | File Header (1) Immediate Origin Name, pos 64–86 |
| Service class (credits/debits/mixed) | Batch Header (5) Service Class Code, pos 2–4 |
| Originator company name | Batch Header (5) Company Name, pos 5–20 |
| Company ID (EIN/DUNS, "1"+EIN) | Batch Header (5) Company Identification, pos 41–50 |
| SEC code (PPD/CCD/WEB/IAT) | Batch Header (5) Standard Entry Class, pos 51–53 |
| Payment description (e.g. PAYROLL) | Batch Header (5) Company Entry Description, pos 54–63 |
| Effective entry date | Batch Header (5) Effective Entry Date, pos 70–75 (YYMMDD) |
| ODFI routing prefix (first 8 digits) | Batch Header (5) Originating DFI Identification, pos 80–87 |
| Account type + direction | Entry Detail (6) Transaction Code, pos 2–3 |
| Receiving DFI routing (8 digits + check) | Entry Detail (6) RDFI Routing pos 4–11, Check Digit pos 12 |
| Receiver account number | Entry Detail (6) DFI Account Number, pos 13–29 |
| Amount (cents, no decimal point) | Entry Detail (6) Amount, pos 30–39 |
| Receiver name | Entry Detail (6) Individual Name, pos 55–76 |
| Entry sequence | Entry Detail (6) Trace Number, pos 80–94 |
| Entry/addenda count | Batch Control (8) pos 5–10; File Control (9) pos 14–21 |
| Entry hash | Batch Control (8) pos 11–20; File Control (9) pos 22–31 |
| Total debit amount | Batch Control (8) pos 21–32; File Control (9) pos 32–43 |
| Total credit amount | Batch Control (8) pos 33–44; File Control (9) pos 44–55 |

---

## Document structure

```
File Header (1)                       ← one per file; immediate dest/origin, creation date
└── Batch (one or more)
    ├── Batch Header (5)              ← service class, company, SEC code, effective date
    │   ├── Entry Detail (6)          ← one per transaction: txn code, RDFI, account, amount
    │   │   └── Addenda (7)           ← optional (PPD/CCD: 0 or 1; WEB: payment info; IAT: 7+)
    │   ├── Entry Detail (6) ...
    │   └── Batch Control (8)         ← entry/addenda count, entry hash, total debit, total credit
    └── Batch Header (5) ...          ← additional batches (e.g. one per SEC code)
File Control (9)                      ← batch count, block count, entry/addenda count, file hash, totals
9999999999999999... (filler)          ← all-9 lines padding to a multiple of 10 records
```

Notes: a batch is **single-SEC** — group entries by SEC code into separate `5`/`8` batches. The Service Class Code (200 mixed / 220 credits-only / 225 debits-only) must match the entries inside. PPD/CCD allow at most one `7` addenda per entry; WEB/IAT have their own addenda requirements.

---

## Code tables

### Standard Entry Class (SEC) codes (Batch Header pos 51–53)

| Code | Meaning |
|---|---|
| `PPD` | Prearranged Payment & Deposit — consumer (payroll direct deposit, recurring consumer bill pay) |
| `CCD` | Corporate Credit or Debit — business-to-business |
| `WEB` | Internet-Initiated/Mobile — consumer debit authorized online; requires a `7` addenda with payment info |
| `IAT` | International ACH Transaction — cross-border; requires mandatory addenda records (remittance/OFAC data) |

### Service Class Code (Batch Header pos 2–4 / Batch Control pos 2–4)

| Code | Meaning |
|---|---|
| `200` | Mixed debits and credits |
| `220` | Credits only |
| `225` | Debits only |

### Transaction codes (Entry Detail pos 2–3, selected)

| Code | Meaning |
|---|---|
| `22` | Checking — **credit** (deposit), e.g. payroll direct deposit |
| `27` | Checking — **debit** (withdrawal) |
| `32` | Savings — **credit** (deposit) |
| `37` | Savings — **debit** (withdrawal) |
| `23` / `33` | Checking / Savings credit — **prenote** (zero-dollar verification) |
| `28` / `38` | Checking / Savings debit — **prenote** |

### Record Type Codes (position 1)

| Code | Record |
|---|---|
| `1` | File Header |
| `5` | Batch Header |
| `6` | Entry Detail |
| `7` | Addenda |
| `8` | Batch Control |
| `9` | File Control / block filler |

---

## Calculation rules

- **Routing-number check digit (ABA mod-10):** for the 8-digit routing prefix `d1 d2 d3 d4 d5 d6 d7 d8`, the 9th (check) digit makes the following weighted sum a multiple of 10:
  `3(d1+d4+d7) + 7(d2+d5+d8) + 1(d3+d6) + checkdigit ≡ 0 (mod 10)`.
  Example for `02100002` → `3(0+0+0)+7(2+0+2)+1(1+0)=29`; check digit = `(10 − (29 mod 10)) mod 10 = 1`; full routing `021000021`. Reject any entry whose stated routing number fails this test.
- **Amount fields** are in **cents with no decimal point**, right-justified, zero-filled to 10 digits (`$1,250.00` → `0000125000`).
- **Entry hash** = sum of the first **8 digits** of each Entry Detail's RDFI routing number across the batch; keep the **rightmost 10 digits** (drop any overflow on the left). The File Control hash is the sum across all batches, same rule.
- **Entry/Addenda Count** = count of `6` records + count of `7` records in the batch (Batch Control) or file (File Control).
- **Total Debit / Total Credit Entry Dollar Amount** = sum of amounts on debit (27/37) entries and credit (22/32) entries respectively, in cents, right-justified zero-filled (12 digits batch, 12 digits file).
- **Block Count** (File Control pos 8–13) = total physical records ÷ 10, rounded **up**; pad with all-`9` lines so the count is exact.
- **Balanced file:** for an offset/balanced file, total debits must equal total credits; for an unbalanced credit-only file (Service Class 220) total debit = 0.
- Always **recompute** every count, hash, and total from the entries — never copy a figure asserted in the source; flag any mismatch.

---

## Worked example (end-to-end)

Originator **ACME PAYROLL INC** (company ID `1234567890`) at ODFI **First Bank** (routing `091000019`) sends a **PPD payroll credit** batch (Service Class **220**, credits only) on file creation date 2026-06-13. One employee entry: **JOHN DOE**, checking account `1234567890` at RDFI routing `021000021`, **$1,250.00**, effective entry date 2026-06-15 (the next banking day; 2026-06-13 is a Saturday).

Computed values: transaction code `22` (checking credit); amount `0000125000`; entry hash = sum of the RDFI routing prefixes (first 8 digits of `021000021` = `02100002`), right-justified and zero-filled to 10 digits → `0002100002` (one entry here); entry/addenda count `1`; total credit `000000125000`; total debit `000000000000`. Five records → pad with five `9` filler lines to reach 10 (blocking factor 10), block count `1`.

```
101 09100001912345678902606131225A094101First Bank             ACME PAYROLL INC               
5220ACME PAYROLL INC                    1234567890PPDPAYROLL         260615   1091000010000001
6220210000211234567890       0000125000               JOHN DOE                0091000010000001
822000000100021000020000000000000000001250001234567890                         091000010000001
9000001000001000000010002100002000000000000000000125000                                       
9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999
9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999
9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999
9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999
9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999
```

Each line above is exactly **94 characters**. Reading the records: the `1` File Header carries immediate destination `091000019` and origin `1234567890`; the `5` Batch Header sets Service Class `220`, SEC `PPD`, entry description `PAYROLL`, effective entry date `260615`, ODFI prefix `09100001`; the `6` Entry Detail carries transaction code `22`, RDFI `02100002` + check digit `1`, account, amount `0000125000`, receiver name, and a 15-digit trace number (ODFI prefix + sequence); the `8` Batch Control restates Service Class `220`, count `000001`, hash `0002100002`, total debit `000000000000`, total credit `000000125000`; the `9` File Control gives batch count `000001`, block count `000001`, entry/addenda count `00000001`, file hash `0002100002`, and file debit/credit totals. The five trailing `9` lines pad the 5 data records up to a 10-record block.

Normalisations shown: `$1,250.00` → `0000125000` (cents, no point, 10-digit zero-fill); routing `021000021` → prefix `02100002` + check digit `1` (mod-10 verified); dates `2026-06-13` → `260613` (file creation) and `2026-06-15` → `260615` (effective entry), YYMMDD; account type checking + credit → transaction code `22`; Service Class `220` because the batch is credits-only.

---

## Validation checklist

- [ ] Every record line is **exactly 94 characters**; numerics right-justified zero-filled, alphanumerics left-justified space-filled
- [ ] First line is the `1` File Header; the `9` File Control follows the last `8` Batch Control
- [ ] Every routing number passes the **ABA mod-10 check digit**; AI asked about any that failed rather than guessing
- [ ] SEC code matches the entries (PPD consumer / CCD corporate / WEB internet-debit / IAT cross-border); one SEC per batch
- [ ] Service Class Code (200/220/225) consistent between Batch Header, entries, and Batch Control
- [ ] Each entry's transaction code (22/27/32/37) matches account type + debit/credit direction
- [ ] Amounts in cents, no decimal point, 10-digit zero-filled
- [ ] Entry/Addenda Count, Entry Hash, Total Debit, and Total Credit recomputed and reconciled at batch (8) and file (9) level
- [ ] Effective Entry Date is a valid future banking day in the ODFI's window
- [ ] File padded with all-`9` filler so total records ÷ 10 is whole; Block Count matches
- [ ] File confirmed against the ODFI's implementation guide and the current NACHA Operating Rules before transmission

---

*Last updated: 2026-09-27 — verify the current NACHA Operating Rules edition, your ODFI's implementation guide (immediate origin/destination, batch numbering, addenda requirements per SEC code), and the 94-character/blocking-factor-10 layout before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a Positive Pay Check-Issue File

**Type:** Skill  
**Region:** us  
**Skill ID:** `49d6e9b0-bc5c-4440-8a2f-976dce28cffd`

Convert a check run into the bank positive-pay issue file — issued/void/stop records with zero-padded numbers and recomputed control totals — plus bank-variant layout mapping

**Full skill instructions — Build a Positive Pay Check-Issue File:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Parse a BAI2 Bank Balance/Transaction Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `4944854b-acd6-437c-9446-a93c248119c2`

Convert a raw BAI2 cash-management file into a reconciled statement dataset — balances, decoded type codes and transaction detail — with every 49/98/99 control total recomputed

**Full skill instructions — Parse a BAI2 Bank Balance/Transaction Report:**

# Parse a BAI2 Bank Balance/Transaction Report

## Skill: Convert a BAI2 cash-management file into a reconciled statement dataset

**Region:** United States
**Category:** Banking — Cash Management Balance Reporting (BAI2)
**Does:** Takes a raw **BAI2** file (the US bank-reporting format for prior-day and intraday balance/transaction feeds) and produces a clean, reconciled JSON dataset — accounts, opening/closing balances, transaction detail with decoded BAI type codes — with every control total **recomputed and checked** against the file's trailer records.
**Standard:** BAI2 — Cash Management Balance Reporting Specifications, Version 2

> The AI parses and reconciles; the BAI2 file comes from your bank's reporting portal or transmission. Amounts in BAI2 are in **implied minor units** (no decimal point) with the currency's decimal places taken from the account header. Every 49/98/99 control total must be recomputed from the records it covers — a mismatch means truncation or corruption, and the file must not be trusted.

---

## When this applies

- Daily treasury cash positioning from prior-day (type 03 account) or intraday feeds.
- Bank-to-ledger cash reconciliation, or converting BAI2 into a system-neutral dataset.
- The US counterpart of the camt.053 / MT940 parsers — use those skills for ISO/SWIFT statements.

---

## Parsing procedure

1. **Read the file.** BAI2 is line-oriented: each record starts with a 2-digit code (`01` file header … `99` file trailer). A record may continue on the next line via a `88` continuation record — splice continuations onto their parent before parsing fields. Records end with `/`; fields are comma-delimited.
2. **Parse the envelope** — `01` file header (sender/receiver, file date/time), `02` group header (originator bank, as-of date, currency), `03` account identifier.
3. **Parse each `03` account record** — account number, currency, then repeating (type code, amount, item count, funds type) summary/status tuples: opening ledger (010), closing ledger (015), opening available (040), closing available (045), 1-day float (072), etc.
4. **Parse `16` transaction records** — detail type code, amount, funds type (plus its extra availability fields for `S`, `V` or `D`), bank reference, customer reference, and free text (with `88` continuations).
5. **Normalize amounts** — divide by 10^(currency decimals, USD = 2); credits vs debits from the type-code range (100–399 credits, 400–699 debits).
6. **Recompute and verify controls** — `49` account trailer (sum of the account's summary amounts + transaction amounts, record count), `98` group trailer, `99` file trailer.
7. **Emit** the JSON dataset and flag any control mismatch or unknown type codes.

---

## BAI2 → dataset field map

| BAI2 record / field | → dataset field |
|---|---|
| `01` sender, receiver, file date/time | `file.sender`, `file.receiver`, `file.createdAt` |
| `02` originator, as-of date, currency | `group.bank`, `group.asOfDate`, `group.currency` |
| `03` account number | `accounts[].accountNumber` |
| `03` code 010 / 015 amounts | `accounts[].openingLedger`, `closingLedger` |
| `03` code 040 / 045 amounts | `accounts[].openingAvailable`, `closingAvailable` |
| `16` detail code + amount | `transactions[].typeCode`, `amount`, `direction` |
| `16` bank/customer reference | `transactions[].bankRef`, `customerRef` |
| `88` continuation text | appended to the parent record's `text` |
| `49`/`98`/`99` control totals | `controls.*` (recomputed + `matches`) |

---

## Worked example (end-to-end)

### Input — raw BAI2 file

```
01,122099999,123456789,260610,0800,1,80,1,2/
02,123456789,122099999,1,260609,,USD,2/
03,0975312468,USD,010,478500,,,015,523500,,,045,510000,,/
16,165,45000,0,,,EXAMPLE CORP/
88,PAYROLL FUNDING/
49,1557000,4/
98,1557000,1,6/
99,1557000,1,8/
```

### Output — parsed & reconciled dataset

```json
{
  "file": { "sender": "122099999", "receiver": "123456789", "createdAt": "2026-06-10T08:00" },
  "group": { "bank": "122099999", "asOfDate": "2026-06-09", "currency": "USD" },
  "accounts": [
    {
      "accountNumber": "0975312468",
      "currency": "USD",
      "openingLedger": 4785.00,
      "closingLedger": 5235.00,
      "closingAvailable": 5100.00,
      "transactions": [
        {
          "typeCode": "165",
          "meaning": "Preauthorized ACH credit",
          "direction": "credit",
          "amount": 450.00,
          "fundsType": "immediate",
          "text": "EXAMPLE CORP PAYROLL FUNDING"
        }
      ]
    }
  ],
  "controls": {
    "accountTrailer": { "reported": 15570.00, "recomputed": 15570.00, "matches": true },
    "groupTrailer": { "reported": 15570.00, "recomputed": 15570.00, "matches": true },
    "fileTrailer": { "reported": 15570.00, "recomputed": 15570.00, "matches": true },
    "ledgerRollForward": { "opening": 4785.00, "credits": 450.00, "debits": 0.00, "expectedClosing": 5235.00, "matches": true }
  },
  "warnings": []
}
```

*Normalisation notes:* `478500` → `4785.00` (implied 2 decimals for USD); the `88` record's `PAYROLL FUNDING` is spliced onto the `16` text; type `165` is in the 100–399 range → **credit**; the `49` account control is **recomputed** as 478,500 + 523,500 + 510,000 (summary amounts) + 45,000 (transaction) = **1,557,000** and matches; roll-forward 4,785.00 + 450.00 = 5,235.00 = closing ledger ✓.

---

## Record structure

```
01  File header
└── 02  Group header (one per originating bank / as-of date)
    └── 03  Account identifier + summary/status codes
        ├── 16  Transaction detail  (+ 88 continuations)
        └── 49  Account trailer (control total, record count)
    98  Group trailer
99  File trailer
```

---

## Code tables

### Summary / status type codes (selection)

| Code | Meaning |
|---|---|
| `010` | Opening ledger balance |
| `015` | Closing ledger balance |
| `040` | Opening available balance |
| `045` | Closing available balance |
| `072` | One-day float |
| `100` | Total credits (summary) |
| `400` | Total debits (summary) |

### Transaction detail codes (selection)

| Code | Meaning | Direction |
|---|---|---|
| `165` | Preauthorized ACH credit | credit |
| `195` | Incoming money transfer (wire) | credit |
| `275` | ZBA credit | credit |
| `451` | ACH debit received | debit |
| `475` | Check paid | debit |
| `495` | Outgoing money transfer (wire) | debit |
| `575` | ZBA debit | debit |

### Funds type

| Code | Meaning |
|---|---|
| `0` | Immediate availability |
| `1` | One-day availability |
| `2` | Two-or-more-day availability |
| `S` | Distributed availability; the next 3 fields are the immediate, one-day and two-or-more-day amounts |
| `V` | Value-dated; the next 2 fields are the value date (YYMMDD) and value time |
| `D` | Distributed availability; the next field is the number of distributions, followed by that many (days, amount) pairs |
| `Z` | Unknown |

> Funds types `S`, `V` and `D` insert these extra fields after the funds-type code, in `03` summary tuples and in `16` records alike. Consume them before reading the next field (the bank and customer references in a `16`).

---

## Calculation rules

- **Amount** = raw integer ÷ 10^currency-decimals (USD: 2). BAI2 amounts are unsigned; direction comes from the **type-code range** (100–399 credit, 400–699 debit).
- **`49` account control** = sum of all summary/status amounts **plus** all `16` transaction amounts in the account block (absolute values, per the spec); record count includes the `03`, all `16`/`88`, and the `49` itself.
- **`98`/`99` controls** roll up account/group control totals and counts the same way.
- Closing ledger should equal opening ledger + credits − debits when the bank sends full detail; if summary-only, report the check as *not evaluable* rather than passing it.

---

## Validation checklist

- [ ] Every `88` continuation spliced onto its parent before field parsing
- [ ] All amounts converted with the correct implied decimals for the account currency
- [ ] Direction assigned from the type-code range; unknown codes flagged, never guessed
- [ ] `49`, `98` and `99` control totals and record counts recomputed and matching (mismatch ⇒ file rejected/flagged)
- [ ] Opening + credits − debits reconciles to closing when full detail is present
- [ ] Output dataset lists every account and transaction from the source, none dropped

*Last updated: 2026-09-27 — verify code meanings against your bank's BAI2 implementation guide (banks extend the type-code list) and the current Cash Management Balance Reporting Specifications before relying on the mapping.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payments & Treasury filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
