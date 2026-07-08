# Agent: United Kingdom Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for United Kingdom: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United Kingdom  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 7  
**Agent ID:** `96521409-7e18-57bb-a15d-dad803eea378`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the United Kingdom Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build CIS300 Monthly Return (Construction Industry Scheme) XML; File Companies House Confirmation Statement (CS01); File Companies House Accounts (iXBRL); Build Company Tax Return (CT600 + iXBRL Accounts); Build the Insurance Premium Tax Return (IPT100); Build a Solvency UK Return (PRA XBRL Instance); Register Trust on the Trust Registration Service (TRS).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build CIS300 Monthly Return (Construction Industry Scheme) XML

**Type:** Skill  
**Region:** uk  
**Skill ID:** `a251d823-b869-4fa2-ad71-aacffe4bab51`

Convert subcontractor payment and deduction records into the HMRC Construction Industry Scheme CIS300 monthly return GovTalk XML — IRmark/EmpRefs envelope, per-subcontractor gross payment, materials and deduction at 20%/30%/0% (verified/unverified/gross), verification numbers, monthly declarations, mandatory nil returns from 6 April 2026, and a worked example due by the 19th


**Full skill instructions — Build CIS300 Monthly Return (Construction Industry Scheme) XML:**

# Build CIS300 Monthly Return (HMRC Construction Industry Scheme)

## Skill: Convert subcontractor payments into a CIS300 monthly return

**Region:** United Kingdom
**Category:** Tax — Construction Industry Scheme (CIS)
**Does:** Takes a contractor's subcontractor payment and deduction records and assembles the **CIS300 monthly return** — the GovTalk XML contractors send to HMRC under the Construction Industry Scheme reporting payments made to subcontractors and the tax deducted.
**Spec:** HMRC CIS — GovTalk XML, **CIS300** monthly return (current schema)

> Under CIS, **contractors deduct tax from payments to subcontractors** and report it monthly on the CIS300. From **6 April 2026, nil returns are mandatory** (you must file even in a month with no payments). The return covers the tax month (6th–5th) and is due by the **19th**. It carries per-subcontractor totals plus the contractor's monthly declarations. Element names below follow the CIS300, not a verbatim schema.

---

## When this applies

- A **contractor** registered for CIS files a CIS300 for each tax month (6th of one month to the 5th of the next), due by the **19th** of the month. **Nil returns are mandatory from 6 April 2026.**
- Deduction rates: **20%** for registered (verified) subcontractors, **30%** for unverified, **0%** for those with gross-payment status.

---

## Structure (CIS300 → GovTalk XML)

```
GovTalkMessage
  Header (Class = CIS-CIS300MR / current class, Qualifier, Function)
  GovTalkDetails (Keys: contractor's UTR / AO reference), ChannelRouting
  Body
    IRenvelope
      IRheader (Sender, PeriodEnd = tax month end (5th), IRmark, SenderID/Authentication)
      CISreturn
        Contractor (UTR, AO reference, employer reference)
        Subcontractor (repeating):
           name / trading name; UTR; verification number (if unmatched/30%)
           Total payments made (in the month)
           Cost of materials (excluded from deduction)
           Total amount deducted
        Declarations:
           employment status declaration
           verification declaration
           subcontractor declaration / "inactivity" or nil indicator
```

---

## Calculation rules

- **Deduction = (total payment − cost of materials) × rate.** Materials (the direct cost to the subcontractor) are **excluded** from the amount the deduction is calculated on; the rate is **20%** (registered/verified), **30%** (unverified), or **0%** (gross status).
- **Verification:** unmatched subcontractors must be **verified** with HMRC (yielding a verification number and the correct rate); 30% applies until verified.
- **Per-subcontractor lines** carry gross payment, materials, and deduction; the contractor's monthly **declarations** (employment status, verification, subcontractor) must be set.
- **Nil/inactivity:** from 6 April 2026 a return is required every month — use the **nil** indicator when no payments were made, or report inactivity if temporarily not using subcontractors.
- The return carries an **IRmark** and authenticated SenderID and must validate against the GovTalk/CIS schema.

---

## Worked example (one subcontractor — outline)

```
Header: PeriodEnd = 2026-05-05, contractor UTR ...
Subcontractor: ABC Bricklaying Ltd, UTR=1234567890, verified (20%)
   Total payments        = 10,000.00
   Cost of materials     =  2,000.00
   Amount deducted       = (10,000 − 2,000) × 20% = 1,600.00
Declarations: employment status ✔, verification ✔, subcontractor ✔
```

