# Agent: United Kingdom Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for United Kingdom: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Kingdom  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 4  
**Agent ID:** `dd92449a-ab36-53fd-8b8d-eefed86c24d4`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Kingdom Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build P11D and P11D(b) Benefits Returns; Build Auto-Enrolment Pension PAPDIS File (CSV); Build PAYE RTI Employer Payment Summary (EPS XML); Build PAYE RTI Full Payment Submission (FPS) XML.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build P11D and P11D(b) Benefits Returns

**Type:** Skill  
**Region:** uk  
**Skill ID:** `e8d64bdd-0891-4b7a-b501-001f630f352b`

Convert employee benefits data into HMRC P11D and P11D(b) submission XML — benefit cash equivalents (cars, fuel, loans, medical), Class 1A NIC, payrolling interaction, and the 6 July deadline

**Full skill instructions — Build P11D and P11D(b) Benefits Returns:**

# Build P11D and P11D(b) Benefits Returns into HMRC XML

## Skill: Convert employee benefits data into HMRC P11D / P11D(b) submission XML

**Region:** United Kingdom
**Category:** PAYE — Expenses & Benefits (P11D / P11D(b))
**Does:** Takes employee benefit-in-kind data and produces the **HMRC P11D and P11D(b) submission XML** (Government Gateway / Expenses & Benefits service) — per-employee cash equivalents of benefits and the employer's Class 1A NIC declaration.
**Standard:** HMRC PAYE Expenses & Benefits online submission (`IRenvelope`, P11D message), tax year YYYY-YY.

> The AI builds the submission payload. Authentication credentials and the Government Gateway transport are added by your filing tool. P11D/P11D(b) are due by **6 July** after the tax year; Class 1A NIC is payable by 22 July (electronic). From April 2027 payrolling of most benefits becomes mandatory — confirm which benefits still require a P11D for the year you file.

---

## When this applies

- An employer reports taxable **benefits in kind** and expenses not payrolled, per employee, for a tax year, and declares the **Class 1A NIC** on those benefits (P11D(b)).
- Benefits **payrolled in real time** through RTI are excluded from the P11D but still count toward Class 1A on the P11D(b).
- Not for cash earnings (those go through the FPS — see `payroll/skills/build-rti-fps-xml.md`).

---

## Conversion procedure

1. **Read the source.** Accept CSV/JSON/pasted benefit data plus employer PAYE reference and Accounts Office reference. Identify the tax year.
2. **Extract fields.** Per employee: NINO, name, and each benefit (car, car fuel, van, van fuel, beneficial loans, private medical, assets, other). If a **NINO**, the employer PAYE reference, or a benefit's cash equivalent inputs are missing, stop and ask.
3. **Normalize.** Dates `YYYY-MM-DD`. Amounts to £ with 2 dp. Map each benefit to its P11D section letter (A–N).
4. **Compute** each cash equivalent (e.g. car benefit = list price × appropriate % − capital contributions; car fuel = fuel multiplier × appropriate %), sum benefits, then **Class 1A NIC** = total benefits subject to Class 1A × the Class 1A rate.
5. **Emit the XML** (P11D per employee + a single P11D(b) total).
6. **Validate** with the checklist.

---

## Source → P11D field map

| From the source | → Target element |
|---|---|
| Employer PAYE reference | `EmployerReference` (district/reference) |
| Tax year ended 5 April | `TaxYear` |
| Employee NINO | `Employee/NINO` |
| Employee name | `Employee/Name` |
| Car list price, CO2 %, availability | `CarAndCarFuel/...` (Section F) |
| Car fuel benefit | `CarAndCarFuel/Fuel` |
| Van / van fuel | `Van`, `VanFuel` (Section G) |
| Beneficial loan | `Loans` (Section H) |
| Private medical | `MedicalDental` (Section I) |
| Assets transferred | `AssetsTransferred` (Section A) |
| Total cash equivalent (employee) | `Employee/TotalBenefits` |
| Total Class 1A benefits (employer) | `P11Db/TotalClass1A` |
| Class 1A NIC due | `P11Db/Class1ANICs` |

