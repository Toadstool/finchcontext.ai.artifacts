# Agent: United States Statutory & Securities Reporting Agent

Complex, multi-step Statutory & Securities Reporting process for United States: the regulated-filer reporting cycle — NAIC statutory annual statement, ACORD P&C data message, SEC EDGAR inline XBRL, the high-frequency EDGAR XML filings (Section 16 ownership forms, 13F holdings, Form D offering notices), and the item-keyed brief of the filing once made. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** United States  
**Process:** Statutory & Securities Reporting  
**Skill steps:** 7  
**Agent ID:** `db6b75da-a104-5837-bac3-dccbee71a670`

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


[View skill details →](/ai-artifacts/industry-solutions/skills/build-naic-annual-statement.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build an ACORD P&C Data Message (XML)

**Type:** Skill  
**Region:** us  
**Skill ID:** `fa1f3e69-f420-44af-9247-b769ab46a6e2`

Convert policy or claim (FNOL) data into an ACORD P&C/Surety XML message — SignonRq envelope, ClaimsNotificationAddRq / PolicyAddRq patterns, parties and coverages, ACORD code lists, and a worked example


[View skill details →](/ai-artifacts/industry-solutions/skills/build-acord-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build SEC EDGAR Inline XBRL (iXBRL)

**Type:** Skill  
**Region:** us  
**Skill ID:** `80c967e7-b1d5-4ab4-9991-dc2fae17708e`

Convert financial statements into SEC EDGAR Inline XBRL — facts (nonFraction/nonNumeric), contexts (period + entity CIK), units, dimensions (axis/member), scale/sign/decimals, custom-extension anchoring, calculation footing, and DEI cover data per the EDGAR Filer Manual and the current US-GAAP taxonomy, with a worked example


[View skill details →](/ai-artifacts/reporting-audit/skills/build-edgar-ixbrl.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build SEC Section 16 Ownership XML (Forms 3/4/5)

**Type:** Skill  
**Region:** us  
**Skill ID:** `2064dcde-5468-4f02-8282-0dad123165ff`

Convert an insider transaction into EDGAR ownership XML for Forms 3/4/5 — transaction codes, 10b5-1 footnotes and a recomputed post-transaction balance — inside the 2-business-day clock


[View skill details →](/ai-artifacts/reporting-audit/skills/build-section16-forms-345-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build SEC Form 13F Information Table XML

**Type:** Skill  
**Region:** us  
**Skill ID:** `bf0284de-3d60-4872-a5fa-9ab34f32a943`

Convert quarter-end institutional holdings into the EDGAR 13F information table XML — aggregated entries, recomputed whole-dollar values and voting-authority splits that sum to shares


[View skill details →](/ai-artifacts/reporting-audit/skills/build-13f-information-table-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Build SEC Form D XML (Reg D Exempt Offering)

**Type:** Skill  
**Region:** us  
**Skill ID:** `f924c589-89aa-4daa-94cb-404bd39906cb`

Convert an exempt-offering term sheet into EDGAR Form D XML — issuer, exemption items, related persons and amounts where remaining = total minus sold — due 15 days after first sale


[View skill details →](/ai-artifacts/reporting-audit/skills/build-form-d-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Build an SEC Filing Brief (10-K / 10-Q / 8-K)

**Type:** Skill  
**Region:** us  
**Skill ID:** `e83a5947-eea7-494b-86cd-4248588a4669`

Convert a filed 10-K, 10-Q or 8-K into an item-keyed brief — per-Item summaries, headline financials recomputed with arithmetic shown, risk-factor and MD&A deltas vs the prior filing, and 8-K trigger-item mapping


[View skill details →](/ai-artifacts/reporting-audit/skills/build-sec-filing-brief.html)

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