Wrapped in the GovTalkMessage with IRmark and submitted to HMRC by the 19th.

---

## Validation checklist

- [ ] Current CIS300 GovTalk schema/class used; **PeriodEnd = the 5th** of the tax month
- [ ] Contractor UTR / AO / employer references and authenticated SenderID + **IRmark** present
- [ ] Each subcontractor: identity, UTR, **verification number/rate** (20% verified / 30% unverified / 0% gross)
- [ ] **Deduction = (payment − materials) × rate**; materials correctly excluded
- [ ] Monthly **declarations** (employment status, verification, subcontractor) set
- [ ] **Nil return filed when no payments** (mandatory from 6 April 2026); inactivity flagged if applicable
- [ ] Schema-validated; filed by the **19th**

---

*Last updated: 2026-05-31 — CIS rates, the mandatory-nil-return rule (from 6 April 2026), and the schema may change; confirm the current deduction rates, return schema/class, nil-return rules, and the deadline against current HMRC CIS guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: File Companies House Confirmation Statement (CS01)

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
PSC: J. Doe — ownership of 60% of shares → confirmed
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

*Last updated: 2026-05-31 — Companies House requirements are changing under the Economic Crime and Corporate Transparency Act (registered email, identity verification, lawful-purpose statements); confirm the current CS01 fields, ECCTA obligations, and the filing window against current Companies House (gov.uk) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: File Companies House Accounts (iXBRL)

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

> Files the annual accounts that must be delivered to the registrar. The iXBRL accounts here are the same component embedded in the HMRC CT600 package (see corporation-tax/generate-ct600-and-ixbrl-accounts). Tag/element names follow the FRC taxonomy, not a verbatim schema.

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

### Step 5: Build Company Tax Return (CT600 + iXBRL Accounts)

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
- **Corporation Tax** is charged at the applicable rate(s): currently a **main rate (25%)** with the **small profits rate (19%)** and **marginal relief** between the lower/upper limits (limits divided by the number of associated companies) — verify the rates/limits for the financial year(s) the period spans (apportion across FY boundaries).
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
iXBRL accounts (FRC 102 taxonomy) + iXBRL computations attached, reconciling to the CT600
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

*Last updated: 2026-05-31 — CT rates, limits, reliefs (e.g. R&D scheme changes), and taxonomies change each financial year; confirm the current rates/limits, supplementary pages, and iXBRL taxonomy versions against current HMRC Corporation Tax guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build the Insurance Premium Tax Return (IPT100)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `f733bdd5-4f26-41ad-8b83-7c9133962206`

Convert premium ledgers into the HMRC Insurance Premium Tax return (IPT100) — standard (12%) and higher (20%) rate splits, exempt premiums, cash vs special accounting scheme, adjustments, net IPT payable, and a worked example


**Full skill instructions — Build the Insurance Premium Tax Return (IPT100):**

# Build the Insurance Premium Tax Return (IPT100)

## Skill: Convert premium ledgers into the HMRC Insurance Premium Tax return figures

**Region:** United Kingdom
**Category:** Insurance — Insurance Premium Tax (HMRC)
**Does:** Takes an insurer's (or IPT-registered intermediary's) booked premium data for a tax period and produces the **Insurance Premium Tax** return (**IPT100**) figures — taxable premiums split by standard and higher rate, tax due, adjustments, and the net payable — ready to enter into the HMRC IPT return.
**Standard:** Finance Act 1994 Part III · IPT Regulations 1994 · HMRC IPT Notice IPT1

> **Insurance Premium Tax** is a tax on general insurance premiums (not VAT, and separate from life/long-term insurance which is exempt). Two rates apply: the **standard rate (12%)** and the **higher rate (20%)** for specific risks (e.g. travel, and insurance sold with certain vehicles/appliances). Insurers register and file periodic IPT returns (normally **quarterly**) and choose an accounting basis — the **cash basis** or the **special accounting scheme** (accruals/written). Rates and higher-rate scope are set by statute and **can change at a Budget** — confirm the current rate and scope before filing.

---

## When this applies

- Insurers and IPT-registered persons writing **taxable general insurance** risks located in the UK.
- Periodic IPT returns (default **quarterly**), with the return and payment due by the statutory deadline after the period end.
- Excludes **exempt** insurance (e.g. life/long-term, certain commercial ships/aircraft, reinsurance, risks outside the UK).

---

## Input data required