---

## Document structure

```
IRenvelope
└── P11D (tax year, employer reference)
    ├── P11D (per employee)
    │   ├── EmployeeName / NINO
    │   ├── CarAndCarFuel  (Section F)
    │   ├── Van / VanFuel  (Section G)
    │   ├── Loans          (Section H)
    │   ├── MedicalDental  (Section I)
    │   └── ... other sections (A–N)
    └── P11Db
        ├── TotalBenefits (Class 1A liable)
        ├── Class1ARate
        └── Class1ANICs
```

---

## Code tables

### P11D sections (selected)

| Section | Benefit |
|---|---|
| `A` | Assets transferred |
| `B` | Payments made on behalf of employee |
| `C` | Vouchers and credit cards |
| `D` | Living accommodation |
| `E` | Mileage allowances |
| `F` | Cars and car fuel |
| `G` | Vans and van fuel |
| `H` | Interest-free / low-interest loans |
| `I` | Private medical / dental |
| `M` | Other items |
| `N` | Expenses payments |

### Car-benefit inputs

| Input | Meaning |
|---|---|
| `ListPrice` | Manufacturer's list price + accessories |
| `AppropriatePercentage` | % from CO2 emissions band (and fuel type) |
| `CapitalContributions` | Employee capital contribution (max £5,000) |
| `DaysUnavailable` | Days the car was unavailable (pro-rata) |

---

## Calculation rules

- **Car benefit** = `(ListPrice − capital contributions) × AppropriatePercentage × (available days / 365)` − employee private-use payments, to 2 dp.
- **Car fuel benefit** = `fuel benefit multiplier × AppropriatePercentage × (available days / 365)` (nil if the employee reimburses all private fuel).
- **Total benefits (employee)** = Σ of all section cash equivalents.
- **Class 1A NIC** = total benefits liable to Class 1A × the Class 1A rate (**15%** for 2025-26, up from 13.8% in 2024-25 — verify the rate for the year). Includes payrolled benefits liable to Class 1A.
- Recompute every cash equivalent; flag mismatches with the source.

---

## Worked example (end-to-end)

### Input — one employee

```
Employer PAYE ref: 123/AB456 ; Tax year: 2025-26
Employee: Jane Doe, NINO QQ123456C
Company car: list price £30,000, CO2 appropriate % 25%, available all year, no capital contribution
Car fuel provided (multiplier £27,800) ; Private medical £600
```

### After computation (intermediate)

```
car benefit  = 30000 × 25% = 7500.00
car fuel     = 27800 × 25% = 6950.00
medical      = 600.00
total benefits = 7500 + 6950 + 600 = 15050.00
Class 1A NIC = 15050.00 × 15% = 2257.50
```

### Output — P11D / P11D(b) XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<IRenvelope xmlns="http://www.govtalk.gov.uk/taxation/PAYE/P11D/16-17/1">
  <P11D>
    <TaxYear>2025-26</TaxYear>
    <EmployerReference>123/AB456</EmployerReference>
    <P11D>
      <EmployeeName>Jane Doe</EmployeeName>
      <NINO>QQ123456C</NINO>
      <CarAndCarFuel>
        <Car>
          <ListPrice>30000.00</ListPrice>
          <AppropriatePercentage>25</AppropriatePercentage>
          <CashEquivalent>7500.00</CashEquivalent>
        </Car>
        <Fuel>
          <CashEquivalent>6950.00</CashEquivalent>
        </Fuel>
      </CarAndCarFuel>
      <MedicalDental>
        <CashEquivalent>600.00</CashEquivalent>
      </MedicalDental>
      <TotalBenefits>15050.00</TotalBenefits>
    </P11D>
    <P11Db>
      <TotalBenefits>15050.00</TotalBenefits>
      <Class1ARate>15</Class1ARate>
      <Class1ANICs>2257.50</Class1ANICs>
    </P11Db>
  </P11D>
