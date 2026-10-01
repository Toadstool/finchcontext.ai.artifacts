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