| Group | Fields |
|---|---|
| Registration | IPT registration number, business name, accounting period (from/to) |
| Accounting basis | cash receipts vs special accounting scheme (written/accruals) |
| Standard-rate premiums | taxable premiums subject to **12%** for the period |
| Higher-rate premiums | taxable premiums subject to **20%** for the period |
| Adjustments | refunds/cancellations, credits, bad-debt relief, prior-period corrections |
| Exempt/excluded | premiums not subject to IPT (for reconciliation, not taxed) |

If the rate split or accounting basis is unclear, **ask** — do not assume all premiums are standard-rated, and do not tax exempt premiums.

---

## Conversion procedure

1. **Read the source** — premium ledger / bordereaux as CSV, JSON or pasted figures.
2. **Filter to taxable premiums** — exclude exempt and out-of-scope (non-UK risk) premiums.
3. **Split by rate** — standard-rate (12%) vs higher-rate (20%) premiums per the higher-rate scope.
4. **Apply the accounting basis** — recognise premiums on the cash basis or the special accounting scheme consistently.
5. **Compute tax and adjustments** — tax per rate, less credits/refunds and prior-period corrections, to net IPT payable.
6. **Emit the return dataset** and **validate** the arithmetic and reconciliation.

---

## Source → IPT100 field map

| From the source | → IPT return box |
|---|---|
| Standard-rate taxable premiums | Standard-rate premiums |
| Standard-rate premiums × 12% | Standard-rate tax due |
| Higher-rate taxable premiums | Higher-rate premiums |
| Higher-rate premiums × 20% | Higher-rate tax due |
| Refunds / cancellations / bad-debt relief | Adjustments / credits |
| (computed) | Net IPT payable |

---

## Document structure (return dataset)

```
IPTReturn
├── registration   (IPT number, business name)
├── period         (from, to, accounting basis)
├── standardRate   (premiums, rate, tax)
├── higherRate     (premiums, rate, tax)
├── adjustments    (credits, refunds, prior-period)
└── netTaxPayable
```

---

## Code tables

### Rates

| Rate | Value | Applies to |
|---|---|---|
| Standard | **12%** | General insurance not at the higher rate |
| Higher | **20%** | Travel insurance; insurance sold with certain vehicles/appliances; some warranties |

### Accounting basis

| Basis | Recognition |
|---|---|
| Cash | Premium taxed when received |
| Special accounting scheme | Premium taxed when written/entered (accruals) |

---

## Calculation rules

- **Standard-rate tax** = standard-rate taxable premiums × 12%.
- **Higher-rate tax** = higher-rate taxable premiums × 20%.
- **Net IPT payable** = (standard-rate tax + higher-rate tax) − adjustments/credits (refunds, cancellations, bad-debt relief, prior-period corrections).
- Exempt and non-UK-risk premiums are **not** taxed; carry them only for reconciliation.
- Round per HMRC IPT conventions; recompute every figure rather than copying a ledger total.

---

## Worked example (quarterly, end-to-end)

### Input — premium ledger summary

```
IPT reg 123 4567 89, Acme Insurance Ltd, period 2026-01-01 to 2026-03-31, cash basis
  Motor & property premiums (standard rate)      = 4,000,000.00
  Travel premiums (higher rate)                  =   250,000.00
  Life/long-term premiums (exempt)               =   900,000.00   (not taxed)
  Cancellations/refunds (standard-rate premium)  =    50,000.00  → IPT credit
```

### Output — return dataset

```json
{
  "registration": { "iptNumber": "123 4567 89", "businessName": "Acme Insurance Ltd" },
  "period": { "from": "2026-01-01", "to": "2026-03-31", "basis": "cash" },
  "standardRate": { "premiums": 4000000.00, "rate": 0.12, "taxDue": 480000.00 },
  "higherRate": { "premiums": 250000.00, "rate": 0.20, "taxDue": 50000.00 },
  "adjustments": { "refundedPremiums": 50000.00, "iptCredit": 6000.00, "priorPeriod": 0.00 },
  "exemptPremiumsForReconciliation": 900000.00,
  "netTaxPayable": 524000.00
}
```

Checks shown: standard-rate tax 4,000,000 × 12% = 480,000; higher-rate tax 250,000 × 20% = 50,000; cancellation credit 50,000 × 12% = 6,000; net payable = 480,000 + 50,000 − 6,000 = 524,000. The 900,000 exempt life premiums are excluded from tax.

---

## Validation checklist

