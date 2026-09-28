# Agent: Australia Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Australia: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Australia  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 3  
**Agent ID:** `ca2b2692-c6e9-5c72-8792-99bffa936a80`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Australia Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build Single Touch Payroll (STP) Phase 2 Pay Event; Build a SuperStream Contribution Message; Build the TFN Declaration Report.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build Single Touch Payroll (STP) Phase 2 Pay Event

**Type:** Skill  
**Region:** australia  
**Skill ID:** `247d75cf-f55c-446d-85b7-4723e96160a8`

Convert a pay run into a Single Touch Payroll Phase 2 pay event reported to the ATO via SBR2 — YTD gross with the STP2 disaggregation of gross, PAYG withholding and super, keyed by ABN/WPN, BMS ID and payee TFN

**Full skill instructions — Build Single Touch Payroll (STP) Phase 2 Pay Event:**

# Build Single Touch Payroll (STP) Phase 2 Pay Event

## Skill: Convert a pay run into the STP Phase 2 pay event reported to the ATO

**Region:** Australia
**Category:** Payroll — Single Touch Payroll (STP) reporting
**Does:** Takes an ordinary pay run and produces the Single Touch Payroll Phase 2 pay event (the `payevnt` / `payeventemp` message) lodged with the ATO through the Standard Business Reporting (SBR2) channel, carrying employer details, per-payee year-to-date gross, PAYG withholding and super, with gross disaggregated into the STP2 income components.
**System:** ATO Single Touch Payroll (STP) Phase 2 via SBR2

> The STP pay event reports cumulative year-to-date amounts, not just this period's figures — the latest accepted YTD set replaces the previous one. It must be lodged on or before the day employees are paid. Validate against the current ATO STP Phase 2 business implementation guide before sending.

---

## When this applies

- You run payroll and make a payment of salary, wages, or other payments subject to PAYG withholding to an employee.
- You must report each pay event to the ATO on or before the payday (the `RP` reporting party / payer).
- Applies to STP Phase 2 reporting, which requires the disaggregation of gross and additional payee attributes (employment basis, income type, tax treatment code) over and above Phase 1.

---

## Input data required

