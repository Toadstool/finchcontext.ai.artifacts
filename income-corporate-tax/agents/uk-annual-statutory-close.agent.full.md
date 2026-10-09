# Agent: United Kingdom Annual Statutory Close Agent

Complex, multi-step Annual Statutory Close process for United Kingdom: the UK year-end close — PAYE year-end (final FPS, EPS) and P11D benefits, the iXBRL statutory accounts, the CT600 corporation-tax return built from those accounts, and the Companies House accounts and confirmation statement, all reconciled to one set of figures. Orchestrates 6 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Kingdom  
**Process:** Annual Statutory Close  
**Skill steps:** 6  
**Agent ID:** `8fbadd14-bbc6-52b4-8b04-25a34d68ed30`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Kingdom Annual Statutory Close cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build PAYE RTI Full Payment Submission (FPS) XML; Build PAYE RTI Employer Payment Summary (EPS XML); Build P11D and P11D(b) Benefits Returns; File Companies House Accounts (iXBRL); Build Company Tax Return (CT600 + iXBRL Accounts); File Companies House Confirmation Statement (CS01).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build PAYE RTI Full Payment Submission (FPS) XML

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

### Step 3: Build PAYE RTI Employer Payment Summary (EPS XML)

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

### Step 4: Build P11D and P11D(b) Benefits Returns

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

### Step 5: File Companies House Accounts (iXBRL)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `eddb9483-f0ba-414c-b79b-fb29e1552efb`

Assemble a company's statutory accounts into iXBRL for online filing to Companies House — tagged against the FRC taxonomy (FRS 105/102/full), CRN entity context, GBP facts, full vs filleted small/micro accounts, comparatives, reconciliation to signed accounts (and the CT600 package), filed by the deadline, with a worked example.

**Full skill instructions — File Companies House Accounts (iXBRL):**

# File Companies House Accounts (iXBRL)

## Skill: Assemble company accounts into iXBRL filed to Companies House

**Region:** United Kingdom
**Category:** Government — Companies House
**Does:** Takes a company's statutory accounts and assembles the **iXBRL accounts** for online filing to **Companies House**, tagging the financial statements against the FRC taxonomy (the same iXBRL accounts used in the CT600 package).
**Spec:** **Companies House** online filing — **iXBRL** accounts against the **FRC taxonomy suite** (FRS 101/102/105, full/micro/small)

> Files the annual accounts that must be delivered to the registrar. The iXBRL accounts here are the same component embedded in the HMRC CT600 package (see income-corporate-tax/generate-ct600-and-ixbrl-accounts). Tag/element names follow the FRC taxonomy, not a verbatim schema.

---
## When this applies
- A company delivering its **annual accounts** to Companies House (private companies generally **9 months** after the accounting reference date; public companies 6 months).
- Accounts prepared under **FRS 105** (micro-entity), **FRS 102 section 1A** (small), or full **FRS 102/101**; choice drives the taxonomy and required tags.
- Filed via Companies House online (or jointly with HMRC), increasingly via the WebFiling/software route as paper filing is phased out.

---
## Structure (accounts → iXBRL)
```
iXBRL (XHTML + inline XBRL):
  - schemaRef -> FRC taxonomy entry point (FRS 102 / 105 / full)
  - context: entity (CRN), period (instant = ARD, duration = year)
  - units: iso4217:GBP, pure
  - tagged facts:
      balance sheet (fixed assets, current assets, creditors, net assets,
        capital & reserves)
      profit & loss (where filed)
      notes, director's statements, accounting policies
  - filing options: full vs filleted (small/micro) accounts
```

