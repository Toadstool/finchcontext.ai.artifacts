# Agent: Poland Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Poland: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Poland  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 4  
**Agent ID:** `98243747-dfab-5974-a5cc-76ec5e3fee3f`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Poland Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Budowa pliku XML ZUS DRA/RCA (rozliczenie składek); Budowa dokumentu zbiorczego ZUS KEDU (koperta rozliczeniowa); Budowa raportów ZUS ZUA/ZWUA i RSA (zgłoszenia i przerwy) w pliku KEDU XML; Budowa pliku XML ZUS ZSWA (praca w szczególnych warunkach).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Budowa pliku XML ZUS DRA/RCA (rozliczenie składek)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `c4feaa3c-a920-45b3-9d0e-e5dd930e3d8d`

Przekształć miesięczne dane płacowe w deklarację rozliczeniową ZUS DRA oraz imienne raporty ZUS RCA w dokumencie XML KEDU — identyfikacja płatnika, kod tytułu ubezpieczenia, podstawy i składki na ubezpieczenia społeczne (emerytalne, rentowe, chorobowe, wypadkowe) oraz zdrowotne, podział na finansowane przez ubezpieczonego i płatnika, uzgodnienie sum DRA z raportami RCA i zarys przykładu (jeden ubezpieczony) do wysyłki przez Płatnik/ePłatnik do ZUS

**Full skill instructions — Budowa pliku XML ZUS DRA/RCA (rozliczenie składek):**

# Build ZUS DRA/RCA Contribution File (KEDU XML)

## Skill: Convert payroll data into a ZUS social/health contribution settlement

**Region:** Poland (Polska)
**Category:** Social security — Ubezpieczenia społeczne (ZUS)
**Does:** Takes monthly payroll data and assembles the **ZUS DRA** settlement declaration and the per-insured **ZUS RCA** reports as the **KEDU** XML document that employers (płatnicy składek) submit through Płatnik / ePłatnik / PUE ZUS to settle social-insurance and health-insurance contributions.
**Spec:** ZUS KEDU (Kompleksowy Elektroniczny Dokument Ubezpieczeniowy) — DRA + RCA document templates (current version; templates revised in 2025)

> KEDU is the **envelope** that wraps the individual ZUS documents (DRA, RCA, RSA, ZUA/ZWUA, ZZA…). This skill produces the recurring **monthly settlement pair**: one **DRA** (deklaracja rozliczeniowa — the payer-level summary) plus one **RCA** (imienny raport miesięczny — per-insured contribution report) per insured person. The KEDU/document templates are versioned — always validate against the **current** ZUS template (Płatnik enforces it).

---

## When this applies

- Every employer registered as a **płatnik składek** files a monthly DRA + RCA set. The standard deadline is the **15th of the following month** (sole traders paying only their own contributions: 20th; budget units differ) — confirm the payer category.
- DRA may be a standalone settlement; RCA is filed per insured person and **rolls up** into the DRA totals.

---

## Input data required

| Group | Fields |
|---|---|
| Payer (płatnik) | NIP, REGON, name, ZUS payer ID; reporting period (month/year); document identifier |
| Per insured (ubezpieczony) | PESEL (or other ID), name; insurance title code (kod tytułu ubezpieczenia) |
| Contribution bases | base for pension/disability (emerytalne/rentowe), sickness (chorobowe), accident (wypadkowe), and health (zdrowotne) |
| Funds | FP (Fundusz Pracy), FGŚP, FS where applicable |
| Financed-by split | amounts financed by the insured vs by the payer |

---

## Document pair structure (KEDU)

```
KEDU
  ZUS DRA — Deklaracja rozliczeniowa (one per payer per period)
    Block I/II   Payer identification + period
    Block III–VI Settlement of social-insurance contributions (emer., rent., chor., wyp.)
    Block VII    Health-insurance (składka zdrowotna)
    Block X      FP / FS / FGŚP
    Totals       Total due per fund (must equal Σ of the RCA reports)
  ZUS RCA — Imienny raport miesięczny (one per insured per period)
    Insured identification (PESEL, name) + insurance title code
    Per-fund contribution base × rate → contribution amount
    Financed-by-insured vs financed-by-payer split
```

---

## Calculation rules