| Input | STP / payroll term |
|---|---|
| Employer ABN or WPN; branch number | Payer ABN (BMS payer identifier) / Withholding Payer Number |
| BMS identifier (your payroll software's ID) | BMS ID |
| Pay/Update indicator, run date, pay period start/end | Pay event header |
| Payee TFN (or exemption code), payroll ID, name, DOB, address | Payee identification |
| Employment basis, income type, country code, tax treatment code | STP2 payee attributes |
| YTD gross disaggregated (see mapping), allowances, deductions | Income components |
| YTD PAYG amount withheld | Payee withholding |
| YTD employer super (SG) liability and reportable employer super (RESC) | Super entitlement |

Each payee carries a **TFN** (or a valid TFN exemption code, e.g. `000000000` where not provided) and the payer-assigned **payroll ID**. The **BMS ID** ties the YTD figures to the payroll system that generated them; changing BMS ID requires care to avoid duplicating YTD.

---

## Message structure (payevnt / payeventemp)

The pay event is one payer-level message (`payevnt`) containing one or more employee records (`payeventemp`):

```
PAYEVNT (payer level)
├── Australian Business Number / WPN, Branch
├── BMS Identifier
├── Pay/Update Date, Run Date-Time
├── Submission Id, Period totals (PAYEVNT signed amounts)
└── PAYEVNTEMP (one per payee)
    ├── Payee TFN (or exemption), Payroll ID, Name, DOB, Address
    ├── Employment Basis (F/P/C/L/D), Income Type, Country Code
    ├── Tax Treatment Code (6-char, e.g. RTXXXX)
    ├── Income Stream Collection
    │   ├── Gross (disaggregated — see below)
    │   ├── PAYG Amount Withheld (YTD)
    │   ├── Allowances (by type code: CD, TD, KN, LD, MD, QN, TR, OD ...)
    │   ├── Deductions (Union/Professional Assoc; Child Support G/D)
    │   ├── Lump Sum (A/B/D/E/W), ETP collection
    │   └── Super Entitlements (SG liability; RESC; OSO)
    └── ...
```

**Disaggregation of gross (STP2):** Phase 2 splits what Phase 1 reported as a single "gross" into separately reported components. Report YTD amounts for: **Gross** (residual), **Paid Leave**, **Allowances** (itemised by type), **Overtime**, **Bonuses and Commissions**, **Directors' Fees**, **Salary Sacrifice** (S — superannuation, O — other employee benefits), **Lump Sum** payments and **ETP** separately. Amounts are signed and cumulative for the financial year.

---

## Calculation rules

- All amounts are **year-to-date** for the current financial year (1 July – 30 June), not per-pay; the ATO retains the latest accepted YTD per payee/payroll ID.
- The reported residual **Gross** = total ordinary earnings minus the amounts moved out into Paid Leave, Overtime, Bonuses/Commissions, Directors' Fees, Allowances, Salary Sacrifice and Lump Sums (those are reported in their own fields, not inside Gross).
- **Salary sacrifice** is reported as a positive amount in its own component and is excluded from Gross (it reduces taxable gross).
- **PAYG amount withheld** is the YTD withholding for the payee; the payer-level period total reconciles to the sum across payees for the period.
- **Super:** report the YTD **SG liability** (super guarantee — 11.5% of ordinary time earnings for 2024–25, scheduled to be 12% from 1 July 2025) and any **RESC** separately.
- A **Pay** event sets new YTD; an **Update** event corrects YTD without an associated payment.

---

## Worked example (one payee, financial year to date)

```json
{
  "PAYEVNT": {
    "Australian.BusinessNumber.Identifier": "53004085616",
    "Organisation.PayrollHeadcount.Number": 1,
    "Software.Information.BusinessManagementSystemIdentifier": "BMS-ACME-001",
    "PayEvent.RunDateTime.Generation.Datetime": "2025-08-15T18:05:00",
    "Payer.PayPeriod.StartDate": "2025-08-01",
    "Payer.PayPeriod.EndDate": "2025-08-15",
    "Payer.MessageTimestamp.Generation.Datetime": "2025-08-15T18:05:00",
    "Payer.TotalPaymentAmount": 4200.00,
    "Payer.IncomeTaxAndSuperablePeriod.PayAsYouGoWithholding.TaxAmount": 980.00,
    "PAYEVNTEMP": [
      {
        "Payee.TaxFileNumber.Identifier": "123456782",
        "Payee.PayrollIdentifier": "EMP-0042",
        "Payee.Person.FamilyName.Text": "Nguyen",
        "Payee.Person.GivenName.Text": "Priya",
        "Payee.Birth.Date": "1990-04-12",
        "Payee.EmploymentBasis.Code": "F",
        "Income.Stream.Type.Code": "SAW",
        "Payee.Income.TaxTreatment.Code": "RTXXXX",
        "Income": {
          "Gross.Payments.Amount": 38000.00,
          "PaidLeave": [{ "Type.Code": "O", "Payments.Amount": 1800.00 }],
          "Overtime.Payments.Amount": 1200.00,
          "BonusesAndCommissions.Payments.Amount": 0.00,
          "Allowances": [
            { "Type.Code": "CD", "Payments.Amount": 600.00 },
            { "Type.Code": "TD", "Payments.Amount": 320.00 }
          ],
          "SalarySacrifice": [{ "Type.Code": "S", "Payments.Amount": 2000.00 }],
          "PayAsYouGoWithholding.Tax.Withheld.Amount": 8600.00
        },
        "Super": [
          { "Entitlement.Type.Code": "SGC", "Payments.Amount": 4800.00 },
          { "Entitlement.Type.Code": "RESC", "Payments.Amount": 2000.00 }
        ]
      }
    ]
  }
}
```

This is the logical payload; the SBR2 channel transports it as the `payevnt`/`payeventemp` XBRL/XML message. Code values (income type `SAW`, allowance types `CD`/`TD`, salary sacrifice `S`, super `SGC`/`RESC`, tax treatment code) follow the ATO STP Phase 2 lists.

---

## Validation checklist

- [ ] Payer ABN (or WPN) and branch present; BMS ID matches the system that holds the YTD
- [ ] Pay/Update indicator and payday set; lodged on or before the date employees are paid
- [ ] Each payee has a TFN (or valid exemption code) and a stable payroll ID
- [ ] STP2 payee attributes present: employment basis, income type, tax treatment code
- [ ] Gross is disaggregated — paid leave, overtime, bonuses/commissions, directors' fees, allowances (itemised), salary sacrifice and lump sums reported in their own fields, not in Gross
- [ ] All income, withholding and super amounts are financial-year YTD, not per-pay
- [ ] Super reports SG liability and RESC separately at the current SG rate
- [ ] Payer-level period totals reconcile to the sum of payee amounts for the period

---

*Last updated: 2026-09-27 — confirm the active schema version, field codes, and ATO/portal requirements against the current Australian Taxation Office specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build a SuperStream Contribution Message

**Type:** Skill  
**Region:** australia  
**Skill ID:** `a46c691b-c6b3-4d68-9509-a1f58376f9e6`

Convert employer superannuation-guarantee and other contributions into the SuperStream contribution data message (SBR/ISO 20022-based MIG) sent with the matching payment to APRA funds (USI) and SMSFs (ABN+ESA) via a clearing house, linked by the Payment Reference Number

**Full skill instructions — Build a SuperStream Contribution Message:**

# Build a SuperStream Contribution Message

## Skill: Convert super contributions into the SuperStream contribution data message

**Region:** Australia
**Category:** Superannuation — SuperStream
**Does:** Takes employer superannuation-guarantee (SG) and other contributions and produces the **SuperStream** contribution data message — the standardised, machine-readable payload (SBR-aligned, ISO 20022-based) sent with the matching payment to super funds via a clearing house, SMSF messaging provider, or payroll/gateway.
**Standard:** SuperStream Data and Payment Standards (the **MIG** — Message Implementation Guide for SuperStreamContributionsAndRollovers, ISO 20022) · ATO

> SuperStream mandates that employers send contributions **data and money electronically** in a standard format; data and payment are linked by a **Payment Reference Number (PRN)**. The data message conforms to the SuperStream **MIG** (an ISO 20022 alt-format). Most employers transmit via a clearing house (e.g. the ATO Small Business Superannuation Clearing House) or their payroll's gateway. Confirm the current MIG version before generating.

---

## When this applies

- Employers paying super contributions for employees (SG, salary sacrifice, voluntary).
- Quarterly SG deadlines (28th after quarter-end), or per pay cycle; **payday super** changes are scheduled — confirm the applicable timing.
- SMSF and APRA fund destinations (each identified by USI/ABN + ESA for SMSFs).

---

## Input data required

| Group | Fields |
|---|---|
| Employer | ABN, name, contact, the **PRN** linking data to payment |
| Payment | total amount, payment method, payment reference, period |
| Member | name, DOB, address, **TFN**, member client ID, employment start |
| Fund destination | **USI** (APRA fund) or fund ABN + **ESA** + bank account (SMSF) |
| Contribution amounts | SG, award/employer additional, salary sacrifice, member voluntary, per member |

---

## Structure (SuperStream contribution message)

```
SuperStreamContribution (ISO 20022-based, per MIG)
├── Employer (ABN, Name, PaymentReferenceNumber)
├── Payment (Amount, Method, Reference, Period)
└── ContributionsForMember ...
    ├── Member (Name, DOB, TFN, ClientId, Address)
    ├── FundDestination (USI | SMSF ABN+ESA, BSB/Account)
    └── Contribution amounts (SG, Salary Sacrifice, Member Voluntary, Employer Additional)
```

The message is commonly produced as the SuperStream alt-format (CSV/XML) accepted by the gateway/clearing house; the **PRN** must match the associated payment.

---

## Calculation rules

- **SG amount** = ordinary time earnings (OTE) × the current SG rate (confirm the rate for the period).
- Aggregate per member and per fund destination; the **payment total** must equal the sum of contribution amounts in the message.
- TFN should be supplied to avoid higher no-TFN tax on contributions; member matching uses name/DOB/TFN/client ID.

---

## Worked example (one member, outline)

```
EmployerABN: 53004085616   PRN: PRN20260428-0001   PaymentTotal: 1200.00 AUD  Period: 2026Q1
Member: Jane Citizen  DOB: 1990-05-01  TFN: 123456782  ClientId: E0007
  FundDestination: USI=ABC0001AU  (APRA fund)
  Contribution: SuperGuarantee = 1200.00
```

(SG 1,200.00 = OTE 10,000.00 × current SG rate (12%); payment of 1,200.00 carries the same PRN.)

---

## Validation checklist

- [ ] Employer ABN and a unique **PRN** that matches the associated payment
- [ ] Each member: name, DOB, **TFN** (where available), client ID
- [ ] Fund destination valid: **USI** for APRA funds, or ABN + **ESA** + bank account for SMSFs
- [ ] Contribution types itemised per member; **payment total = sum of contributions**
- [ ] Message conforms to the current SuperStream **MIG**; transmitted via clearing house/gateway

---

*Last updated: 2026-09-27 — confirm the active SuperStream MIG version, the current SG rate and payday-super timing, and your clearing-house/gateway format against the current ATO specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the TFN Declaration Report

**Type:** Skill  
**Region:** australia  
**Skill ID:** `108c754b-d3b6-42b7-a0f9-8da2fc3d8528`

Convert new-employee TFN declaration data into the ATO electronic TFN declaration report XML — payee TFN/exemption codes, residency status, tax-free threshold, STSL debt, and basis of payment, aligned with STP Phase 2

**Full skill instructions — Build the TFN Declaration Report:**

# Build the TFN Declaration Report into ATO XML

## Skill: Convert new-employee TFN declaration data into the ATO electronic TFN declaration report

**Region:** Australia
**Category:** Payroll — TFN Declaration (ATO; STP Phase 2 onboarding)
**Does:** Takes new-employee Tax File Number declaration data and produces the **ATO electronic TFN declaration report** XML — payee TFN/exemption, residency, tax-free threshold, and study/training loan flags that set the payee's tax treatment.
**Standard:** ATO TFN declaration electronic reporting; tax-treatment data also conveyed via STP Phase 2.

> Under **STP Phase 2**, the payee's tax circumstances are usually reported through the employer's STP pay event (tax treatment code), and a separate TFN declaration report is often no longer lodged. Produce this report only where your process still lodges TFN declaration data electronically. Validate against the current ATO specification before lodging. The employee must still complete and the employer retain the TFN declaration.

---

## When this applies

- A new payee provides a TFN declaration and the employer reports the tax-affecting details to the ATO (electronically, where still required) and configures payroll withholding.
- The same inputs drive the **STP Phase 2 tax treatment code** (see `payroll/skills/build-stp-pay-event.md`).
- Not for the pay/withholding amounts themselves (those flow through STP).

---

## Conversion procedure

1. **Read the source.** Accept the completed TFN declaration (form fields/CSV/JSON) plus the payer ABN and branch. Identify each payee.
2. **Extract fields.** Payee TFN (or an exemption code), name, date of birth, address, residency status, tax-free-threshold claim, study/training support loan (STSL) flag, and basis of payment. If the **payer ABN**, payee name, or TFN/exemption is missing, stop and ask.
3. **Normalize.** TFN digits only (or a valid exemption code). Dates `YYYY-MM-DD`. Booleans to `yes`/`no` (or the spec's `Y`/`N`).
4. **Derive** the residency/threshold/loan combination that sets the tax treatment; ensure the tax-free threshold is claimed with only one employer.
5. **Emit the XML** report per the structure and worked example.
6. **Validate** with the checklist.

---

## Source → TFN declaration field map

| From the source | → Target element |
|---|---|
| Payer ABN | `Payer/ABN` |
| Payer branch | `Payer/BranchNumber` |
| Payee TFN (or exemption) | `Payee/TFN` |
| Payee name | `Payee/Name` |
| Date of birth | `Payee/DateOfBirth` |
| Residency status | `Payee/ResidencyStatus` |
| Tax-free threshold claimed | `Payee/TaxFreeThreshold` |
| STSL (HELP/SSL/TSL) debt | `Payee/StudyTrainingLoan` |
| Basis of payment | `Payee/BasisOfPayment` |

---

## Document structure

```
TFNDeclarationReport
├── Payer
│   ├── ABN
│   ├── BranchNumber
│   └── Name
└── Payee ...                 (one per declaration)
    ├── TFN                   (digits or exemption code)
    ├── Name / DateOfBirth / Address
    ├── ResidencyStatus       (resident / foreign / WHM)
    ├── TaxFreeThreshold      (yes/no)
    ├── StudyTrainingLoan     (yes/no)
    └── BasisOfPayment        (F/P/C/L/N)
```

---

## Code tables

### TFN exemption codes (when no TFN provided)

| Code | Meaning |
|---|---|
| `000000000` | New payee — TFN not yet provided / applying within 28 days |
| `111111111` | Payee has applied for a TFN (use during the 28-day window) |
| `333333333` | Payee is under 18 and earns below the threshold |
| `444444444` | Payee is a recipient of a social-security/Centrelink pension or benefit |
| `987654321` | Payee chose not to quote and is not claiming an exemption |

### Basis of payment

| Code | Meaning |
|---|---|
| `F` | Full-time employment |
| `P` | Part-time employment |
| `C` | Casual employment |
| `L` | Labour hire |
| `N` | Non-employment (e.g. superannuation income stream) |

### Residency status

| Code | Meaning |
|---|---|
| `resident` | Australian resident for tax purposes |
| `foreign` | Foreign resident |
| `whm` | Working holiday maker |

---

## Calculation rules

- **TFN** is 9 digits (no spaces); if absent, use the appropriate **exemption code** above — never invent a TFN.
- **Tax-free threshold** should be `yes` for only one employer at a time; a foreign resident cannot claim it.
- The **tax treatment** derives from residency + threshold + STSL + medicare-levy variations; this report carries the declaration data that feeds it.
- Validate the TFN format/algorithm where your tooling supports it; flag invalid TFNs.

---

## Worked example (end-to-end)

### Input — new employee TFN declaration

```
Payer ABN 53004085616, branch 001, Sunrise Cafe Pty Ltd
Payee: Alex Tan, DOB 1995-03-12, TFN 123456782
Australian resident, claims tax-free threshold, has a HELP debt, part-time
```

### After normalization (intermediate)

```
TFN 123456782 ; residency resident ; threshold yes ; STSL yes ; basis P
DOB 1995-03-12 ; ABN 53004085616 ; branch 001
```

### Output — TFN declaration report XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<TFNDeclarationReport>
  <Payer>
    <ABN>53004085616</ABN>
    <BranchNumber>001</BranchNumber>
    <Name>Sunrise Cafe Pty Ltd</Name>
  </Payer>
  <Payee>
    <TFN>123456782</TFN>
    <Name>
      <FamilyName>Tan</FamilyName>
      <GivenName>Alex</GivenName>
    </Name>
    <DateOfBirth>1995-03-12</DateOfBirth>
    <ResidencyStatus>resident</ResidencyStatus>
    <TaxFreeThreshold>yes</TaxFreeThreshold>
    <StudyTrainingLoan>yes</StudyTrainingLoan>
    <BasisOfPayment>P</BasisOfPayment>
  </Payee>
</TFNDeclarationReport>
```

Normalisations shown: TFN kept as 9 digits `123456782`; threshold and HELP flags to `yes`; residency `resident`; basis of payment part-time → `P`; DOB to `YYYY-MM-DD`.

---

## Validation checklist

- [ ] Payer ABN/branch and each payee's name captured; nothing invented
- [ ] Payee TFN is 9 digits, or a valid exemption code is used (no fabricated TFN)
- [ ] Residency status set; tax-free threshold not claimed by a foreign resident
- [ ] Tax-free threshold claimed with only one employer
- [ ] STSL (HELP/SSL/TSL) and basis-of-payment flags set correctly
- [ ] Dates `YYYY-MM-DD`; report aligns with the STP Phase 2 tax treatment code
- [ ] Validated against the current ATO TFN declaration specification before lodging

---

*Last updated: 2026-06-13 — verify the current ATO TFN declaration electronic specification, STP Phase 2 tax-treatment reporting, and exemption codes before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payroll & Workforce Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
