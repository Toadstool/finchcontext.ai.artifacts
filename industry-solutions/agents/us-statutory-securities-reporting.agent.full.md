# Agent: United States Statutory & Securities Reporting Agent

Complex, multi-step Statutory & Securities Reporting process for United States: the regulated-filer reporting cycle — NAIC statutory annual statement, ACORD P&C data message, SEC EDGAR inline XBRL, the high-frequency EDGAR XML filings (Section 16 ownership forms, 13F holdings, Form D offering notices), and the item-keyed brief of the filing once made. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Statutory & Securities Reporting  
**Skill steps:** 7  
**Agent ID:** `db6b75da-a104-5837-bac3-dccbee71a670`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United States Statutory & Securities Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build a NAIC Statutory Annual Statement Dataset; Build an ACORD P&C Data Message (XML); Build SEC EDGAR Inline XBRL (iXBRL); Build SEC Section 16 Ownership XML (Forms 3/4/5); Build SEC Form 13F Information Table XML; Build SEC Form D XML (Reg D Exempt Offering); Build an SEC Filing Brief (10-K / 10-Q / 8-K).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build a NAIC Statutory Annual Statement Dataset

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

### Step 3: Build an ACORD P&C Data Message (XML)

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

### Step 4: Build SEC EDGAR Inline XBRL (iXBRL)

**Type:** Skill  
**Region:** us  
**Skill ID:** `80c967e7-b1d5-4ab4-9991-dc2fae17708e`

Convert financial statements into SEC EDGAR Inline XBRL — facts (nonFraction/nonNumeric), contexts (period + entity CIK), units, dimensions (axis/member), scale/sign/decimals, custom-extension anchoring, calculation footing, and DEI cover data per the EDGAR Filer Manual and the current US-GAAP taxonomy, with a worked example

**Full skill instructions — Build SEC EDGAR Inline XBRL (iXBRL):**

# Build SEC EDGAR Inline XBRL (iXBRL)

## Skill: Convert financial statements into SEC EDGAR Inline XBRL

**Region:** United States
**Category:** SEC / Disclosure
**Does:** Takes a registrant's financial statements and tags them as **Inline XBRL (iXBRL)** — the XHTML-with-embedded-XBRL-facts format the SEC requires for the financial statements and cover data in 10-K, 10-Q, 8-K (financial exhibits), and registration statements filed on EDGAR.
**Spec:** SEC EDGAR Filer Manual (Vol. II) · Inline XBRL 1.1 · US-GAAP Financial Reporting Taxonomy + DEI taxonomy (FASB/SEC, annual release)

> Inline XBRL embeds machine-readable facts **inside the human-readable XHTML document**, so one file serves both. The authority is the **EDGAR Filer Manual** plus the **annually updated US-GAAP taxonomy** — using a stale taxonomy year is a common rejection cause. Filing requires EDGAR credentials (**CIK + CCC**, filer codes); operating companies (incl. smaller reporting companies, phased in) must tag in iXBRL.

---

## When this applies

- Financial statements (and certain cover-page/DEI data) in **10-K, 10-Q**, transition reports, many **8-K** financial exhibits, and **registration statements** (S-1, etc.).
- Foreign private issuers using **IFRS** tag against the IFRS taxonomy instead of US-GAAP (same mechanics).

---

## iXBRL building blocks

| Concept | Carries |
|---|---|
| **Fact** | a tagged value — `<ix:nonFraction>` (numeric) or `<ix:nonNumeric>` (text), inline in the XHTML |
| **Concept / element** | the taxonomy element the fact reports (e.g. `us-gaap:Revenues`, `us-gaap:Assets`) |
| **Context** | the **period** (instant vs duration) and **entity** (CIK) a fact applies to |
| **Unit** | for numeric facts — `iso4217:USD`, `xbrli:shares`, `USD/shares` |
| **Dimensions (axis/member)** | disaggregation — e.g. revenue by `srt:ProductOrServiceAxis` / a product member |
| **Scale / sign / decimals** | `scale="3"` (thousands), `sign="-"`, `decimals`/`precision` |
| **DEI** | document & entity information (form type, period, CIK, fiscal year focus, shares outstanding) |

---

## Tagging rules

- **Use standard taxonomy elements** wherever one fits; create a **custom extension element** only when no standard concept exists, and anchor it (via the definition/calculation linkbases) to the closest standard element.
- **Every fact needs a context** (period + entity CIK) and, if numeric, a **unit** and **decimals/scale**. The displayed number and the tagged value must reconcile after applying `scale` and `sign`.
- **Calculation relationships** (subtotals) must foot — tagged components must sum to the tagged total per the calculation linkbase, or EDGAR flags inconsistencies.
- **Dimensions** model breakdowns (segments, products, geography) using axes/members rather than inventing flat elements.
- **DEI cover data** is mandatory and must agree with the EDGAR submission header (form type, period of report, CIK, fiscal period focus).
- **Negated/labeled presentation:** use preferred labels and negation in the presentation linkbase so the rendered statement reads naturally without changing the underlying signed value.

---

## Worked example (one revenue fact, inline)

```html
<!-- "$1,234" thousands of revenue for FY2025; contextRef FY2025 = duration 2025-01-01..2025-12-31, entity CIK 0001234567; unitRef usd = iso4217:USD -->
Revenue:
<ix:nonFraction
   name="us-gaap:Revenues"
   contextRef="FY2025"
   unitRef="usd"
   decimals="-3"
   scale="3"
   format="ixt:num-dot-decimal">1,234</ix:nonFraction>
<!-- tagged value = 1,234 × 10^3 = $1,234,000 -->
```

With contexts/units declared in the hidden `<ix:header>` (`FY2025` period + entity CIK; `usd` unit), and the same XHTML rendering the visible financial statement.

---

## Validation checklist

