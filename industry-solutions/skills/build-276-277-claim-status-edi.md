# Build Claim Status Inquiry/Response EDI (X12 276/277)

## Skill: Convert claim-follow-up data into an X12 276 claim status request and read the 277 response

**Region:** United States
**Category:** Healthcare EDI — ASC X12N 276/277 (005010X212), HIPAA claim status
**Does:** Takes the claims a biller wants chased (patient, provider, payer, claim identifiers, dates, charges) and produces the **276 Health Care Claim Status Request** EDI interchange; then parses the returning **277** response's STC status codes into a worked follow-up list.
**Schema version:** ASC X12N 005010X212 (276/277)

> The 276/277 pair is the status-chasing step **between** submitting the claim (837 — see `build-837-claim-edi.md`) and the remittance (835 — see `parse-835-remittance-edi.md`). Match keys matter more than anything else: the payer locates the claim by member ID, provider NPI, service dates, charge amount, and — best of all — the **payer claim control number** from the 277CA/835 if you have it. Envelope values (ISA IDs, GS codes) are trading-partner-specific — take them from the clearinghouse/payer companion guide.

---

## When this applies

- Provider/biller follow-up on submitted 837 claims with no 835 remittance yet, or suspended/pended claims — batch or per-claim.
- The 277 also appears as the **277CA** (claim acknowledgment, 005010X214) right after 837 submission; this skill's parsing table covers the STC vocabulary both use.

---

## Conversion procedure

1. **Read the source.** Accept a follow-up worklist (CSV/JSON) or pasted claim summaries: payer, billing provider NPI, subscriber member ID + name + DOB, patient (if dependent), claim number(s), service date range, billed amount.
2. **Extract the hierarchy:** the 276 nests loops payer → information receiver (the practice/billing service) → provider → subscriber → (dependent) → claim. One transaction can carry many claims under one payer.
3. **Normalize:** dates `CCYYMMDD` (`D8` qualifier); amounts without `$`; NPIs 10-digit; member IDs exactly as on the card; trace numbers ≤ 50 chars, unique per claim (`TRN*1`).
4. **Build the claim loops:** per claim a `TRN` trace, `REF*1K` payer claim number when known, `AMT*T3` billed amount, and `DTP*472` service date(s).
5. **Envelope** with the partner's ISA/GS values; `ST*276` with the `005010X212` implementation reference.
6. **Validate** the checklist; submit through the clearinghouse; **parse the 277**: for each claim read `STC` (category:status:entity), map with the code tables, and produce the follow-up action list.

---

## Source → 276 segment map

| From the source | → 276 loop / segment |
|---|---|
| Payer name + ID | `2100A NM1*PR*2*…*PI*<payer id>` |
| Information receiver (biller) | `2100B NM1*41` |
| Billing provider NPI | `2100C NM1*1P*…*XX*<NPI>` |
| Subscriber member ID / name / DOB | `2100D NM1*IL` + `DMG` |
| Dependent patient | `2000E/2100E` (only when not the subscriber) |
| Claim trace number (yours) | `2200D TRN*1*<trace>` |
| Payer claim control number | `2200D REF*1K*<ICN>` |
| Billed amount | `2200D AMT*T3*<amount>` |
| Service date(s) | `2200D DTP*472*D8\|RD8*<date>` |

---

## Worked example (end-to-end)

### Input — follow-up worklist row (pasted)

```
Payer: Acme Health Plan (ID 12345). Biller: Sunrise Medical Group,
NPI 1234567893. Subscriber: DOE, JOHN, member ABC987654321, DOB 1980-05-15.
Claim SMG-2026-0412, billed $850.00, service 2026-05-12,
payer ICN 2026137001234 (from the 277CA).
```

### After extraction + normalization (intermediate)

```json
{
  "payer": {"name": "ACME HEALTH PLAN", "id": "12345"},
  "receiver": {"name": "SUNRISE MEDICAL GROUP", "id": "SMG01"},
  "provider": {"name": "SUNRISE MEDICAL GROUP", "npi": "1234567893"},
  "subscriber": {"last": "DOE", "first": "JOHN", "memberId": "ABC987654321", "dob": "19800515"},
  "claims": [{"trace": "SMG-2026-0412", "payerICN": "2026137001234",
              "billed": 850.00, "serviceDate": "20260512"}]
}
```