</IRenvelope>
```

Normalisations shown: car benefit recomputed `30000 × 25% = 7500.00`; car fuel `27800 × 25% = 6950.00`; total `15050.00`; Class 1A `15050.00 × 15% = 2257.50`.

---

## Validation checklist

- [ ] Employer PAYE reference, tax year, and each employee's NINO captured; nothing invented
- [ ] Each benefit mapped to the correct P11D section (A–N)
- [ ] Car/car-fuel cash equivalents recomputed from list price × appropriate % × availability
- [ ] Payrolled benefits excluded from per-employee P11D but included in Class 1A where liable
- [ ] `TotalBenefits` per employee = Σ section cash equivalents
- [ ] Class 1A NIC = total Class 1A benefits × current rate (verify 15% for 2025-26)
- [ ] Submission validates against the current HMRC P11D schema; filed by 6 July

---

*Last updated: 2026-09-27 — verify the tax year's car-benefit percentages, fuel multiplier, Class 1A NIC rate, mandatory-payrolling rules (from April 2027), and the current HMRC P11D schema before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Auto-Enrolment Pension PAPDIS File (CSV)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `02b1d8e2-4ef6-4884-9f79-5c8e8b6b479d`

Assemble a payroll run's pension contribution and assessment data into a PAPDIS (Pensions and Payroll Data Interface Standard) CSV file for an auto-enrolment workplace pension provider (NEST, The People's Pension, Smart Pension) — employer/employee details, contributions and enrolment status per pay period under TPR duties, with a worked example.

**Full skill instructions — Build Auto-Enrolment Pension PAPDIS File (CSV):**

# Build Auto-Enrolment Pension PAPDIS File (CSV)

## Skill: Assemble payroll contribution data into a PAPDIS pension provider file

**Region:** United Kingdom
**Category:** Social security / Pensions
**Does:** Takes a payroll run's pension contribution data and assembles the **PAPDIS (Pensions and Payroll Data Interface Standard) file** for an **auto-enrolment pension provider**, carrying employer/employee details, contributions and enrolment status per the standard.
**Spec:** **PAPDIS** v1.1 contribution/enrolment data standard — CSV (employer-to-provider interface under TPR auto-enrolment duties)

> Transfers contribution and assessment data each pay period from payroll to the workplace pension provider (NEST, The People's Pension, Smart Pension, etc.). PAPDIS is an industry standard; column/field names below follow the PAPDIS file layout, not a verbatim schema.

---
## When this applies
- An employer subject to **automatic enrolment** duties under the Pensions Act 2008 / The Pensions Regulator runs payroll and must send contributions to the scheme.
- Each **pay reference period** (weekly/monthly), reporting workers assessed as eligible jobholders, non-eligible jobholders or entitled workers.
- Used where the provider accepts the **PAPDIS** standard rather than a bespoke template.

---
## Structure (payroll → PAPDIS file)
```
File header: PAPDIS version, employer/scheme identifiers, payroll run date
Per employee row (selected columns):
  EmployeeID, NINO, Title, Forename, Surname, DOB, Gender
  AddressLine1..PostCode, EmailAddress
  PayPeriodStartDate, PayPeriodEndDate, FrequencyCode (M1/W1...)
  PensionableEarnings, EmployerContributionAmount, EmployeeContributionAmount,
  AVCAmount, TaxReliefType (NPA / RAS)
  AEAssessmentCode (eligible/non-eligible/entitled), AEEventCode (enrol/opt-in/opt-out/cease),
  AEEventDate, OptOutWindowEndDate
