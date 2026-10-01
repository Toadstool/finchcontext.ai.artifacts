# Agent: United States Healthcare Data Exchange Agent

Complex, multi-step Healthcare Data Exchange process for United States: healthcare transaction processing — claims, eligibility, prescriptions and enrolment in the market's mandated formats. Orchestrates 12 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Healthcare Data Exchange  
**Skill steps:** 12  
**Agent ID:** `90290d78-e963-5b79-9d71-058ed3b03e08`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Healthcare Data Exchange cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Eligibility Inquiry/Response EDI (X12 270/271); Build Claim Status Inquiry EDI (X12 276/277); Build Prior Authorization EDI (X12 278); Build Premium Payment EDI (X12 820); Build Benefit Enrollment EDI (X12 834); Build Health Care Claim EDI (X12 837); Build ACA 1094-C/1095-C E-File (IRS AIR XML); Build an ACORD P&C Data Message (XML); Build a NAIC Statutory Annual Statement Dataset; Build E-Prescribing Transaction (NCPDP SCRIPT); Parse Health Care Remittance EDI (X12 835); Parse X12 999/277CA Acknowledgments.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Eligibility Inquiry/Response EDI (X12 270/271)

**Type:** Skill  
**Region:** us  
**Skill ID:** `bc65cbdf-c0a7-4ed0-9466-64567e7135d8`

Build an ASC X12N 270 eligibility/benefit inquiry and parse the 271 response (005010X279A1) — source/receiver/subscriber/dependent hierarchy, NPI and member matching via DMG, EQ service-type codes, TRN trace round-trip, EB eligibility/benefit and AAA reject parsing, and a worked 270/271 example

**Full skill instructions — Build Eligibility Inquiry/Response EDI (X12 270/271):**

# Build Eligibility Inquiry/Response EDI (X12 270/271)

## Skill: Convert a member lookup into an X12 270 inquiry and parse the 271 response

**Region:** United States
**Category:** Health Care EDI (HIPAA X12 5010)
**Does:** Builds the **ASC X12N 270 Health Care Eligibility Benefit Inquiry** a provider sends to verify a patient's coverage, and parses the matching **271 Response** the payer returns — the HIPAA-mandated real-time/batch eligibility-and-benefit check done before service.
**Spec:** ASC X12 005010 — **270/271** `005010X279A1`

> 270 (inquiry) and 271 (response) are a paired HIPAA transaction governed by a single X12 TR3. They are commonly exchanged **real-time** (synchronous, often via a CORE-compliant connection) as well as batch. The loop/segment IDs below are the 5010 structure; the TR3 and payer companion guide are authoritative. The **271 is parsed**, not authored by the provider.

---

## Transaction envelope (270)

```
ISA / GS (FG = HS for 270 / HB for 271, version 005010X279A1) / ST (270)
  BHT  Beginning of Hierarchical Transaction
  ... hierarchical loops: Information Source → Receiver → Subscriber [→ Dependent] ...
SE / GE / IEA
```

The 271 mirrors the same hierarchy and echoes the inquiry, adding eligibility/benefit (`EB`) segments.

---

## Hierarchical loop structure

```
2000A  Information SOURCE (the payer)        HL·20
  2100A NM1·PR  Payer name + payer ID
2000B  Information RECEIVER (provider)       HL·21
  2100B NM1·1P  Provider name + NPI
    2000C Subscriber                          HL·22
      2100C NM1·IL  Subscriber name + member ID; DMG; DTP
      2110C EQ      ELIGIBILITY/BENEFIT INQUIRY  (service type code)  [270]
      2110C EB      ELIGIBILITY/BENEFIT INFO     (coverage details)   [271]
      2000D Dependent (only if patient ≠ subscriber)   HL·23
        2100D NM1·IL dependent; DMG
        2110D EQ / EB
```

---

## Key segments

| Segment | 270 / 271 | Carries |
|---|---|---|
| `BHT` | both | purpose (`13` request / `11` response), reference, timestamp |
| `HL` | both | hierarchical level (20 source, 21 receiver, 22 subscriber, 23 dependent) |
| `NM1` | both | entity by role — `PR` payer, `1P` provider, `IL` subscriber |
| `TRN` | both | trace number — echoed in the 271 to match the 270 |
| `DMG` | both | date of birth, gender (used to match the member) |
| `DTP` | both | eligibility / service date (`291` plan, `307` eligibility) |
| `EQ` | **270** | **service type code** being asked about (e.g. `30` health benefit plan coverage, `1` medical care) |
| `EB` | **271** | **eligibility/benefit**: coverage status, service type, plan, in/out-of-network, amounts |
| `MSG`/`III`/`AAA` | 271 | free-form message / additional info / **error/reject** reason |

---

## Data rules

- A **generic inquiry** uses `EQ` service type code **`30`** ("Health Benefit Plan Coverage") to ask "is this member active?"; specific codes (e.g. `1` medical, `35` dental, `88` pharmacy, `98` office visit) ask about a benefit category.
- **Member matching** relies on the subscriber `NM1·IL` member ID plus `DMG` (DOB) and name — payers apply their own search keys; insufficient/mismatched data returns an **`AAA`** reject with a follow-up action code.
- The **271 `EB`** carries the answer: `EB01` eligibility/benefit code (`1` active, `6` inactive, `I` non-covered, `C` deductible, `B` co-pay, `A` co-insurance…), service type, coverage level, time period, and `EB07` monetary amount where applicable; benefit-specific `EB` loops convey deductible/copay/coinsurance and network status.
- **`TRN`** must round-trip: the trace sent in the 270 is returned in the 271 so the provider can match request↔response.
- Envelope control numbers must match trailers; `SE` segment count must be exact.

---

## Worked example

**270 inquiry** — is member active? (skeleton):

```
ST*270*0001*005010X279A1~
BHT*0022*13*REF270001*20250531*1200~
HL*1**20*1~
NM1*PR*2*BCBS*****PI*PAYERID~                Information source (payer)
HL*2*1*21*1~
NM1*1P*2*FAMILY CLINIC*****XX*1234567893~   Receiver (provider, NPI)
HL*3*2*22*0~
TRN*1*93175-012547*9877281234~              Trace number
NM1*IL*1*DOE*JANE****MI*MEMBER123~          Subscriber + member ID
DMG*D8*19850115*F~
DTP*291*D8*20250531~                         Eligibility date
EQ*30~                                        Service type: health benefit plan coverage
SE*13*0001~
```

**271 response** (parsed): `TRN` echoes `93175-012547`; `EB*1**30**GOLD PPO~` → member **active** under plan "GOLD PPO"; subsequent `EB` loops report deductible (`EB*C`), copay (`EB*B*...*30**...*27~`), and in-network status → drive the front-desk benefit display.

---

## Validation checklist

- [ ] Version `005010X279A1`; correct functional group code (`HS` 270 / `HB` 271); payer companion guide checked
- [ ] Hierarchy built source→receiver→subscriber(→dependent); `HL` parent pointers correct
- [ ] Provider **NPI** (`NM1·1P`) and payer ID (`NM1·PR`) present; subscriber member ID + `DMG` for matching
- [ ] `TRN` trace set on the 270 and **matched** on the 271
- [ ] `EQ` service type code(s) appropriate (generic `30` vs specific benefit codes)
- [ ] 271 parsed: `EB` eligibility/benefit codes, plan, network status, and amounts mapped; `AAA` rejects handled
- [ ] Eligibility date (`DTP`) present; dependent loop used only when patient ≠ subscriber
- [ ] Envelope control numbers match trailers; `SE` count exact; passes 5010 validation

---

*Last updated: 2026-05-31 — verify loop/segment usage, service-type and eligibility/benefit code sets, and real-time/CORE connectivity rules against the current ASC X12 005010X279A1 (270/271) TR3 and the payer companion guide before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Claim Status Inquiry EDI (X12 276/277)

**Type:** Skill  
**Region:** us  
**Skill ID:** `ec02eb0e-9680-4f93-9d7c-375d0980ec84`

Convert a claim follow-up worklist into an X12 276 status request (005010X212) and parse the 277's STC codes into a worked follow-up list — the step between the 837 and the 835

**Full skill instructions — Build Claim Status Inquiry EDI (X12 276/277):**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build Prior Authorization EDI (X12 278)

**Type:** Skill  
**Region:** us  
**Skill ID:** `17076c1a-4728-47ca-a02e-7ede39b53829`

Convert an authorization request into an X12 278 services review (005010X217) and parse the response's HCR action codes and certification number for the 837

**Full skill instructions — Build Prior Authorization EDI (X12 278):**

# Build Prior Authorization EDI (X12 278)

## Skill: Convert an authorization request into an X12 278 health care services review and read the response

**Region:** United States
**Category:** Healthcare EDI — ASC X12N 278 (005010X217), HIPAA services review (prior authorization / referral)
**Does:** Takes a prior-auth request (patient, requesting provider, diagnosis, requested service/admission, units, dates) and produces the **278 Health Care Services Review — Request** EDI interchange for the UMO/payer; then parses the **278 response**'s HCR action codes and certification numbers into the authorization record the claim (837) must later carry.
**Schema version:** ASC X12N 005010X217 (278 Request & Response)

> The 278 closes the pre-service leg of the revenue cycle this library already covers (270/271 eligibility → **278 authorization** → 837 claim → 277 status → 835 remittance). The response's **certification number (`REF*BB`)** is the artifact everything downstream needs — it goes into the 837's `REF*G1`. Certification type, service-level detail, and attachments (PWK) are payer-specific: follow the UMO's companion guide, and never fabricate clinical data — if diagnosis or units are missing, ask.

---

## When this applies

- Providers requesting **prior authorization** for admissions, procedures, DME, or therapies; **referrals** to specialists; and extensions/appeals of an existing certification (certification type codes differ).
- Batch or real-time; many UMOs run the 278 behind portals — the data set is identical.

---

## Conversion procedure

1. **Read the source.** Accept an auth-request form export (JSON/CSV) or pasted clinical summary: payer/UMO, requesting provider NPI, subscriber/patient, event type (admission vs service), diagnosis codes (ICD-10), requested procedure(s) (CPT/HCPCS), units/visits, level of service, and proposed dates.
2. **Extract the hierarchy:** UMO → requester → subscriber → (dependent) → **patient event** → (service lines). One event per transaction is the safe default.
3. **Normalize:** dates `CCYYMMDD` (`D8`/`RD8` ranges); ICD-10 codes without dots; CPT 5-digit; NPIs 10-digit; units integer.
4. **Build the event (UM):** request category `HS` (health services review), certification type (`I` initial, `R` renewal…), service type code, and the facility/place-of-service; add `DTP*435` (admission) or `DTP*472` (service) dates and `HI` diagnosis pointers.
5. **Build service lines** where line detail is required: `SV1`/`SV2` with procedure + units (or `HSD` for visit patterns).
6. **Envelope** with partner values; `ST*278` + `BHT*0007*13` (request).
7. **Validate**, submit, and **parse the response**: per event/line read `HCR` (action code + certification number), any `REF*BB`/`REF*NT`, and the certified `HSD`/dates; produce the auth record and diff **requested vs certified** quantities.