- **Contributions = base × statutory rate** per fund. Indicative combined rates (verify the current year): pension **19.52%**, disability **8%**, sickness **2.45%**, accident **~0.67–3.33%** (payer-specific), health **9%**. Pension/disability bases are subject to the **annual limit (30× projected average wage)**.
- **Financed-by split:** pension and disability are split between insured and payer; sickness is insured-financed; accident is payer-financed — the RCA records the split and the DRA aggregates it.
- **DRA totals must reconcile to the sum of the RCA reports** for the period, per fund.
- Health contribution is computed on its own base (and is not deductible from PIT under current rules) — keep it separate from the social-insurance block.
- Amounts are in PLN grosze precision per the template; rounding follows ZUS rules.

---

## Worked example (one employee, outline)

Gross base 6,000 PLN; standard codes:

```
RCA — insured PESEL=85011512359, title code 0110:
   Pension   base 6000.00 × 19.52% = 1171.20  (insured 585.60 / payer 585.60)
   Disability base 6000.00 × 8%     =  480.00  (insured 90.00 / payer 390.00)
   Sickness  base 6000.00 × 2.45%   =  147.00  (insured)
   Accident  base 6000.00 × 1.67%   =  100.20  (payer)
   Health    base ~5177.40 × 9%     =  465.97
DRA — payer summary for the period:
   Σ social-insurance due, Σ health due, FP/FGŚP → total to pay = Σ over all RCA
```

The DRA + RCA are emitted within a KEDU XML and submitted via Płatnik/ePłatnik to ZUS.

---

## Validation checklist

- [ ] Current ZUS **KEDU/DRA/RCA template** version used (Płatnik-validated)
- [ ] Payer NIP/REGON/ID and the reporting period correct
- [ ] One **RCA per insured** with a valid PESEL and **insurance title code**; one **DRA** per payer/period
- [ ] Per-fund **base × rate** correct; pension/disability **annual base limit** respected
- [ ] **Financed-by-insured vs payer** split correct per fund
- [ ] **DRA totals reconcile** to the sum of the RCA reports per fund
- [ ] Health contribution computed on its own base and kept separate from social insurance
- [ ] Deadline for the payer category met (e.g. 15th of the following month for employers)

---

*Last updated: 2026-09-27 — ZUS contribution rates, base limits, and KEDU templates change; confirm the current DRA/RCA template version, the year's rates and annual base limit, and the payer-specific accident rate and deadline against current ZUS (bip.zus.pl) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Budowa dokumentu zbiorczego ZUS KEDU (koperta rozliczeniowa)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `eb4c488f-5292-43cb-a68c-1e0fbf8faa10`

Złóż dokumenty ubezpieczeniowe wytworzone z danych płacowych (DRA, RCA, RSA) oraz zgłoszeniowe (ZUA, ZWUA, ZZA) w jeden plik XML KEDU — nadrzędną jednostkę przekazu, którą płatnik składek wysyła przez Płatnik/ePłatnik (PUE/eZUS) do ZUS; spójny blok płatnika dla całego pliku, kolejność i numeracja dokumentów, uzgodnienie sum DRA z RCA oraz przerw RSA z podstawami RCA; uzupełnia skille build-zus-dra-rca-xml i build-zus-rsa-zua-xml (szablony zmienione w maju 2025)

**Full skill instructions — Budowa dokumentu zbiorczego ZUS KEDU (koperta rozliczeniowa):**

# Build the ZUS Settlement Envelope (KEDU XML)

## Skill: Assemble payroll documents into a consolidated ZUS KEDU submission

**Region:** Poland (Polska)
**Category:** Social security — Ubezpieczenia społeczne (ZUS)
**Does:** Takes the individual ZUS documents produced from payroll (DRA, RCA, RSA) and registration documents (ZUA, ZWUA, ZZA) and wraps them in a single **KEDU** XML — the parent submission unit (Kompleksowy Elektroniczny Dokument Ubezpieczeniowy) that employers (płatnicy składek) transmit through **Płatnik / ePłatnik (PUE/eZUS)** to ZUS.
**Spec:** ZUS **KEDU** XML wrapper / interchange document (current Płatnik version; document templates revised May 2025)

> KEDU is **not a form** but the **transport envelope**: one KEDU file carries an ordered set of insurance documents for a payer, all sharing the same payer identity. This skill focuses on the **wrapper** — how DRA/RCA/RSA and the registration documents nest inside it, the payer-block consistency, and document ordering — and defers the per-document content to `build-zus-dra-rca-xml` and `build-zus-rsa-zua-xml`. Element names follow the KEDU/Płatnik structures, not a verbatim XSD.

---