```

---
## Data rules
- **Minimum contributions** — total **8%** of qualifying earnings (employer minimum **3%**, employee balance) on the **2025/26 band** (lower £6,240 / upper £50,270), unless the scheme uses a certified alternative basis.
- **Tax relief basis** — flag **Net Pay Arrangement (NPA)** vs **Relief at Source (RAS)**; RAS contributions are net of 20% which the provider reclaims.
- **GBP rounding** — monetary amounts to **2 decimal places**; contributions reconcile to the payroll deductions and employer journal.
- **Assessment** — `AEAssessmentCode` / `AEEventCode` must reflect the worker category and any opt-in/opt-out within the window.
- **Identifiers** — valid **NINO** where held; stable `EmployeeID`; scheme/employer reference matching the provider.

---
## Worked example (outline)
```
Scheme NEST, employer EMP12345, run 2026-06-30 (monthly)
  E001, QQ123456C, Jane Smith, pensionable £2,200.00
    Employee £88.00, Employer £66.00, basis NPA
    AEAssessmentCode = Eligible, AEEventCode = (none, ongoing)
```
Uploaded to the pension provider's PAPDIS interface for the pay reference period.

---
## Validation checklist
- [ ] One row per worker for the **pay reference period**; correct frequency code
- [ ] **NINO**, DOB, name, address present where required
- [ ] Contributions meet the **8% / employer 3%** minimum on the qualifying band (or certified basis)
- [ ] **NPA vs RAS** tax-relief basis flagged correctly
- [ ] **Assessment / event codes** reflect worker category and opt-in/opt-out
- [ ] Amounts at 2 dp; reconcile to payroll deductions
- [ ] Scheme/employer identifiers match the provider's records

---
*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (gov.uk/tpr / pension provider) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build PAYE RTI Employer Payment Summary (EPS XML)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `238497ee-740e-4535-b36f-6be14193f0ba`

Convert an employer's period-level adjustments into the Employer Payment Summary (EPS) — the GovTalk XML that reports amounts reducing the PAYE liability (statutory-pay recovery, CIS deductions suffered, apprenticeship levy) and signals nil payments — sent to HMRC alongside the per-payday FPS, with a worked example

**Full skill instructions — Build PAYE RTI Employer Payment Summary (EPS XML):**

# Build PAYE RTI Employer Payment Summary (EPS XML)

## Skill: Convert period adjustments into an HMRC RTI Employer Payment Summary

**Region:** United Kingdom
**Category:** Payroll — PAYE Real Time Information (RTI)
**Does:** Takes an employer's period-level adjustments and assembles the **Employer Payment Summary (EPS)** — the GovTalk XML that reports amounts which reduce the PAYE liability (statutory-pay recovery, CIS deductions suffered, apprenticeship levy) and signals nil payments — sent to HMRC alongside the per-payday FPS.
**Spec:** HMRC PAYE RTI — GovTalk message `HMRC-PAYE-RTI-EPS` (current schema version)

> The **FPS** reports per-employee pay each payday; the **EPS** reports **employer-level** values the FPS can't: recovery of statutory payments (SMP/SPP/etc.), **CIS deductions suffered** (for companies), the **Apprenticeship Levy**, the **Employment Allowance** claim, and **"no payment due"/period-of-inactivity** notifications. Submit by the **19th** of the following tax month for HMRC to offset the liability. Validate against the **current tax-year** RTI schema.

---

## When this applies

- File an EPS when, for a tax month, you need to **reduce what you owe** (statutory-pay recovery/compensation, CIS suffered), **claim** the Employment Allowance, declare the **Apprenticeship Levy**, or tell HMRC **no FPS is due** (no payments this month) or you're **inactive** for a period.
- An EPS is **not** sent for every payday — it's month/period-level and only when there's something to report.

---

## Message structure (GovTalk → EPS)

```
GovTalkMessage
  Header (Class = HMRC-PAYE-RTI-EPS, Qualifier, Function)
  GovTalkDetails (Keys: TaxOfficeNumber/Reference), ChannelRouting
  Body
    IRenvelope
      IRheader (Sender, PeriodEnd, IRmark, SenderID/Authentication)
      EmployerPaymentSummary
        EmpRefs (Office number / PAYE reference / AO reference)
        RecoverableAmountsYTD:
          SMP/SPP/ShPP/SAP/SPBP recovered + NIC compensation (YTD)
        CISDeductionsSuffered (YTD)          (companies)
        ApprenticeshipLevy (YTD + annual allowance)
        EmploymentAllowance (indicator/claim)
        NoPaymentForPeriod (date range)  /  PeriodOfInactivity (date range)
        DateSchemeCeased (if closing the scheme)