---

## Source → 278 segment map

| From the source | → 278 loop / segment |
|---|---|
| UMO / payer | `2010A NM1*X3` |
| Requesting provider | `2010B NM1*1P*…*XX*<NPI>` |
| Subscriber | `2010C NM1*IL` + `DMG` |
| Dependent patient | `2010D` (when patient ≠ subscriber) |
| Event: category / cert type / service type | `2000E UM*HS*<cert>*<service type>…` |
| Admission / service date(s) | `2000E DTP*435 / 472` |
| Diagnoses (ICD-10) | `2000E HI*ABK/ABF` |
| Facility | `2010EA NM1*FA` + place-of-service in UM |
| Procedure + units per line | `2000F SV1/SV2` (+ `HSD` visit pattern) |
| Attachments announced | `PWK` (report type + transmission code) |
| (response) action + cert number | `HCR` + `REF*BB` |

---

## Worked example (end-to-end)

### Input — auth request (pasted)

```
UMO: Acme Health Plan (ID 12345). Requester: Dr. Lisa Wong, NPI 1987654328.
Patient = subscriber: DOE, JOHN, member ABC987654321, DOB 1980-05-15.
Request: outpatient MRI lumbar spine (CPT 72148), 1 unit,
dx M54.16 (radiculopathy, lumbar), proposed 2026-07-20, imaging center POS 22.
```

### After extraction + normalization (intermediate)

```json
{
  "umo": {"name": "ACME HEALTH PLAN", "id": "12345"},
  "requester": {"name": "WONG", "first": "LISA", "npi": "1987654328"},
  "subscriber": {"last": "DOE", "first": "JOHN", "memberId": "ABC987654321", "dob": "19800515"},
  "event": {"category": "HS", "certType": "I", "serviceType": "62",
            "pos": "22", "diagnoses": ["M5416"], "date": "20260720"},
  "lines": [{"cpt": "72148", "units": 1}]
}
```

### Output — 278 request (EDI)

```
ISA*00*          *00*          *ZZ*SMG01          *ZZ*12345          *260704*1130*^*00501*000000201*0*P*:~
GS*HI*SMG01*12345*20260704*1130*201*X*005010X217~
ST*278*0001*005010X217~
BHT*0007*13*AUTH20260704A*20260704*1130~
HL*1**20*1~
NM1*X3*2*ACME HEALTH PLAN*****PI*12345~
HL*2*1*21*1~
NM1*1P*1*WONG*LISA****XX*1987654328~
HL*3*2*22*1~
NM1*IL*1*DOE*JOHN****MI*ABC987654321~
DMG*D8*19800515~
HL*4*3*EV*1~
UM*HS*I*62**22:B~
DTP*472*D8*20260720~
HI*ABK:M5416~
HL*5*4*SS*0~
SV1*HC:72148****1~
SE*16*0001~
GE*1*201~
IEA*1*000000201~
```

### Parsing the response

```
HL*4*3*EV*0~
HCR*A1*AUTH2026070412345~
REF*BB*AUTH2026070412345~
DTP*472*RD8*20260720-20260820~
```

`HCR01 = A1` → **certified in total**; certification number `AUTH2026070412345`, valid 2026-07-20 → 2026-08-20. Record it and carry it on the 837 as `REF*G1*AUTH2026070412345`. If `HCR01 = A6` (modified), diff the certified `HSD`/dates/units against the request and surface the delta — don't treat modified as approved-as-asked.

---

## Document structure

```
ISA/GS (GS01 HI)
└── ST 278 (005010X217)
    ├── BHT 0007 (13 = request / 11 = response)
    ├── HL 20 UMO        → NM1*X3
    ├── HL 21 requester  → NM1*1P
    ├── HL 22 subscriber → NM1*IL + DMG
    │   └── HL 23 dependent
    └── HL EV patient event
        ├── UM (category, cert type, service type, POS)
        ├── DTP dates · HI diagnoses · PWK attachments
        ├── NM1*FA facility / NM1*SJ service provider
        └── HL SS service lines (SV1/SV2, HSD)
```

---

## Code tables

### UM certification type: `I` initial · `R` renewal/extension · `S` revised · `4` extension · `AR` admission review
### HCR action codes (response)

| Code | Meaning |
|---|---|
| `A1` | Certified in total |
| `A2` | Contact payer |
| `A3` | Not certified (denied) |
| `A4` | Pended |
| `A6` | Modified — compare certified vs requested |
| `C`  | Cancelled |
| `CT` | Contact for more info |

### Service type (UM03, headline): `1` medical care · `2` surgical · `3` consultation · `62` MRI/CAT scan · `12` DME · `AL` vision · `A4` psychiatric
### Diagnosis qualifiers: `ABK` principal (ICD-10-CM) · `ABF` secondary

---

## Consistency rules

- Patient event dates, POS, diagnosis, and procedures must be internally consistent (e.g. an inpatient cert type with `DTP*435`, outpatient with `DTP*472`).
- ICD-10 codes de-dotted (`M54.16` → `M5416`); every HI code referenced by the clinical story — never pad diagnoses.
- Units requested = Σ line units; the certified quantity comes only from the response.
- `SE01` segment count recomputed; envelope control numbers unique per interchange.
- The certification number must be persisted with its validity window and echoed on the 837 (`REF*G1`); an expired window at claim time is a flag, not a silent pass.

---

## Validation checklist

- [ ] UMO, requester NPI, subscriber/patient identifiers verified (271 eligibility on file where possible)
- [ ] UM category/cert/service-type codes valid; POS consistent with the request
- [ ] Diagnoses ICD-10 (de-dotted), procedures CPT/HCPCS, units explicit — nothing invented; asked for missing clinical fields
- [ ] Dates in `D8`/`RD8`; hierarchy HL parent/child ids correct; `SE` count recomputed
- [ ] PWK announced for any attachment the payer requires
- [ ] Response parsed: HCR action mapped, cert number + window recorded, modified/denied outcomes surfaced with the delta
- [ ] Passed clearinghouse/SNIP validation; companion-guide envelope values applied

---

*Last updated: 2026-09-27 — verify service-type/cert-type code lists and attachment rules against the current 005010X217 TR3 and the UMO's companion guide.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build Premium Payment EDI (X12 820)

**Type:** Skill  
**Region:** us  
**Skill ID:** `1db3ce21-0713-4d72-a992-aeb4ee778ae5`

Convert a group premium remittance into an X12 820 payment order — member RMR lines and signed retro adjustments that sum exactly to the BPR payment, with the reassociation trace

**Full skill instructions — Build Premium Payment EDI (X12 820):**

# Build Premium Payment EDI (X12 820)

## Skill: Convert a group premium remittance into an X12 820 payment order

**Region:** United States
**Category:** Healthcare EDI — Payroll Deducted / Group Premium Payment (X12 820)
**Does:** Takes an employer/sponsor's monthly premium remittance detail (plan, billing period, member-level premium lines, payment method) and produces the **ASC X12 820** payment order / remittance advice — BPR payment, TRN trace, and member-level RMR remittance lines that **sum exactly to the payment** — for transmission to the carrier alongside (or inside) the funds movement.
**Standard:** ASC X12N 820 (005010X218 — Payroll Deducted and Other Group Premium Payment for Insurance Products)

> The AI builds the transaction; funds move by ACH/check per your treasury process, and the 820 must **reference the same trace number** so the carrier can auto-apply the cash. The invariant that matters: Σ member/adjustment RMR amounts = BPR02 payment amount, to the cent — carriers suspend files that don't balance. Member identifiers must match the enrollment (834) records or lines post to suspense.

---

## When this applies

- Monthly group premium remittance from an employer, TPA or exchange to a carrier — the payment leg that pairs with the 834 enrollment leg.
- Also usable for the consolidated 820 an exchange sends a carrier (per-member premium including subsidy splits).
- Not for claim payment remittance (835 skill) or vendor ACH (NACHA skill — the 820 often rides inside its CTX addenda).

---

## Conversion procedure

1. **Read the source.** Accept the premium register (CSV/JSON): group/policy number, coverage period, per-member rows (subscriber ID, name, premium amount, any retro adjustment), total payment, payment method/date, and the ACH trace if known.
2. **Build the BPR** — total premium amount (recomputed from the lines), payment method (ACH CCP/CTX, check), effective payment date.
3. **Build the TRN** — the reassociation trace number that ties this 820 to the funds transfer.
4. **Identify payer/payee** — premium payer (employer/sponsor) N1*PR-equivalent (`PE`/`PR` loops per the guide: N1*PE = payee/carrier, N1*PR = payer), with identifiers (EIN, payer-assigned group number).
5. **Build member remittance lines** — one ENT/NM1/RMR set per subscriber: subscriber ID (matching the 834), premium amount for the period; retro adjustments as separate RMR lines with the adjustment reason and signed amounts.
6. **Balance** — Σ RMR = BPR02; if the register total differs, stop and reconcile before emitting.
7. **Wrap the envelopes** — ST/SE, GS/GE, ISA/IEA with correct counts and control numbers.
8. **Validate** with the checklist.

---

## Source → 820 field map

| From the source | → 820 segment/element |
|---|---|
| Total payment amount | `BPR02` (recomputed) |
| Payment method / date | `BPR04` (ACH/CHK), `BPR16` |
| Trace number | `TRN02` |
| Employer / sponsor | `N1*PR` loop (payer) |
| Carrier | `N1*PE` loop (payee) + group/policy `REF` |
| Coverage period | `DTM*582` (period) |
| Subscriber ID | `ENT`/`NM1*IL` + `REF*0F` |
| Member premium | `RMR*IK*<invoice/member ref>**<amount>` |
| Retro adjustment | separate `RMR` (+ `ADX` reason) |

---

## Worked example (end-to-end)

### Input — premium register (CSV)

```csv
subscriber_id,name,period,premium,adjustment,reason
EHP0011223,PUBLIC JANE,2026-07,512.40,0,
EHP0044556,DOE JOHN,2026-07,512.40,0,
EHP0077889,PARK RILEY,2026-07,389.75,-389.75,termed 2026-06-30 retro
```

### After extraction + normalization (intermediate)

```json
{
  "group": "GRP-4471",
  "period": "2026-07",
  "payer": { "name": "Example Retail Group LLC", "ein": "123456789" },
  "payee": { "name": "Example Health Plan", "id": "EHP01" },
  "payment": { "method": "ACH_CCP", "date": "2026-07-01", "trace": "ERG20260701PREM" },
  "lines": [
    { "subscriberId": "EHP0011223", "amount": 512.40 },
    { "subscriberId": "EHP0044556", "amount": 512.40 },
    { "subscriberId": "EHP0077889", "amount": 389.75 },
    { "subscriberId": "EHP0077889", "amount": -389.75, "adjustment": "retro termination 2026-06-30" }
  ],
  "totalPayment": 1024.80,
  "balanced": true
}
```