## When this applies
- Any time a płatnik składek submits insurance documents to ZUS: a monthly settlement run (DRA + RCA [+ RSA]), an ad-hoc registration batch (ZUA/ZWUA/ZZA), or a correction set — each is packaged as **one KEDU**.
- A KEDU may mix settlement and registration documents for the same payer, but the **payer block must be identical** across all contained documents.

---

## Structure (KEDU → nested documents)
```
KEDU
  Header        producer/program ID + version, creation timestamp, document count
  Płatnik       NIP, REGON, ZUS payer ID, name (one identity for the whole file)
  Documents     ordered list, each with an internal document number:
     ZUA   registration to insurance (see build-zus-rsa-zua-xml)
     ZWUA  deregistration (with cessation reason code)
     ZZA   registration to health insurance only
     DRA   settlement declaration — one per payer per period (see build-zus-dra-rca-xml)
     RCA   per-insured contribution report (rolls up into DRA)
     RSA   per-insured benefits/breaks report (reduces RCA base)
  Trailer       totals / document checksum
```

---

## Data rules
- **Single payer per KEDU** — every nested document repeats the same NIP/REGON/payer ID; mismatches are rejected by Płatnik validation.
- **Document ordering & numbering** — each document carries a sequential identifier within the file; the **DRA references the RCA/RSA set** for the same period.
- **Reconciliation** — DRA totals must equal the sum of the RCA contributions (per fund), and RSA break days must match the reduced bases on the RCA (see the linked skills).
- **Template versioning** — DRA/RCA/RSA/ZUA/ZWUA/ZZA each follow their **current ZUS template** (revised May 2025); the KEDU header declares the producing program and version, which Płatnik enforces.
- A KEDU is either **original or correction**; corrections carry the correction identifier on the affected documents.

---

## Worked example (outline)
```
KEDU (płatnik NIP 1234563218, REGON ..., 4 documents)
  doc 01  ZUA  new hire PESEL 90010112349, title 011000, from 2025-06-01
  doc 02  RCA  same insured — June contributions
  doc 03  RSA  same insured — sick-pay break 2025-06-10..16
  doc 04  DRA  payer summary June 2025 = Σ RCA
```
Emitted as one KEDU XML and submitted via Płatnik/ePłatnik (PUE/eZUS) to ZUS; the contained documents reconcile internally.

---

## Validation checklist
- [ ] Current **KEDU/Płatnik** version declared in the header; document count matches
- [ ] **One payer identity** (NIP/REGON/payer ID) repeated identically across all documents
- [ ] Documents numbered/ordered; DRA references its RCA/RSA set for the period
- [ ] **DRA totals reconcile** to Σ RCA per fund; RSA breaks reconcile to RCA bases
- [ ] Each nested document uses its **current template** (revised May 2025)
- [ ] Original vs correction set marked correctly
- [ ] Submitted via Płatnik/ePłatnik (PUE/eZUS) by the payer's deadline

---

*Last updated: 2026-09-27 — confirm the current KEDU/Płatnik schema and the DRA/RCA/RSA/ZUA/ZWUA/ZZA template versions (revised May 2025) and deadlines against current ZUS (zus.pl) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Budowa raportów ZUS ZUA/ZWUA i RSA (zgłoszenia i przerwy) w pliku KEDU XML

**Type:** Skill  
**Region:** poland  
**Skill ID:** `79e56eb2-ffcf-44b8-be78-ce171fc577b6`

Przekształć zdarzenia kadrowe i dane o przerwach w opłacaniu składek w dokumenty ZUS ZUA (zgłoszenie do ubezpieczeń), ZWUA (wyrejestrowanie) i RSA (imienny raport o wypłaconych świadczeniach i przerwach) w pliku KEDU XML — identyfikacja ubezpieczonego (PESEL), kod tytułu ubezpieczenia, kody przyczyn wyrejestrowania, kody świadczeń/przerw, uzgodnienie z raportem RCA i zarys przykładu do wysyłki przez Płatnik/ePłatnik (PUE/eZUS)

**Full skill instructions — Budowa raportów ZUS ZUA/ZWUA i RSA (zgłoszenia i przerwy) w pliku KEDU XML:**

# Build ZUS Registration & Absence Reports (ZUA/ZWUA + RSA, KEDU XML)

## Skill: Convert HR/payroll events into ZUS insurance registration and absence reports

