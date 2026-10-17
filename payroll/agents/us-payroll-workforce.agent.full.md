# Agent: United States Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for United States: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 12 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 12  
**Agent ID:** `0135fb4b-6d41-5485-b385-04913962109a`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Form 5500 / 5500-SF E-File (EFAST2 XML); Build Form 8955-SSA (Separated Participants); Build IRS Form 940 E-File (94x MeF XML); Build IRS Form 941 E-File (94x MeF XML); Build IRS Form 943/944/945 E-File (94x MeF XML); Build the EEO-1 Component 1 Data File; Build the OSHA ITA Injury Submission (300A/300/301); Build State SUI/SUTA Wage File (ICESA Fixed-Width); Build SSA W-2 EFW2 File (Publication 42-007); Build SSA W-2c Correction File (EFW2C); Build a Certified Payroll Report (WH-347); File New-Hire Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Form 5500 / 5500-SF E-File (EFAST2 XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `b034364d-1480-4ff1-8a5a-deaf87046256`

Convert employee-benefit-plan data into a Form 5500 / 5500-SF EFAST2 filing — plan and sponsor identity, participant counts and the financial schedules — for EFAST2 submission

**Full skill instructions — Build Form 5500 / 5500-SF E-File (EFAST2 XML):**

# Build Form 5500 / 5500-SF E-File (EFAST2 XML)

## Skill: Convert plan data into a Form 5500 EFAST2 filing dataset

**Region:** United States
**Category:** Employee Benefits — Form 5500 / 5500-SF (DOL/IRS/PBGC, EFAST2)
**Does:** Takes an employee benefit plan's identification, participant counts and financial data and produces the **Form 5500** (or **5500-SF** for small plans) filing dataset — plan and sponsor identity, participant counts, and the financial schedules — ready to submit through **EFAST2**.
**Standard:** DOL/IRS/PBGC Form 5500 series, filed electronically via EFAST2

> The AI assembles the filing from your plan data; it does **not** submit (EFAST2 requires registered credentials and electronic signature). Form 5500 is due by the **last day of the 7th month** after the plan year-end (July 31 for a calendar-year plan), with an extension via Form 5558. Large plans require an Independent Qualified Public Accountant audit and Schedule H; small plans may use 5500-SF. Validate against the EFAST2 schema before submission.

---

## When this applies

- A plan administrator/sponsor filing the annual return/report for a pension or welfare benefit plan (e.g. a 401(k)).
- Use it to build the form identity, participant counts, and financial schedule figures, and to pick the right form (5500 vs 5500-SF).
- Not for the participant-level payroll deferral file.

---

## Conversion procedure

1. **Read the source.** Accept plan and sponsor identity, participant counts, and the trust financial statements (CSV/JSON/PDF text). Identify the plan year, EIN and 3-digit plan number (PN).
2. **Determine the form** — small plan (generally < 100 participants) eligible for 5500-SF; otherwise 5500 with the appropriate schedules.
3. **Populate plan/sponsor identity** — name, EIN, PN, plan characteristics codes.
4. **Populate participant counts** — beginning/end of year, active/retired/separated.
5. **Populate financials** — beginning/end-of-year assets, contributions, benefits paid, and the net change.
6. **Emit** the EFAST2 filing dataset (and well-formed XML).
7. **Validate** with the checklist — assets roll forward consistently.

---

## Source → Form 5500 field map

| From the source | → Form 5500 element |
|---|---|
| Sponsor name + EIN | `Filer/SponsorName`, `EIN` |
| Plan number (3-digit) | `PlanNumber` (PN) |
| Plan year | `PlanYearBeginDate`/`EndDate` |
| Participants (BOY/EOY) | `TotalParticipantsBOY`/`EOY` |
| Plan characteristics | `PlanCharacteristicsCodes` |
| Assets (BOY/EOY) | `TotalAssetsBOY`/`EOY` |
| Contributions / benefits paid | `Contributions`, `BenefitsPaid` |

---

## Worked example (end-to-end)

### Input — plan data

```
Sponsor: ACME Inc, EIN 12-3456789, Plan #001 (401(k)), plan year 2025
Participants: BOY 80, EOY 85 (small plan → 5500-SF)
Assets: BOY 5,000,000; contributions 600,000; benefits paid 250,000; earnings 350,000
```

### After computation (intermediate)

```json
{
  "form": "5500-SF",
  "filer": { "sponsorName": "ACME Inc", "ein": "123456789", "planNumber": "001" },
  "planYear": { "begin": "2025-01-01", "end": "2025-12-31" },
  "participants": { "boy": 80, "eoy": 85 },
  "financials": {
    "assetsBOY": 5000000.00,
    "contributions": 600000.00,
    "earnings": 350000.00,
    "benefitsPaid": 250000.00,
    "assetsEOY": 5700000.00
  }
}
```

### Output — Form 5500-SF EFAST2 XML

```xml
<Form5500SF xmlns="http://www.irs.gov/efile">
  <FilerInformation>
    <SponsorName>ACME Inc</SponsorName>
    <EIN>123456789</EIN>
    <PlanNumber>001</PlanNumber>
  </FilerInformation>
  <PlanYearBeginDate>2025-01-01</PlanYearBeginDate>
  <PlanYearEndDate>2025-12-31</PlanYearEndDate>
  <TotalParticipantsBOYCnt>80</TotalParticipantsBOYCnt>
  <TotalParticipantsEOYCnt>85</TotalParticipantsEOYCnt>
  <TotalPlanAssetsBOYAmt>5000000</TotalPlanAssetsBOYAmt>
  <TotalPlanAssetsEOYAmt>5700000</TotalPlanAssetsEOYAmt>
  <TotalContributionsAmt>600000</TotalContributionsAmt>
  <BenefitsPaidAmt>250000</BenefitsPaidAmt>
</Form5500SF>
```

*Normalisation notes:* small plan (80 participants at the beginning of the plan year < 100) → **5500-SF**; assets roll forward: 5,000,000 + 600,000 + 350,000 − 250,000 = **5,700,000**; EIN is 9 digits, PN is the 3-digit plan number.

---

## Document structure

```
Form 5500 / 5500-SF
├── FilerInformation (SponsorName, EIN, PlanNumber)
├── PlanYearBeginDate / EndDate
├── Participant counts (BOY / EOY)
├── Plan characteristics codes
└── Financials (assets BOY/EOY, contributions, earnings, benefits paid)
    └── (large plans: Schedule H + IQPA audit; Schedule SB/MB for DB plans)
```

---

## Code tables

### Form selection

| Form | Use |
|---|---|
| `5500-SF` | Small plans (generally < 100 participants), eligible |
| `5500` | Large plans / those requiring schedules |
| `5500-EZ` | One-participant (owners) plans |

---

## Calculation rules

- **Assets EOY** = assets BOY + contributions + earnings − benefits paid − expenses.
- **Form selection** keys off the participant count at the start of the plan year (the 80/120 participant rule for small-plan eligibility).
- Participant counts and financials must be internally consistent (the roll-forward must tie).
- Recompute every figure; never copy a printed asset total.

---

## Validation checklist

- [ ] Sponsor EIN (9 digits) and 3-digit plan number present
- [ ] Plan year dates correct
- [ ] Correct form selected (5500 / 5500-SF / 5500-EZ) for the participant count
- [ ] Participant counts (BOY/EOY) populated
- [ ] Asset roll-forward ties (BOY + contributions + earnings − benefits − expenses = EOY)
- [ ] Large plan: Schedule H and IQPA audit attached
- [ ] XML well-formed and validated against the EFAST2 schema before submission

*Last updated: 2026-09-27 — verify the Form 5500 series schema, small-plan thresholds and schedule requirements against efast.dol.gov before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Form 8955-SSA (Separated Participants)

**Type:** Skill  
**Region:** us  
**Skill ID:** `3dd7e015-e3b3-46b6-9313-25bde95eded0`

Convert a retirement-plan census into the Form 8955-SSA dataset — code A additions, code D deletions for paid-out participants and recomputed vested benefits — filed with the 5500

**Full skill instructions — Build Form 8955-SSA (Separated Participants):**

# Build Form 8955-SSA (Separated Participants with Deferred Benefits)

## Skill: Convert plan census data into a Form 8955-SSA filing dataset

**Region:** United States
**Category:** Employee Benefits — Form 8955-SSA (IRS/SSA registration of separated participants)
**Does:** Takes the retirement-plan census (separated participants with vested, undistributed benefits; prior-year reported participants who were paid out) and produces the **Form 8955-SSA** filing dataset — plan/ sponsor identity plus Part III participant entries with the right entry codes and vested-benefit amounts — for e-filing (FIRE-format transmitter file or the current IRS channel).
**Standard:** IRS Form 8955-SSA and current e-file specifications (Publication 4810 layout)

> The AI builds the dataset; filing is by the plan administrator via an approved transmitter. Due with the 5500: the **last day of the 7th month** after plan year end (+ 2½ months on Form 5558 extension). The form registers deferred vested benefits with **SSA** — participants see them decades later on their Social Security statements — so stale entries matter in both directions: report new separations with code **A**, and **remove (code D)** everyone previously reported who was since paid out, or retirees get phantom-benefit letters.

---

## When this applies

- Every ERISA plan with participants who separated in the reporting window and still have vested, undistributed benefits (report no later than the year **after** the separation year's 5500 filing).
- Cleaning up prior reports: paid-out/transferred participants (code D), changed benefit info (code B), transfers between plans (code C).
- Pairs with the Form 5500 skill: same census, same deadline; participant counts should reconcile.

---

## Conversion procedure

1. **Read the source.** Accept the census extract (CSV/JSON): SSN, name, separation date, vesting %, benefit form, vested accrued benefit (DB: annuity amount; DC: account balance), distribution date/amount if any, and the prior 8955-SSA entries. Ask for the plan number (3-digit PN) and sponsor EIN if missing.
2. **Select code A entries** — separated in the reporting window, vested benefit not fully distributed by the filing cut-off.
3. **Select code D entries** — previously reported participants who since took a full distribution (or were transferred out / died with benefits settled).
4. **Select code B / C entries** — previously reported with corrected benefit data (B) or moved to another plan (C — include the new plan's EIN/PN).
5. **Encode the benefit** — annuity type and payment frequency codes (DB) or the defined-contribution total-account code with the balance (DC).
6. **Recompute** the participant counts per code and the Part III line count.
7. **Emit the dataset** (form-line layout + e-file record values) and run the checklist.

---

## Source → Form 8955-SSA field map

| From the source | → 8955-SSA field |
|---|---|
| Sponsor EIN / plan number / plan name | Part I–II (`sponsorEIN`, `planNumber`, `planName`) |
| Plan year | Part I (`planYearBegin`, `planYearEnd`) |
| Participant SSN / name | Part III columns (a)–(c) |
| Entry code A/B/C/D | column (a) `entryCode` |
| Annuity type / payment frequency | columns (d)(e) codes |
| Vested benefit amount | column (g) (DB annuity or DC account balance) |
| Transfer plan EIN/PN (code C) | columns (h)(i) |
| — recomputed — | Part III counts per code, total entries |

---

## Worked example (end-to-end)

### Input — census extract (CSV)

```csv
ssn,name,separated,vested_pct,plan_type,vested_amount,distributed,prior_reported
987-65-4321,PUBLIC JANE,2025-04-30,100,DC,48250.00,,no
123-45-6789,DOE JOHN,2023-08-15,100,DC,15900.00,2025-10-01 full,yes
```

### Output — Form 8955-SSA dataset

```json
{
  "plan": { "sponsorEIN": "123456789", "planNumber": "001", "planName": "Example Retail Group 401(k) Plan", "planYearBegin": "2025-01-01", "planYearEnd": "2025-12-31" },
  "entries": [
    {
      "entryCode": "A",
      "ssn": "987654321",
      "name": "PUBLIC JANE",
      "annuityTypeCode": "A",
      "paymentFrequencyCode": "A",
      "vestedBenefit": 48250.00,
      "basis": "separated 2025-04-30, 100% vested DC balance undistributed"
    },
    {
      "entryCode": "D",
      "ssn": "123456789",
      "name": "DOE JOHN",
      "basis": "previously reported; full distribution 2025-10-01 — remove from SSA records"
    }
  ],
  "counts": { "codeA": 1, "codeB": 0, "codeC": 0, "codeD": 1, "totalEntries": 2 },
  "deadline": { "due": "2026-07-31", "extension": "2026-10-15 with Form 5558" }
}
```

*Normalisation notes:* SSNs unhyphenated; code **A** for the 2025 separation still holding a $48,250 balance; code **D** removes the 2023 separation that was fully paid in 2025; DC plans use annuity type `A` (single sum / total balance) with frequency `A` per the current instructions — verify the code pairing for the plan's benefit forms; due date = 7 months after 2025-12-31 year end → **2026-07-31**.

---

## Dataset structure

```
Form 8955-SSA
├── Part I–II  Plan year, sponsor (EIN), administrator, plan (name, PN)
└── Part III   Participant entries[]
    ├── (a) entry code A/B/C/D
    ├── (b)(c) SSN + name
    ├── (d)(e) annuity type + payment frequency codes
    ├── (g) vested benefit amount
    └── (h)(i) transferee plan EIN/PN (code C only)
```

---

## Code tables

### Entry codes

| Code | Meaning |
|---|---|
| `A` | New — separated with deferred vested benefit |
| `B` | Modify previously reported benefit information |
| `C` | Transferred to another plan (give new EIN/PN) |
| `D` | Delete — previously reported, benefit since paid/settled |

### Annuity type (column d, selection)

| Code | Type |
|---|---|
| `A` | Single sum |
| `B` | Annuity payable over fixed years |
| `C` | Life annuity |
| `D` | Life annuity with period certain |
| `M` | Defined-contribution total account balance (per current instructions pairing) |

### Payment frequency (column e, selection)

| Code | Frequency |
|---|---|
| `A` | Lump sum |
| `B` | Annually |
| `C` | Semiannually |
| `D` | Quarterly |
| `E` | Monthly |

---

## Calculation rules

- **Report-by year**: a participant separating in plan year Y appears no later than the return for year **Y+1**; earlier is fine and preferred.
- **Code D hygiene**: every prior A/B entry with a full distribution before this plan-year end must be deleted this cycle.
- **Vested benefit** = account balance × vesting % (DC) or the accrued deferred annuity (DB); recompute the vesting math, don't copy.
- Counts per code and the total must equal the entry list; the 5500 participant reconciliation (separated w/ vested benefits) should tie.

---

## Validation checklist

- [ ] Every window separation with undistributed vested benefit carried as code A
- [ ] Every previously reported, now paid-out participant carried as code D
- [ ] Vested amounts recomputed (balance × vesting % / accrued benefit)
- [ ] Annuity type and frequency codes consistent with the plan's benefit forms
- [ ] Sponsor EIN + 3-digit plan number on every record; SSNs valid format
- [ ] Deadline (7th month after PYE; 5558 extension) stated; e-filed via an approved transmitter
- [ ] Counts reconcile to the Form 5500 census

*Last updated: 2026-07-04 — verify the current 8955-SSA instructions, the e-file channel (FIRE retirement/IRIS migration status) and code pairings before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build IRS Form 940 E-File (94x MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f2e058b9-ba2a-41a0-8d4c-5530a048cc12`

Convert annual FUTA wage data into a Form 940 (Employer's Annual Federal Unemployment Tax Return) 94x MeF XML — $7,000 wage base, 6.0% rate with 5.4% credit (net 0.6%), Schedule A multi-state and credit-reduction states, deposit threshold, deadlines, and a worked example

**Full skill instructions — Build IRS Form 940 E-File (94x MeF XML):**

# Build IRS Form 940 E-File (94x MeF XML)

## Skill: Convert annual FUTA wage data into a Form 940 MeF XML return

**Region:** United States
**Category:** Employment Tax
**Does:** Takes a calendar year's payroll and unemployment-tax data and maps it onto the IRS 94x Modernized e-File (MeF) XML schema for Form 940, *Employer's Annual Federal Unemployment (FUTA) Tax Return*, including Schedule A for multi-state employers and credit-reduction states.
**System:** IRS 94x MeF (Modernized e-File)

> Form 940 is **annual**, in the same 94x MeF family as 941/943/944/945. The **list of credit-reduction states changes every year** and directly affects the tax — always pull the current-year Schedule A. Element names below track Form 940 line numbers, not verbatim XSD names; map onto the current-year schema.

---

## Filing route for a small business

The AI builds the return data; it does **not** transmit it. MeF accepts a 94x return only from a transmitter with an IRS EFIN/ETIN, so a business without its own e-file setup has these routes:

1. **An authorized IRS e-file provider** (a payroll service, payroll or tax software, or a preparer) transmits the return. The output of this skill is the line-by-line figures and the XML dataset to enter or hand over.
2. **A paid preparer or reporting agent** files on the business's behalf, with the authorization the form instructions require.
3. **Paper Form 940**, completed from the same line figures and mailed to the address in the current Form 940 instructions.

Whichever route is used, the figures are the same, and they are the employer's responsibility: check them against the payroll register before anything is filed. Tax **deposits are separate from the return**: most employers deposit through EFTPS on their deposit schedule rather than paying with the return.

---

## When e-filing applies

- Form 940 covers the **calendar year**; due **January 31** (rolls to next business day on weekend/holiday). If all FUTA tax was deposited on time, the deadline extends to **February 10**.
- An employer owes FUTA if it paid **$1,500+** in wages in any calendar quarter, **or** had an employee for some part of a day in any 20+ weeks. (Household/agricultural employers have separate tests.)
- Same MeF signature mechanics as the rest of the 94x family (94x PIN / Form 8453-EMP).

---

## Input data required

| Group | Fields |
|---|---|
| Filer | EIN, name, address, tax year; single-state vs. multi-state flag |
| Wages | total payments to all employees (Line 3) |
| Exempt | payments exempt from FUTA by type — fringe, group-term life, retirement, dependent care, other (Line 4 + codes 4a–4e) |
| Over-$7,000 | wages paid to each employee **over the $7,000 FUTA wage base** (Line 5) |
| Schedule A | per-state taxable wages + any credit-reduction state(s) and rate(s) |
| Deposits | FUTA deposited during the year (Line 13) |

---

## Line structure (Form 940 → XML)

```
Line 3   Total payments to all employees
Line 4   Payments exempt from FUTA  (+ 4a–4e reason checkboxes)
Line 5   Payments to each employee over $7,000
Line 6   Subtotal (4 + 5)
Line 7   Total taxable FUTA wages (3 − 6)
Line 8   FUTA tax before adjustments = Line 7 × 0.006
Line 9   Adjustment — all wages excluded from state UI (× 0.054)
Line 10  Adjustment — partial / late state UI (worksheet)
Line 11  Credit-reduction amount (from Schedule A)
Line 12  Total FUTA tax after adjustments
Line 13  FUTA tax deposited for the year
Line 14  Balance due  (12 > 13; pay if > $500)
Line 15  Overpayment  (13 > 12)
Line 16  Quarterly FUTA liability (16a–16d) — required if Line 12 > $500
```

---

## Calculation rules

- **FUTA base rate is 6.0%** on the first **$7,000** of each employee's annual wages. Employers who paid state unemployment tax on time get a credit of up to **5.4%**, giving a **net 0.6%** (Line 8 uses 0.006).
- **Credit-reduction states:** when a state has an unpaid federal UI loan, employers there lose part of the 5.4% credit. Schedule A computes the extra tax per affected state at the published reduction rate; the total flows to **Line 11**.
- **Deposit rule:** deposit FUTA when accumulated liability exceeds **$500** in a quarter; otherwise carry forward. If Line 12 > $500, Line 16 quarterly breakdown is required and must sum to Line 12.
- Money is dollars-and-cents decimal amounts.

---

## Worked example (single-state, no credit reduction)

5 employees, total wages $200,000, each earned over $7,000; state UI paid timely; no credit-reduction state:

```
Line 3   200000.00
Line 5   165000.00   (wages over $7,000 per employee)
Line 6   165000.00
Line 7    35000.00   (= 5 × $7,000 taxable base)
Line 8      210.00   (35000 × 0.006)
Line 12     210.00
Line 13     210.00
Line 15       0.00
```

Because Line 12 ($210) ≤ $500, no quarterly Line 16 breakdown is required and the remaining tax could have been paid with the return. The figures are emitted as the IRS940 element set within the 94x MeF ReturnData (with Schedule A only if multi-state/credit-reduction).

---

## Validation checklist

- [ ] Tax year correct; current-year 94x MeF + Schedule A used (credit-reduction list verified)
- [ ] Line 7 = Line 3 − Line 6; only first $7,000 per employee counted in Line 5
- [ ] Line 8 = Line 7 × 0.006 (full credit) — adjust via Lines 9–10 if state UI not fully/timely paid
- [ ] Schedule A completed for **every** state with employees; credit-reduction amounts on Line 11
- [ ] Line 12 = 8 + 9 + 10 + 11; deposits (13) reconcile to balance/overpayment
- [ ] Line 16 quarterly liabilities sum to Line 12 when Line 12 > $500
- [ ] Signature (94x PIN / 8453-EMP) and approved MeF channel; deadline Jan 31 / Feb 10
- [ ] Multi-state and single-state flags set consistently with Schedule A

---

*Last updated: 2026-10-17 — added the filing routes for businesses without their own e-file setup. The FUTA credit-reduction state list and Schedule A change yearly; confirm element names, the current credit-reduction states/rates, deposit threshold, and deadlines against current IRS 94x MeF / Form 940 instructions before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build IRS Form 941 E-File (94x MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `092cd98d-20fe-49ff-9385-6962990075d6`

Convert a quarter's payroll figures into a Form 941 (Employer's Quarterly Federal Tax Return) 94x MeF XML — line mapping, Social Security 12.4% / Medicare 2.9% / Additional Medicare 0.9%, deposit reconciliation, Schedule B vs Line 16, signature options, deadlines, and a worked example

**Full skill instructions — Build IRS Form 941 E-File (94x MeF XML):**

# Build IRS Form 941 E-File (94x MeF XML)

## Skill: Convert quarterly payroll figures into a Form 941 MeF XML return

**Region:** United States
**Category:** Employment Tax
**Does:** Takes a quarter's payroll totals and maps them onto the IRS 94x Modernized e-File (MeF) XML schema for Form 941, *Employer's Quarterly Federal Tax Return* — the return employers use to report withheld income tax and both halves of Social Security and Medicare tax.
**System:** IRS 94x MeF (Modernized e-File)

> The 94x MeF XML schemas are **tax-year/quarter-specific** and distributed through the IRS e-Services / MeF package (Pub. 4164 + the 94x schema set). Element names below are representative of the line structure on Form 941, not the verbatim XSD element names — always map onto the **current** TY schema. Transmission requires an IRS **EFIN/ETIN** and (for self-transmitting) MeF A2A credentials; most filers go through an approved 94x MeF provider.

---

## Filing route for a small business

The AI builds the return data; it does **not** transmit it. MeF accepts a 94x return only from a transmitter with an IRS EFIN/ETIN, so a business without its own e-file setup has these routes:

1. **An authorized IRS e-file provider** (a payroll service, payroll or tax software, or a preparer) transmits the return. The output of this skill is the line-by-line figures and the XML dataset to enter or hand over.
2. **A paid preparer or reporting agent** files on the business's behalf, with the authorization the form instructions require.
3. **Paper Form 941**, completed from the same line figures and mailed to the address in the current Form 941 instructions.

Whichever route is used, the figures are the same, and they are the employer's responsibility: check them against the payroll register before anything is filed. Tax **deposits are separate from the return**: most employers deposit through EFTPS on their deposit schedule rather than paying with the return.

---

## When e-filing applies

- Form 941 is filed **quarterly** (periods ending Mar 31, Jun 30, Sep 30, Dec 31); due the **last day of the month following** the quarter (e.g. Q1 → April 30), rolling to the next business day on a weekend/holiday.
- Small employers approved for the annual **Form 944** file that instead; agricultural employers file **Form 943**; backup/withholding-only filers use **Form 945** (same 94x MeF family).
- A valid MeF return is the XML payload plus the **94x PIN / Form 8453-EMP** signature mechanism and (if a paid preparer/reporting agent) the appropriate authorization.

---

## Input data required

| Group | Fields |
|---|---|
| Filer | EIN, business name, address, quarter, tax year |
| Wages & withholding | total wages/tips/comp (Line 2), federal income tax withheld (Line 3) |
| Social Security | taxable SS wages (5a) and tips (5b), SS tax = base × 12.4% |
| Medicare | taxable Medicare wages & tips (5c) × 2.9%; Additional Medicare (5d) wages × 0.9% |
| Adjustments | fractions of cents, sick pay, tips & group-term life (Lines 7–9) |
| Credits | qualified small-business payroll R&D credit (Line 11), Form 8974 |
| Deposits | total deposits for the quarter (Line 13) |
| Schedule B | per-day liability for **semiweekly** depositors (or Line 16 monthly breakdown) |

---

## Line structure (Form 941 → XML)

```
Line 1   Number of employees
Line 2   Wages, tips, and other compensation
Line 3   Federal income tax withheld
Line 5a  Taxable Social Security wages      × 0.124  → 5a col 2
Line 5b  Taxable Social Security tips       × 0.124
Line 5c  Taxable Medicare wages & tips      × 0.029
Line 5d  Wages subject to Additional Medicare × 0.009
Line 5e  Total Social Security + Medicare taxes (sum of 5a–5d col 2)
Line 6   Total taxes before adjustments (3 + 5e + 5f)
Line 7–9 Adjustments (fractions of cents, sick pay, tips/GTL)
Line 10  Total taxes after adjustments
Line 11  Nonrefundable credits (Form 8974)
Line 12  Total taxes after credits
Line 13  Total deposits
Line 14  Balance due   (12 > 13)
Line 15  Overpayment   (13 > 12)  → apply to next return / refund
Line 16  Monthly depositor liability  OR  Schedule B (semiweekly)
```

---

## Calculation rules

- **Social Security** applies up to the annual wage base (per employee, calendar year — verify the current-year base). Combined employee+employer rate is **12.4%**.
- **Medicare** is **2.9%** combined on all Medicare wages; **Additional Medicare 0.9%** applies to employee wages over $200,000 (employee-only — no employer match).
- **Line 12 must reconcile to your deposits**: Total tax after credits (12) vs. total deposits (13) yields balance due or overpayment.
- **Schedule B (liability)** total must equal Line 12 for semiweekly depositors; monthly depositors fill Line 16 month-1/2/3 totalling Line 12.
- Money is dollars-and-cents; the schema carries decimal amounts (no `$`/commas).

---

## Worked example (Q1, one employer)

Total wages $300,000; federal income tax withheld $45,000; all wages under the SS base and under $200k/employee:

```
Line 2   300000.00
Line 3    45000.00
Line 5a  300000.00 × 0.124 = 37200.00
Line 5c  300000.00 × 0.029 =  8700.00
Line 5e   45900.00
Line 6    90900.00   (= 45000 + 45900)
Line 10   90900.00
Line 12   90900.00
Line 13   90900.00   (deposited timely)
Line 15        0.00  (balanced)
Line 16   Monthly: M1 30300 + M2 30300 + M3 30300 = 90900.00
```

The figures are then emitted as the Form 941 element set inside the 94x MeF return (ReturnHeader with filer EIN/quarter + ReturnData with the IRS941 schema), wrapped for MeF transmission.

---

## Validation checklist

- [ ] Correct **quarter and tax year** set; current-year 94x MeF schema used
- [ ] Filer EIN and name match IRS records (name-control)
- [ ] SS tax = taxable SS wages × 12.4%; Medicare = wages × 2.9%; Add'l Medicare 0.9% over $200k
- [ ] Line 6 = Line 3 + Line 5e (+ 5f); Line 12 = 10 − 11
- [ ] Deposits (Line 13) reconcile to balance due / overpayment (14/15)
- [ ] Schedule B total = Line 12 (semiweekly) **or** Line 16 month totals = Line 12 (monthly)
- [ ] Signature: 94x Online PIN or Form 8453-EMP attached
- [ ] Transmitted via approved 94x MeF channel before the quarter's due date

---

*Last updated: 2026-10-17 — added the filing routes for businesses without their own e-file setup. 94x MeF schemas and the Social Security wage base change yearly; confirm element names, the current-year SS wage base, deposit schedule, signature options, and deadlines against current IRS 94x MeF / Pub. 4164 guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build IRS Form 943/944/945 E-File (94x MeF XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `5c2168d5-478c-469d-8a0d-bf3467dbc644`

Convert annual payroll or nonpayroll-withholding figures into a Form 943 (agricultural), 944 (small-employer annual), or 945 (nonpayroll/backup withholding) 94x MeF XML — form selection, SS/Medicare for 943/944, income-tax + backup withholding for 945, deposit reconciliation, 943-A/945-A liability schedules, deadlines, and a worked 945 example

**Full skill instructions — Build IRS Form 943/944/945 E-File (94x MeF XML):**

# Build IRS Form 943/944/945 E-File (94x MeF XML)

## Skill: Convert annual payroll/withholding figures into a 943, 944, or 945 MeF XML return

**Region:** United States
**Category:** Employment Tax
**Does:** Takes a year's payroll or nonpayroll-withholding totals and maps them onto the IRS 94x Modernized e-File (MeF) XML schema for the **annual** employment-tax returns — **Form 943** (agricultural employees), **Form 944** (small employers), and **Form 945** (withheld federal income tax on nonpayroll payments).
**System:** IRS 94x MeF (Modernized e-File)

> These three share the 94x MeF family with Forms 941/940 (same envelope, signature, and transmission mechanics) but are **filed annually**. Each is a distinct form with its own schema — pick the right one for the payment type. Element names below follow each form's line structure, not verbatim XSDs; map onto the **current** tax-year schema.

---

## Which form

| Form | Who files | Reports |
|---|---|---|
| **943** | Employers of **agricultural** (farm) workers | Annual farm-worker wages, FIT withheld, Social Security & Medicare |
| **944** | Very small employers **the IRS has notified** (annual employment-tax liability ≤ $1,000) | The same items as 941 but **once a year instead of quarterly** |
| **945** | Anyone who withholds FIT from **nonpayroll** payments | Backup withholding + FIT withheld on pensions, annuities, IRAs, gambling winnings, etc. |

All three are **annual**, due **January 31** (extends to **February 10** if all tax was deposited on time), rolling to the next business day on a weekend/holiday. You file 944 **only if** the IRS told you to; otherwise file 941. Don't mix payroll and nonpayroll withholding — payroll FIT goes on 941/943/944, nonpayroll FIT goes on **945**.

---

## Input data required

| Group | 943 | 944 | 945 |
|---|---|---|---|
| Filer | EIN, name, address, tax year | same | same |
| Wages / payments | farm wages | total wages/tips | nonpayroll payments subject to withholding |
| Federal income tax withheld | ✔ | ✔ | ✔ (incl. **backup withholding** line) |
| Social Security (12.4%) & Medicare (2.9%) + Add'l Medicare (0.9%) | ✔ | ✔ | **n/a** (945 is income-tax withholding only) |
| Total taxes / deposits / balance or overpayment | ✔ | ✔ | ✔ |
| Liability detail | Line for monthly liability or **Form 943-A** (semiweekly) | Line 13 monthly **or** Form 945-A | **Form 945-A** (semiweekly) or monthly line |

---

## Line structure (shared shape)

```
Wages / payments subject to withholding
Federal income tax withheld          (945: + backup withholding)
Taxable SS wages × 0.124             (943/944 only)
Taxable Medicare wages × 0.029       (943/944 only)
Additional Medicare wages × 0.009    (943/944 only)
Total taxes
Total deposits for the year
Balance due  /  Overpayment
Monthly liability OR semiweekly schedule (943-A / 945-A)
```

---

## Calculation rules

- **943/944:** Social Security 12.4% (up to the annual wage base), Medicare 2.9% on all Medicare wages, Additional Medicare 0.9% on wages over $200,000 (employee-only). Same math as Form 941, summed for the **full year**.
- **945:** **no** SS/Medicare — it reports only **federal income tax withheld** from nonpayroll payments plus **backup withholding** (the 24% withheld when a payee fails TIN/B-notice rules).
- **Total tax must reconcile to deposits:** total tax vs. total deposits → balance due or overpayment.
- **Liability schedule:** semiweekly depositors attach **Form 943-A** (for 943) or **Form 945-A** (for 944/945); the schedule total must equal the return's total tax. Monthly depositors use the month-by-month line.
- Money is dollars-and-cents decimal amounts.

---

## Worked example (Form 945, nonpayroll)

Pension administrator withheld $30,000 FIT on distributions and $5,000 backup withholding:

```
Line 1  Federal income tax withheld            30000.00
Line 2  Backup withholding                      5000.00
Line 3  Total taxes                            35000.00
Line 4  Total deposits                         35000.00
Line 5  Balance due                                0.00
Monthly liability (or 945-A) sums to          35000.00
```

The figures are emitted as the IRS945 (or IRS943 / IRS944) element set inside the 94x MeF ReturnData, with the ReturnHeader carrying the EIN/tax-year and the 94x PIN / 8453-EMP signature, wrapped for MeF transmission.

---

## Validation checklist

- [ ] **Correct form** selected (943 ag / 944 IRS-notified small employer / 945 nonpayroll); not mixing payroll & nonpayroll withholding
- [ ] Tax year correct; current-year 94x MeF schema used; filer EIN + name-control match
- [ ] 943/944: SS 12.4% (up to wage base), Medicare 2.9%, Add'l Medicare 0.9% over $200k computed for the year
- [ ] 945: FIT withheld + **backup withholding** lines only (no SS/Medicare)
- [ ] Total tax = sum of components; deposits reconcile to balance due / overpayment
- [ ] Liability schedule (943-A / 945-A) or monthly line totals = total tax
- [ ] Signature (94x PIN / Form 8453-EMP); transmitted via approved MeF channel
- [ ] Deadline Jan 31 / Feb 10 (timely deposits) met

---

*Last updated: 2026-09-27 — 94x MeF schemas and the Social Security wage base change yearly; confirm element names, the current SS wage base, the 944 IRS-notification requirement, deposit schedules, signature options, and deadlines against current IRS 94x MeF / Pub. 4164 guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build the EEO-1 Component 1 Data File

**Type:** Skill  
**Region:** us  
**Skill ID:** `0c025b6a-21a1-4695-b80f-5e1c0974c0c0`

Convert an HR census into the EEOC EEO-1 Component 1 upload — establishment x job category x sex x race/ethnicity counts from the Q4 snapshot, with recomputed control totals

**Full skill instructions — Build the EEO-1 Component 1 Data File:**

# Build the EEO-1 Component 1 Data File

## Skill: Convert an HR census into the EEOC EEO-1 Component 1 upload file

**Region:** United States
**Category:** Payroll & Workforce — EEO-1 Component 1 (EEOC Online Filing System)
**Does:** Takes an HR system census (employees with job classification, sex, race/ethnicity, establishment) and produces the **EEO-1 Component 1 data-file upload** — one row per establishment × job category × sex × race/ethnicity with headcounts, plus the company/establishment header data — matching the EEOC's published data-file specification.
**Standard:** EEOC EEO-1 Component 1 data-file specification (CSV upload, annual collection)

> The AI aggregates and formats; certification happens in the EEOC Online Filing System (OFS). EEO-1 is required from private employers with **100+ employees** (federal contractors: **50+**). Counts come from a **workforce snapshot pay period** the employer selects from Q4 (Oct 1–Dec 31). Race/ethnicity uses the EEO-1 categories from **employee self-identification** — never infer or reassign anyone; missing self-ID follows the EEOC's rules for employer-record fallback, and the AI must ask rather than guess.

---

## When this applies

- The annual EEO-1 Component 1 collection for a multi-establishment or single-establishment filer.
- Building the bulk **data-file upload** instead of keying each establishment report by hand.
- Not for EEO-3/4/5 (unions, state/local government, schools) or VETS-4212.

---

## Conversion procedure

1. **Read the source.** Accept the HR census (CSV/JSON): employee → establishment, EEO job category (1.1/1.2, 2–9), sex (as collected per current EEOC instructions), race/ethnicity self-ID, plus the company/establishment registry (unit name, address, NAICS, headquarters flag).
2. **Fix the snapshot** — filter to employees active in the user's chosen Q4 workforce-snapshot pay period; ask which period if not stated.
3. **Map categories** — job titles → the ten EEO-1 job categories (via the census's existing coding; flag unmapped titles), race/ethnicity self-ID → the seven EEO-1 groups (Hispanic/Latino first — it overrides race per the form's rules).
4. **Aggregate** — count employees per establishment × job category × sex × race/ethnicity cell.
5. **Build establishment records** — type (headquarters / establishment), address, NAICS; every company employee must land in exactly one establishment.
6. **Recompute controls** — establishment totals and the company grand total must equal the snapshot census count.
7. **Emit the CSV** per the current EEOC data-file layout and run the checklist.

---

## Source → EEO-1 field map

| From the source | → data-file field |
|---|---|
| Company EIN / name / HQ address | company header record |
| Establishment unit / address / NAICS | `unit_name`, `address`, `naics` |
| Job title → EEO category | `job_category` (1.1–9) |
| Sex (self-ID) | `sex` column key |
| Race/ethnicity (self-ID) | race/ethnicity column key |
| Snapshot headcount | `count` per cell |
| — recomputed — | establishment + company totals |

---

## Worked example (end-to-end)

### Input — HR census extract

```
Snapshot pay period 2026-11-01..14. Example Retail Group LLC (EIN 12-3456789).
HQ "Springfield Support Center" (NAICS 455110), Store 22 (NAICS 455110).
HQ: 2 executives (1 M White, 1 F Hispanic), 8 professionals
(3 M White, 2 F Black or African American, 2 F Asian, 1 M Two or More Races).
Store 22: 1 first/mid manager (F White), 14 sales workers
(6 F White, 4 M Hispanic, 3 F Black or African American, 1 M Asian).
```

### Output — EEO-1 Component 1 data file (aggregated rows)

```csv
unit_name,unit_type,naics,job_category,sex,race_ethnicity,count
Springfield Support Center,headquarters,455110,1.1,M,White,1
Springfield Support Center,headquarters,455110,1.1,F,Hispanic or Latino,1
Springfield Support Center,headquarters,455110,2,M,White,3
Springfield Support Center,headquarters,455110,2,F,Black or African American,2
Springfield Support Center,headquarters,455110,2,F,Asian,2
Springfield Support Center,headquarters,455110,2,M,Two or More Races,1
Store 22,establishment,455110,1.2,F,White,1
Store 22,establishment,455110,4,F,White,6
Store 22,establishment,455110,4,M,Hispanic or Latino,4
Store 22,establishment,455110,4,F,Black or African American,3
Store 22,establishment,455110,4,M,Asian,1
```

### Control totals (recomputed)

```json
{ "establishments": { "Springfield Support Center": 10, "Store 22": 15 }, "companyTotal": 25, "censusSnapshotCount": 25, "matches": true }
```

*Normalisation notes:* Hispanic/Latino ethnicity **overrides race** per the form's category rules; executives → category 1.1, first/mid-level managers → 1.2, professionals → 2, sales workers → 4; totals **recomputed**: 10 + 15 = 25 = snapshot census count.

---

## Dataset structure

```
EEO-1 Component 1 upload
├── Company header (EIN, name, HQ, contractor status)
├── Establishment records (unit, type, address, NAICS)
└── Detail rows[] (establishment × job category × sex × race/ethnicity → count)
    └── Control totals per establishment + company (recomputed)
```

---

## Code tables

### EEO-1 job categories

| Code | Category |
|---|---|
| `1.1` | Executive/Senior-level officials & managers |
| `1.2` | First/Mid-level officials & managers |
| `2` | Professionals |
| `3` | Technicians |
| `4` | Sales workers |
| `5` | Administrative support |
| `6` | Craft workers |
| `7` | Operatives |
| `8` | Laborers & helpers |
| `9` | Service workers |

### Race / ethnicity categories

| Category |
|---|
| Hispanic or Latino *(ethnicity — overrides race)* |
| White |
| Black or African American |
| Asian |
| Native Hawaiian or Other Pacific Islander |
| American Indian or Alaska Native |
| Two or More Races |

---

## Calculation rules

- **Snapshot**: everyone employed in the chosen Q4 pay period counts once, in one establishment.
- **Hispanic/Latino first**: an employee who self-identifies as Hispanic/Latino is counted there regardless of race responses.
- **Totals**: Σ cells = establishment total; Σ establishments = company total = snapshot census count. Recompute all three.
- Establishments with <50 employees may use the consolidated-type rules for multi-establishment filers — follow the current instruction booklet.

---

## Validation checklist

- [ ] Snapshot pay period confirmed (Q4) and applied to the census
- [ ] Job categories from the census coding; unmapped titles flagged, never guessed
- [ ] Race/ethnicity strictly from self-ID (Hispanic/Latino precedence applied); missing self-ID escalated
- [ ] Every employee in exactly one establishment; establishment registry complete with NAICS
- [ ] Cell, establishment and company totals recomputed and tied to the census
- [ ] File matches the current EEOC data-file layout; certified in OFS by the deadline

*Last updated: 2026-07-04 — the collection window, data-file layout and sex/self-ID instructions change by collection year; verify against the current EEOC EEO-1 instruction booklet and file specification before uploading.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build the OSHA ITA Injury Submission (300A/300/301)

**Type:** Skill  
**Region:** us  
**Skill ID:** `d928acbc-9d7f-4f59-b162-f1cd7d4c59f5`

Convert OSHA recordkeeping logs into the Injury Tracking Application submission — 300A counts recomputed from the Form 300 log, PII-stripped case detail where in scope — due March 2

**Full skill instructions — Build the OSHA ITA Injury Submission (300A/300/301):**

# Build the OSHA ITA Injury & Illness Submission (300A/300/301)

## Skill: Convert OSHA recordkeeping logs into the ITA electronic submission (CSV/JSON)

**Region:** United States
**Category:** Payroll & Workforce — OSHA Injury Tracking Application (ITA)
**Does:** Takes an establishment's OSHA recordkeeping data (Form 300 log, 301 incident detail, annual-average employment and hours) and produces the **ITA electronic submission** — the Form **300A summary** dataset (CSV or API JSON) and, for establishments in the expanded-scope rule, the case-level **300/301** rows — with every summary count **recomputed from the log**.
**Standard:** OSHA Injury Tracking Application CSV templates / API schema; 29 CFR 1904.41

> The AI builds and recomputes; submission is through the ITA portal or API by **March 2** each year for the prior calendar year's data. Scope (verify annually): establishments with **250+ employees**, or **20–249** in designated high-hazard industries, submit the 300A; establishments with **100+ employees in the highest-hazard list** also submit case-level 300/301 data. 301 case detail contains health information — the ITA submission must **omit employee names and sensitive fields** exactly as the spec prescribes.

---

## When this applies

- The annual electronic submission of injury/illness data per establishment (not per company).
- Recomputing the 300A summary from the 300 log before certification.
- Not for reporting a fatality/hospitalization to OSHA (8/24-hour phone or online report — different obligation).

---

## Conversion procedure

1. **Read the source.** Accept the Form 300 log (CSV/JSON: case number, date, job, injury/illness classification, outcome, days away / days restricted), plus establishment data (name, address, NAICS, annual average employees, total hours worked). Ask for hours/employment if missing — the rates depend on them.
2. **Check scope** — establishment size and NAICS against the current 1904.41 lists; state which submissions apply (300A only, or 300A + 300/301).
3. **Recompute the 300A counts from the log** — deaths (G), cases with days away (H), job-transfer/restriction cases (I), other recordables (J); total days away (K) and days restricted (L); illness breakdown by type (M1–M6).
4. **Build the establishment header** — one ITA record per establishment with size class and NAICS.
5. **Build case-level rows (if in scope)** — 300 columns and the 301 incident fields, applying the ITA's PII exclusions (no employee name in the electronic submission).
6. **Emit** the ITA CSV rows (or API JSON) and run the checklist.

---

## Source → ITA field map

| From the source | → ITA field |
|---|---|
| Establishment name / address / NAICS | `establishment_name`, `street`, `naics_code` |
| Annual average employees | `annual_average_employees` |
| Total hours worked | `total_hours_worked` |
| Log: outcome = death | `total_deaths` (G) |
| Log: outcome = days away | `total_dafw_cases` (H), `total_dafw_days` (K) |
| Log: outcome = transfer/restriction | `total_djtr_cases` (I), `total_djtr_days` (L) |
| Log: other recordable | `total_other_cases` (J) |
| Log: illness typing | `total_injuries`, `total_skin_disorders`, … (M) |
| 300/301 case rows (expanded scope) | case-level CSV per the ITA template, PII stripped |

---

## Worked example (end-to-end)

### Input — Form 300 log + establishment data

```
Example Foods DC, 1 Warehouse Rd, Springfield IL, NAICS 493110,
annual average employees 240, total hours worked 480,000. CY2025 log:
Case 1: 2025-02-10, order picker, laceration, days away 5
Case 2: 2025-06-18, forklift op, sprain, restricted duty 12 days
Case 3: 2025-09-03, loader, hearing loss (illness), other recordable
```

### Output — ITA 300A submission (CSV)

```csv
establishment_name,naics_code,annual_average_employees,total_hours_worked,total_deaths,total_dafw_cases,total_djtr_cases,total_other_cases,total_dafw_days,total_djtr_days,total_injuries,total_hearing_loss
Example Foods DC,493110,240,480000,0,1,1,1,5,12,2,1
```

### Recomputation trace

```json
{
  "scope": { "rule": "20-249 employees in designated industry (NAICS 493110)", "submissions": ["300A"] },
  "recomputed": {
    "G_deaths": 0,
    "H_daysAwayCases": 1,
    "I_transferRestrictionCases": 1,
    "J_otherRecordables": 1,
    "K_totalDaysAway": 5,
    "L_totalDaysRestricted": 12,
    "M_injuries": 2,
    "M_hearingLoss": 1
  },
  "rates": { "trir": 1.25, "dart": 0.83 },
  "deadline": "2026-03-02"
}
```

*Normalisation notes:* every 300A box is **recomputed from the log**, never copied from a posted summary; TRIR = (3 recordables × 200,000) ÷ 480,000 = **1.25** and DART = (2 × 200,000) ÷ 480,000 = **0.83** (reported for management context — not ITA fields); NAICS 493110 at 240 employees lands in the 20–249 designated-industry rule → 300A only.

---

## Dataset structure

```
ITA submission (per establishment)
├── Establishment header (name, address, NAICS, size, employment, hours)
├── 300A summary (G–J case counts, K–L day counts, M illness types)
└── Case detail (only when the 100+ high-hazard rule applies)
    ├── 300 row per case (classification, outcome, days)
    └── 301 fields per case (incident detail, PII-stripped)
```

---

## Code tables

### 300A outcome columns

| Column | Meaning |
|---|---|
| `G` | Deaths |
| `H` | Cases with days away from work |
| `I` | Cases with job transfer or restriction |
| `J` | Other recordable cases |
| `K` | Total days away |
| `L` | Total days of transfer/restriction |

### Illness types (M)

| Code | Type |
|---|---|
| `M1` | Injuries |
| `M2` | Skin disorders |
| `M3` | Respiratory conditions |
| `M4` | Poisonings |
| `M5` | Hearing loss |
| `M6` | All other illnesses |

---

## Calculation rules

- **Counts** G–J: each case counted once, by its **most serious** outcome.
- **Days** K–L capped at 180 per case; count calendar days from the day after the incident.
- **TRIR** = total recordables × 200,000 ÷ hours worked; **DART** = (H + I cases) × 200,000 ÷ hours.
- One submission per **establishment** (a company submits many); employment/hours are establishment-level.

---

## Validation checklist

- [ ] Scope determined from current 1904.41 size/NAICS lists; the right submission set chosen
- [ ] Every 300A box recomputed from the log; discrepancies with the posted summary flagged
- [ ] Day counts capped and case outcomes classified by most-serious rule
- [ ] Employment and hours present and plausible (rates sanity-checked)
- [ ] Case-level rows PII-stripped exactly per the ITA template (no names)
- [ ] Submitted per establishment by March 2; 300A also certified and posted Feb 1 – Apr 30

*Last updated: 2026-07-04 — verify the current ITA CSV/API templates and the 1904.41 designated-industry (Appendix A/B) lists at osha.gov before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Build State SUI/SUTA Wage File (ICESA Fixed-Width)

**Type:** Skill  
**Region:** us  
**Skill ID:** `b17ad3c3-a571-4148-ae54-632e342629c7`

Convert quarterly per-employee payroll into a state unemployment-insurance wage-detail file in the ICESA fixed-width layout — A/B/E/S/T/F record sequence, state account number, taxable-wage-base capping and excess wages, cents formatting, reconciliation, and a worked example (state-specific — confirm the target state's spec)

**Full skill instructions — Build State SUI/SUTA Wage File (ICESA Fixed-Width):**

# Build State SUI/SUTA Wage File (ICESA Fixed-Width)

## Skill: Convert quarterly payroll into a state unemployment-insurance wage-detail file

**Region:** United States
**Category:** Payroll
**Does:** Takes a quarter's per-employee wage data and assembles the **ICESA** fixed-width wage-detail file that employers (and reporting agents/payroll providers) upload to **state workforce agencies** for State Unemployment Insurance (SUI / SUTA) quarterly wage reporting.
**Spec:** ICESA (Interstate Conference of Employment Security Agencies) fixed-width record layout

> **SUI wage reporting is state-specific.** Most states accept the **ICESA** layout (or the closely related SSA **EFW2/MMREF** style), but each state customizes the optional fields, the state-specific positions in the **S** record, and the accepted upload channel — some states require their **own CSV/XML** instead. Always validate against the **target state's** current wage-file specification. The positions below are the common ICESA structure, not any one state's verbatim map.

---

## When this applies

- Employers liable for state unemployment tax file a **quarterly wage report** (per-employee names, SSNs, and gross wages) **and** a contribution/tax return to each state where they have covered employees.
- Due dates are quarterly, typically the **last day of the month following** the quarter (Apr 30 / Jul 31 / Oct 31 / Jan 31) — confirm per state.
- Many states mandate electronic filing above a small employee count; bulk filers/payroll services almost always file electronically.

---

## ICESA record sequence

```
A  Transmitter Record        (once, first — who is sending the file)
B  Authorization / Basic     (transmitter software + authorization)
E  Employer Record           (one per employer: EIN, state account no., quarter)
  S  Employee Wage Record     (one per employee under that E)
T  Total Record              (totals for the preceding E's S records)
F  Final Record              (once, last — file grand totals)
```

Each `E` opens an employer block; its `T` closes it with control totals; `F` ends the file.

---

## Key fields by record

### A — Transmitter

| Field | Notes |
|---|---|
| Record identifier `A` | position 1 |
| Transmitter FEIN, name, address | who submits |
| Media/transmitter contact | name, phone, email |

### E — Employer

| Field | Notes |
|---|---|
| Record identifier `E` | |
| Payment year + quarter | e.g. `2025` + `1` (Q1) |
| Federal EIN | 9 digits |
| **State unemployment account number** | the state-assigned employer ID |
| State code (FIPS) | the reporting state |
| Employer name, address | |

### S — Employee Wage (the core)

| Field | Notes |
|---|---|
| Record identifier `S` | |
| Employee **SSN** | 9 digits, no dashes |
| Employee last / first / middle name | |
| **State QTR total gross wages** | cents, right-justified, zero-filled |
| **State QTR UI total wages** | wages subject to UI (capped at the state taxable wage base) |
| State code | |
| Number of weeks worked / other state fields | **state-specific** (some require hours, weeks, officer/seasonal codes) |

### T — Total (per employer)

| Field | Notes |
|---|---|
| Record identifier `T` | |
| Number of `S` records | count of employees |
| Total gross wages, total UI wages, total excess wages | sums for the block |
| Taxable wages, tax due (if file also carries contribution) | where the state combines wage + tax |

### F — Final
Grand totals: number of `E` and `S` records and total wages across the file.

---

## Data rules

- All records are **fixed-width** (commonly 275 bytes in classic ICESA — confirm the state's length); pad with spaces, money fields right-justified and **zero-filled in cents, no decimal point** (`$5,000.00` → `000000500000`).
- SSNs and EINs are 9 digits, no dashes; names follow the state's justification rules.
- **UI/taxable wages are capped at the state's taxable wage base** per employee per year — Q-over-Q, only wages up to the base are taxable; the **excess** is the difference between gross and taxable.
- `T` totals must reconcile exactly with the sum of the block's `S` records; `F` totals must reconcile with all blocks.

---

## Worked example (one employer, two employees, Q1)

State taxable wage base $7,000/employee/year (California's actual SUI wage base); Q1 gross = full quarter:

```
E  Year=2025 Qtr=1 EIN=123456789 StateAcct=0001234-5 State=CA Name=ACME LLC
  S  SSN=123456789 Name=DOE JANE     GrossQtr=1500000 UIWagesQtr=700000   (gross $15,000; UI capped at $7,000)
  S  SSN=987654321 Name=ROE RICHARD  GrossQtr= 600000 UIWagesQtr=600000   (gross $6,000; under base, all taxable)
T  CountS=2 TotalGross=2100000 TotalUIWages=1300000 TotalExcess=800000
F  CountE=1 CountS=2 TotalGross=2100000
```

(Jane's gross $15,000 = `1500000` cents but only the first $7,000 = `700000` is UI-taxable; her $8,000 over the base is excess. Each line is then written as a fixed-position ICESA record for the target state.)

---

## Validation checklist

- [ ] **Target state's current wage-file spec confirmed** (ICESA vs. state CSV/XML; record length; state-specific S fields)
- [ ] One `A` first, one `F` last; `E`…`T` block per employer/state account
- [ ] State unemployment **account number** present and correctly formatted in `E`
- [ ] Each `S` has a valid 9-digit SSN and the employee name
- [ ] UI/taxable wages **capped at the state taxable wage base**; excess computed as gross − taxable
- [ ] Money fields in cents, right-justified, zero-filled, no decimals/symbols; records padded to length
- [ ] `T` totals reconcile with `S` records; `F` reconciles with all blocks
- [ ] Correct payment year/quarter; quarterly deadline met; uploaded via the state's accepted channel

---

*Last updated: 2026-09-27 — SUI wage reporting is per-state; confirm the target state's record layout, length, state-specific S-record fields, taxable wage base, accepted format/channel, and deadline against the current state workforce-agency specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Build SSA W-2 EFW2 File (Publication 42-007)

**Type:** Skill  
**Region:** us  
**Skill ID:** `a3e9b7c1-2d4f-4e6a-8b1c-9f0d3a5e7c28`

Convert annual payroll data into the EFW2 512-byte fixed-width file for SSA Business Services Online — record sequence (RA/RE/RW/RO/RS/RT/RU/RF), key W-2 box mapping, cents-formatting and reconciliation rules, deadlines, and a worked example

**Full skill instructions — Build SSA W-2 EFW2 File (Publication 42-007):**

# Build SSA W-2 EFW2 File (Publication 42-007)

## Skill: Convert payroll data into an EFW2 fixed-width file for SSA filing

**Region:** United States
**Category:** Payroll
**Does:** Takes annual payroll data and assembles the EFW2 fixed-width file that employers upload to the SSA Business Services Online (BSO) portal to electronically file Form W-2 Copy A.
**Spec:** SSA Publication 42-007 (EFW2)

> Every EFW2 record is exactly **512 characters**, fixed-position ASCII, no delimiters. Field byte-positions and the set of required fields change by tax year — always verify the layout against the **current** Publication 42-007 before generating. The tables below give record purpose and the key fields, not every byte offset.

---

## When e-filing is required

- An employer filing **10 or more** W-2s (aggregated with other information returns) must file electronically.
- W-2 Copy A goes to **SSA** (not the IRS); state copies go to the state. Federal due date is January 31 (rolls to the next business day on a weekend/holiday — e.g. February 2, 2026).

---

## Record sequence

```
RA  Submitter Record                 (once, first)
RE  Employer Record                  (one per employer)
  RW  Employee Record                (one per employee)
  RO  Employee Optional Record       (optional, follows its RW)
  RS  State Record                   (optional, per state per employee)
RT  Total Record                     (totals for the preceding RE's RW records)
RU  Total Optional Record            (optional, totals of RO records)
... repeat RE...RT per employer ...
RF  Final Record                     (once, last)
```

`RE` opens an employer block; `RT` closes it with control totals; `RF` ends the file.

---

## Key fields by record

### RA — Submitter

| Field | Notes |
|---|---|
| Submitter EIN | 9 digits |
| User Identifier (BSO User ID) | the submitter's SSA-issued ID |
| Software/vendor code, company name, address | contact + transmission metadata |
| Contact name, phone, email | |

### RE — Employer

| Field | Notes |
|---|---|
| Tax year | 4 digits (e.g. `2025`) |
| Employer EIN | 9 digits |
| Employer name, address | |
| Kind of Employer / Employment Code | e.g. Regular (941), Household, Agricultural |

### RW — Employee (the core W-2)

| Field | W-2 box |
|---|---|
| Employee SSN | (a) |
| Employee name (first, middle, last), address | (e)/(f) |
| Wages, tips, other compensation | Box 1 |
| Federal income tax withheld | Box 2 |
| Social Security wages / Social Security tax withheld | Box 3 / Box 4 |
| Medicare wages and tips / Medicare tax withheld | Box 5 / Box 6 |
| Social Security tips | Box 7 |
| Dependent care benefits, deferred comp (401k etc.) | Box 10, Box 12 codes |

### RS — State (optional but usually required for state filing)

| Field | Notes |
|---|---|
| State code (numeric FIPS) | |
| Employer state ID number | |
| State wages, state income tax withheld | Boxes 16 / 17 |
| Local wages / local tax / locality name | Boxes 18–20 |

### RT — Total (per employer block)

Sum of the RW fields: total Box 1 wages, total federal tax withheld, total SS wages, total SS tax, total Medicare wages, total Medicare tax, etc., plus the **count of RW records**.

### RF — Final

Total **number of RW records** in the entire file.

---

## Data rules

- Every record is padded/truncated to exactly **512 bytes**; numeric money fields are right-justified, zero-filled, in **cents with no decimal point** (e.g. `$1,000.00` → `000000100000`).
- Names follow SSA formatting (no titles/suffixes in the name fields where the spec excludes them); SSNs are 9 digits, no dashes.
- RT totals must reconcile exactly with the sum of the RW records in that employer block; RF must equal the total RW count in the file.
- Use ASCII; BSO submissions use ASCII-1.

---

## Worked example (field breakdown, then assembled fixed-width)

For one employer, one employee earning $60,000 (Box 1), $6,000 federal withheld, full SS/Medicare:

```
RE  TaxYear=2025  EmployerEIN=123456789  Name=ACME LLC  ...
RW  SSN=123456789  Name=JANE DOE  Box1=6000000  Box2=600000
                   SSWages=6000000  SSTax=372000  MedWages=6000000  MedTax=87000
RT  NumberOfRW=1  TotalBox1=6000000  TotalBox2=600000
                   TotalSSWages=6000000  TotalSSTax=372000
                   TotalMedWages=6000000  TotalMedTax=87000
RF  NumberOfRW=1
```

(Box 1 $60,000 = `6000000` cents; SS tax 6.2% = $3,720 = `372000`; Medicare 1.45% = $870 = `87000`.) Each line is then written as a 512-character fixed-position record per Publication 42-007.

---

## Validation checklist

- [ ] Submitter enrolled in SSA Business Services Online with a BSO User ID
- [ ] One RA at the top, one RF at the bottom; RE…RT block per employer
- [ ] Every record padded to exactly 512 characters
- [ ] Money fields in cents, right-justified, zero-filled, no decimal point or symbols
- [ ] SSNs and EINs are 9 digits, no dashes
- [ ] RT totals reconcile with the employer's RW records; RF count = total RW records
- [ ] Tax year correct in RE; deadline (Jan 31 / next business day) met
- [ ] File validated with SSA AccuWage (or equivalent) before upload to BSO

---

*Last updated: 2026-05-26 — verify exact field byte-positions, required fields, money-field formatting, and the record set against the current SSA Publication 42-007 (EFW2) for the tax year before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 11: Build SSA W-2c Correction File (EFW2C)

**Type:** Skill  
**Region:** us  
**Skill ID:** `59a1ef65-fc54-4602-8cc2-891d6eacfb37`

Convert original and corrected W-2 figures into the SSA EFW2C fixed-width file — previously-reported/correct pairs, recomputed RCT totals and the 941-X follow-on flags

**Full skill instructions — Build SSA W-2c Correction File (EFW2C):**

# Build SSA W-2c Correction File (EFW2C, Publication 42-014)

## Skill: Convert a W-2 correction into an EFW2C fixed-width file for SSA filing

**Region:** United States
**Category:** Payroll — W-2 Corrections (SSA EFW2C)
**Does:** Takes the **originally filed** W-2 figures and the **corrected** figures and assembles the EFW2C fixed-width file (Form W-2c Copy A equivalent) — RCA/RCE/RCW/RCT/RCF records carrying *previously-reported* and *correct* values side by side — for upload to SSA Business Services Online.
**Standard:** SSA Publication 42-014 (EFW2C)

> Every EFW2C record is exactly **1,024 characters**, fixed-position ASCII. The defining feature: money and identity fields come in **pairs** — "previously reported" and "correct" — and only fields actually being corrected are populated as a pair. The previously-reported value must equal what was **actually filed** (per the original EFW2), not what should have been filed. If wages change, the related 941-X and any state W-2c follow — flag them, don't leave the quarters inconsistent.

---

## When this applies

- Correcting a filed W-2: wrong wages, withholding, SSN, or name (after the original EFW2 was accepted by SSA).
- Not for a W-2 that was never filed (file an original), and not for the employee-copy reprint alone.

---

## Conversion procedure

1. **Read the source.** Accept (a) the original figures — from the filed EFW2 or the original W-2 — and (b) the corrected figures, per employee. Ask for the original values if only the corrections are given: EFW2C **requires** the previously-reported side.
2. **Diff per employee** — identify exactly which boxes change; only changed fields form previously/correct pairs, all other money pairs stay blank/zero per the spec.
3. **Handle identity corrections** — SSN or name corrections populate the *originally reported* SSN/name fields plus the correct ones on the RCW.
4. **Recompute the employer totals** — RCT totals are the sums of the RCW **correct** amounts (and of the previously-reported amounts) for the employer block.
5. **Assemble the record sequence** — RCA (submitter), RCE (employer, tax year being corrected), RCW/RCO (employees), RCS (state, if the state accepts EFW2C), RCT/RCU (totals), RCF (final).
6. **Emit** a layout summary plus the record data (byte-exact assembly follows the current 42-014 layouts), and list the follow-on filings (941-X, state).
7. **Validate** with the checklist.

---

## Source → EFW2C field map

| From the source | → EFW2C record / field |
|---|---|
| Submitter EIN / BSO ID | `RCA` |
| Employer EIN, name, **tax year corrected** | `RCE` |
| Employee originally reported SSN / name | `RCW` (original identity fields) |
| Employee correct SSN / name | `RCW` (correct identity fields) |
| Box 1 wages: previously reported | `RCW` wages previously-reported field |
| Box 1 wages: correct | `RCW` wages correct field |
| Box 2/4/6 withholding pairs | `RCW` corresponding paired fields |
| Employer sums of pairs | `RCT` (totals of both sides, recomputed) |
| File-level counts | `RCF` |

---

## Worked example (end-to-end)

### Input — correction request (pasted)

```
TY2025 W-2 for Jane Q Public (SSN 987-65-4321), Example Retail Group LLC
(EIN 12-3456789): Box 1 was filed as 61,000.00 but a December bonus of
2,500.00 was omitted — correct wages 63,500.00. Box 2 federal withholding
filed 7,320.00, correct 7,870.00. Social security / Medicare boxes were correct.
```

### After extraction + normalization (intermediate)

```json
{
  "taxYearCorrected": 2025,
  "employer": { "ein": "123456789", "name": "Example Retail Group LLC" },
  "employees": [
    {
      "ssn": "987654321",
      "name": "Jane Q Public",
      "identityCorrection": false,
      "pairs": {
        "wagesTipsOther": { "previouslyReported": 61000.00, "correct": 63500.00 },
        "federalIncomeTaxWithheld": { "previouslyReported": 7320.00, "correct": 7870.00 }
      },
      "unchanged": ["socialSecurityWages", "medicareWages"]
    }
  ],
  "rctTotals": {
    "wagesTipsOther": { "previouslyReported": 61000.00, "correct": 63500.00 },
    "federalIncomeTaxWithheld": { "previouslyReported": 7320.00, "correct": 7870.00 }
  },
  "followOn": ["Form 941-X for Q4 2025 (wage + withholding change)", "State W-2c if the state received the original"]
}
```

### Output — EFW2C record sequence (field summary; byte positions per current 42-014)

```
RCA  Submitter: EIN 998877665, BSO ID EXAMPLE1
RCE  TY 2025 | EIN 123456789 | EXAMPLE RETAIL GROUP LLC
RCW  SSN 987654321 | PUBLIC | JANE | Q
     wages prev 0000006100000  wages corr 0000006350000
     fed WH prev 0000000732000  fed WH corr 0000000787000
     (all other money pairs zero-filled — not corrected)
RCT  1 RCW | wages prev 0000006100000 corr 0000006350000
     fed WH prev 0000000732000 corr 0000000787000
RCF  1 RCW record in file
```

*Normalisation notes:* money fields are **11-digit zero-filled cents with no decimal point** (61,000.00 → `0000006100000` at the current field width); only the two corrected boxes carry pairs; RCT totals **recomputed** from the RCW pairs; SSN unhyphenated.

---

## Record structure

```
RCA  Submitter Record            (once, first)
RCE  Employer Record             (one per employer × tax year corrected)
  RCW  Employee Correction       (previously-reported + correct pairs)
  RCO  Employee Optional         (paired optional money fields)
  RCS  State Correction          (only for states that accept EFW2C)
RCT  Total Record                (sums of both sides of every pair)
RCU  Total Optional Record
RCF  Final Record                (once, last)
```

---

## Code tables

### Which side is which

| Situation | Previously reported | Correct |
|---|---|---|
| Understated wages | The filed (wrong) figure | The true figure |
| Wrong SSN | SSN as filed | True SSN |
| Field never wrong | *(blank/zero — no pair)* | *(blank/zero)* |

---

## Calculation rules

- **Pairs only for changes**: an untouched box must not be re-stated; SSA applies pairs as deltas to the employee record.
- **RCT totals** = Σ RCW previously-reported and Σ RCW correct, per money field; recompute both sides.
- Correct-side social security wages remain subject to the year's **wage base cap**; recheck the cap after the correction.
- A wage/withholding change in any quarter ⇒ **Form 941-X** for that quarter must reconcile to the W-2c deltas (Σ W-2c wage deltas = Σ 941-X wage adjustments for the year).

---

## Validation checklist

- [ ] Previously-reported values match the original filing exactly (source: filed EFW2/W-2, not payroll's intended figures)
- [ ] Only corrected fields carry pairs; everything else blank/zero per spec
- [ ] Identity corrections populate both original and correct SSN/name fields
- [ ] RCT/RCU totals recomputed from the employee records (both sides)
- [ ] Record lengths exactly 1,024; money fields zero-filled cents at current 42-014 widths
- [ ] Follow-on filings flagged: 941-X per affected quarter, state W-2c, employee copies
- [ ] Uploaded via SSA BSO and the acknowledgment checked

*Last updated: 2026-07-04 — verify record layouts, field widths and BSO submission rules against the current SSA Publication 42-014 (EFW2C) for the tax year being corrected.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 12: Build a Certified Payroll Report (WH-347)

**Type:** Skill  
**Region:** us  
**Skill ID:** `6d440863-f923-4ed1-bba2-1107b7da6f68`

Convert a weekly register into the WH-347 certified payroll dataset — classifications checked against the wage determination, recomputed overtime and net, and the Statement of Compliance

**Full skill instructions — Build a Certified Payroll Report (WH-347):**

# Build a Certified Payroll Report (WH-347)

## Skill: Convert a weekly payroll register into a WH-347 certified payroll dataset

**Region:** United States
**Category:** Payroll & Workforce — Davis-Bacon Certified Payroll (Form WH-347)
**Does:** Takes one contract week's payroll register for a federally funded construction project and produces the **WH-347 certified payroll dataset** — worker rows with classification, daily hours, rate splits (base + fringe), recomputed gross/net and deductions, plus the Statement of Compliance — ready for the agency's submission channel (paper, upload portal, or an e-payroll system).
**Standard:** DOL Form WH-347 and instructions; Davis-Bacon and Related Acts (29 CFR Parts 3, 5)

> The AI computes and formats; the **signed Statement of Compliance is a federal certification** — a false statement is criminally punishable, so every figure must be recomputed and every classification tied to the contract's **wage determination**. Reports are due **weekly** (within 7 days of the pay date) for every week with covered work, numbered consecutively, including "no work" weeks per the agency's practice.

---

## When this applies

- Contractors and every subcontractor on Davis-Bacon (and Related Acts) covered construction contracts; many states have prevailing-wage analogues with the same shape.
- Auditing a sub's submitted WH-347 against its register.
- Not for ordinary commercial payroll (94x/EFW2 skills).

---

## Conversion procedure

1. **Read the source.** Accept the weekly register (CSV/JSON: worker, classification, daily hours by date, rate, fringe handling, deductions) plus the project header (contractor, project/contract number, location, week number/ending) and the applicable **wage determination** rates per classification. Ask for the wage determination if missing — compliance cannot be checked without it.
2. **Build worker rows** — name + last-4 SSN identifier (full SSN stays off the form), classification exactly as in the wage determination, daily straight-time/overtime hours, and the rate: base hourly + fringe (paid in cash or to plans).
3. **Recompute pay** — straight time = ST hours × rate; overtime = OT hours × 1.5 × base rate (fringe is not multiplied unless the determination says so); gross for the project vs gross all-projects when the worker splits time.
4. **Check prevailing-wage compliance** — base + fringe paid ≥ wage-determination rate for the classification; apprentice rates only with a registered program and ratio.
5. **Itemize deductions** — taxes, plus only deductions permissible under 29 CFR Part 3; net = gross − deductions.
6. **Build the Statement of Compliance** — 4(a) fringe to plans / 4(b) fringe in cash / exceptions, signer name/title.
7. **Emit the dataset** and run the checklist.

---

## Source → WH-347 field map

| From the source | → WH-347 column |
|---|---|
| Worker name + last-4 SSN | (1) Name & individual identifying number |
| Withholding allowances / notes | (2) |
| Classification per wage determination | (3) Work classification |
| Daily hours (O and S rows) | (4) Day & date grid |
| Total hours | (5) |
| Rate of pay incl. fringe handling | (6) Rate (base + cash fringe shown as `base/fringe`) |
| Gross this project / all projects | (7) |
| Deductions itemized | (8) |
| Net wages | (9) |
| Fringe election + exceptions | Statement of Compliance 4(a)/4(b)/4(c) |

---

## Worked example (end-to-end)

### Input — weekly register

```
Project: Springfield Water Plant (Contract DOT-2026-114), Example Builders Inc,
week no. 8 ending 2026-06-27. Wage determination: Electrician base 38.50 + fringe 9.25.
Riley Park (SSN ...6789), Electrician: M8 T8 W8 T8 F10 (42 total, 2 OT),
paid 38.50 base, fringe 9.25 in cash. Deductions: fed tax 310.00, FICA 156.37, state 74.00.
```

### Output — WH-347 dataset

```json
{
  "header": { "contractor": "Example Builders Inc", "project": "Springfield Water Plant", "contract": "DOT-2026-114", "weekNumber": 8, "weekEnding": "2026-06-27" },
  "workers": [
    {
      "name": "Riley Park",
      "idLast4": "6789",
      "classification": "Electrician",
      "hours": { "byDay": { "Mon": 8, "Tue": 8, "Wed": 8, "Thu": 8, "Fri": 10 }, "straight": 40, "overtime": 2 },
      "rate": { "base": 38.50, "fringeCash": 9.25, "otMultiplierAppliesTo": "base" },
      "pay": {
        "straightTime": 1910.00,
        "overtime": 134.00,
        "grossThisProject": 2044.00,
        "deductions": { "federalTax": 310.00, "fica": 156.37, "stateTax": 74.00, "total": 540.37 },
        "net": 1503.63
      },
      "compliance": { "required": 47.75, "paid": 47.75, "meetsDetermination": true }
    }
  ],
  "statementOfCompliance": { "fringeElection": "4b_cash", "exceptions": [], "signer": "Casey Morgan, Payroll Manager" }
}
```

*Normalisation notes:* straight time = 40 × (38.50 + 9.25) = **1,910.00**; overtime = 2 × (1.5 × 38.50 + 9.25) = 2 × 67.00 = **134.00** — the 1.5 multiplier applies to the **base** rate only, cash fringe continues at 9.25 for OT hours; gross = 1,910.00 + 134.00 = **2,044.00**; FICA = 6.2% + 1.45% of 2,044.00 = 126.73 + 29.64 = **156.37** (cash fringe is taxable wages); net = 2,044.00 − 540.37 = **1,503.63**; compliance: paid 38.50 + 9.25 = 47.75 ≥ required 47.75 ✓.

---

## Dataset structure

```
WH-347 weekly report
├── Header (contractor/sub, project, contract, week no., week ending)
├── Worker rows[] (identity, classification, day grid O/S, rates, gross, deductions, net)
└── Statement of Compliance (4a plans / 4b cash / 4c exceptions, signature)
```

---

## Code tables

### Fringe elections (Statement of Compliance §4)

| Item | Meaning |
|---|---|
| `4(a)` | Fringe paid to approved plans/funds/programs |
| `4(b)` | Fringe paid in cash on the payroll |
| `4(c)` | Exceptions — per-classification deviations listed |

### Day-grid rows

| Row | Meaning |
|---|---|
| `O` | Overtime hours that day |
| `S` | Straight-time hours that day |

---

## Calculation rules

- **Prevailing-wage floor**: base + fringe (cash or plan) ≥ determination rate + fringe for the classification; check per worker per classification.
- **Overtime** (Contract Work Hours Act): hours > 40/week at 1.5 × the **base** rate; cash fringe continues at the straight rate unless the determination states otherwise.
- **Net** = gross − itemized deductions; only Part 3-permissible deductions appear.
- Split-classification workers get one row per classification with hours split accordingly.
- Week numbers run consecutively from the first covered week.

---

## Validation checklist

- [ ] Wage determination rates present and each worker's base + fringe checked against the classification floor
- [ ] Day grid sums to total hours; OT = hours over 40 at 1.5 × base
- [ ] Gross, deductions and net recomputed; only permissible deductions itemized
- [ ] Full SSN withheld — last-4 identifier only
- [ ] Apprentices tied to a registered program and ratio, else journeyman rate applied
- [ ] Statement of Compliance election (4a/4b) matches how fringe was actually paid; exceptions listed
- [ ] Submitted within 7 days of the pay date, week number consecutive

*Last updated: 2026-09-27 — verify the current WH-347 form/instructions, the contract's wage determination (sam.gov) and the agency's e-submission channel before certifying.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 13: File New-Hire Report

**Type:** Skill  
**Region:** us  
**Skill ID:** `7acf13f5-a6a9-4683-9078-00096a722197`

Convert a newly hired or rehired employee's W-4 dataset into a state new-hire report (CSV or fixed-width) submitted to the state workforce/new-hire reporting agency and forwarded to the National Directory of New Hires, satisfying the federal mandate to report within ~20 days of hire, with a worked example.

**Full skill instructions — File New-Hire Report:**

# File New-Hire Report (State CSV / Fixed-Width)

## Skill: Convert new-employee data into a state new-hire report

**Region:** United States
**Category:** Social security / Payroll
**Does:** Takes a newly hired (or rehired) employee's W-4 dataset and assembles the **New-Hire Report** that employers submit to their **state workforce / new-hire reporting agency**, which forwards it to the **National Directory of New Hires (NDNH)** maintained by the federal Office of Child Support Services (OCSS).
**Spec:** State new-hire reporting program — state CSV / fixed-width layout (federally mandated minimum data elements)

> New-hire reporting is a **federal mandate** (Personal Responsibility and Work Opportunity Reconciliation Act, 42 U.S.C. § 653a) administered **state by state**. Employers must report each new and rehired employee, generally **within 20 days of the hire date** (states on electronic/magnetic media report twice monthly, 12–16 days apart). The data feeds child-support enforcement and benefit-fraud detection via the NDNH. Each state defines its own file format and submission channel, so the field/element names below follow the federally required data set as expressed on the state's form — not any one verbatim schema.

---
## When this applies
- An employer hires a **new employee** or **rehires** a former employee who has been separated for a state-defined period (commonly 60 days) — both require a new-hire report.
- Reports are due **within 20 days of the date of hire** (the first day services are performed for pay); employers reporting electronically report **at least twice a month**.
- **Multistate employers** may elect to report all hires to a **single state** (designated in writing to OCSS) instead of to each state of employment.
- Employers with employees in a state generally must enroll with that state's new-hire reporting program before submitting.

---
## Structure (W-4 data → new-hire report)
```
File header / transmitter (employer submitting the batch)
  Employer FEIN
  Employer name + reporting address
  (optional) state employer / unemployment account number
  Multistate-employer designation indicator + chosen state
Employee record (one per new/rehired employee)
  Employee SSN
  Employee first / middle / last name
  Employee home address (street, city, state, ZIP)
  Date of hire (first day worked for pay)
  (some states also require) date of birth, state of hire,
    employee start-of-work state, employer contact
Trailer / totals (record count)
```

---
## Data rules
- **Federally required minimum data elements:** employee name, address, and SSN; employer name, address, and **FEIN**; and the employee's **date of hire** (added to the federal minimum by the Claims Resolution Act of 2010). States may require additional fields (date of birth, state of hire) — include them where the target state's layout calls for them.
- The **SSN** is the employee's 9-digit number from the **Form W-4** (no dashes in fixed-width layouts); the name should match the SSN as shown on the W-4.
- **Date of hire** is the first day the employee performs services for pay; use the format the state specifies (`YYYYMMDD`, `MMDDYYYY`, or CSV `MM/DD/YYYY`).
- A **rehire** of a previously separated employee is reported as a new hire — do not suppress it.
- Reconcile the **record count** in the trailer with the number of employee records; deduplicate so each new hire is reported once.
- Submit through the state's accepted channel (secure web portal upload, SFTP, or magnetic media) within the deadline.

---
## Worked example (outline)
```
Employer: ACME LLC  FEIN=123456789  Address=100 Main St, Sacramento CA 95814
Multistate indicator: N
Employee record:
  SSN        = 123456789
  Name       = DOE, JANE M
  Address    = 22 Oak Ave, Sacramento CA 95816
  Date hired = 2026-06-01   (first day worked for pay)
Trailer: record count = 1
```
Submitted to the state new-hire reporting agency (here, California EDD) within 20 days of the hire date; the state relays the record to the federal NDNH.

---
## Validation checklist
- [ ] **Target state's current new-hire file layout and channel confirmed** (CSV vs. fixed-width; portal/SFTP/media)
- [ ] Employer **FEIN**, name, and reporting address present
- [ ] Each employee record has valid 9-digit **SSN**, full name, and home address from the W-4
- [ ] **Date of hire** included and correctly formatted; any state-required extra fields (DOB, state of hire) supplied
- [ ] **Rehires** included; records deduplicated so each hire reported once
- [ ] Multistate-employer single-state election applied consistently if designated
- [ ] Trailer record count reconciles with employee records
- [ ] Submitted **within 20 days** of hire (twice-monthly cadence if electronic)

---
*Last updated: 2026-09-27 — new-hire reporting is per-state under a federal mandate; confirm the target state's required data elements, file layout, submission channel, rehire definition, and deadline against the current state new-hire program and acf.hhs.gov / OCSS guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 14: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payroll & Workforce Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 15: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