### Output — X12 820 (payload segments)

```
ST*820*0001*005010X218~
BPR*C*1024.8*C*ACH*CCP*01*122099999*DA*1122334455*1123456789**01*021000089*DA*998877665*20260701~
TRN*1*ERG20260701PREM*1123456789~
DTM*582****RD8*20260701-20260731~
N1*PE*EXAMPLE HEALTH PLAN*FI*EHP01~
N1*PR*EXAMPLE RETAIL GROUP LLC*FI*123456789~
ENT*1*2J*EI*EHP0011223~
NM1*IL*1*PUBLIC*JANE~
RMR*IK*GRP-4471**512.4~
ENT*2*2J*EI*EHP0044556~
NM1*IL*1*DOE*JOHN~
RMR*IK*GRP-4471**512.4~
ENT*3*2J*EI*EHP0077889~
NM1*IL*1*PARK*RILEY~
RMR*IK*GRP-4471**389.75~
RMR*IK*GRP-4471-ADJ**-389.75~
ADX*-389.75*52~
SE*18*0001~
```

*Normalisation notes:* BPR02 = 512.40 + 512.40 + 389.75 − 389.75 = **1,024.80 (recomputed)**; the retro-termed member carries a premium line **and** a negative adjustment line with `ADX` reason `52`; TRN02 matches the ACH trace so the carrier can reassociate cash; SE01 = 18 segments counted ST through SE inclusive.

---

## Message structure

```
ISA/GS envelopes
└── ST*820 (005010X218)
    ├── BPR (payment: amount, method, banks, date)
    ├── TRN (reassociation trace)
    ├── DTM*582 (coverage period)
    ├── N1*PE (carrier) / N1*PR (payer)
    └── ENT loop per subscriber
        ├── NM1*IL + REF*0F (member identity)
        └── RMR (premium) [+ RMR/ADX adjustments]
    SE (segment count) — GE/IEA close with matching control numbers
```

---

## Code tables

### BPR payment method (selection)

| BPR04/05 | Meaning |
|---|---|
| `ACH*CCP` | ACH corporate credit + payment order |
| `ACH*CTX` | ACH with the 820 in the addenda |
| `CHK` | Check (820 sent separately) |

### ADX adjustment reasons (selection)

| Code | Meaning |
|---|---|
| `52` | Credit for previous overpayment / retro termination |
| `53` | Remittance for prior underpayment |
| `H1` | Information adjustment |

---

## Calculation rules

- **Balance invariant**: Σ RMR (signed) = BPR02, to the cent. Never force-balance with a plug line; reconcile the register instead.
- Retro changes are **separate signed lines** with ADX reasons — never netted into the current premium.
- Control numbers: ST02 = SE02; SE01 counts ST..SE inclusive; GE/IEA counts and numbers echo GS/ISA.
- Subscriber IDs must equal the 834 enrollment identifiers for auto-posting.

---

## Validation checklist

- [ ] BPR02 recomputed from the member lines; file balances to the cent
- [ ] TRN trace equals the funds-transfer trace (reassociation works)
- [ ] Coverage period DTM present; group/policy references on every RMR
- [ ] Retro adjustments as signed lines with ADX reasons, not netted
- [ ] Subscriber IDs match the 834 enrollment records
- [ ] Envelope counts/control numbers balanced (SE/GE/IEA)
- [ ] Validated against the payer's 820 companion guide before transmission

*Last updated: 2026-09-27 — verify the 005010X218 implementation guide and the carrier's companion guide (identifier qualifiers, adjustment codes) before transmitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Benefit Enrollment EDI (X12 834)

**Type:** Skill  
**Region:** us  
**Skill ID:** `59df132a-a42b-4729-bb5d-7dd7686d6c58`

Convert member eligibility changes into an ASC X12N 834 Benefit Enrollment and Maintenance transaction (005010X220A1) — sponsor/payer identification, INS maintenance types (add/change/terminate/reinstate) and relationship codes, HD coverage and effective dates, full-file vs change-file handling, and a worked example

**Full skill instructions — Build Benefit Enrollment EDI (X12 834):**

# Build Benefit Enrollment EDI (X12 834)

## Skill: Convert member enrollment changes into an X12 834 transaction

**Region:** United States
**Category:** Health Care EDI (HIPAA X12 5010)
**Does:** Takes employer/sponsor member-eligibility data and assembles the **ASC X12N 834 Benefit Enrollment and Maintenance** EDI transaction — the HIPAA-mandated format a plan sponsor (employer, exchange, or government program) sends to a health plan to add, change, terminate, or reinstate members and their coverage.
**Spec:** ASC X12 005010 — **834** `005010X220A1`

> 834 is the **enrollment** counterpart to the claim/payment transactions; it is governed by its X12 TR3 and frequently constrained by a **payer/exchange companion guide** (e.g. CMS uses 834 for Marketplace and Medicare enrollment with its own rules). Loop/segment IDs below are the 5010 structure; the TR3 + companion guide are authoritative for usage and code sets.

---

## Transaction envelope

```
ISA / GS (FG = BE, version 005010X220A1) / ST (834)
  BGN  Beginning Segment   (transaction set purpose: 00 original / 15 reissue, reference, timestamp, action)
  REF  Master policy / transaction set policy number
  DTP  File effective date
  N1   SPONSOR (P5) and PAYER (IN) identification
  ... 2000 member loops ...
SE / GE / IEA
```

`BGN08` action code distinguishes a **full file (replace)** from a **change-only (update)** feed — a critical companion-guide setting.

---

## Member loop structure (2000)

```
2000   INS  Member level detail   (subscriber/dependent, relationship, maintenance type/reason, benefit status)
       REF  Subscriber ID, member policy number
       DTP  Member-level dates (hire, eligibility begin)
  2100A NM1·IL Member Name        + PER, N3/N4 address, DMG (DOB/gender), LUI language
  2100C NM1   Member mailing / responsible person (situational)
  2200  DSB  Disability (situational)
  2300  HD   HEALTH COVERAGE      (maintenance type, insurance line: HLT/DEN/VIS/…)
        DTP  Coverage begin/end dates
        REF  Health coverage policy / plan ID
        COB  Coordination of benefits (situational)
        LX/  Additional reporting (provider, etc.)
```

---

## Key segments

| Segment | Carries |
|---|---|
| `BGN` | transaction purpose (original/reissue/reinstate), reference ID, timestamp, **action code** (full vs change) |
| `N1·P5` / `N1·IN` | sponsor (employer) and insurer/payer identification |
| `INS` | **member maintenance**: subscriber/dependent (Y/N), relationship code, **maintenance type** (021 add, 024 terminate, 001 change, 025 reinstate), maintenance reason, benefit status |
| `REF` | subscriber number, group/policy numbers |
| `NM1·IL` | member name + identifier (SSN/member ID) |
| `DMG` | date of birth, gender, marital status |
| `HD` | **health coverage**: maintenance type + insurance line code (HLT, DEN, VIS, etc.) + plan coverage description |
| `DTP` | eligibility/coverage **begin and end dates** |

---

## Data rules

- **`INS` maintenance type code** drives the action: **021** add, **001** change, **024** termination, **025** reinstatement, **030** audit/compare. The **`HD` maintenance type** mirrors this at the coverage level.
- **Subscriber vs dependent:** `INS01` (Y/N) marks the subscriber; `INS02` relationship code (`18` self, `01` spouse, `19` child…) ties dependents to the subscriber. Dependents reference the **subscriber ID** in `REF`.
- **Full file vs change file** (`BGN08`): a full file is a complete replace; a change file carries only deltas. The payer companion guide dictates which is expected and the reconciliation method.
- **Coverage dates** (`DTP` in 2300/2000) set begin/end; terminations require an end date consistent with the maintenance reason.
- Envelope control numbers (`ISA/GS/ST`) must match trailers; `SE` segment count must be exact.

---

## Worked example (add one subscriber with dependent — skeleton)

```
ST*834*0001*005010X220A1~
BGN*00*REF20250531*20250531*1200****2~          Original, change file (2)
REF*38*GRP00123~                                 Master policy / group
DTP*303*D8*20250601~                             File effective date
N1*P5*ACME EMPLOYER*FI*123456789~                Sponsor
N1*IN*BCBS*FI*987654321~                         Payer
INS*Y*18*021*XN*A***FT~                          Subscriber, ADD (021), active full-time
REF*0F*SUB100~                                    Subscriber ID
NM1*IL*1*DOE*JANE****34*123456789~               Member name (SSN)
DMG*D8*19850115*F~                               DOB / gender
HD*021**HLT*PLANGOLD~                            Coverage ADD: health, plan GOLD
DTP*348*D8*20250601~                             Coverage begin
INS*N*01*021*XN*A~                               Dependent (spouse), ADD
REF*0F*SUB100~                                    Links to subscriber SUB100
NM1*IL*1*DOE*JOHN****34*223456789~
DMG*D8*19840320*M~
HD*021**HLT*PLANGOLD~
DTP*348*D8*20250601~
SE*19*0001~                                      19 segments, ST and SE inclusive
```

(Subscriber `INS01=Y` relationship 18=self; dependent `INS01=N` relationship 01=spouse linked by `REF*0F*SUB100`; both maintenance type 021 = add, coverage begins 2025-06-01.)

---

## Validation checklist

- [ ] Version `005010X220A1` and the **payer/exchange companion guide** confirmed; full-file vs change-file (`BGN08`) correct
- [ ] Sponsor (`N1·P5`) and payer (`N1·IN`) identifiers present
- [ ] Each member has `INS` with correct **maintenance type** (021/001/024/025) and relationship code
- [ ] Dependents reference the **subscriber ID**; subscriber flagged `INS01=Y`
- [ ] `NM1·IL` name + member identifier and `DMG` (DOB/gender) present
- [ ] `HD` coverage line codes and plan IDs valid; `DTP` begin/end dates consistent with the action
- [ ] Terminations carry an end date and reason; reinstatements use 025
- [ ] Envelope control numbers match trailers; `SE` count exact; passes 5010 validation before send

---

*Last updated: 2026-05-31 — verify loop/segment usage, maintenance/relationship code sets, and full-vs-change file handling against the current ASC X12 005010X220A1 (834) TR3 and the payer/exchange companion guide before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build Health Care Claim EDI (X12 837)

**Type:** Skill  
**Region:** us  
**Skill ID:** `3f07631f-a7ba-4a60-9790-df22f863d0a6`

Convert a patient encounter into an ASC X12N 837 health care claim (837P 005010X222A1 / 837I X223A2 / 837D X224A2) — ISA/GS/ST envelope, hierarchical billing/subscriber/claim/service loops, NPI/ICD-10-CM/CPT-HCPCS mapping, diagnosis pointers, charge reconciliation, COB, and a worked 837P example