### Output — 276 request (EDI)

```
ISA*00*          *00*          *ZZ*SMG01          *ZZ*12345          *260704*1015*^*00501*000000101*0*P*:~
GS*HR*SMG01*12345*20260704*1015*101*X*005010X212~
ST*276*0001*005010X212~
BHT*0010*13*SMG20260704A*20260704*1015~
HL*1**20*1~
NM1*PR*2*ACME HEALTH PLAN*****PI*12345~
HL*2*1*21*1~
NM1*41*2*SUNRISE MEDICAL GROUP*****46*SMG01~
HL*3*2*19*1~
NM1*1P*2*SUNRISE MEDICAL GROUP*****XX*1234567893~
HL*4*3*22*0~
NM1*IL*1*DOE*JOHN****MI*ABC987654321~
DMG*D8*19800515~
TRN*1*SMG-2026-0412~
REF*1K*2026137001234~
AMT*T3*850~
DTP*472*D8*20260512~
SE*16*0001~
GE*1*101~
IEA*1*000000101~
```

### Parsing the 277 response (what comes back)

```
ST*277*0001*005010X212~
...
TRN*2*SMG-2026-0412~
STC*F1:65:PR*20260706**850*680~
REF*1K*2026137001234~
DTP*472*D8*20260512~
```

Read `STC01` as category `F1` (finalized — payment), status `65`, entity `PR` (payer): the claim is finalized for payment — $680.00 against $850.00 billed; expect the 835. `SE01` counts segments ST–SE inclusive (16 here); recount after any edit.

---

## Document structure

```
ISA/GS (envelope — GS01 HR for 276, HN for 277)
└── ST 276 (005010X212)
    ├── BHT                     (13 = request)
    ├── HL 20 payer     → NM1*PR
    ├── HL 21 receiver  → NM1*41
    ├── HL 19 provider  → NM1*1P
    ├── HL 22 subscriber→ NM1*IL + DMG
    │   └── HL 23 dependent (when patient ≠ subscriber)
    └── 2200 claim status tracking (per claim)
        ├── TRN*1 trace
        ├── REF*1K payer claim number (when known)
        ├── AMT*T3 billed
        └── DTP*472 service date
```

---

## Code tables

### STC claim status categories (277)

| Category | Meaning |
|---|---|
| `A1` | Acknowledged — received |
| `A2` | Acknowledged — accepted into adjudication |
| `A3`/`A4` | Rejected / not found |
| `P1`–`P5` | Pending (in process, suspended, review) |
| `F0`/`F1`/`F2` | Finalized / payment / denial |
| `F3`/`F4` | Revised / forwarded |
| `E0`–`E4` | Response/error — correction needed |

### Frequent status codes (with category): `1` (for more detailed info), `20` accepted, `21` missing/invalid info, `65` claim/line finalized, `107` claim not found
### Entity codes in STC/PER: `PR` payer · `1P` provider · `IL` insured · `QC` patient

---

## Consistency rules

- One `TRN*1` per claim, echoed back as `TRN*2` in the 277 — never reuse traces across claims in a batch.
- Send `REF*1K` whenever the payer ICN is known — it turns fuzzy matching into exact lookup.
- `AMT*T3` and `DTP*472` must equal the values from the submitted 837 (charge and service date), not the expected allowed amount.
- Segment/loop counts: `SE01` = segments ST–SE; `GE01` = transaction sets; `IEA01` = functional groups.
- On `A3`/`107` (not found): re-verify member ID, NPI, and service date against the 837 before resubmitting anything.

---

## Validation checklist

- [ ] Hierarchy complete: payer → receiver → provider → subscriber (→ dependent) → claims
- [ ] Member IDs, NPIs, DOBs exactly as submitted on the 837; dates `CCYYMMDD`
- [ ] Unique `TRN*1` per claim; payer ICN included where held
- [ ] Billed amounts match the 837 charges (no `$`, no commas)
- [ ] Envelope IDs/qualifiers from the partner companion guide; `SE`/`GE`/`IEA` counts recomputed
- [ ] 277 parsed: every claim's STC mapped, follow-up action assigned, finalized claims cross-checked against 835s
- [ ] File passes the clearinghouse/SNIP validation before submission

---

*Last updated: 2026-07-04 — verify envelope values, and the STC category/status code lists against the current 005010X212 TR3 and the payer companion guide.*