---
## Data rules
- **Identifiers** — company **CRN** (Companies House number) in the entity context; company name consistent with the register.
- **Currency** — **GBP** (iso4217:GBP); monetary facts tagged with correct sign and decimals.
- **Taxonomy/regime** — entry point matches the accounts standard (micro/small/full); mandatory minimum tagging met.
- **Period** — accounting reference date drives the instant/duration contexts; comparatives tagged.
- **Filleting** — small/micro companies may file **filleted** accounts (omit P&L/directors' report) — tag accordingly.
- **Consistency** — figures must match the signed accounts and (if filed jointly) the CT600 computations.

---
## Worked example (outline)
```
Acme Ltd, CRN 01234567, year ended 2025-12-31, FRS 102 1A (small, filleted)
  Balance sheet: fixed assets £120,000; net current assets £45,000;
    net assets £165,000; shareholders' funds £165,000
  Contexts: instant 2025-12-31 (+ comparative 2024-12-31)
  unit iso4217:GBP; FRC FRS 102 entry point; filleted (no P&L filed)
```
Uploaded to Companies House online by the **filing deadline** (9 months after ARD for private companies).

---
## Validation checklist
- [ ] Correct **FRC taxonomy** entry point for the accounts standard
- [ ] Company **CRN** and name match the register
- [ ] Monetary facts in **GBP**, correct signs/decimals
- [ ] Mandatory minimum **tagging** complete; comparatives tagged
- [ ] **Filleted vs full** option applied correctly for size
- [ ] Figures reconcile to signed accounts (and CT600 if joint)
- [ ] Filed by the **deadline** (9 months private / 6 months public)

---
*Last updated: 2026-06-04 — confirm the current FRC taxonomy version, filing routes and deadlines against current authority (companieshouse.gov.uk, frc.org.uk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Company Tax Return (CT600 + iXBRL Accounts)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `7e2c5a90-4b16-4f8d-93a7-6c0e1d8b5f23`

Convert statutory accounts and tax computations into the HMRC Company Tax Return package — the CT600 form plus iXBRL accounts (FRC taxonomy) and iXBRL computations (CT computational taxonomy) — covering PCTCT from accounting profit, capital allowances and losses, the main/small-profits rate and marginal relief across financial-year boundaries, R&D and supplementary pages, CT600↔computations↔accounts reconciliation, and a worked example

**Full skill instructions — Build Company Tax Return (CT600 + iXBRL Accounts):**

# Build UK Company Tax Return (CT600 + iXBRL Accounts)

## Skill: Convert company accounts & computations into a CT600 Company Tax Return package

**Region:** United Kingdom
**Category:** Tax — Corporation Tax (CT600)
**Does:** Takes a company's statutory accounts and tax computations and assembles the **Company Tax Return** package — the **CT600** form plus **iXBRL accounts** (FRC taxonomy) and **iXBRL computations** (CT computational taxonomy) — for online submission to HMRC Corporation Tax.
**Spec:** HMRC Corporation Tax online — CT600 + Inline XBRL accounts & computations (FRC / CT taxonomies)

> A complete CT return is **three linked parts**: the CT600 (and any supplementary pages), the **accounts tagged in iXBRL**, and the **computations tagged in iXBRL**. HMRC requires the accounts and computations as iXBRL attachments. The accounts often also go to **Companies House** (a joint or separate filing). Box references below follow the CT600, not a verbatim schema.

---

## When this applies

- A company within the charge to Corporation Tax files a CT600 for each accounting period; the return is due **12 months after** the end of the accounting period (tax is payable **9 months and 1 day** after the period end — earlier for large companies via instalments).
- The accounting period for tax can differ from a long period of account (which is split into two returns).

---

## Package structure

```
CT600 form
   Company info (name, UTR, company registration number), accounting period
   Turnover, trading profit, other income, chargeable gains
   Profits chargeable to Corporation Tax (PCTCT)
   Tax calculation (rate, marginal relief), reliefs, R&D, losses
   Tax payable; supplementary pages (CT600A loans to participators, CT600L R&D, etc.)
iXBRL Accounts          statutory accounts tagged with the FRC (UK GAAP/IFRS) taxonomy
iXBRL Computations      tax computations tagged with the CT computational taxonomy
```

---

## Calculation rules

- **Compute PCTCT** by adjusting accounting profit for tax (add back disallowables, capital allowances instead of depreciation, deduct/relieve losses) — the **computations** evidence this and are tagged in iXBRL.
- **Corporation Tax** is charged at the applicable rate(s): currently a **main rate (25%)** with the **small profits rate (19%)** and **marginal relief** between the lower/upper limits (limits divided by 1 plus the number of associated companies) — verify the rates/limits for the financial year(s) the period spans (apportion across FY boundaries).
- **Reliefs/credits** (R&D under the merged/ERIS schemes via CT600L, group relief, losses) reduce the liability; capital allowances (AIA, full expensing) are claimed in the computation.
- **The three parts must be consistent:** CT600 entries reconcile to the iXBRL computations, which reconcile to the iXBRL accounts (turnover, profit).
- iXBRL: every tagged fact needs a context (period + entity) and the accounts/computations must validate against the correct taxonomy.

---

## Worked example (outline)

```
Company UTR ..., CRN 01234567, period 2025-04-01..2026-03-31
Trading profit (accounts) 800,000; add back depreciation 50,000; capital allowances (120,000)
→ PCTCT 730,000
Tax @ 25% main rate = 182,500 (no marginal relief; profit > upper limit)
Less R&D / reliefs as applicable → tax payable
iXBRL accounts (FRC taxonomy, FRS 102 entry point) + iXBRL computations attached, reconciling to the CT600
```

Submitted as the CT600 + iXBRL accounts + iXBRL computations to HMRC Corporation Tax online.

---

## Validation checklist

- [ ] CT600 company identifiers (UTR, CRN) and **accounting period** correct; long period of account split into two returns
- [ ] **PCTCT** computed from accounting profit via the tax computation (disallowables, capital allowances, losses)
- [ ] CT rate(s) applied for the **financial year(s) the period spans** (main/small-profits/marginal relief; associated-company limits); apportioned across FY boundaries
- [ ] Reliefs/credits claimed on the correct supplementary pages (e.g. CT600L for R&D)
- [ ] **iXBRL accounts** (FRC taxonomy) and **iXBRL computations** (CT taxonomy) attached and valid
- [ ] CT600 ↔ computations ↔ accounts reconcile (turnover, profit, tax)
- [ ] Filed within 12 months of period end; tax paid by 9 months + 1 day (instalments if large)

---

*Last updated: 2026-09-27 — CT rates, limits, reliefs (e.g. R&D scheme changes), and taxonomies change each financial year; confirm the current rates/limits, supplementary pages, and iXBRL taxonomy versions against current HMRC Corporation Tax guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: File Companies House Confirmation Statement (CS01)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `88b1171f-263d-4a5a-9983-9bc99b478d83`

Convert a company's registered details into the confirmation statement (CS01) — the annual check that the Companies House record is up to date (registered office, officers, shareholders, SIC codes, statement of capital, and People with Significant Control) — for online/structured submission, with a worked example

**Full skill instructions — File Companies House Confirmation Statement (CS01):**

# File Companies House Confirmation Statement (CS01)

## Skill: Convert company register data into a confirmation statement

**Region:** United Kingdom
**Category:** Company law — Companies House (CS01)
**Does:** Takes a company's registered details and assembles the **confirmation statement (CS01)** — the annual check that Companies House's record is up to date (registered office, officers, shareholders, SIC codes, and **People with Significant Control**) — for online/structured submission.
**Spec:** Companies House — Confirmation Statement **CS01** (online filing / structured submission)

> The confirmation statement replaced the annual return; it **confirms** the public register is correct (and updates certain fields) at least once a year. Some changes (officers, registered office, PSC) are notified on their **own forms** as they happen; the CS01 confirms the position and updates SIC codes, shareholder/statement-of-capital details, and the trading-status of shares. Recent reforms (Economic Crime and Corporate Transparency Act) add a **registered email address** and **lawful-purpose** statements. Field references below follow the CS01.

---

## When this applies

- Every company files a confirmation statement at least once every **12 months** (by the confirmation date + a 14-day filing window). A company may file more often after changes.
- Filing requires the company's authentication and confirms (or corrects) the registered information as at the **confirmation date**.

---

## Structure (CS01)

```
Company identification    company number, name
Confirmation date         the "made up to" date
Confirmed/updated items:
   principal business activities (SIC codes)
   statement of capital (shares, classes, aggregate nominal value, amounts paid)
   shareholders (for companies with share capital): names + shareholdings, transfers
   trading status of shares (traded on a market?)
   registered office & officers — confirmed (changes via own forms)
People with Significant Control (PSC)   confirmed/updated
Statements (ECCTA)        registered email address; lawful-purpose confirmation
Declaration               authorised person confirms the record is correct
```

---

## Data rules

- **Confirm or update each reviewable item** as at the **confirmation date**: SIC codes, the **statement of capital**, shareholder details (including share transfers since the last statement), and the trading status of shares.
- **PSC information** must be confirmed/updated (the people/entities with significant control — typically >25% shares/votes or significant influence); PSC changes are also notifiable on their own forms when they occur.
- **Officers and registered office** are *confirmed* on the CS01 but *changed* via the dedicated forms (AP01/TM01/AD01 etc.) — the CS01 doesn't itself change them.
- **ECCTA additions:** provide a **registered email address** and the **lawful-purpose** confirmation as required by the current rules.
- Even with **no changes**, a confirmation statement must still be filed to confirm the record.

---

## Worked example (outline)

```
Company: 01234567, ACME LTD
Confirmation date: 2025-05-31
SIC codes: 62012 (business and domestic software development) — confirmed
Statement of capital: 100 ordinary shares £1 each, fully paid — confirmed
Shareholders: J. Doe 60, R. Roe 40 — confirmed (no transfers)
Shares traded on a market: No
PSC: J. Doe — ownership of 60% of shares; R. Roe — ownership of 40% of shares → confirmed
Registered email address provided; lawful-purpose statement confirmed
Declaration: director
```

Submitted to Companies House as the CS01.

---

## Validation checklist

- [ ] **Confirmation date** correct; filed within the 14-day window of the review period
- [ ] **SIC codes**, **statement of capital**, and **shareholder** details confirmed/updated (incl. share transfers)
- [ ] **Trading status** of shares stated
- [ ] **PSC** information confirmed/updated; separate PSC event forms filed where changes occurred
- [ ] Officers/registered office confirmed (actual changes filed on their **own forms**)
- [ ] **ECCTA**: registered email address and lawful-purpose confirmation provided
- [ ] Confirmation statement filed even if **no changes**; authorised declaration made

---

*Last updated: 2026-09-27 — Companies House requirements are changing under the Economic Crime and Corporate Transparency Act (registered email, identity verification, lawful-purpose statements); confirm the current CS01 fields, ECCTA obligations, and the filing window against current Companies House (gov.uk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Annual Statutory Close filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