**Full skill instructions — Build Health Care Claim EDI (X12 837):**

# Build Health Care Claim EDI (X12 837)

## Skill: Convert a patient encounter into an X12 837 health care claim

**Region:** United States
**Category:** Health Care EDI (HIPAA X12 5010)
**Does:** Takes a provider's patient-encounter and billing data and assembles the **ASC X12N 837 Health Care Claim** EDI transaction — the HIPAA-mandated electronic format providers send to payers (and clearinghouses) to bill professional, institutional, or dental services.
**Spec:** ASC X12 005010 — **837P** `005010X222A1` (Professional) · **837I** `005010X223A2` (Institutional) · **837D** `005010X224A2` (Dental)

> 837 is **mandated under HIPAA** for electronic claims and is governed by the X12 Technical Report Type 3 (**TR3 / Implementation Guide**) for the variant. Loop/segment IDs below are the standard 5010 structure; the **TR3 is the authority** for usage, situational rules, and code sets — always validate against the correct variant's TR3. Trading partners also impose **companion guides** (payer-specific) on top of the TR3.

---

## Transaction envelope

```
ISA  Interchange Control Header        (authorization, sender/receiver IDs, control no.)
 GS  Functional Group Header           (HC = health care claim, version 005010X222A1)
  ST  Transaction Set Header           (837)
   BHT Beginning of Hierarchical Transaction
   ... loops below ...
  SE  Transaction Set Trailer          (segment count, control no.)
 GE  Functional Group Trailer
IEA  Interchange Control Trailer
```

`ISA/IEA` and `GS/GE` are the interchange/group envelopes; `ST/SE` wraps one 837. Element separator, sub-element separator, and segment terminator are declared in `ISA`.

---

## Hierarchical loop structure (837P)

```
1000A  Submitter Name (NM1·41)            + PER contact
1000B  Receiver Name  (NM1·40)
2000A  Billing Provider HL                (PRV taxonomy, CUR)
  2010AA Billing Provider Name/Address    (NM1·85, N3/N4, REF EIN/NPI)
  2010AB Pay-to Address (situational)
  2000B  Subscriber HL                     (SBR — payer responsibility, group)
    2010BA Subscriber Name (NM1·IL)        + DMG demographics
    2010BB Payer Name (NM1·PR)
    2000C  Patient HL (only if patient ≠ subscriber)
    2300   CLAIM                           (CLM, DTP dates, HI diagnosis codes)
      2310x Rendering / Service-facility / Referring providers
      2320  Other subscriber / COB         (AMT, OI, CAS prior-payer adjustments)
      2400  SERVICE LINE                    (LX, SV1 procedure+charge, DTP, REF)
```

837I uses revenue codes + bill type (`CLM`/`SV2`); 837D uses dental (`SV3`) — same envelope, different service-line and code sets.

---

## Key segments

| Segment | Carries |
|---|---|
| `BHT` | claim or encounter purpose, originator app, creation date/time |
| `NM1` | a named entity — qualifier sets the role (`85` billing, `IL` subscriber, `PR` payer, `82` rendering) + **NPI** |
| `SBR` | payer responsibility sequence (P/S/T), relationship, group/plan |
| `CLM` | claim ID, total charge, place of service, provider signature/assignment indicators |
| `HI` | diagnosis codes (**ICD-10-CM**, pointer order matters) |
| `SV1` | professional service: **HCPCS/CPT** procedure + modifiers, **line charge**, units, diagnosis pointers |
| `DTP` | service / admission / accident dates |
| `REF` | identifiers (EIN, prior auth, claim control number) |

---

## Data rules

- **NPI** (10-digit National Provider Identifier) identifies providers; the subscriber/patient carry the member ID; payer carries the Payer ID.
- **Diagnosis = ICD-10-CM** in `HI`; **procedures = CPT/HCPCS** with modifiers in `SV1` (837P) — line-level diagnosis **pointers** map each service line to the `HI` diagnoses by position.
- **Claim charge (`CLM02`) must equal the sum of the service-line charges (`SV1` line amounts)** within the claim.
- Coordination of benefits (secondary claims) carries the prior payer's adjustments in **`CAS`** and paid amount in **`AMT`** within loop 2320/2430; balances must reconcile to the prior payer's 835.
- `SE` segment count must equal the actual number of segments from `ST` to `SE` inclusive; control numbers in `ISA/IEA`, `GS/GE`, `ST/SE` must match their trailers.

---

## Worked example (837P, one office visit — skeleton)

```
ISA*00*          *00*          *ZZ*SUBMITTERID    *ZZ*PAYERID        *250531*1200*^*00501*000000001*0*P*:~
GS*HC*SUBMITTERID*PAYERID*20250531*1200*1*X*005010X222A1~
ST*837*0001*005010X222A1~
BHT*0019*00*REF123*20250531*1200*CH~
NM1*41*2*ACME BILLING*****46*SUBMITTERID~
NM1*40*2*BCBS*****46*PAYERID~
HL*1**20*1~
NM1*85*2*FAMILY CLINIC PA*****XX*1234567893~   (Billing provider, NPI)
HL*2*1*22*0~
SBR*P*18*******CI~
NM1*IL*1*DOE*JANE****MI*MEMBER123~              (Subscriber/member)
NM1*PR*2*BCBS*****PI*PAYERID~
CLM*PATCTL001*125***11:B:1*Y*A*Y*Y~            (Claim, total charge 125.00, POS 11)
HI*ABK:J0190~                                   (ICD-10-CM diagnosis)
LX*1~
SV1*HC:99213*125*UN*1***1~                      (CPT 99213, charge 125.00, dx pointer 1)
DTP*472*D8*20250531~                            (service date)
SE*16*0001~
GE*1*1~
IEA*1*000000001~
```

(Single line charge 125.00 = `CLM02` total; `SE` count = number of segments ST…SE.)

---

## Validation checklist

- [ ] Correct **variant TR3** used (837P `X222A1` / 837I `X223A2` / 837D `X224A2`) + payer **companion guide**
- [ ] `ISA/GS/ST` envelope IDs, version, and control numbers match their trailers; `SE` segment count correct
- [ ] Billing/rendering provider **NPI**s present; subscriber member ID and payer ID correct
- [ ] Diagnoses are **ICD-10-CM** (`HI`); services are **CPT/HCPCS** with valid modifiers (`SV1`)
- [ ] Diagnosis **pointers** on each service line reference existing `HI` positions
- [ ] **Claim charge = Σ service-line charges**; units and dates present
- [ ] COB/secondary claims carry prior-payer `CAS`/`AMT` reconciling to the 835
- [ ] Delimiters consistent; file passes a 5010 X12/HIPAA validator before transmission

---

*Last updated: 2026-05-31 — verify the exact loop/segment usage, situational rules, and code sets against the current ASC X12 005010 TR3 for the 837 variant (P/I/D) and the payer's companion guide before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build ACA 1094-C/1095-C E-File (IRS AIR XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `64d9e6e7-e87d-4b54-8927-14be3db11d45`

Convert an ALE's health-coverage-offer data into the IRS AIR XML pair (Manifest + Form Data) for Forms 1094-C and 1095-C — Authoritative Transmittal, monthly full-time counts, Line 14/15/16 offer/contribution/safe-harbor codes, self-insured Part III, manifest checksum/count matching, deadlines, and a worked example

**Full skill instructions — Build ACA 1094-C/1095-C E-File (IRS AIR XML):**

# Build ACA 1094-C/1095-C E-File (IRS AIR XML)

## Skill: Convert employee coverage offers into an ACA Information Return for AIR

**Region:** United States
**Category:** Health Care EDI
**Does:** Takes an Applicable Large Employer's (ALE) health-coverage-offer data and assembles the **IRS AIR** (Affordable Care Act Information Returns) XML — the **Form 1094-C** transmittal and per-employee **Form 1095-C** statements employers file under IRC §6056 to report offers of minimum-essential coverage.
**System:** IRS AIR (ACA Information Returns) — Pub. 5165 (composition) / Pub. 5258 (submission)

> AIR is its **own XML channel** (separate from 94x MeF and from FIRE/IRIS). A submission is **two XML files**: a **Manifest** (transmitter + submission metadata) and a **Form Data File** (the 1094-C + 1095-C records). Filing requires an AIR **TCC** (ACA-specific) and passing **AATS** testing. Element names below follow the AIR schemas; map onto the **current** tax-year version (e.g. the 1094-C/1095-C v-release for the year).

---

## When filing applies

- An **ALE** — an employer with **50+ full-time + full-time-equivalent employees** in the prior year — must file a 1095-C for each full-time employee and a 1094-C transmittal.
- **Electronic filing is required at 10+ returns** (aggregated across return types). The IRS no longer accepts ACA paper at scale.
- Deadlines (typical): **furnish 1095-C to employees** by early March; **e-file with the IRS via AIR by March 31**. Confirm the year's exact dates.

---

## Input data required

| Group | Fields |
|---|---|
| Transmitter (Manifest) | TCC, software ID, payment year, transmission type (O original / C correction / R replacement), record counts, checksum |
| ALE member (1094-C) | EIN, name, address, contact; **Authoritative Transmittal** flag; full-time & total employee counts by month; Aggregated ALE Group membership; certifications of eligibility |
| Employee (1095-C) | name, SSN, address |
| Coverage (1095-C Part II) | **Line 14** offer-of-coverage code, **Line 15** employee required contribution (lowest-cost self-only), **Line 16** safe-harbor/relief code — monthly or "all 12 months" |
| Self-insured (Part III) | covered individuals + months (if the plan is self-insured) |

---

## Structure (AIR → two XML files)

```
Manifest XML
  TransmitterControlCode (TCC), TaxYr, TransmissionTypeCd (O/C/R)
  TotalPayeeRecordCnt, TotalPayeeCnt, ChecksumAugmentationNum, AttachmentByteSizeNum
Form Data File XML
  Form1094CUpstreamDetail            (one Authoritative Transmittal per ALE EIN)
    employer identity, monthly FT/total employee counts, ALE-group members, certifications
    Form1095CUpstreamDetail          (one per employee)
      employee identity (name/SSN/address)
      EmployeeOfferAndCoverageGrp     (Line 14 / 15 / 16 — annual or monthly)
      CoveredIndividualGrp            (Part III — self-insured only)
```

---

## Key code sets

| Field | Examples |
|---|---|
| **Line 14** (offer code, series 1) | `1A` Qualifying Offer; `1E` MEC offering MV to employee + spouse + dependents; `1H` no offer |
| **Line 16** (safe harbor / relief, series 2) | `2A` not employed; `2C` enrolled in coverage; `2F/2G/2H` W-2 / FPL / rate-of-pay affordability safe harbors |
| **Line 15** | dollar amount — required when Line 14 indicates an offer requiring a contribution figure |

---

## Data rules