- [ ] **Current-year US-GAAP (or IFRS) taxonomy** + DEI taxonomy used; EDGAR Filer Manual version confirmed
- [ ] Every fact has a **context** (period + entity CIK); numeric facts have a **unit** and **decimals/scale**
- [ ] Displayed values reconcile to tagged values after `scale`/`sign`; no rounding mismatches
- [ ] **Calculation linkbase foots** (components sum to totals); presentation labels read naturally
- [ ] **Custom extension elements** used only where necessary and **anchored** to standard concepts
- [ ] Disaggregations modeled with **dimensions** (axis/member), not ad-hoc elements
- [ ] **DEI** cover data complete and consistent with the EDGAR submission header (form type/period/CIK)
- [ ] Passes EDGAR/Arelle iXBRL validation (no errors) before submission with CIK/CCC

---

*Last updated: 2026-09-27 — the US-GAAP taxonomy and EDGAR Filer Manual update annually; confirm the current taxonomy year, element selection, iXBRL formatting, and EDGAR submission rules against the current SEC EDGAR Filer Manual and FASB taxonomy before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build SEC Section 16 Ownership XML (Forms 3/4/5)

**Type:** Skill  
**Region:** us  
**Skill ID:** `2064dcde-5468-4f02-8282-0dad123165ff`

Convert an insider transaction into EDGAR ownership XML for Forms 3/4/5 — transaction codes, 10b5-1 footnotes and a recomputed post-transaction balance — inside the 2-business-day clock

**Full skill instructions — Build SEC Section 16 Ownership XML (Forms 3/4/5):**

# Build SEC Section 16 Ownership XML (Forms 3/4/5)

## Skill: Convert an insider transaction record into an EDGAR ownership-form XML

**Region:** United States
**Category:** SEC — Section 16 Beneficial Ownership (Forms 3, 4, 5; EDGAR Ownership XML)
**Does:** Takes an insider's transaction details (grant, purchase, sale, exercise) and holdings and produces the **EDGAR ownership XML** for Form 3 (initial), Form 4 (transaction) or Form 5 (annual) — issuer/owner identity, non-derivative and derivative tables with transaction codes, and the **recomputed post-transaction beneficial-ownership balance** — ready for EDGAR Online Forms or a filer-agent submission.
**Standard:** EDGAR Ownership Documents XML technical specification (OWNERSHIP DOCUMENT schema)

> The AI builds the XML; filing requires EDGAR CIK/CCC codes. **Form 4 is due before the end of the second business day** after the transaction — the tightest statutory clock in securities reporting. The post-transaction shares-owned figure is a running balance: it must be **recomputed from the prior filing's balance ± this transaction**, never copied from a broker note. Footnotes carry anything the tables can't (10b5-1 plans, indirect ownership vehicles).

---

## When this applies

- Officers, directors and >10% owners of a company with a class of registered equity.
- Form 3 within 10 days of becoming an insider; Form 4 within 2 business days of a transaction; Form 5 within 45 days of fiscal year end for exempt/missed items.
- Not for 13D/13G (5% owners) or 13F (institutional managers — separate skill).

---

## Conversion procedure

1. **Read the source.** Accept the transaction as pasted text/JSON: issuer (name, ticker, CIK), owner (name, address, CIK, relationship), security, transaction date/code/shares/price, direct vs indirect, and the **prior beneficial-ownership balance** (from the last filed form). Ask for the prior balance if missing — the running balance cannot be derived without it.
2. **Pick the form** — 3 (initial position, no transactions), 4 (non-exempt transaction), 5 (year-end catch-up). This skill emits all three shapes; the example shows a Form 4.
3. **Classify each transaction** — table I (non-derivative) vs table II (derivative: options, RSUs with exercise/conversion terms); transaction **code** (P purchase, S sale, A grant, M exercise, F tax withholding…); acquired/disposed flag.
4. **Recompute the running balance** — prior balance + acquired − disposed per security and ownership form (direct/indirect).
5. **Attach footnotes** — 10b5-1 indicator with plan adoption date, weighted-average price ranges, indirect-ownership explanations.
6. **Emit the ownership XML** with remarks and the owner/issuer blocks; state the filing deadline.
7. **Validate** with the checklist.

---

## Source → ownership XML field map

| From the source | → XML element |
|---|---|
| Issuer name / ticker / CIK | `issuer/issuerName`, `issuerTradingSymbol`, `issuerCik` |
| Owner name / CIK / address | `reportingOwner/reportingOwnerId`, `reportingOwnerAddress` |
| Relationship | `reportingOwnerRelationship/isDirector`, `isOfficer` (+ `officerTitle`), `isTenPercentOwner` |
| Transaction date | `transactionDate/value` |
| Transaction code | `transactionCoding/transactionCode` |
| Shares / price | `transactionAmounts/transactionShares`, `transactionPricePerShare` |
| Acquired / disposed | `transactionAcquiredDisposedCode` |
| Post-transaction balance | `postTransactionAmounts/sharesOwnedFollowingTransaction` (recomputed) |
| Direct / indirect (+ nature) | `ownershipNature/directOrIndirectOwnership`, `natureOfOwnership` |
| 10b5-1 plan | `aff10b5One` + footnote with adoption date |

---

## Worked example (end-to-end)

### Input — broker confirmation (pasted)

```
Maria Chen, CFO of Example Tech Inc (ticker EXTC, issuer CIK 0001234567,
owner CIK 0007654321), sold 5,000 common shares at $42.10 on 2026-06-16
under her 10b5-1 plan adopted 2026-01-05. Prior Form 4 balance: 87,500 shares direct.
```

### After extraction + normalization (intermediate)

```json
{
  "form": "4",
  "deadline": "2026-06-18",
  "issuer": { "cik": "0001234567", "name": "Example Tech Inc", "ticker": "EXTC" },
  "owner": { "cik": "0007654321", "name": "Chen Maria", "relationship": { "officer": true, "title": "Chief Financial Officer" } },
  "transaction": { "security": "Common Stock", "date": "2026-06-16", "code": "S", "shares": 5000, "price": 42.10, "acquiredDisposed": "D", "tenB51": true, "planAdopted": "2026-01-05" },
  "balance": { "prior": 87500, "post": 82500, "ownership": "D" }
}
```