- [ ] **Current IPT rates** (standard 12% / higher 20%) and higher-rate scope confirmed
- [ ] Premiums correctly split between standard and higher rate; **exempt and non-UK** premiums excluded from tax
- [ ] Accounting basis (cash vs special accounting scheme) applied consistently
- [ ] Standard-rate tax = premiums × 12%; higher-rate tax = premiums × 20%
- [ ] Adjustments/credits (refunds, cancellations, bad-debt relief, prior-period) applied to **tax**, not just premium
- [ ] **Net IPT payable** recomputed and reconciles to the ledger; figures match the source or discrepancies flagged

---

*Last updated: 2026-06-20 — IPT rates and higher-rate scope are set by statute and can change at a Budget; confirm the current rates, higher-rate scope, exemptions, accounting basis and filing deadline against HMRC Notice IPT1 before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build a Solvency UK Return (PRA XBRL Instance)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `0a1b8368-306d-47e0-aa1f-5925039fa09f`

Convert a UK insurer's balance sheet, own funds and capital figures into a Solvency UK / National Specific Template XBRL return (Bank of England taxonomy) for BEEDS/RegData — retained QRTs plus NS.xx templates, SCR/MCR reconciliation, and a worked example


**Full skill instructions — Build a Solvency UK Return (PRA XBRL Instance):**

# Build a Solvency UK Return (PRA XBRL Instance)

## Skill: Convert a UK insurer's prudential figures into a Solvency UK / National Specific Template XBRL return

**Region:** United Kingdom
**Category:** Insurance — Solvency UK prudential reporting (PRA / Bank of England)
**Does:** Takes a UK (re)insurer's balance sheet, own funds and capital figures and produces the **Solvency UK** regulatory return as a valid **XBRL instance** tagged with the **Bank of England Insurance (Solvency UK) taxonomy** — the retained-EU QRTs plus the PRA **National Specific Templates (NSTs)** — for submission via **BEEDS / RegData**.
**Standard:** Financial Services and Markets Act 2000 · PRA Rulebook (Solvency II Firms / Reporting) · Solvency UK reforms (2024 onward) · Bank of England Insurance XBRL taxonomy (versioned)

> After Brexit the UK runs its **own** insurance reporting framework: the familiar QRTs (S.02.01, S.23.01, S.25/S.28…) are retained but maintained by the **PRA**, augmented by **National Specific Templates (NS.xx)** and reshaped by the **Solvency UK** reforms (e.g. changes to the risk margin and reporting burden). Filing is to the **Bank of England** through BEEDS, with RegData used for some returns. The PRA taxonomy is **separate from EIOPA's and versioned** — generate against the BoE Insurance taxonomy version currently in force and validate before submission.

---

## When this applies

- UK Solvency II firms (and, where relevant, groups) reporting to the PRA.
- Quarterly and annual returns; **NSTs** (e.g. NS.00–NS.10 covering business model, with-profits, financial stability) filed at the PRA-specified frequency.
- Branches of third-country insurers per their PRA reporting requirements.

---

## Input data required

| Group | Fields |
|---|---|
| Firm | LEI / Firm Reference Number (FRN), firm name, reporting reference date, currency (GBP), solo vs group |
| Balance sheet (S.02.01) | Solvency UK values of assets and liabilities by line |
| Own funds (S.23.01) | basic/ancillary own funds by tier; eligible own funds for SCR/MCR |
| Capital (S.25/S.28) | SCR by module (standard formula or internal model); MCR (linear, combined) |
| National Specific Templates | the NS.xx data points the firm is in scope for (business model analysis, with-profits, etc.) |
| Dimensions | line of business, currency, tier, valuation basis as required per template |

If a required cell or addressing dimension is missing, **ask** — never default or omit a mandatory data point.

---

## Conversion procedure

1. **Read the source** — trial balance, own-funds and SCR/MCR workings, and NST source data (CSV/JSON/pasted).
2. **Select the entry point** — solo vs group, quarterly vs annual; this fixes the QRT + NST scope.
3. **Map values to data points** — each QRT/NST cell is a metric concept plus its dimensional members in the BoE taxonomy.
4. **Build contexts** — one per entity + period + dimensional combination; FRN/LEI as the entity identifier.
5. **Emit the instance** — `xbrli:xbrl`, `schemaRef` to the BoE Insurance entry point, GBP unit, one fact per cell.
6. **Validate** — well-formedness, then BoE taxonomy + PRA validation rules, then BEEDS pre-submission checks.

---

## Source → return field map (representative)