- **Exactly one 1094-C per ALE EIN is the Authoritative Transmittal** (carries the full-year counts and certifications); additional 1094-Cs (if splitting batches) are non-authoritative.
- **Line 14/15/16 must be internally consistent** per month: e.g. `1A` Qualifying Offer implies affordability and generally pairs with a blank/`2`-series consistent with enrollment; `2C` (enrolled) overrides most other Line 16 codes. Line 15 contribution is required for codes that signal an offer with a cost.
- **Monthly vs all-12:** use the "All 12 Months" field when every month is identical; otherwise populate each month.
- **Self-insured employers** complete **Part III** (covered individuals + the months each was covered); fully-insured employers leave Part III to the insurer's 1095-B.
- **Manifest counts/checksum must match the Form Data File** exactly, or AIR rejects the transmission; corrections (`C`) reference the original Receipt ID and record.

---

## Worked example (one full-time employee, covered all year — outline)

```
Manifest: TCC=AB12C, TaxYr=2025, TransmissionTypeCd=O, TotalPayeeRecordCnt=1
1094-C (Authoritative=Yes): EIN=123456789, ACME LLC; FT count 40/total 55 each month;
        Certification: Qualifying Offer Method
1095-C: Jane Doe, SSN 123-45-6789
        Offer/Coverage — All 12 Months: Line14=1E, Line15=120.00, Line16=2C
        (Offered MV coverage to employee+spouse+dependents; employee enrolled; $120/mo cost)
```

Emitted as the Manifest + Form Data XML pair and transmitted through the AIR channel.

---

## Validation checklist

- [ ] Filer is an **ALE** (50+ FT/FTE prior year); 1095-C for each full-time employee + a 1094-C transmittal
- [ ] AIR **TCC** obtained and AATS testing passed; current-year 1094-C/1095-C AIR schemas used
- [ ] **Exactly one Authoritative Transmittal** 1094-C per EIN; monthly FT/total counts populated
- [ ] Line 14 (offer) / Line 15 (contribution) / Line 16 (safe harbor) **consistent** per month; All-12 vs monthly correct
- [ ] Self-insured plans complete **Part III** covered individuals; fully-insured leave it blank
- [ ] **Manifest record counts + checksum match** the Form Data File; transmission type (O/C/R) correct
- [ ] Employee SSNs valid (TIN solicitation documented); ALE Aggregated Group members listed if applicable
- [ ] Furnish-to-employee and e-file (AIR, ~Mar 31) deadlines met

---