### Output — EDGAR ownership XML (Form 4)

```xml
<?xml version="1.0"?>
<ownershipDocument>
  <schemaVersion>X0508</schemaVersion>
  <documentType>4</documentType>
  <periodOfReport>2026-06-16</periodOfReport>
  <aff10b5One>1</aff10b5One>
  <issuer>
    <issuerCik>0001234567</issuerCik>
    <issuerName>Example Tech Inc</issuerName>
    <issuerTradingSymbol>EXTC</issuerTradingSymbol>
  </issuer>
  <reportingOwner>
    <reportingOwnerId>
      <rptOwnerCik>0007654321</rptOwnerCik>
      <rptOwnerName>Chen Maria</rptOwnerName>
    </reportingOwnerId>
    <reportingOwnerRelationship>
      <isOfficer>1</isOfficer>
      <officerTitle>Chief Financial Officer</officerTitle>
    </reportingOwnerRelationship>
  </reportingOwner>
  <nonDerivativeTable>
    <nonDerivativeTransaction>
      <securityTitle><value>Common Stock</value></securityTitle>
      <transactionDate><value>2026-06-16</value></transactionDate>
      <transactionCoding>
        <transactionFormType>4</transactionFormType>
        <transactionCode>S</transactionCode>
        <equitySwapInvolved>0</equitySwapInvolved>
      </transactionCoding>
      <transactionAmounts>
        <transactionShares><value>5000</value></transactionShares>
        <transactionPricePerShare><value>42.10</value></transactionPricePerShare>
        <transactionAcquiredDisposedCode><value>D</value></transactionAcquiredDisposedCode>
      </transactionAmounts>
      <postTransactionAmounts>
        <sharesOwnedFollowingTransaction><value>82500</value></sharesOwnedFollowingTransaction>
      </postTransactionAmounts>
      <ownershipNature>
        <directOrIndirectOwnership><value>D</value></directOrIndirectOwnership>
      </ownershipNature>
    </nonDerivativeTransaction>
  </nonDerivativeTable>
  <footnotes>
    <footnote id="F1">Sale effected pursuant to a Rule 10b5-1 trading plan adopted January 5, 2026.</footnote>
  </footnotes>
  <ownerSignature>
    <signatureName>/s/ Maria Chen</signatureName>
    <signatureDate>2026-06-17</signatureDate>
  </ownerSignature>
</ownershipDocument>
```

*Normalisation notes:* post-transaction balance **recomputed** 87,500 − 5,000 = 82,500; owner name in EDGAR conformance order (`Chen Maria`); the deadline is transaction date + 2 business days = **2026-06-18**; the 10b5-1 flag sets `aff10b5One` **and** footnote F1 with the plan-adoption date.

---

## Document structure

```
ownershipDocument
├── documentType (3 | 4 | 5) + periodOfReport + aff10b5One
├── issuer (CIK, name, ticker)
├── reportingOwner (ID, address, relationship)
├── nonDerivativeTable (Table I — holdings on Form 3; transactions on 4/5)
├── derivativeTable (Table II — options/RSUs: conversion price, exercise dates, underlying)
├── footnotes (F1…)
└── ownerSignature
```

---

## Code tables

### Transaction codes (selection)

| Code | Meaning |
|---|---|
| `P` | Open-market purchase |
| `S` | Open-market sale |
| `A` | Grant / award |
| `M` | Exercise or conversion of derivative |
| `F` | Shares withheld for tax on vesting/exercise |
| `G` | Gift |
| `D` | Disposition to the issuer |
| `C` | Conversion of derivative |

### Ownership

| Code | Meaning |
|---|---|
| `D` | Direct |
| `I` | Indirect — `natureOfOwnership` explains (trust, LLC, spouse…) |

---

## Calculation rules

- **Running balance** = prior filing's `sharesOwnedFollowingTransaction` + acquired − disposed, per security and per direct/indirect bucket. Multiple same-day transactions chain in table order.
- **Deadline**: Form 4 = transaction date + 2 **business** days; Form 3 = insider event + 10 calendar days; Form 5 = FYE + 45 days.
- Weighted-average prices need a footnote giving the range and offering the breakdown.
- Derivative rows must carry the underlying security and share count; exercises produce **two** rows (M in table II, matching A/D in table I).

---

## Validation checklist

- [ ] Correct form type; deadline computed and stated (2 business days for Form 4)
- [ ] Issuer/owner CIKs present; relationship boxes and officer title set
- [ ] Transaction code, A/D flag and price match the confirmation
- [ ] Post-transaction balance recomputed from the prior filing — mismatch with the broker note flagged
- [ ] Direct/indirect split with `natureOfOwnership` for every indirect line
- [ ] 10b5-1 indicator + adoption-date footnote when the plan applies
- [ ] XML validates against the current EDGAR ownership schema before submission

*Last updated: 2026-07-04 — verify the EDGAR Ownership XML schema version (X05xx), transaction-code list and 10b5-1 checkbox usage against the current EDGAR Filer Manual before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build SEC Form 13F Information Table XML

**Type:** Skill  
**Region:** us  
**Skill ID:** `bf0284de-3d60-4872-a5fa-9ab34f32a943`

Convert quarter-end institutional holdings into the EDGAR 13F information table XML — aggregated entries, recomputed whole-dollar values and voting-authority splits that sum to shares

**Full skill instructions — Build SEC Form 13F Information Table XML:**

# Build SEC Form 13F Information Table XML

## Skill: Convert institutional holdings into a 13F-HR information table XML