```

---

## Data rules

- **Recoverable statutory payments are reported year-to-date** (SMP/SPP/ShPP/SAP/SPBP recovered, plus NIC compensation for eligible small employers) — HMRC offsets these against the liability built from the FPS.
- **CIS deductions suffered** (limited companies that are subcontractors) are reported **YTD** so they reduce the PAYE/CIS owed.
- **Apprenticeship Levy** is reported YTD with the annual allowance applied; **Employment Allowance** is claimed via its indicator.
- **No payment due / inactivity:** when no employees were paid in a tax month, send an EPS with the **no-payment** indicator (and date range), or a **period of inactivity** (up to the allowed months ahead) — otherwise HMRC expects an FPS.
- Carries an **IRmark** and authenticated SenderID; validate against the GovTalk/RTI schema; submit by the **19th**.

---

## Worked example (outline)

```
EmpRefs: 123/AB456, PeriodEnd 2025-05-05
RecoverableAmountsYTD: SMP recovered 1,500.00 + NIC compensation 127.50 (Small Employers' Relief: 8.5%)
CISDeductionsSuffered YTD: 3,200.00
ApprenticeshipLevy: not due (under £3m pay bill) 
EmploymentAllowance: claimed
→ reduces the month's PAYE liability accordingly
```

Wrapped in the GovTalkMessage with IRmark and submitted to HMRC by the 19th.

---

## Validation checklist

- [ ] **Current tax-year** RTI/GovTalk schema (`HMRC-PAYE-RTI-EPS`) used
- [ ] GovTalk envelope correct: Class/Qualifier/Function, EmpRefs, authenticated SenderID, **IRmark**
- [ ] Statutory-pay recovery + NIC compensation reported **YTD**; CIS suffered **YTD** (companies)
- [ ] Apprenticeship Levy (YTD + allowance) and **Employment Allowance** claim set where applicable
- [ ] **No-payment / period-of-inactivity** indicator used when no FPS is due (with date range)
- [ ] DateSchemeCeased set if closing the PAYE scheme
- [ ] Schema-validated; submitted by the **19th** of the following tax month

---

*Last updated: 2026-09-27 — RTI schema, Employment Allowance, and Apprenticeship Levy parameters change each tax year; confirm the current EPS schema version, allowances/thresholds, and submission rules against current HMRC RTI guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build PAYE RTI Full Payment Submission (FPS) XML

**Type:** Skill  
**Region:** uk  
**Skill ID:** `ee08e425-6514-432b-95b3-4a33b80a8f62`

Convert a payroll run into the HMRC PAYE Real Time Information Full Payment Submission (FPS) GovTalk XML (HMRC-PAYE-RTI-FPS) — envelope with IRmark and EmpRefs, per-employee pay/tax/NIC reported this period and year-to-date, NI category and LEL/PT/UEL bands, tax code basis, student-loan and statutory payments, starter/leaver handling, and a worked example sent on or before payday

**Full skill instructions — Build PAYE RTI Full Payment Submission (FPS) XML:**

# Build PAYE RTI Full Payment Submission (FPS XML)

## Skill: Convert a payroll run into an HMRC RTI Full Payment Submission

**Region:** United Kingdom
**Category:** Payroll — PAYE Real Time Information (RTI)
**Does:** Takes a payroll run and assembles the **Full Payment Submission (FPS)** — the GovTalk XML employers send to HMRC **on or before** each payday to report pay, tax, and National Insurance for every employee under PAYE Real Time Information.
**Spec:** HMRC PAYE RTI — GovTalk message `HMRC-PAYE-RTI-FPS` (current schema version)

> The FPS is the core **per-payday** RTI submission; the **Employer Payment Summary (EPS)** reports period adjustments (recoverable statutory pay, CIS deductions suffered, nil payments). The FPS uses the **GovTalk envelope** with an **IRmark** and carries cumulative **year-to-date** figures alongside this period's. Validate against the **current tax-year** RTI schema (rates/bands and schema change each April).

---

## When this applies

- Send an FPS **on or before** the date employees are paid, every pay run, for the tax year (6 April–5 April).
- A new employee's starter information (and a leaver's date) is carried in the FPS; corrections are made by a later FPS (or, for some, an EPS / Earlier Year Update successor process).

---

## Message structure (GovTalk → FPS)

```
GovTalkMessage
  EnvelopeVersion, Header (MessageDetails: Class=HMRC-PAYE-RTI-FPS, Qualifier, Function)
  GovTalkDetails (Keys: TaxOfficeNumber/Reference), ChannelRouting
  Body
    IRenvelope
      IRheader (Sender, PeriodEnd, IRmark, SenderID/Authentication)
      FullPaymentSubmission
        EmpRefs (Office number / PAYE reference / AO reference)
        Employee (repeating):
          EmployeeDetails (NINO, name, address, DOB, gender)
          Employment (starter/leaver info, irregular-payment flag, payment to a leaver)
            Payment (pay date, pay frequency, tax period/week-month number)
              Pay & deductions: taxable pay, tax deducted (this period + YTD)
              NICs: NI category letter, earnings at LEL/PT/UEL bands, employee & employer NIC (period + YTD)
              Student loan, postgraduate loan, statutory payments (SMP/SPP/etc.)
```

---

## Data rules

- **Identify each employee by NINO** where held; if not, provide full name, address, DOB, and gender so HMRC can match — a missing/invalid NINO degrades matching.
- **Year-to-date figures are mandatory** and must be internally consistent: this period's pay/tax/NIC added to the prior YTD equals the new YTD reported.
- **NICs** are reported by **NI category letter** with earnings split across the **LEL / PT / UEL** thresholds; employee and employer NIC are computed on the relevant bands for the category (verify the current-year thresholds and rates).
- **Tax** is computed on the operative tax code (cumulative or week-1/month-1 basis); report the tax code and the period/cumulative figures.
- **Starters/leavers:** a starter carries the starter declaration and (if provided) previous-employment pay/tax; a leaver carries the leaving date; payments after leaving set the appropriate flag.
- The submission carries an **IRmark** (message digest) and authenticated SenderID; it must validate against the GovTalk/RTI schema before transmission via the Transaction Engine.

---

## Worked example (one employee, monthly — outline)

```
EmpRefs: 123/AB456
Employee: NINO=QQ123456C, Jane Doe, tax code 1257L (cumulative)
  Payment: pay date 2025-05-31, frequency M, month no. 2
    Taxable pay this period 3000.00 ; YTD 6000.00
    Tax this period 390.40 ; YTD 780.60
    NI category A: earnings at LEL/PT/UEL bands → employee NIC + employer NIC (period + YTD)
    Student loan plan 2: deduction this period + YTD
```

Wrapped in the GovTalkMessage with IRmark and submitted to HMRC on or before payday.

---

## Validation checklist

- [ ] **Current tax-year** RTI/GovTalk schema (`HMRC-PAYE-RTI-FPS`) used; rates/bands current
- [ ] GovTalk envelope correct: Class/Qualifier/Function, EmpRefs (office/PAYE/AO), authenticated SenderID, **IRmark**
- [ ] Each employee identified by **NINO** (or full identity for matching)
- [ ] Pay, tax, and NIC reported **this period and YTD**; YTD = prior YTD + this period
- [ ] **NI category letter** correct; earnings split across LEL/PT/UEL; employee & employer NIC computed
- [ ] Tax code and basis (cumulative / wk1-mth1) correct; student/PG loan and statutory payments included
- [ ] Starter declaration / leaver date / payment-after-leaving flags set as applicable
- [ ] Schema-validated; submitted **on or before** the pay date

---

*Last updated: 2026-09-27 — PAYE rates, NIC thresholds, and the RTI schema change every tax year (April); confirm the current FPS schema version, tax/NIC thresholds and rates, and submission rules against current HMRC RTI guidance before use.*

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