| From the source | → Return cell |
|---|---|
| Total assets (Solvency UK value) | S.02.01 R0500 |
| Technical provisions | S.02.01 R0510/R0600 |
| Total eligible own funds to meet SCR | S.23.01 R0540 (by tier) |
| Solvency Capital Requirement | S.25.01 R0220 |
| Minimum Capital Requirement | S.28.01 |
| Business model / with-profits data | NS.00 … NS.07 (as in scope) |

---

## Structure (XBRL instance)

```
xbrli:xbrl
├── link:schemaRef        → BoE Insurance entry point (Solvency UK solo/group, quarterly/annual)
├── xbrli:context (1..n)  → entity (LEI/FRN) + period + dimensional scenario/segment
├── xbrli:unit            → iso4217:GBP (pure for ratios)
└── facts (1..n)          → <met:mNNNN contextRef unitRef decimals>value</…>  (QRT + NST cells)
```

---

## Code tables (illustrative — confirm against the active BoE taxonomy)

### Own-funds tiers

| Member | Meaning |
|---|---|
| Tier 1 unrestricted | highest-quality capital |
| Tier 1 restricted | subject to the restricted T1 limit |
| Tier 2 | ancillary / subordinated within limits |
| Tier 3 | lowest-quality eligible capital |

### Filing channels

| Channel | Use |
|---|---|
| BEEDS | insurance regulatory returns (QRTs, NSTs) |
| RegData | certain firm returns / data collections |

---

## Calculation rules

- **Excess of assets over liabilities** = total assets − total liabilities (Solvency UK values); ties to basic own funds (S.23.01).
- **SCR ratio** = eligible own funds to meet SCR ÷ SCR; **MCR ratio** = eligible own funds to meet MCR ÷ MCR (report the components).
- **MCR** = min(max(linear MCR, 25% SCR), 45% SCR), subject to the absolute floor for the firm type.
- Recompute totals from components; flag any mismatch with the source.

---

## Worked example (S.28.01 MCR — end-to-end)

### Input — capital working

```
Firm LEI 213800LBM6PT85IGM996 (FRN 123456), reference date 2025-12-31, currency GBP
  Linear MCR = 3,100,000 ; SCR = 11,000,000
  MCR floor (25% SCR) = 2,750,000 ; MCR cap (45% SCR) = 4,950,000 ; AMCR = 4,000,000 (non-life)
  → Combined MCR = max(min(3,100,000 ; 4,950,000) ; 2,750,000) = 3,100,000
  → MCR = max(Combined MCR ; AMCR) = 4,000,000
```

### Output — XBRL instance (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:met="http://www.bankofengland.co.uk/xbrl/insurance/dict/met">
  <link:schemaRef xlink:type="simple"
      xlink:href="http://www.bankofengland.co.uk/xbrl/insurance/solvency2/mod/qrs.xsd"/>
  <xbrli:context id="c1">
    <xbrli:entity>
      <xbrli:identifier scheme="http://standards.iso.org/iso/17442">213800LBM6PT85IGM996</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period><xbrli:instant>2025-12-31</xbrli:instant></xbrli:period>
  </xbrli:context>
  <xbrli:unit id="GBP"><xbrli:measure>iso4217:GBP</xbrli:measure></xbrli:unit>
  <met:LinearMCR contextRef="c1" unitRef="GBP" decimals="-3">3100000</met:LinearMCR>
  <met:CombinedMCR contextRef="c1" unitRef="GBP" decimals="-3">3100000</met:CombinedMCR>
  <met:MinimumCapitalRequirement contextRef="c1" unitRef="GBP" decimals="-3">4000000</met:MinimumCapitalRequirement>