**Region:** United States
**Category:** SEC — Form 13F Institutional Holdings (EDGAR 13F XML)
**Does:** Takes a quarter-end holdings extract (custodian or portfolio-system report) and produces the **Form 13F information table XML** — one entry per issuer/class/discretion bucket with CUSIP, recomputed fair-market value, share/principal amounts and voting authority — plus the recomputed summary-page totals for the 13F-HR cover.
**Standard:** EDGAR Form 13F XML technical specification (eis_13FDocument schema)

> The AI builds the table; filing is via EDGAR with filer codes. Form 13F is required from every institutional investment manager exercising discretion over **$100M+ in 13(f) securities**, due within **45 days of quarter end**. Only securities on the **official 13(f) list** are reportable — the AI must flag holdings it cannot confirm are on the list. Values are reported to the nearest dollar; the summary totals must equal the recomputed sum of the table.

---

## When this applies

- Quarterly 13F-HR for a manager whose 13(f) securities reached the $100M threshold on the last trading day of any month of a calendar year: the year-end report and the reports for the first three quarters of the next year are due even if the value falls.
- Building the information table + cover summary from custodian data; combining sub-account records into issuer-level entries.
- Not for Schedule 13D/13G ownership disclosure or Section 16 forms (separate skill).

---

## Conversion procedure

1. **Read the source.** Accept a holdings CSV/JSON: issuer name, class, CUSIP, shares (or principal for convertibles), market value, discretion bucket, other managers, and voting authority split. Ask for the manager's EDGAR identity and any *other included managers*.
2. **Filter to 13(f) securities** — exchange-listed equities, ETFs, certain options/convertibles; flag any position the user hasn't confirmed against the current official list. Options report as the **underlying** with `putCall` set.
3. **Aggregate** sub-accounts to one entry per (issuer, class, CUSIP, discretion, other-manager, putCall) key; sum shares and values.
4. **Recompute values** — value = shares × quarter-end price, rounded to the nearest **dollar** (current spec — older filings used thousands; do not mix conventions), and recompute the summary total from the table.
5. **Split voting authority** — sole / shared / none per entry; the three must sum to the share amount.
6. **Emit the information-table XML** and the cover summary (entry count, total value).
7. **Validate** with the checklist.

---

## Source → 13F field map

| From the source | → informationTable element |
|---|---|
| Issuer name | `nameOfIssuer` |
| Security class | `titleOfClass` |
| CUSIP (9-char) | `cusip` |
| Market value (recomputed, whole $) | `value` |
| Share count / principal | `shrsOrPrnAmt/sshPrnamt` + `sshPrnamtType` (`SH`/`PRN`) |
| Option type | `putCall` (`Put`/`Call`) |
| Discretion | `investmentDiscretion` (`SOLE`/`DFND`/`OTR`) |
| Other manager seq. nos. | `otherManager` |
| Voting split | `votingAuthority/Sole`, `Shared`, `None` |

---

## Worked example (end-to-end)

### Input — custodian extract (CSV)

```csv
issuer,class,cusip,shares,price,discretion,voting_sole,voting_shared,voting_none
Example Tech Inc,COM,30303M102,120000,42.10,SOLE,120000,0,0
Example Tech Inc,COM,30303M102,30000,42.10,SOLE,30000,0,0
Widget Industries,COM,98765R109,50000,18.00,SOLE,0,50000,0
```

### Output — 13F information table XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<informationTable xmlns="http://www.sec.gov/edgar/document/thirteenf/informationtable">
  <infoTable>
    <nameOfIssuer>Example Tech Inc</nameOfIssuer>
    <titleOfClass>COM</titleOfClass>
    <cusip>30303M102</cusip>
    <value>6315000</value>
    <shrsOrPrnAmt>
      <sshPrnamt>150000</sshPrnamt>
      <sshPrnamtType>SH</sshPrnamtType>
    </shrsOrPrnAmt>
    <investmentDiscretion>SOLE</investmentDiscretion>
    <votingAuthority>
      <Sole>150000</Sole>
      <Shared>0</Shared>
      <None>0</None>
    </votingAuthority>
  </infoTable>
  <infoTable>
    <nameOfIssuer>Widget Industries</nameOfIssuer>
    <titleOfClass>COM</titleOfClass>
    <cusip>98765R109</cusip>
    <value>900000</value>
    <shrsOrPrnAmt>
      <sshPrnamt>50000</sshPrnamt>
      <sshPrnamtType>SH</sshPrnamtType>
    </shrsOrPrnAmt>
    <investmentDiscretion>SOLE</investmentDiscretion>
    <votingAuthority>
      <Sole>0</Sole>
      <Shared>50000</Shared>
      <None>0</None>
    </votingAuthority>
  </infoTable>
</informationTable>
```

### Cover summary (recomputed)

```json
{ "tableEntryTotal": 2, "tableValueTotal": 7215000, "otherIncludedManagersCount": 0 }
```

*Normalisation notes:* the two Example Tech sub-account rows **aggregate** to one entry (150,000 sh); values **recomputed** as shares × price (150,000 × 42.10 = 6,315,000; 50,000 × 18.00 = 900,000) to whole dollars; summary total 6,315,000 + 900,000 = **7,215,000** equals the table sum; voting Sole+Shared+None = shares on every entry.

---

## Document structure

```
13F-HR submission
├── Cover page (manager identity, report type, other included managers)
├── Summary page (entry count, value total — recomputed from the table)
└── informationTable
    └── infoTable[] (issuer, class, CUSIP, value, shares/PRN, putCall?,
                     discretion, otherManager?, voting Sole/Shared/None)