**Region:** Poland (Polska)
**Category:** Social security / payroll — ZUS
**Does:** Takes employee start/end events and paid-absence/break data and maps them onto the ZUS **ZUA** (registration to insurance), **ZWUA** (deregistration), and **RSA** (named report of paid benefits and breaks in contributions) documents, packaged inside a **KEDU** XML for submission through **Płatnik / ePłatnik (PUE/eZUS)**.
**Spec:** ZUS **KEDU** XML wrapping ZUA / ZWUA / RSA document templates (current Płatnik version)

> These complement the monthly **DRA + RCA** settlement (see `build-zus-dra-rca-xml`): ZUA/ZWUA keep the insured register correct, and RSA reports absence periods and paid benefits that reduce the contribution base on the matching RCA. All three travel in the same KEDU file.

---

## When this applies

- **ZUA** — register a person to social and/or health insurance within **7 days** of the insurance title arising (e.g. new hire, contract start).
- **ZWUA** — deregister within **7 days** of the title ending (termination, contract end), with the cessation reason code.
- **RSA** — each settlement period, report **breaks in contributions and paid benefits** (sick pay, maternity/parental, unpaid leave, care allowance) per insured, so the base on RCA is correct.

---

## Structure (KEDU → documents)

```
KEDU (header: płatnik NIP/REGON, producer, document set)
  ZUA  registration:
     insured PESEL (or document type+number), name, DOB
     kod tytułu ubezpieczenia (insurance-title code, 6 chars)
     insurances flagged: emerytalne, rentowe, chorobowe, wypadkowe, zdrowotne
     obowiązek/zgłoszenie dates; NFZ branch; address
  ZWUA deregistration:
     insured identity + title code
     data wyrejestrowania + kod przyczyny wyrejestrowania (cessation reason)
  RSA named report (per insured per period):
     kod tytułu ubezpieczenia
     kod świadczenia/przerwy (benefit/break code, e.g. 151 sick, 311 maternity)
     okres od–do (break/benefit period within the month)
     liczba dni / kwota (days, benefit amount)
```

---

## Mapping & rules

- **Identity** — prefer **PESEL**; otherwise document type + series/number, exactly matching the ZUA used to register the person.
- **Insurance-title code (kod tytułu ubezpieczenia)** must match employment type (e.g. employment contract vs mandate) and be identical on ZUA, RCA, and RSA for the same person.
- **ZWUA reason code** must reflect the legal mode of ending (mutual agreement, employer/employee notice, expiry, death) — it drives downstream entitlements.
- **RSA break/benefit codes** (kod świadczenia/przerwy) determine whether the period reduces the contribution base and whether a benefit amount is reported; the **RSA days/periods must reconcile with the reduced base on the RCA** for the same insured and month.
- **Deadlines:** ZUA/ZWUA within 7 days of the event; RSA with the monthly settlement (KEDU) by the payer's ZUS deadline.

---

## Worked example (outline)

```
New hire 2025-06-01, employment contract:
  ZUA  PESEL=90010112349, kod tytułu=011000, insurances: E,R,C,W,Z, data 2025-06-01
Sick leave 2025-06-10..2025-06-16 (7 days), 80% sick pay:
  RSA  kod tytułu=011000, kod świadczenia/przerwy=331 (employer sick pay),
       okres 2025-06-10..2025-06-16, dni=7, kwota=…
  → RCA base for June reduced for the 7 absence days accordingly
```

Packaged in a KEDU XML and sent via Płatnik/ePłatnik (PUE/eZUS).

---

## Validation checklist

- [ ] Current **Płatnik / KEDU** template versions used; ZUA/ZWUA/RSA structures valid
- [ ] Insured **PESEL/identity** and **insurance-title code** identical across ZUA, RCA, RSA
- [ ] ZUA flags the correct insurances and **NFZ branch**; registration within 7 days
- [ ] ZWUA carries the correct **cessation reason code**; deregistration within 7 days
- [ ] RSA **benefit/break codes** and periods reconcile with the **reduced base on RCA**
- [ ] Płatnik **identification (NIP/REGON)** consistent with the DRA for the period
- [ ] Filed via Płatnik/ePłatnik (PUE/eZUS) by the applicable deadline

---

*Last updated: 2026-09-27 — ZUS document templates, insurance-title codes, and break/benefit code tables change; confirm the current Płatnik/KEDU schema versions, code tables, and deadlines against current ZUS (zus.pl) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Budowa pliku XML ZUS ZSWA (praca w szczególnych warunkach)

**Type:** Skill  
**Region:** poland  
**Skill ID:** `217e9607-3f29-4867-a93c-bdcee9e18be0`