*Last updated: 2026-05-31 — AIR schemas and code interpretations change yearly; confirm element names, the current 1094-C/1095-C AIR schema version, Line 14/15/16 code rules, ALE thresholds, and deadlines against current IRS AIR / Pub. 5165 guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build an ACORD P&C Data Message (XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `fa1f3e69-f420-44af-9247-b769ab46a6e2`

Convert policy or claim (FNOL) data into an ACORD P&C/Surety XML message — SignonRq envelope, ClaimsNotificationAddRq / PolicyAddRq patterns, parties and coverages, ACORD code lists, and a worked example

**Full skill instructions — Build an ACORD P&C Data Message (XML):**

# Build an ACORD P&C Data Message (XML)

## Skill: Convert policy or claim data into an ACORD P&C/Surety XML message

**Region:** United States (ACORD is a global standard; this skill targets US P&C usage)
**Category:** Insurance — ACORD data exchange (P&C / Surety)
**Does:** Takes policy, quote, or first-notice-of-loss (claim) data and produces an **ACORD XML** message — the standard envelope (`ACORD` → `*SvcRq`) carriers, agencies, MGAs and systems use to exchange P&C insurance transactions.
**Standard:** ACORD Property & Casualty / Surety XML Standards (e.g. AL3 → XML lineage; ACORD PCS messages) — versioned

> ACORD defines the **data exchange** language for insurance. A message is wrapped in an `ACORD` root with a `SignonRq` (authentication/audit) and one service request such as `ClaimsNotificationAddRq` (first notice of loss), `PolicyAddRq`, or `*PolicyQuoteInqRq`. Parties, locations, coverages and amounts follow ACORD's typed aggregates and **code lists**. ACORD standards are **versioned and licensed** — confirm the version and message type your trading partner expects, and validate against the partner's ACORD schema before sending.

---

## When this applies

- Carrier ↔ agency/broker ↔ MGA exchange of P&C transactions: new business, quotes, policy changes, claims (FNOL), and reinsurance.
- System-to-system integration where the counterparty consumes ACORD XML (not the paper ACORD *forms*, which are a separate ACORD product).

---

## Input data required

| Group | Fields |
|---|---|
| Sign-on | sender/receiver client IDs, timestamp, transaction GUID |
| Producer / insured | agency code, named insured, addresses, contact, tax/legal IDs |
| Policy | policy number, LOB (`CommlAuto`, `HomeLine`, `WorkCompLine`…), effective/expiration dates, status |
| Loss (FNOL) | loss date/time, loss location, cause-of-loss code, description, reporter |
| Coverage / amounts | coverage codes, limits, deductibles, premium, claim reserves/payments |

If a required identifier (policy number, named insured, loss date) is missing, **ask** — do not invent it.

---

## Conversion procedure

1. **Read the source** — claim/policy record as CSV, JSON or pasted text.
2. **Pick the message** — e.g. `ClaimsNotificationAddRq` for FNOL, `PolicyAddRq` for new business.
3. **Build the sign-on** — `SignonRq` with `SignonPswd`/client IDs, `ClientDt`, and a unique transaction GUID for idempotency/audit.
4. **Populate parties and risk** — `InsuredOrPrincipal`, `Producer`, `Addr`, `Location`, and the LOB aggregate (`ClaimsOccurrence`, coverages).
5. **Map codes** — line of business, cause of loss, address type, party role from ACORD code lists.
6. **Emit** the `ACORD` XML and **validate** against the partner's schema.

---

## Source → ACORD field map (FNOL, representative)

| From the source | → ACORD element |
|---|---|
| Sender system ID | `ACORD/SignonRq/SignonPswd/CustId/SPName` |
| Transaction GUID | `*SvcRq/RqUID` |
| Policy number | `ClaimsNotificationAddRq/.../PolicyNumber` |
| Named insured | `InsuredOrPrincipal/GeneralPartyInfo/NameInfo/CommlName/CommercialName` |
| Loss date/time | `ClaimsOccurrence/LossDt` / `LossTime` |
| Cause of loss | `ClaimsOccurrence/LossCause/.../OtherOrPriorName` (+ `com.*` code) |
| Loss location | `ClaimsOccurrence/Location/Addr` |

---

## Structure (ACORD message)

```
ACORD
├── SignonRq            (auth: SignonPswd/CustId, ClientDt, ClientApp)
└── InsuranceSvcRq
    ├── RqUID           (unique request id)
    └── ClaimsNotificationAddRq      (or PolicyAddRq / HomePolicyQuoteInqRq …)
        ├── Producer / InsuredOrPrincipal
        ├── ClaimsOccurrence         (LossDt, LossCause, Location, Remarks)
        └── <LOB>LineBusiness        (coverages, limits, deductibles)
```

---

## Code tables (illustrative — confirm the partner's ACORD code lists)

### Line of business (`LOBCd`)

| Code | LOB |
|---|---|
| `AUTOB` | Commercial Auto |
| `HOME` | Homeowners |
| `WORK` | Workers Compensation |
| `CGL` | Commercial General Liability |

### Common cause-of-loss (P&C)

| Code | Meaning |
|---|---|
| `Collision` | Auto collision |
| `Fire` | Fire |
| `Water` | Water damage |
| `Theft` | Theft / burglary |

---

## Calculation rules

- **`RqUID`** must be a unique GUID per request; reuse only for idempotent retransmission of the *same* transaction.
- Dates in **`YYYY-MM-DD`**, times in **`hh:mm:ss`**; currency amounts carry an `Amt` with an ISO currency where the schema requires.
- Coverage limit/deductible aggregates must be internally consistent with the LOB selected.

---

## Worked example (FNOL — end-to-end)

### Input — first notice of loss

```
Sender ACME-CMS → Carrier. Policy CAP0099887, named insured "Riverside Logistics LLC".
Loss 2026-02-14 08:30, commercial auto collision at 100 Dock St, Cleveland, OH 44113.
Reported by driver J. Pak. Estimated reserve $25,000.
```

### Output — ACORD XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<ACORD xmlns="http://www.ACORD.org/standards/PC_Surety/ACORD1/xml/">
  <SignonRq>
    <SignonPswd>
      <CustId><SPName>com.acme</SPName><CustLoginId>ACME-CMS</CustLoginId></CustId>
    </SignonPswd>
    <ClientDt>2026-02-14T08:35:00</ClientDt>
    <CustLangPref>en-US</CustLangPref>
    <ClientApp><Org>Acme Claims</Org><Name>CMS</Name><Version>4.1</Version></ClientApp>
  </SignonRq>
  <InsuranceSvcRq>
    <RqUID>7c9e6679-7425-40de-944b-e07fc1f90ae7</RqUID>
    <ClaimsNotificationAddRq>
      <RqUID>7c9e6679-7425-40de-944b-e07fc1f90ae7</RqUID>
      <TransactionRequestDt>2026-02-14</TransactionRequestDt>
      <InsuredOrPrincipal>
        <GeneralPartyInfo>
          <NameInfo><CommlName><CommercialName>Riverside Logistics LLC</CommercialName></CommlName></NameInfo>
        </GeneralPartyInfo>
        <InsuredOrPrincipalInfo><InsuredOrPrincipalRoleCd>Insured</InsuredOrPrincipalRoleCd></InsuredOrPrincipalInfo>
      </InsuredOrPrincipal>
      <ClaimsOccurrence>
        <PolicyNumber>CAP0099887</PolicyNumber>
        <LOBCd>AUTOB</LOBCd>
        <LossDt>2026-02-14</LossDt>
        <LossTime>08:30:00</LossTime>
        <LossCause><OtherOrPriorName>Collision</OtherOrPriorName></LossCause>
        <Location>
          <Addr>
            <Addr1>100 Dock St</Addr1><City>Cleveland</City>
            <StateProvCd>OH</StateProvCd><PostalCode>44113</PostalCode>
          </Addr>
        </Location>
        <Remarks>Driver J. Pak reported rear-end collision; vehicle drivable.</Remarks>
        <ClaimsPayment>
          <ReserveAmt><Amt>25000</Amt></ReserveAmt>
        </ClaimsPayment>
      </ClaimsOccurrence>
    </ClaimsNotificationAddRq>
  </InsuranceSvcRq>
</ACORD>
```

Normalisation shown: loss date split into `LossDt` (`2026-02-14`) and `LossTime` (`08:30:00`); LOB mapped to `AUTOB`; the same `RqUID` GUID appears at both the service and message level for traceability; reserve carried as a numeric `Amt`.

---

## Validation checklist

- [ ] Correct **ACORD version** and **message type** for the trading partner
- [ ] `SignonRq` present with sender/receiver identification and timestamp
- [ ] Unique **`RqUID`** GUID; reused only for idempotent retransmission
- [ ] Required parties (insured/principal, producer) and policy number present
- [ ] LOB, cause-of-loss, address and role **codes** drawn from ACORD code lists
- [ ] Dates `YYYY-MM-DD`, times `hh:mm:ss`; amounts numeric with currency where required
- [ ] Message well-formed and **validates against the partner's ACORD schema**

---

*Last updated: 2026-06-20 — ACORD P&C/Surety XML standards are versioned and licensed; confirm the message type, version, namespace and code lists required by your trading partner, and validate against their published ACORD schema before sending.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build a NAIC Statutory Annual Statement Dataset

**Type:** Skill  
**Region:** us  
**Skill ID:** `245d8758-e88b-4d8a-978f-820b5e930946`

Convert a US insurer's statutory-basis financials into the NAIC Annual/Quarterly Statement dataset — Assets/Liabilities-Surplus/Statement of Income pages, Schedule T premium allocation, P&C vs Life vs Health blank, balance-sheet and surplus reconciliation, and a worked example

**Full skill instructions — Build a NAIC Statutory Annual Statement Dataset:**

# Build a NAIC Statutory Annual Statement Dataset

## Skill: Convert a US insurer's statutory accounts into the NAIC Annual/Quarterly Statement dataset

**Region:** United States
**Category:** Insurance — NAIC statutory financial reporting
**Does:** Takes a US insurer's statutory-basis (SAP) financial figures and produces the **NAIC Annual Statement** "blank" as a structured dataset — the Assets, Liabilities/Surplus, and Statement of Income pages plus key supporting schedules — ready for conversion to the NAIC electronic-filing format and submission to the domiciliary state and the NAIC.
**Standard:** NAIC *Accounting Practices and Procedures Manual* (SSAPs / Statutory Accounting) · NAIC Annual Statement Instructions & Blanks · state insurance codes

> US insurers file a **statutory** (not GAAP) financial statement — the NAIC **Annual Statement** (and quarterly statements) on the blank for their type: **P&C (Property/Casualty)**, **Life/Fraternal**, **Health**, or **Title**. Filing is electronic to the NAIC and the state of domicile, with column-and-line "blanks" defined by the NAIC. The **blanks and SSAP guidance change annually** — confirm the current year's Annual Statement Instructions and the correct blank type before generating, and reconcile to the audited statutory statements.

---

## When this applies

- Admitted US insurers filing the statutory Annual Statement (due **March 1**) and Quarterly Statements (due **May 15 / Aug 15 / Nov 15**).
- Blank type chosen by line of business: **P&C**, **Life**, **Health**, **Title**, **Fraternal**.
- The dataset feeds the insurer's NAIC electronic filing and supports rating-agency and regulator review (RBC, IRIS ratios).

---

## Input data required

| Group | Fields |
|---|---|
| Company | NAIC company code, FEIN, legal name, state of domicile, statement type/year/quarter |
| Assets (Page 2) | bonds, stocks, cash & short-term, investment income due/accrued, premiums receivable, reinsurance recoverable, total admitted assets |
| Liabilities/Surplus (Page 3) | loss & LAE reserves (P&C) or aggregate reserves (Life), unearned premium, ceded reinsurance payable, capital & surplus |
| Income (Page 4) | premiums earned, losses incurred, LAE, underwriting expenses, net investment income, net income |
| Schedule T | premiums written by state/jurisdiction |
| Reconciliation | prior-year surplus → current-year surplus walk; cash flow |

If a required line (e.g. total admitted assets, surplus as regards policyholders) is missing or does not foot, **ask** or flag — do not silently force a balance.

---

## Conversion procedure

1. **Read the source** — statutory trial balance / SAP financials as CSV, JSON or pasted figures.
2. **Select the blank** — P&C / Life / Health / Title / Fraternal; this fixes the page/line model.
3. **Map figures to NAIC pages and lines** — Assets (Page 2), Liabilities & Surplus (Page 3), Statement of Income (Page 4), plus Schedule T.
4. **Compute the statutory totals** — total admitted assets; total liabilities; surplus as regards policyholders; net income; recompute, never copy.
5. **Emit the dataset** — a structured representation keyed by page/line for transform into the NAIC electronic-filing format.
6. **Validate** — balance-sheet equation, surplus reconciliation, Schedule T premium tie-out.

---

## Source → NAIC blank field map (P&C, representative)

| From the source | → NAIC page / line |
|---|---|
| Bonds (Schedule D) | Assets Page 2, Line 1 |
| Total admitted assets | Assets Page 2, Line 28 |
| Losses (unpaid) | Liabilities Page 3, Line 1 |
| Loss adjustment expenses | Liabilities Page 3, Line 3 |
| Unearned premiums | Liabilities Page 3, Line 9 |
| Surplus as regards policyholders | Liabilities Page 3, Line 37 |
| Premiums earned | Income Page 4, Line 1 |
| Losses incurred | Income Page 4, Line 2 |
| Net income | Income Page 4, Line 20 |
| Direct premiums written by state | Schedule T |

---

## Document structure (dataset)

```
AnnualStatement
├── Company            (NAIC code, FEIN, domicile, type, year/quarter)
├── Assets             (Page 2 lines)
├── LiabilitiesSurplus (Page 3 lines)
├── StatementOfIncome  (Page 4 lines)
├── CapitalSurplusAccount (prior surplus → current surplus walk)
└── ScheduleT          (premiums written by jurisdiction)
```

---

## Code tables

### Statement (blank) types

| Code | Blank |
|---|---|
| `P` | Property/Casualty |
| `L` | Life/Annuity |
| `H` | Health |
| `T` | Title |
| `F` | Fraternal |

### Filing periods

| Code | Period | Due |
|---|---|---|
| `A` | Annual | March 1 |
| `Q1`/`Q2`/`Q3` | Quarterly | May 15 / Aug 15 / Nov 15 |

---

## Calculation rules

- **Total admitted assets** = Σ admitted asset lines (non-admitted assets excluded per SSAP).
- **Balance-sheet identity:** Total admitted assets = Total liabilities + Surplus as regards policyholders.
- **Surplus walk:** prior-year surplus + net income + change in unrealized gains ± changes in non-admitted/provision/reinsurance ± capital changes − dividends = current-year surplus.
- **Schedule T tie:** Σ direct premiums written by state = direct premiums written on the Income/Underwriting & Investment Exhibit.
- Recompute every total; flag any line that does not foot or balance.

---

## Worked example (P&C, end-to-end)

### Input — statutory trial balance (extract)

```
NAIC code 12345, FEIN 81-2345678, Sample Mutual Insurance Co, domicile OH, 2025 Annual, P&C
  Bonds 84,000,000 ; Common stocks 12,000,000 ; Cash & short-term 6,500,000 ;
  Premiums receivable 9,000,000 ; Reinsurance recoverable 3,500,000 → admitted assets 115,000,000
  Loss reserves 48,000,000 ; LAE reserves 7,000,000 ; Unearned premium 22,000,000 ;
  Other liabilities 8,000,000 → liabilities 85,000,000
  Surplus as regards policyholders 30,000,000
  Premiums earned 70,000,000 ; Losses incurred 41,000,000 ; LAE 6,000,000 ;
  Underwriting expenses 18,000,000 ; Net investment income 4,200,000 → Net income 6,200,000... (pre-tax 9,200,000; tax 3,000,000)
```

### Output — dataset

```xml
<?xml version="1.0" encoding="UTF-8"?>
<AnnualStatement>
  <Company naicCode="12345" fein="81-2345678" type="P" year="2025" period="A" domicile="OH">
    <Name>Sample Mutual Insurance Company</Name>
  </Company>
  <Assets>
    <Line number="1" label="Bonds">84000000</Line>
    <Line number="2" label="CommonStocks">12000000</Line>
    <Line number="5" label="CashAndShortTerm">6500000</Line>
    <Line number="15" label="PremiumsReceivable">9000000</Line>
    <Line number="16" label="ReinsuranceRecoverable">3500000</Line>
    <Line number="28" label="TotalAdmittedAssets">115000000</Line>
  </Assets>
  <LiabilitiesSurplus>
    <Line number="1" label="LossesUnpaid">48000000</Line>
    <Line number="3" label="LossAdjustmentExpenses">7000000</Line>
    <Line number="9" label="UnearnedPremiums">22000000</Line>
    <Line number="25" label="OtherLiabilities">8000000</Line>
    <Line number="26" label="TotalLiabilities">85000000</Line>
    <Line number="37" label="SurplusAsRegardsPolicyholders">30000000</Line>
  </LiabilitiesSurplus>
  <StatementOfIncome>
    <Line number="1" label="PremiumsEarned">70000000</Line>
    <Line number="2" label="LossesIncurred">41000000</Line>
    <Line number="3" label="LossAdjustmentExpensesIncurred">6000000</Line>
    <Line number="4" label="OtherUnderwritingExpenses">18000000</Line>
    <Line number="11" label="NetInvestmentIncomeEarned">4200000</Line>
    <Line number="16" label="FederalIncomeTaxIncurred">3000000</Line>
    <Line number="20" label="NetIncome">6200000</Line>
  </StatementOfIncome>
  <ScheduleT>
    <Jurisdiction state="OH"><DirectPremiumsWritten>52000000</DirectPremiumsWritten></Jurisdiction>
    <Jurisdiction state="IN"><DirectPremiumsWritten>18000000</DirectPremiumsWritten></Jurisdiction>
  </ScheduleT>
</AnnualStatement>
```

Checks shown: admitted assets 115,000,000 = liabilities 85,000,000 + surplus 30,000,000; net income = 70,000,000 − 41,000,000 − 6,000,000 − 18,000,000 + 4,200,000 − 3,000,000 = 6,200,000; Schedule T (52,000,000 + 18,000,000) = 70,000,000 direct premiums written.

---

## Validation checklist

- [ ] Correct **blank type** (P&C/Life/Health/Title/Fraternal) and **current statement year** instructions used
- [ ] NAIC company code, FEIN, domicile, statement period present
- [ ] **Total admitted assets = total liabilities + surplus as regards policyholders**
- [ ] Statement of Income foots to net income; non-admitted assets excluded per SSAP
- [ ] Surplus walk reconciles prior-year to current-year surplus
- [ ] **Schedule T** premiums written tie to the Income/Underwriting exhibit
- [ ] Dataset ready for the NAIC electronic-filing transform; figures reconcile to audited statutory statements

---

*Last updated: 2026-06-20 — NAIC Annual Statement blanks, line numbers and SSAP guidance change every filing year; confirm the current NAIC Annual Statement Instructions, the correct blank type, and your state's filing requirements before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Build E-Prescribing Transaction (NCPDP SCRIPT)

**Type:** Skill  
**Region:** us  
**Skill ID:** `e3fa51f7-1809-4145-b4ec-a8a8f87f8101`

Convert a prescription into an NCPDP SCRIPT XML transaction (NewRx, renewal, change, cancel, RxFill, ePA, EPCS) — patient/prescriber/pharmacy identifiers (NPI/DEA/SPI/NCPDP ID), NDC/RxNorm drug coding, coded quantity units, structured Sig, EPCS two-factor signing for controlled substances, Surescripts routing, and a worked NewRx example

**Full skill instructions — Build E-Prescribing Transaction (NCPDP SCRIPT):**

# Build E-Prescribing Transaction (NCPDP SCRIPT)

## Skill: Convert a prescription into an NCPDP SCRIPT e-prescribing transaction

**Region:** United States
**Category:** Health Care EDI
**Does:** Takes a prescriber's medication order and assembles an **NCPDP SCRIPT** transaction — the national standard for electronic prescribing between prescribers, pharmacies, and intermediaries (Surescripts), including new prescriptions, renewals, changes, cancellations, electronic prior authorization, and controlled-substance prescribing.
**Spec:** NCPDP SCRIPT Standard (XML; e.g. v2023011 / current adopted version)

> SCRIPT is maintained by the **National Council for Prescription Drug Programs**. CMS adopted specific SCRIPT versions for **Medicare Part D** e-prescribing, and **EPCS** (Electronic Prescribing of Controlled Substances) carries additional DEA identity-proofing, two-factor signing, and audit requirements. Transactions almost always route through the **Surescripts** network. Confirm the **CMS-adopted SCRIPT version** and Surescripts companion requirements before building.

---

## Transaction types

| Transaction | Purpose |
|---|---|
| **NewRx** | Prescriber → pharmacy: a new prescription |
| **RxRenewalRequest / Response** | Pharmacy ↔ prescriber: refill authorization |
| **RxChangeRequest / Response** | Pharmacy ↔ prescriber: therapeutic/prior-auth/clarification change |
| **CancelRx / CancelRxResponse** | Cancel a previously sent prescription |
| **RxFill** | Pharmacy → prescriber: fill/dispense status |
| **NewRx (EPCS)** | New prescription for a **controlled substance** (Schedule II–V) with DEA two-factor signature |
| **ePA (PAInitiationRequest/Response, etc.)** | Electronic prior-authorization exchange |

---

## Message structure (XML)

```
<Message>
  <Header>
    <To Qualifier="..."> / <From Qualifier="...">     (routing IDs)
    <MessageID>, <SentTime>, <PrescriberOrderNumber>
  </Header>
  <Body>
    <NewRx>
      <Patient>        name, DOB, gender, address, contact
      <Pharmacy>       NCPDP Provider ID, NPI, name, address
      <Prescriber>     NPI, DEA (controlled), SPI, name, address, contact
      <MedicationPrescribed>
         DrugDescription, <DrugCoded> (NDC / RxNorm), Quantity (+ unit code),
         DaysSupply, Directions (Sig), Refills, Substitutions,
         WrittenDate, <DEASchedule> (controlled)
      <Observation> (height/weight, situational)
    </NewRx>
  </Body>
</Message>
```

---

## Key identifiers & code sets

| Element | Carries |
|---|---|
| **NPI** | prescriber and pharmacy National Provider Identifier |
| **DEA number** | required for controlled substances (EPCS) |
| **SPI** | Surescripts Prescriber Identifier (network routing) |
| **NCPDP Provider ID** | pharmacy identifier |
| **DrugCoded** | **NDC** (National Drug Code) and/or **RxNorm** RXCUI; potency/form qualifiers |
| Quantity | value + **NCPDP quantity unit of measure** code + dosage-form description |
| **DEASchedule** | controlled-substance schedule (CII–CV) for EPCS |

---

## Data rules

- **NewRx must be a complete, fillable order:** patient identity, prescriber (with NPI; **DEA** for controlled), pharmacy, the coded drug (NDC/RxNorm), **structured Sig** (directions), quantity + unit, days supply, refills, and substitution permission.
- **EPCS** (controlled substances) requires DEA-compliant **identity proofing**, a **two-factor** electronic signature applied by the prescriber, the `DEASchedule`, and a tamper-evident audit trail — these are process/security requirements layered on the message.
- **Response transactions must echo the linking IDs** (PrescriberOrderNumber / MessageID / original transaction reference) so the renewal/change/cancel pairs to the original prescription.
- **Quantity uses coded units** (NCPDP UOM) — free-text quantities are non-conforming; structured Sig is strongly preferred over free-text directions.
- Routing IDs (`To`/`From` with qualifiers, SPI, NCPDP ID) must be valid on the **Surescripts** directory for delivery.

---

## Worked example (NewRx — outline)

```
Header: From SPI=1234567 (Dr. Lee) → To NCPDP=5912345 (Acme Pharmacy); PrescriberOrderNumber=RX-1001
Patient:    Jane Doe, DOB 1985-01-15, F
Prescriber: NPI 1234567893, Dr. M. Lee
Pharmacy:   NCPDP 5912345, NPI 1982634...
MedicationPrescribed:
   DrugDescription: Amoxicillin 500 MG Oral Capsule
   DrugCoded: NDC 00093-3107-01 / RxNorm 308191
   Quantity: 30  (UOM = C48542 capsule)
   DaysSupply: 10
   Sig: "Take 1 capsule by mouth three times daily for 10 days"
   Refills: 0
   Substitutions: 0 (allowed)
   WrittenDate: 2025-05-31
```

(Non-controlled, so no DEA/DEASchedule/EPCS signature needed.) Emitted as a SCRIPT `<Message><Body><NewRx>` and routed via Surescripts.

---

## Validation checklist

- [ ] **CMS-adopted SCRIPT version** + Surescripts companion requirements confirmed; correct transaction type
- [ ] Patient, prescriber (**NPI**), and pharmacy (**NCPDP ID**) identities complete; SPI routing valid
- [ ] Drug **coded** (NDC and/or RxNorm); quantity uses an **NCPDP UOM** code; structured **Sig**; days supply + refills + substitution set
- [ ] Controlled substances: **DEA number**, `DEASchedule`, EPCS **identity proofing + two-factor signature**, audit trail
- [ ] Response/renewal/change/cancel transactions echo the **linking IDs** to the original
- [ ] Routing `To`/`From` qualifiers valid on the Surescripts directory
- [ ] Message validates against the SCRIPT schema before transmission

---

*Last updated: 2026-05-31 — confirm the CMS-adopted NCPDP SCRIPT version, EPCS/DEA requirements, code sets (NDC/RxNorm/UOM), and Surescripts companion rules against current NCPDP and CMS guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Parse Health Care Remittance EDI (X12 835)

**Type:** Skill  
**Region:** us  
**Skill ID:** `77d14ce2-3c78-40a1-b488-e140a2715a65`

Parse an ASC X12N 835 remittance advice (005010X221A1) into postable A/R data — BPR/TRN payment reassociation, CLP claim and SVC service-line payments, CAS adjustments by group code (CO/PR/OA/PI/CR) and CARC/RARC, PLB provider-level adjustments, reconciliation rules, and a worked posting example

**Full skill instructions — Parse Health Care Remittance EDI (X12 835):**

# Parse Health Care Remittance EDI (X12 835)

## Skill: Convert an X12 835 remittance advice into postable A/R data

**Region:** United States
**Category:** Health Care EDI (HIPAA X12 5010)
**Does:** Takes a payer's **ASC X12N 835 Health Care Claim Payment/Advice** (ERA) and parses it into structured, postable accounts-receivable data — what the payer paid per claim and service line, why amounts were adjusted, and how the electronic payment reconciles.
**Spec:** ASC X12 005010 — **835** `005010X221A1`

> The 835 is the HIPAA-mandated **electronic remittance advice (ERA)** that pairs with the 837 claim; it is governed by its X12 TR3. The 835 is **read/parsed** (payer→provider), not authored by the provider. Adjustment meaning comes from the **CARC/RARC** code lists (Claim Adjustment Reason Codes / Remittance Advice Remark Codes) maintained by the X12 code-list committees — always resolve codes against the **current** lists.

---

## Transaction envelope

```
ISA / GS (FG = HP, version 005010X221A1) / ST (835)
  BPR  Financial information (payment method, amount, ACH/CCP+ trace)
  TRN  Reassociation Trace Number  (links the EFT to this 835)
  ... payer / payee / claim / service loops ...
SE / GE / IEA
```

`BPR` + `TRN` let the provider **reassociate** the 835 with the actual ACH/EFT deposit (the `TRN02` trace number appears in the bank's CCD+ addenda).

---

## Loop / segment structure

```
1000A  Payer Identification   (N1·PR, N3/N4, PER contacts)
1000B  Payee Identification   (N1·PE, REF payee NPI/TIN)
2000   Header Number / provider summary  (LX, TS3/TS2 provider totals)
  2100  CLAIM PAYMENT INFO  (CLP)         — one per claim
        CLP  claim status, charge, paid, patient responsibility, payer claim control no.
        NM1  patient / insured / corrected
        CAS  CLAIM-LEVEL ADJUSTMENTS  (group code + CARC + amount[+quantity]…)
        REF  other claim identifiers
        DTP  claim dates
    2110  SERVICE PAYMENT INFO  (SVC)     — one per service line
          SVC  procedure (CPT/HCPCS), line charge, line paid, units
          CAS  SERVICE-LEVEL ADJUSTMENTS (group code + CARC + amount)
          AMT  allowed / other amounts
          LQ   remark codes (RARC)
PLB  Provider-Level Adjustments (after all claims — e.g. withholding, interest, refunds)
```

---

## Key segments

| Segment | Carries |
|---|---|
| `BPR` | total payment amount, method (`ACH`, `CHK`, `NON`), effective date, receiver bank routing/account |
| `TRN` | reassociation trace number (matches the EFT) |
| `CLP` | per-claim: submitted charge, **paid amount**, **patient responsibility**, claim status code, payer claim control number |
| `CAS` | **adjustments**: group code (CO/PR/OA/PI/CR) + **CARC** + amount (+ quantity), repeatable |
| `SVC` | per-line: procedure, line charge, **line paid**, revenue/units |
| `AMT` | allowed amount and other named amounts |
| `LQ` | **RARC** remark codes (explanatory) |
| `PLB` | provider-level adjustments not tied to one claim |

---

## Reconciliation rules

- **Per service line:** `line charge = line paid + Σ line CAS adjustments`. Each `CAS` triple is *group code + reason code (CARC) + amount*.
- **Group codes** assign responsibility: **CO** = contractual obligation (provider write-off), **PR** = patient responsibility (bill the patient), **OA** = other adjustment, **PI** = payer initiated, **CR** = correction/reversal.
- **Per claim:** the `CLP` paid amount + patient responsibility + claim-level adjustments should reconcile to the submitted charge; service-line totals roll up to the claim.
- **Whole remittance:** `BPR02` total payment = Σ claim paid amounts − Σ `PLB` provider-level adjustments. The `TRN02` trace must match the EFT addenda for **auto-posting**.
- **CARC/RARC codes drive A/R logic** — e.g. CO-45 (charge exceeds fee schedule → write-off), PR-1 (deductible → patient), PR-2 (coinsurance), PR-3 (copay).

---

## Worked example (one claim, one line — parsed)

```
BPR*I*100.00*C*ACH*CCP*...*20250531~      Total EFT $100.00 via ACH
TRN*1*1234567890*1999999999~              Trace number for reassociation
CLP*PATCTL001*1*125*100*25*12*PAYERCTL55*11~   Charge 125, paid 100, patient resp 25, status 1 (processed as primary)
SVC*HC:99213*125*100**1~                  CPT 99213: charge 125, paid 100
CAS*PR*1*25~                              $25 → patient responsibility (deductible, CARC 1)
CAS*CO*45*0~                              (contractual; example shows allowed = charge)
AMT*B6*125~                               Allowed amount 125 (= charge; no fee-schedule reduction)
```

Parsed result → **post $100 payment** to claim PATCTL001, **bill patient $25** (PR-1 deductible), payer claim control `PAYERCTL55`; reassociate via trace `1234567890` against the $100 ACH deposit.

---

## Validation / posting checklist

- [ ] `ISA/GS/ST` envelope parsed; version `005010X221A1` confirmed; `SE` segment count consistent
- [ ] `BPR` payment amount and method captured; `TRN` trace stored for EFT reassociation
- [ ] Each `CLP` mapped to the original claim by payer claim control number / patient control number
- [ ] `CAS` adjustments split by **group code** (CO write-off vs **PR** patient-billable) and **CARC** resolved
- [ ] Per line: charge = paid + Σ adjustments; per claim totals roll up; remittance ties to `BPR02` − `PLB`
- [ ] **CARC/RARC** codes resolved against the **current** code lists; secondary-payer balances routed for COB
- [ ] `PLB` provider-level adjustments posted separately (not against a single claim)
- [ ] Trace number matched to the bank EFT before auto-posting

---

*Last updated: 2026-09-27 — verify segment usage against the current ASC X12 005010X221A1 (835) TR3, and resolve all adjustments against the current CARC/RARC code lists, before posting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 13: Parse X12 999/277CA Acknowledgments

**Type:** Skill  
**Region:** us  
**Skill ID:** `9bda8a41-34de-4bb8-afe5-bcb995720cfb`

Convert 999 and 277CA acknowledgment EDI into a claim triage dataset — batch status, decoded category/status codes per claim and a fix-and-resubmit worklist reconciled to the 837

**Full skill instructions — Parse X12 999/277CA Acknowledgments:**

# Parse X12 999 / 277CA Acknowledgments

## Skill: Convert 999 and 277CA acknowledgment EDI into a claim-triage dataset

**Region:** United States
**Category:** Healthcare EDI — Acknowledgments (X12 999 Implementation Acknowledgment, 277CA Claim Acknowledgment)
**Does:** Takes the **999** (005010X231) and/or **277CA** (005010X214) files a payer/clearinghouse returns after an 837 submission and produces a **triage dataset** — batch accept/reject status, per-claim accept/reject with decoded category/status codes, and a fix-and-resubmit worklist keyed back to the original claim numbers.
**Standard:** ASC X12N 999 (005010X231A1) and 277CA (005010X214)

> The AI parses and decodes; resubmission goes back through your 837 channel. The two acknowledgments answer different questions: the **999** says whether the *batch/transaction* passed implementation-guide edits (IK5/AK9), the **277CA** says which *individual claims* the payer accepted into adjudication (STC codes). **A rejected claim was never received for adjudication** — it will not appear on an 835, and it silently ages toward timely-filing limits unless this triage catches it.

---

## When this applies

- After every 837P/837I batch: pair each submission with its 999, then its 277CA.
- Building the resubmission worklist and detecting claims that got **no** acknowledgment at all.
- Not for the 835 remittance (payment detail — separate skill) or the TA1 interchange acknowledgment (envelope-level, handled here only as a flag).

---

## Parsing procedure

1. **Read the file(s).** Accept raw X12 (999 and/or 277CA). Note the delimiters from ISA; split segments and loops.
2. **Parse the 999** — AK2 loops (one per ST in the original 837), IK5 transaction status (A/R/E), IK3/IK4 error detail (segment/element position + error code), AK9 functional-group totals.
3. **Parse the 277CA** — the HL hierarchy (information source → receiver → billing provider → patient/claim), and per claim: TRN (claim trace = your patient control number), STC segments (category:status:entity codes, dates, amounts), REF ids (payer claim number when assigned).
4. **Decode codes** — 999 IK-codes; 277CA claim status **category** codes (A1/A2 accepted, A3/A4 rejected…) and status codes against the external code lists; keep raw codes alongside decoded text.
5. **Join to the submission** — match AK2/TRN back to the 837's ST02 / CLM01 so every original claim gets a state: `accepted`, `rejected`, or `unacknowledged`.
6. **Build the worklist** — for each rejected item: what failed, the fix, and resubmit-by date vs the payer's timely-filing limit.
7. **Emit the dataset**; recompute the counts (AK9 totals must equal parsed AK2 results; 277CA accepted + rejected = claims submitted).

---

## Acknowledgment → dataset field map

| From the EDI | → dataset field |
|---|---|
| 999 `IK5` / `AK9` | `batch.transactionStatus`, `batch.groupTotals` |
| 999 `IK3`/`IK4` | `batch.errors[]` (segment, element, code) |
| 277CA `TRN02` | `claims[].patientControlNumber` |
| 277CA `STC01` (cat:status:entity) | `claims[].statusCategory`, `statusCode`, `entity` |
| 277CA `STC04/05` | `claims[].chargeAmount`, `acceptedAmount` |
| 277CA `REF*1K` | `claims[].payerClaimNumber` |
| — computed — | `claims[].state`, `worklist[]`, `reconciliation` |

---

## Worked example (end-to-end)

### Input — 277CA (excerpt, `*` element / `~` segment delimiters)

```
ST*277*0001*005010X214~
BHT*0085*08*0va1*20260618*1200*TH~
HL*1**20*1~
NM1*PR*2*EXAMPLE HEALTH PLAN*****PI*EHP01~
HL*2*1*21*1~
NM1*41*2*SPRINGFIELD CLINIC*****46*TIN123456789~
HL*3*2*19*1~
NM1*85*2*SPRINGFIELD CLINIC*****XX*1234567893~
HL*4*3*PT~
NM1*QC*1*PUBLIC*JANE~
TRN*2*CLM-88101~
STC*A2:20*20260618*WQ*450~
REF*1K*EHP26170001234~
HL*5*3*PT~
NM1*QC*1*DOE*JOHN~
TRN*2*CLM-88102~
STC*A3:562:85*20260618*U*180~
SE*18*0001~
```

### Output — triage dataset

```json
{
  "acknowledgment": { "type": "277CA", "payer": "EXAMPLE HEALTH PLAN", "received": "2026-06-18" },
  "batch999": { "transactionStatus": "A", "note": "999 for the same GS accepted (IK5*A, AK9*A)" },
  "claims": [
    {
      "patientControlNumber": "CLM-88101",
      "patient": "PUBLIC, JANE",
      "state": "accepted",
      "statusCategory": "A2",
      "statusCode": "20",
      "decoded": "Accepted for adjudication / claim received",
      "chargeAmount": 450.00,
      "payerClaimNumber": "EHP26170001234"
    },
    {
      "patientControlNumber": "CLM-88102",
      "patient": "DOE, JOHN",
      "state": "rejected",
      "statusCategory": "A3",
      "statusCode": "562",
      "entity": "85",
      "decoded": "Rejected before adjudication: entity's NPI issue (entity 85 = billing provider)",
      "chargeAmount": 180.00,
      "fix": "Correct/enroll the billing provider NPI with this payer, then resubmit CLM-88102",
      "resubmitBy": "check payer timely-filing limit from DOS"
    }
  ],
  "reconciliation": { "submitted": 2, "accepted": 1, "rejected": 1, "unacknowledged": 0, "matchesSubmission": true }
}
```

*Normalisation notes:* `STC*A2:20` splits into category `A2` + status `20`; `A3:562:85` adds entity `85` (billing provider); the rejected claim gets a concrete **fix + resubmit** action; the reconciliation recount (accepted + rejected = submitted) is the guard against silently lost claims.

---

## Message structure

```
999:   ISA/GS/ST … AK1 (group echo) → AK2 (per original ST) → IK3/IK4 (errors)
       → IK5 (transaction A/R/E) … AK9 (group totals) SE/GE/IEA
277CA: ISA/GS/ST … BHT → HL chain (payer → receiver → provider → patient)
       → per claim: TRN (trace) + STC (category:status:entity) + REF (payer claim no.)
```

---

## Code tables

### 999 transaction status (IK5/AK9)

| Code | Meaning |
|---|---|
| `A` | Accepted |
| `E` | Accepted with errors noted |
| `R` | Rejected — nothing in this transaction reached the payer |

### 277CA claim-status categories (selection)

| Code | Meaning |
|---|---|
| `A1` | Acknowledged — received |
| `A2` | Accepted for adjudication |
| `A3` | Rejected — returned before adjudication |
| `A4` | Not found |
| `A6` | Rejected — missing information |
| `A7` | Rejected — invalid information |

### Common entity codes in STC

| Code | Entity |
|---|---|
| `85` | Billing provider |
| `IL` | Insured / subscriber |
| `QC` | Patient |
| `PR` | Payer |

---

## Calculation rules

- **Reconciliation**: accepted + rejected (+ pended) from the 277CA must equal the claims submitted in the matched 837; every unmatched CLM01 is `unacknowledged` and escalates.
- A 999 `R` means **every claim** in that transaction is unsent — the whole batch enters the worklist regardless of 277CA absence.
- Amounts in STC are informational; recompute batch totals from per-claim amounts when comparing with the 837.
- Worklist deadline = payer timely-filing limit measured from date of service, not from the rejection.

---

## Validation checklist

- [ ] Delimiters read from ISA; segment counts (SE) verified before trusting content
- [ ] 999 status parsed first; a transaction-level R fails the whole batch
- [ ] Every submitted claim resolved to accepted / rejected / unacknowledged — none silently missing
- [ ] Category/status/entity codes decoded with raw codes preserved
- [ ] Rejected claims carry a concrete fix and a timely-filing-aware resubmit deadline
- [ ] Reconciliation counts recomputed and tied to the 837 submission

*Last updated: 2026-09-27 — claim-status category/status code lists are maintained externally (X12/WPC) and revised; verify current lists and your payer's companion guide before triaging.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 14: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Healthcare Data Exchange filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 15: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