```

---

## Code tables

### Investment discretion

| Code | Meaning |
|---|---|
| `SOLE` | Manager's sole discretion |
| `DFND` | Shared — defined by another manager's filing |
| `OTR` | Shared — other |

### Share/principal type

| Code | Meaning |
|---|---|
| `SH` | Shares |
| `PRN` | Principal amount (debt/convertibles) |

---

## Calculation rules

- **Value** = shares × quarter-end market price, nearest whole dollar (no thousands scaling under the current spec).
- **Aggregation key** = issuer + class + CUSIP + discretion + otherManager + putCall; never leave duplicate keys as separate entries.
- **Voting**: Sole + Shared + None = share amount per entry.
- **Summary**: entry count and value total recomputed from the table; a mismatch with the portfolio system is reported, not silently accepted.
- Report for the year-end and the first three quarters of the next year even if the value fell below $100M after a month-end that exceeded it.

---

## Validation checklist

- [ ] Every position confirmed (or flagged) against the current official 13(f) securities list
- [ ] CUSIPs 9 characters; options carried as the underlying with putCall set
- [ ] Sub-accounts aggregated on the full key; no duplicate entries
- [ ] Values recomputed to whole dollars; summary totals equal the table sums
- [ ] Voting authority splits sum to the share amounts
- [ ] Deadline (quarter end + 45 days) stated; XML validates against the EDGAR 13F schema

*Last updated: 2026-09-27 — verify the current EDGAR 13F XML schema, the whole-dollar value convention and the quarterly official 13(f) list at sec.gov before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build SEC Form D XML (Reg D Exempt Offering)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f924c589-89aa-4daa-94cb-404bd39906cb`

Convert an exempt-offering term sheet into EDGAR Form D XML — issuer, exemption items, related persons and amounts where remaining = total minus sold — due 15 days after first sale

**Full skill instructions — Build SEC Form D XML (Reg D Exempt Offering):**

# Build SEC Form D XML (Regulation D Exempt Offering)

## Skill: Convert an exempt-offering term sheet into an EDGAR Form D XML

**Region:** United States
**Category:** SEC — Form D Notice of Exempt Offering (EDGAR XML)
**Does:** Takes an offering's terms (issuer, exemption, amounts raised, related persons, sales compensation) and produces the **EDGAR Form D XML** — issuer identity, federal exemptions claimed, offering data with recomputed sold/remaining amounts, and the signature block — ready for EDGAR submission.
**Standard:** EDGAR Form D XML technical specification

> The AI builds the notice; filing needs EDGAR access codes, and most states expect parallel blue-sky notice filings. Form D is due **within 15 days of the first sale**. The choice of exemption (506(b) vs 506(c) vs 504) controls advertising and investor-verification duties — carry the user's counsel-confirmed exemption; never pick one. Amounts must reconcile: total offering = sold + remaining.

---

## When this applies