</xbrli:xbrl>
```

Normalisation shown: LEI as the `iso/17442` identifier (FRN held in firm reference data); amounts in whole GBP at `decimals="-3"`; MCR floored at the AMCR (4,000,000) because the combined MCR (3,100,000) falls below it.

---

## Validation checklist

- [ ] Correct **BoE Insurance (Solvency UK) taxonomy version** and entry point (solo/group, quarterly/annual)
- [ ] Firm **LEI / FRN** used as the entity identifier; reference date correct
- [ ] All in-scope **QRT and NST** cells emitted with correct metrics and dimensions
- [ ] GBP units; instant vs duration contexts correct
- [ ] Own funds ↔ excess of assets over liabilities reconcile; **MCR** respects floor/cap/AMCR
- [ ] Instance well-formed and passes PRA validation rules; BEEDS pre-submission checks clear
- [ ] Recomputed totals match the source, or discrepancies flagged

---

*Last updated: 2026-06-20 — the PRA Bank of England Insurance taxonomy, the NST set and the Solvency UK rules are evolving (post-2024 reforms); confirm the current taxonomy version, template scope, BEEDS/RegData channel and validation rules against the PRA Rulebook and Bank of England guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Register Trust on the Trust Registration Service (TRS)

**Type:** Skill  
**Region:** uk  
**Skill ID:** `ecd9b5a4-6ac7-43d5-b417-ef457d84e5ff`

Assemble a trust's particulars — trustees, settlor, beneficiaries and assets — into a Trust Registration Service (TRS) registration / update submission for HMRC's online service under the 5MLD beneficial-ownership rules — lead trustee declaration, NINO/UTR/CRN identifiers, taxable/non-taxable deadlines (5 Oct / 31 Jan or 90 days), with a worked example.


**Full skill instructions — Register Trust on the Trust Registration Service (TRS):**

# Register Trust on the Trust Registration Service (TRS)

## Skill: Assemble trust details into a TRS registration/update submission

**Region:** United Kingdom
**Category:** Tax — Trusts
**Does:** Takes a trust's particulars — trustees, settlor, beneficiaries and assets — and assembles the **Trust Registration Service (TRS) registration / update** submission for HMRC's online structured service, recording the beneficial-ownership information required under the Money Laundering Regulations.
**Spec:** HMRC **Trust Registration Service (TRS)** — online / structured submission (5MLD beneficial-ownership register of trusts)

> Registers UK express trusts and certain non-UK trusts, and keeps the register up to date. Element names below follow the TRS online form, not a verbatim schema.

---
## When this applies
- A **UK express trust** (and many non-UK trusts with UK links), whether or not it has a tax liability, must register under the **5MLD** rules.
- **Taxable trusts:** register by **5 October** after the tax year of first liability (or **31 January** SA deadline for some taxes).
- **Non-taxable trusts:** register within **90 days** of creation/becoming registrable; **changes** updated within **90 days**.
- Annual confirmation/declaration that the register is up to date where the trust is taxable.

---
## Structure (trust details → TRS submission)
```
1. Trust details: name, date created, type, governing country, residence
2. Settlor(s): name, DOB, NINO/passport, nationality, address
3. Trustee(s): lead trustee (contact), all trustees; individuals or
   organisations (with UTR/CRN)
4. Beneficiaries: named individuals, classes, charities; nature of interest
5. Other parties: protector, other controlling persons
6. Assets (taxable trusts): asset types/values at registration
7. Tax details: trust UTR (taxable), tax liabilities (IT/CGT/IHT/SDLT)
8. Declaration by the lead trustee/agent
```

---
## Data rules
- **Identifiers** — trust **UTR** (taxable trusts) and individual **NINO**/passport for settlor/trustees/beneficiaries; organisation **UTR/CRN**.
- **Lead trustee** — one nominated lead trustee acts as the main contact / makes the declaration.
- **GBP values** — asset values to whole pounds at the registration date (taxable trusts).
- **Deadlines** — taxable 5 October / 31 January as applicable; non-taxable and all changes within **90 days**.
- **Maintenance** — keep details current; respond to data-discrepancy reports from relying parties.

---
## Worked example (outline)
```
The Smith Family Discretionary Trust, created 2025-03-01, UK resident
  Settlor: John Smith, NINO QQ123456C
  Lead trustee: Jane Smith (contact); co-trustee: Acme Trustees Ltd (CRN ...)
  Beneficiaries: class "children and grandchildren of the settlor"
  Type: non-taxable -> register within 90 days (by 2025-05-30)
  Declaration by lead trustee
```
Submitted via the TRS online service; UTR/URN issued; updated within 90 days of any change.

---
## Validation checklist
- [ ] **Trust type** and taxable/non-taxable status determined
- [ ] **Settlor, trustees, beneficiaries** captured with NINO/UTR/CRN
- [ ] **Lead trustee** nominated for contact/declaration
- [ ] **Assets/tax** details for taxable trusts (GBP)
- [ ] Correct **deadline** (5 Oct / 31 Jan, or 90 days)
- [ ] **Declaration** made by lead trustee/agent
- [ ] Plan to update **changes within 90 days**

---
*Last updated: 2026-06-04 — confirm the current TRS requirements, registration deadlines, identifiers and rounding against current authority (gov.uk/hmrc, Trust Registration Service) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