Przekształć ewidencję pracowników wykonujących pracę w szczególnych warunkach lub o szczególnym charakterze w roczne zgłoszenie ZUS ZSWA zasilające prawo do emerytur pomostowych, zapakowane w dokument XML KEDU i składane przez Płatnik/ePłatnik (PUE/eZUS) — blok na ubezpieczonego (PESEL), okresy od–do, punkt załącznika 1 lub 2 ustawy o emeryturach pomostowych i wymiar czasu pracy, uzgodnienie z ewidencją i składką FEP; termin 31 marca

**Full skill instructions — Budowa pliku XML ZUS ZSWA (praca w szczególnych warunkach):**

# Build ZUS Hazardous-Conditions Work Report (ZUS ZSWA XML)

## Skill: Convert hazardous/special-conditions work records into the annual ZSWA report

**Region:** Poland (Polska)
**Category:** Social security — Ubezpieczenia społeczne (ZUS), bridging pensions
**Does:** Takes records of employees performing **work in special conditions or of a special character** (praca w szczególnych warunkach / o szczególnym charakterze) and assembles the **ZUS ZSWA** annual report — the document that feeds an employee's entitlement to bridging pensions (emerytury pomostowe) — packaged in a KEDU XML for submission via **Płatnik / ePłatnik (PUE/eZUS)**.
**Spec:** ZUS **ZSWA** document template (current Płatnik version)

> ZSWA reports, per qualifying insured person, the **periods of work in special conditions/of a special character** performed in the previous calendar year, classified by the statutory point of Annex 1 or 2 to the Bridging Pensions Act. It is filed by employers who keep the **ewidencja pracowników wykonujących prace w szczególnych warunkach** and pay the bridging-pension contribution (składka na FEP). Element names follow the ZSWA structures, not a verbatim XSD.

---

## When this applies
- Employers who employ workers in **special conditions or of a special character** and are therefore required to keep the special-work register and pay the **FEP** (Fundusz Emerytur Pomostowych) contribution.
- Filed **annually for the prior year**, by **31 March** of the following year (or within 7 days of an event such as the employee establishing the right to a bridging pension / the payer ceasing activity).

---

## Structure (FORM → XML)
```
KEDU
  Płatnik     NIP, REGON, ZUS payer ID, name
  ZSWA
    Header    report year, purpose (original / correction)
    Per insured (one block per qualifying person):
       identity: PESEL (or document type+number), name, DOB
       period(s) od–do of work in special conditions / special character
       point of Annex 1 (special conditions) or Annex 2 (special character)
       dimension of working time in that work (full / fraction)
```

---

## Data rules
- **One block per qualifying insured**; multiple distinct periods or annex points for the same person are listed as separate period rows.
- **Annex classification** — each period must reference the correct statutory point (Annex 1 = szczególne warunki, Annex 2 = szczególny charakter); the point drives the bridging-pension eligibility.
- **Periods must fall within the report year** and be consistent with the payer's special-work register (ewidencja).
- **Identity** — PESEL preferred; must match the person's other ZUS records (ZUA/RCA).
- **FEP contribution** for these workers is settled on the DRA/RCA; ZSWA is the **qualifying-period information**, not a contribution settlement — keep the two consistent.

---

## Worked example (outline)
```
ZSWA report year 2025, purpose = original, płatnik NIP 1234563218
Insured PESEL 80050512359 "Jan Kowalski":
   period 2025-01-01..2025-12-31, Annex 1 point 24 (work in special conditions),
   full-time dimension
```
Packaged in a KEDU XML and submitted via Płatnik/ePłatnik (PUE/eZUS); periods reconcile with the special-work register and the FEP contributions on the DRA/RCA.

---

## Validation checklist
- [ ] Current **ZSWA / Płatnik** template used; report year and purpose correct
- [ ] One block per qualifying insured; valid PESEL/identity matching other ZUS records
- [ ] Each period references the correct **Annex 1 / Annex 2 statutory point**
- [ ] Periods within the report year; consistent with the special-work register (ewidencja)
- [ ] Working-time dimension stated; FEP contributions on DRA/RCA consistent
- [ ] Filed by **31 March** (or within 7 days of the triggering event)
- [ ] Submitted via Płatnik/ePłatnik (PUE/eZUS)

---

*Last updated: 2026-09-27 — confirm the current ZSWA template, the Annex 1/2 point catalogue, and the filing deadline against current ZUS (zus.pl) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payroll & Workforce Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