- Any Regulation D raise (SAFE round, priced equity, fund interests) — one initial filing per offering, amendments annually or on material change.
- Not for registered offerings, Reg A/CF (different forms), or the state notice filings themselves (they consume this filing's data).

---

## Conversion procedure

1. **Read the source.** Accept a term sheet / closing summary as text or JSON: issuer identity (name, jurisdiction, EIN, address), entity type, year of incorporation, industry, revenue-range election, the exemption claimed, security types, first-sale date, amounts, investor counts, related persons (executives, directors, promoters), and any sales compensation.
2. **Determine new vs amendment** — an amendment restates the whole form with cumulative amounts.
3. **Build the issuer block** — including the `yearOfInc` and the revenue/aggregate-NAV range (or "Decline to Disclose").
4. **Build the offering data** — exemption(s) with the right sub-items, `typeOfFiling` with date of first sale, duration, security types, business-combination flag, **minimum investment**, and the amounts: total offering, total sold, **remaining = total − sold (recomputed)**.
5. **List related persons** — full name split, address, and relationship checkboxes; list promoters and any recipient of sales compensation with their CRD numbers (or a "none" statement).
6. **Count investors** — number of non-accredited (max 35 under 506(b)) and total.
7. **Emit the XML**; state the 15-day deadline and the blue-sky reminder.
8. **Validate** with the checklist.

---

## Source → Form D field map

| From the source | → Form D element |
|---|---|
| Issuer legal name / EIN / address | `primaryIssuer/entityName`, `cik`, `issuerAddress` |
| Entity type / jurisdiction / year | `entityType`, `jurisdictionOfInc`, `yearOfInc` |
| Exemption (counsel-confirmed) | `federalExemptionsExclusions/item` (e.g. `06b`) |
| New / amendment | `typeOfFiling/newOrAmendment` |
| First sale date | `typeOfFiling/dateOfFirstSale` |
| >1 year duration flag | `durationOfOffering/moreThanOneYear` |
| Security types | `typesOfSecuritiesOffered/isEquityType`… |
| Minimum investment | `minimumInvestmentAccepted` |
| Sales comp recipients | `salesCompensationList/recipient` (+ CRD) |
| Amounts | `offeringSalesAmounts/totalOfferingAmount`, `totalAmountSold`, `totalRemaining` |
| Investor counts | `investors/totalNumberAlreadyInvested`, `numberNonAccreditedInvestors` |
| Executives / directors / promoters | `relatedPersonsList/relatedPersonInfo` |
| Use of proceeds to related persons | `useOfProceeds/grossProceedsUsed` |

---

## Worked example (end-to-end)

### Input — closing summary (pasted)

```
Example Robotics Inc (Delaware C-corp, incorporated 2023, CIK 0009876543,
1 Innovation Dr, Austin TX 78701). Series A preferred stock offering under
Rule 506(b): total offering $8,000,000, first closing 2026-06-20 raised
$5,500,000 from 12 investors (all accredited). Minimum investment $50,000.
No placement agents. Decline to disclose revenue range.
CEO Alex Rivera and director Sam Okafor are the related persons.
```

### After extraction + normalization (intermediate)

```json
{
  "filing": { "type": "new", "deadline": "2026-07-06" },
  "issuer": { "name": "Example Robotics Inc", "cik": "0009876543", "entityType": "Corporation", "jurisdiction": "DELAWARE", "yearOfInc": 2023, "revenueRange": "Decline to Disclose" },
  "exemptions": ["06b"],
  "offering": { "securityTypes": ["equity"], "firstSale": "2026-06-20", "moreThanOneYear": false, "minimumInvestment": 50000, "totalOffering": 8000000, "totalSold": 5500000, "totalRemaining": 2500000 },
  "investors": { "total": 12, "nonAccredited": 0 },
  "relatedPersons": [
    { "first": "Alex", "last": "Rivera", "relationships": ["Executive Officer"] },
    { "first": "Sam", "last": "Okafor", "relationships": ["Director"] }
  ],
  "salesCompensation": []
}
```

### Output — Form D XML (core excerpt)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<edgarSubmission xmlns="http://www.sec.gov/edgar/formd">
  <primaryIssuer>
    <cik>0009876543</cik>
    <entityName>Example Robotics Inc</entityName>
    <issuerAddress>
      <street1>1 Innovation Dr</street1>
      <city>Austin</city>
      <stateOrCountry>TX</stateOrCountry>
      <zipCode>78701</zipCode>
    </issuerAddress>
    <entityType>Corporation</entityType>
    <jurisdictionOfInc>DELAWARE</jurisdictionOfInc>
    <yearOfInc><value>2023</value></yearOfInc>
    <issuerSize><revenueRange>Decline to Disclose</revenueRange></issuerSize>
  </primaryIssuer>
  <relatedPersonsList>
    <relatedPersonInfo>
      <relatedPersonName><firstName>Alex</firstName><lastName>Rivera</lastName></relatedPersonName>
      <relatedPersonRelationshipList><relationship>Executive Officer</relationship></relatedPersonRelationshipList>
    </relatedPersonInfo>
    <relatedPersonInfo>
      <relatedPersonName><firstName>Sam</firstName><lastName>Okafor</lastName></relatedPersonName>
      <relatedPersonRelationshipList><relationship>Director</relationship></relatedPersonRelationshipList>
    </relatedPersonInfo>
  </relatedPersonsList>
  <offeringData>
    <industryGroup><industryGroupType>Other Technology</industryGroupType></industryGroup>
    <federalExemptionsExclusions><item>06b</item></federalExemptionsExclusions>
    <typeOfFiling>
      <newOrAmendment><isAmendment>false</isAmendment></newOrAmendment>
      <dateOfFirstSale><value>2026-06-20</value></dateOfFirstSale>
    </typeOfFiling>
    <durationOfOffering><moreThanOneYear>false</moreThanOneYear></durationOfOffering>
    <typesOfSecuritiesOffered><isEquityType>true</isEquityType></typesOfSecuritiesOffered>
    <minimumInvestmentAccepted>50000</minimumInvestmentAccepted>
    <offeringSalesAmounts>
      <totalOfferingAmount>8000000</totalOfferingAmount>
      <totalAmountSold>5500000</totalAmountSold>
      <totalRemaining>2500000</totalRemaining>
    </offeringSalesAmounts>
    <investors>
      <hasNonAccreditedInvestors>false</hasNonAccreditedInvestors>
      <totalNumberAlreadyInvested>12</totalNumberAlreadyInvested>
    </investors>
  </offeringData>
</edgarSubmission>
```

*Normalisation notes:* remaining = 8,000,000 − 5,500,000 = **2,500,000 (recomputed)**; deadline = first sale 2026-06-20 + 15 calendar days = 2026-07-05, a Sunday, so the due date rolls to the next business day, **2026-07-06**; `06b` carries the counsel-confirmed 506(b) claim; no non-accredited investors → `hasNonAccreditedInvestors` false.

---

## Document structure

```
edgarSubmission (Form D)
├── primaryIssuer (identity, entity type, jurisdiction, year, size)
├── relatedPersonsList (executives, directors, promoters)
└── offeringData
    ├── industryGroup + federalExemptionsExclusions
    ├── typeOfFiling (new/amendment + first-sale date)
    ├── securities types + minimum investment + duration
    ├── salesCompensationList (or none)
    ├── offeringSalesAmounts (total = sold + remaining)
    ├── investors (counts, non-accredited flag)
    └── useOfProceeds
```

---

## Code tables

### Federal exemption items (selection)

| Item | Exemption |
|---|---|
| `04` | Rule 504 |
| `06b` | Rule 506(b) — no general solicitation, ≤35 sophisticated non-accredited |
| `06c` | Rule 506(c) — general solicitation, all investors verified accredited |
| `3C.1` / `3C.7` | Investment Company Act 3(c)(1) / 3(c)(7) (funds) |

### Related-person relationships

| Value |
|---|
| `Executive Officer` |
| `Director` |
| `Promoter` |

---

## Calculation rules

- **totalRemaining** = totalOfferingAmount − totalAmountSold (or `Indefinite` when the offering is uncapped — then don't emit arithmetic).
- **Deadline** = date of first sale + 15 calendar days; if that falls on a Saturday, Sunday or federal holiday, the due date is the next business day (Rule 503). Amendments annually while the offering continues, or promptly on material change.
- 506(b): non-accredited count ≤ 35 — flag if exceeded; 506(c): non-accredited must be 0.
- Amendments restate cumulative totals — never period deltas.

---

## Validation checklist

- [ ] Exemption item(s) carried from counsel's determination, with 506(b)/(c) investor-count constraints checked
- [ ] Amounts reconcile: total = sold + remaining (recomputed)
- [ ] First-sale date and the 15-day deadline stated
- [ ] Related persons complete with relationship boxes; sales compensation listed or declared none (CRD numbers where paid)
- [ ] Amendment filings restate cumulative figures
- [ ] Blue-sky state notice filings flagged for each investor state
- [ ] XML validates against the current EDGAR Form D schema

*Last updated: 2026-09-27 — verify the EDGAR Form D XML schema, exemption item codes and amendment triggers against the current EDGAR Filer Manual before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build an SEC Filing Brief (10-K / 10-Q / 8-K)

**Type:** Skill  
**Region:** us  
**Skill ID:** `e83a5947-eea7-494b-86cd-4248588a4669`

Convert a filed 10-K, 10-Q or 8-K into an item-keyed brief — per-Item summaries, headline financials recomputed with arithmetic shown, risk-factor and MD&A deltas vs the prior filing, and 8-K trigger-item mapping

**Full skill instructions — Build an SEC Filing Brief (10-K / 10-Q / 8-K):**

# Build an SEC Filing Brief (10-K / 10-Q / 8-K)

## Skill: Convert an SEC periodic or current report into an item-keyed brief with period-over-period deltas

**Region:** United States
**Category:** Reporting — SEC / EDGAR (filing analysis)
**Does:** Takes a filed Form 10-K, 10-Q or 8-K (EDGAR text or extracted PDF), optionally with the prior comparable filing, and produces an **item-keyed brief** — filer header, per-Item summaries following the form's own Item numbering, headline financials recomputed from the statements, MD&A and risk-factor **deltas** versus the prior filing, and 8-K trigger-item identification — for IR, board, credit or competitive review.
**Standard:** SEC Forms 10-K / 10-Q (Regulation S-K items) · Form 8-K item numbering

> The brief reports **what the filing discloses, keyed to its Item numbers**, with every statement anchored (Item/page). Figures are recomputed from the filing's own statements — never from memory or outside data; the AI adds no valuation, no investment view, and no materiality judgement beyond what the filer states. If the filing text is partial (e.g. exhibits not supplied), the gaps are listed, not filled.

---

## When this applies

- A watched company files: the team needs the substance and what *changed* the same day.
- Board/IR packs summarising the company's own filing; credit or counterparty reviews of a customer's 10-K.
- Building a quarter-over-quarter register of risk-factor and MD&A drift.

---

## Input data required

| Group | Fields |
|---|---|
| Filing | the full filing text (EDGAR HTML→text or PDF text), with form type, filer, CIK, period, filing date |
| Prior filing (optional) | the prior comparable filing (prior 10-K, or prior-quarter 10-Q) — enables the delta sections |
| Focus (optional) | audience and angle: IR, credit, competitive, board — reorders emphasis, never content |

If the form type or period can't be confirmed from the header, **ask**. Without the prior filing, emit the brief with `deltas: prior filing not supplied` — never reconstruct the prior period from memory.

---

## Conversion procedure

1. **Read the header** — filer name, CIK, form type, period covered, filing date, fiscal-year end; for 10-K/10-Q note auditor (10-K) and any amendment marker (`/A`).
2. **Key the content to Items** — walk the form's own Item structure (see code tables) and summarise each present Item in 1–4 sentences with page/section anchors; mark Items incorporated by reference and where they point.
3. **Recompute headline financials** — from the statements in the filing: revenue, operating and net income, EPS as stated, cash and total debt, operating cash flow; recompute YoY/QoQ percentage changes from the filing's own comparative columns and show the arithmetic.
4. **Delta the risk factors** (10-K, and 10-Q Part II Item 1A) — against the prior filing: added, removed, and materially reworded factors, quoting the changed language; count unchanged ones.
5. **Delta the MD&A** — new drivers/headwinds the filer names, guidance or trend-language changes, liquidity and covenant statements that changed; each with both filings' anchors.
6. **For 8-K: identify the trigger Item(s)** — map the disclosed events to 8-K Item numbers, summarise each event with its stated facts and dates, and list exhibits (e.g. press release 99.1). **Emit** the brief and **validate**.

---

## Source → brief field map

| From the filing | → Brief element |
|---|---|
| Cover page / EDGAR header | `header{ filer, cik, form, period, filed, fye }` |
| Each present Item | `items[]` → `{ item, title, summary, ref }` |
| Financial statements (comparative columns) | `financials{}` + recomputed deltas |
| Item 1A vs prior Item 1A | `riskDeltas{ added[], removed[], reworded[], unchangedCount }` |
| MD&A vs prior MD&A | `mdaDeltas[]` → `{ change, thisRef, priorRef }` |
| 8-K events | `items[]` keyed to 8-K Item numbers + `exhibits[]` |
| Missing sections/exhibits | `gaps[]` |

---

## Worked example (end-to-end)

### Input — 10-Q excerpts + prior-quarter comparison points

```
FORM 10-Q — Kestrel Foods Ltd — CIK 0001845522 — Quarterly period ended
June 28, 2026 — filed August 6, 2026. FYE: Dec.

Part I, Item 1 (p.4): Net sales Q2-26 $412.6M (Q2-25: $377.9M). Operating
income $38.1M (Q2-25: $41.5M). Diluted EPS $0.51 (Q2-25: $0.57).
Cash $88.2M; total long-term debt $310.0M (p.6).
Part I, Item 2 MD&A (p.19): "Sales growth was driven by the cold-chain
segment (+18%), partially offset by a 9% input-cost increase in packaging
we do not expect to fully recover through pricing until Q4."
Part II, Item 1A (p.31): Adds a new risk factor: "Concentration of cold-chain
revenue with two national grocery customers." States: other risk factors
unchanged from the 2025 Form 10-K.

Prior 10-Q (Q1-26): MD&A attributed growth to "broad-based demand"; no
customer-concentration risk factor; packaging costs described as "stable".
```

### After extraction + normalization (intermediate)

```json
{
  "header": { "filer": "Kestrel Foods Ltd", "cik": "0001845522", "form": "10-Q",
              "period": "2026-06-28", "filed": "2026-08-06", "fye": "December" },
  "financials": {
    "netSales":   { "q": 412600000, "prior": 377900000, "delta": "+9.2% (recomputed: 412.6/377.9 − 1)" },
    "opIncome":   { "q": 38100000,  "prior": 41500000,  "delta": "−8.2% (recomputed)" },
    "dilutedEPS": { "q": 0.51, "prior": 0.57, "delta": "−10.5% (recomputed)" },
    "cash": 88200000, "ltDebt": 310000000
  },
  "riskDeltas": { "added": [ { "factor": "Concentration of cold-chain revenue with two national grocery customers", "ref": "Item 1A p.31" } ],
                  "removed": [], "reworded": [], "unchangedCount": "balance unchanged per filer statement" },
  "mdaDeltas": [
    { "change": "Growth driver narrowed: 'broad-based demand' (Q1) → cold-chain segment +18% (Q2).", "thisRef": "Item 2 p.19", "priorRef": "Q1-26 MD&A" },
    { "change": "Packaging costs: 'stable' (Q1) → +9%, recovery via pricing not expected until Q4.", "thisRef": "Item 2 p.19", "priorRef": "Q1-26 MD&A" }
  ]
}
```

### Output — filing brief (markdown)

```markdown
# SEC Filing Brief — Kestrel Foods Ltd · Form 10-Q · period ended 2026-06-28 (filed 2026-08-06)

**Headline (recomputed from Part I Item 1):** Net sales $412.6M, **+9.2%** YoY;
operating income $38.1M, **−8.2%**; diluted EPS $0.51, **−10.5%**. Cash $88.2M;
LT debt $310.0M. Growth is narrowing to one segment while margins compress.

## Items (Part I)
- **Item 1 — Financial statements** (p.4): comparatives as above; arithmetic:
  412.6/377.9−1 = +9.18%; 38.1/41.5−1 = −8.19%; 0.51/0.57−1 = −10.5%.
- **Item 2 — MD&A** (p.19): cold-chain +18% drives sales; 9% packaging-cost
  inflation unrecovered until Q4 per filer.

## Risk-factor delta vs Q1-26 (Part II Item 1A, p.31)
- **Added:** customer-concentration risk — two national grocery customers in
  cold-chain. **Removed:** none. Balance stated unchanged from 2025 10-K.

## MD&A delta vs Q1-26
| Change | This filing | Prior |
|---|---|---|
| Growth driver narrowed to cold-chain (+18%) from "broad-based demand" | Item 2 p.19 | Q1 MD&A |
| Packaging costs "stable" → +9%, pricing recovery deferred to Q4 | Item 2 p.19 | Q1 MD&A |

**Gaps:** exhibits and notes not supplied — segment detail not briefed.
```

Normalisations shown: `$412.6M` → `412600000` internally; every delta **recomputed with the arithmetic shown**; risk/MD&A changes quote both filings with anchors; the new risk factor is reported as the filer frames it, with no added materiality judgement.

---

## Document structure

```
sec-filing-brief v1
├── header       filer, CIK, form, period, filed, FYE (+ /A marker)  — mandatory
├── headline     3–4 sentences, recomputed figures only              — mandatory
├── items[]      per form-Item summary with anchors                  — mandatory
├── financials   stated + recomputed deltas (arithmetic shown)       — 10-K/10-Q
├── riskDeltas   added / removed / reworded vs prior                 — when prior supplied
├── mdaDeltas[]  change + both anchors                               — when prior supplied
├── exhibits[]   number + description                                — 8-K, or as listed
└── gaps[]       sections/exhibits not supplied                      — mandatory (may be empty)
```

---

## Code tables

### Form 10-K Items (key ones briefed)

| Item | Content |
|---|---|
| 1 / 1A / 1B / 1C | Business / Risk factors / Unresolved staff comments / Cybersecurity |
| 2 / 3 | Properties / Legal proceedings |
| 5 | Market for common equity |
| 7 / 7A | MD&A / Quantitative & qualitative market risk |
| 8 | Financial statements & supplementary data |
| 9A | Controls and procedures (ICFR conclusion) |
| 10–14 | Governance, compensation, ownership (often incorporated by reference to the proxy — record the pointer) |

### Form 10-Q structure

| Part / Item | Content |
|---|---|
| I: 1 / 2 / 3 / 4 | Financials / MD&A / Market risk / Controls |
| II: 1 / 1A / 2 / 5 / 6 | Legal / Risk-factor updates / Unregistered sales & buybacks / Other / Exhibits |

### Form 8-K trigger Items (most common)

| Item | Event |
|---|---|
| 1.01 / 1.02 | Material agreement entered / terminated |
| 2.02 | Results of operations (earnings release) |
| 4.01 / 4.02 | Auditor change / Non-reliance on prior financials (restatement) |
| 5.02 | Director/officer departures & appointments |
| 5.07 | Shareholder vote results |
| 7.01 / 8.01 | Reg FD disclosure / Other events |
| 9.01 | Exhibits (e.g. 99.1 press release) |

---

## Calculation rules

- **Recompute every delta** from the filing's own comparative columns; show the arithmetic (`412.6/377.9 − 1 = +9.18%`). A delta the filer states that fails recomputation is flagged, with both values shown.
- **Filing figures only** — no outside data, consensus, or market prices; the `focus` input reorders emphasis but never imports content.
- Report EPS exactly as stated (basic/diluted, GAAP/non-GAAP as labelled); non-GAAP measures always carry the filer's label and reconciliation anchor.
- Amounts normalised to numbers + `USD` internally, rendered in the filing's own units ($M) for readability; dates `YYYY-MM-DD`.
- Incorporation by reference is recorded as a pointer (e.g. "Items 10–14 → 2026 proxy"), never summarised from memory of the referenced document.

---

## Validation checklist

- [ ] Header complete: filer, CIK, form type (incl. `/A`), period, filed date, FYE; form confirmed with the user if ambiguous
- [ ] Every present Item briefed under the form's own numbering with anchors; incorporations by reference recorded as pointers
- [ ] All headline figures and deltas recomputed with arithmetic shown; recomputation failures flagged with both values
- [ ] Risk-factor and MD&A deltas quote or anchor both filings; sections skipped when the prior filing wasn't supplied are marked, not reconstructed
- [ ] 8-K events mapped to trigger Item numbers; exhibits listed
- [ ] No valuation, recommendation or materiality judgement beyond the filer's own statements; gaps listed

*Last updated: 2026-07-05 — Regulation S-K item requirements evolve; verify the form's current item list against the SEC's instructions for filings after this date.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Statutory & Securities Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
