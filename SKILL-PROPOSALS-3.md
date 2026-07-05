# Skill Review & New-Skill Proposals — Round 3 (US focus)

> A fresh review of the FinchContext skill library **after Round 2 shipped**
> (`SKILL-PROPOSALS.md` and `SKILL-PROPOSALS-2.md`, both fully implemented) and
> a new prioritized set of proposed skills. This round's mandate: **high-value
> business skills, with the United States as the priority region.** The US is
> the library's deepest market (77 of 454 skills) and its largest audience —
> which is exactly why its remaining gaps are the highest-leverage ones:
> every proposal below is a mandatory, recurring, format-bound US filing that
> a nameable role runs on a calendar, plus a short non-US tail.
>
> Scope: this is a planning document. It adds no skills by itself. Each
> proposal is sized so it can be authored to the standard in `README.md`,
> given a UUIDv4 entry in the region's `skills.json`, verified with the
> structural test suite, and picked up by `node build-agents.mjs`.

> **Status — implemented.** All 30 proposed skills were authored and
> registered (library: **454 → 484 skills**; US: **77 → 101**), and the agent
> layer regenerated (**89 → 91 agents, 0 regions skipped**). The two missing
> US process agents now exist — **Indirect Tax & E-Invoicing (4)** and
> **Payments & Treasury (4)** — adopting the NACHA and sales-tax orphans; the
> Wave 0 override fix put CTR and NAUPA II (plus the new SAR, 8300 and escheat
> due-diligence skills) into the Risk & Compliance agent (5 → 10);
> Statutory & Securities grew 3 → 6 (Section 16 / 13F / Form D), Federal
> Business Income Tax 3 → 6 (990, K-1 parse, DE franchise), Information
> Returns & Withholding 8 → 9 (W-8/W-9 intake first), Payroll & Workforce
> 7 → 12, Healthcare 8 → 10, Audit 3 → 4. Sweden and Norway each gained a
> `direct-tax-reporting` agent. The §7.4 orphan guard shipped as
> `tests/structural/agents.test.mjs` with a 68-entry `UNBUNDLED_BACKLOG`
> tracking the pre-existing below-threshold skills across other regions
> (including the Sweden/Norway VAT+payroll skills released from their former
> end-to-end agents). `SLUG_DOMAIN` gained `exempt-orgs → tax`. All 4438
> structural tests and 342 example-validation tests pass after regeneration —
> every new skill carries a machine-validatable worked example (no
> prose-only-ledger additions).

---

## 1. What was reviewed

The library holds **454 skills across 40 regions**, orchestrated by **89
generated agents**. All Round 1 and Round 2 proposals were authored. The US
tree has **77 skills** across 24 category folders and **14 agents** (7 of them
the fine-grained legal agents from `REGION_OVERRIDES`).

### Strengths (unchanged)

- **The US legal/e-discovery library remains the deepest vertical** (33
  skills, 7 role-aligned agents) and the split-by-phase override pattern it
  pioneered now also serves Global (transfer pricing / AEOI).
- **The January cycles are complete**: information returns (IRIS, CF/SF,
  corrections, TIN matching, 1042-S), payroll year-end (EFW2, SUTA, 94x), and
  ACA AIR are all covered and bundled into reconciling agents.
- **Healthcare EDI covers all the core HIPAA transactions** after Round 2
  added 276/277 and 278.

### Findings — where the value now is

The review surfaced five gaps; they drive the tiers below.

1. **Four US skills are orphaned from the agent layer.** Verified against
   `us/agents/*.agent.json`: `payments/build-nacha-ach-file.md`,
   `sales-tax/build-state-sales-tax-return.md`,
   `fincen/build-ctr-bsa-xml.md`, and
   `escheat/build-naupa2-unclaimed-property.md` appear in **no US agent**.
   Two causes, two remedies:
   - *Below the bundle threshold.* NACHA is the US's only `payments`-domain
     skill and the sales-tax return its only `vat`-domain skill, so **no US
     Payments & Treasury agent and no US Indirect Tax agent exist at all** —
     in the region with the most treasury and sales-tax practitioners.
     Remedy: author the companion skills (Tier 2).
   - *Override drift.* `REGION_OVERRIDES.us` replaces the default
     `risk-compliance-legal` bundle with hand-curated `files` arrays; the CTR
     and NAUPA II skills were authored in Rounds 1–2 but never added to those
     arrays. Remedy: a `build-agents.mjs` maintenance fix (§7), independent of
     any new skill.
2. **Missing siblings in otherwise complete US suites.** The library files a
   CTR but not a **SAR** (~4.6M filed/year — the highest-volume BSA report);
   e-files 1065/1120/1120-S but not **Form 990** (~1.5M exempt organizations,
   e-file mandatory under the Taxpayer First Act); corrects 1099s but not
   **W-2s (EFW2C)**; builds the 837 claim and parses the 835 remittance but
   cannot read the **999/277CA acknowledgments** in between; files Form 5500
   but not its **Form 8955-SSA** companion.
3. **Whole mandatory US domains are empty.** The US has **zero customs/trade
   skills** (UK, China, EU and Global all have them) despite every export
   >$2,500 requiring an AES/EEI filing; **zero workforce regulatory reports**
   (EEO-1, OSHA ITA — annual, format-bound CSV uploads with hard deadlines);
   and **one payments skill** in the market that just migrated Fedwire to ISO
   20022 (July 2025) and where BAI2 — not camt.053 or MT940 — is the
   cash-reporting format treasurers actually receive.
4. **The Statutory & Securities Reporting agent is thin (3 skills) and skips
   EDGAR's highest-volume filings.** Section 16 ownership forms (3/4/5),
   Form 13F and Form D are all **structured XML with published EDGAR
   technical specs**, filed by tens of thousands of insiders, managers and
   issuers on hard statutory clocks — a much better fit for the library than
   most narrative SEC filings.
5. **The non-US tail: the three 4-skill regions (Sweden, Norway,
   Switzerland) still lack their direct-tax/annual-close leg**, and Canada is
   missing the NR4 non-resident withholding return that pairs with its
   existing T4/T5 XML family.

---

## 2. How "high business value" was scored

Same rubric as Rounds 1–2 (`SKILL-PROPOSALS-2.md` §2):

1. **Mandatory** — a legal obligation, not a nice-to-have.
2. **Recurring & high-volume** — daily/monthly/quarterly/annual, filed by many
   entities.
3. **Format-bound** — an exact target structure (XML/JSON/EDI/CSV/fixed-width),
   so the convert-to-the-precise-structure model adds real value.
4. **Agent-unlocking** — creates a missing process agent, adopts an orphaned
   skill, or deepens a thin one.
5. **Distinct** — not already covered, not a re-skin.
6. **Process-completing** — closes a loop in a multi-step cycle
   (request→response, filing→acknowledgment→correction, books→return),
   because the cross-output reconciliation is where agents earn their keep.

---

## 3. Tier 1 — US: the missing mandatory heavyweights

The three largest single gaps by filer volume and legal exposure. All three
slot into existing category folders and existing agents.

| Proposed skill | Category | Target format | Who files / cadence |
|---|---|---|---|
| **Build a FinCEN SAR Batch XML (Form 111)** | `us/fincen/build-sar-bsa-xml.md` | BSA E-Filing SAR batch XML schema | Every bank, MSB, casino, broker-dealer with suspicious activity; **within 30 days of detection**, ~4.6M/year |
| **Build FinCEN Form 8300 E-File (Cash Payments over $10,000)** | `us/fincen/build-8300-bsa-efile.md` | BSA E-Filing 8300 (single/batch XML) | Any trade or business receiving >$10,000 cash; **within 15 days**; e-file mandatory since 2024 for e-file-required filers |
| **Build IRS Form 990 E-File (Exempt Organization MeF XML)** | `us/exempt-orgs/build-990-mef-xml.md` | IRS MeF 990 XML (990 / 990-EZ / 990-PF variants) | ~1.5M exempt organizations; **annual (15th day of 5th month)**; e-file mandatory (Taxpayer First Act) |

*Value:* The SAR is the CTR's inseparable sibling — the same BSA E-Filing
batch-XML mechanics, the same compliance owner, and the single
highest-volume FinCEN report; together with the OFAC, FBAR, CTR and 8300
skills it turns the Risk & Compliance agent into the complete BSA cycle.
Form 8300 extends BSA duties to *every* ordinary business, not just financial
institutions. Form 990 is the largest un-covered MeF population: the entire
US nonprofit sector, with a public-disclosure dimension (Schedule A/B, program
service accomplishments) that makes recompute-don't-copy discipline
genuinely valuable.
*Verify at authoring time:* the current BSA XML schema versions for SAR and
8300 batch filing; the current-year 990 MeF schema and which schedules to
cover in scope (A, B, O at minimum).

---

## 4. Tier 2 — US: unlock the two missing process agents (adopt the orphans)

Each block below takes an orphaned skill (finding 1) and authors the
companions that let `build-agents.mjs` emit the missing process agent.

### Payments & Treasury (1 skill → 4; agent emitted)

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Parse a BAI2 Bank Balance/Transaction Report** | `us/banking/parse-bai2-statement.md` | BAI2 (Cash Management Balance Reporting) record file; **daily** prior-day/intraday reporting |
| **Build a Fedwire ISO 20022 Funds Transfer (pacs.008)** | `us/payments/build-fedwire-pacs008.md` | Fedwire Funds Service ISO 20022 (pacs.008 customer credit transfer), live since July 2025 | 
| **Build a Positive Pay Issue File** | `us/banking/build-positive-pay-issue-file.md` | Bank check-issue file (canonical fixed-width/CSV layout + bank-variant mapping); **per check run** |

*Value:* BAI2 is the US counterpart of the camt.053/MT940 parsers the Global
region already has — every US treasury team reconciles cash from BAI2 files
daily, and no skill reads them. The Fedwire ISO 20022 migration (July 2025)
is a live regulatory-clock item: corporates and banks are rewriting wire
templates right now, and the skill reuses the pain.001 authoring patterns
already proven in `global/payments`. Positive pay closes the daily
disbursement-control loop with the existing NACHA skill (issue the ACH/check
run → transmit the issue file → reconcile the BAI2 report). Together these
give the US its **Payments & Treasury agent** and adopt the NACHA orphan.

### Indirect Tax & Trade (1 skill → 4; agent emitted)

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build an AES/EEI Export Filing (ACE AESDirect)** | `us/customs/build-aes-eei-filing.md` | AESTIR record layout / AESDirect dataset; **per export shipment** >$2,500 or licensed |
| **Build a CBP Entry Summary Dataset (Form 7501 / ABI CATAIR)** | `us/customs/build-cbp-entry-summary-7501.md` | CBP 7501 data elements (CATAIR entry-summary records); per import entry, ~10-day filing window |
| **Build an Importer Security Filing (ISF 10+2)** | `us/customs/build-isf-10-2.md` | ISF data-element set (ACE); **24h before vessel lading** |

*Value:* The US is the only deep region with **no trade skills at all** —
the UK (CDS), China (Single Window), EU (CBAM/EUDR) and Global (WCO SAD) all
have them. These three are the compliance spine of every US import/export
operation, they reconcile against each other (commodity, value, parties,
HTS/Schedule B codes) and against the sales-tax return's interstate figures,
and they give the US its **Indirect Tax & E-Invoicing agent**, adopting the
state sales-tax orphan.

### Unclaimed property: complete the escheat cycle (adopt the NAUPA II orphan)

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build Escheat Due-Diligence Letters & Dormancy Aging** | `us/escheat/build-escheat-due-diligence-batch.md` | Owner-notification letter batch + dormancy aging schedule keyed to NAUPA II property/dormancy codes; **annual, 60–120 days before the state report** |

*Value:* State law *requires* due-diligence mailing before property is
reported; the aging schedule computes each property's dormancy trigger and
letter deadline, and its totals must reconcile to the NAUPA II report the
existing skill builds — the request→report loop that criterion 6 rewards.
Both escheat skills then enter the Risk & Compliance agent via the override
fix (§7).

---

## 5. Tier 3 — US: deepen the existing agents

### Securities & statutory reporting (agent 3 → 6 skills)

| Proposed skill | Category | Target format | Who files / cadence |
|---|---|---|---|
| **Build SEC Section 16 Ownership XML (Forms 3/4/5)** | `us/sec/build-section16-forms-345-xml.md` | EDGAR ownership XML (published technical spec) | Every officer/director/10% holder; **Form 4 within 2 business days of each transaction** |
| **Build SEC Form 13F Information Table XML** | `us/sec/build-13f-information-table-xml.md` | EDGAR 13F XML information table | Every institutional manager ≥$100M; **quarterly, 45 days** |
| **Build SEC Form D XML (Regulation D Offering)** | `us/sec/build-form-d-xml.md` | EDGAR Form D XML | Every Reg D issuer; **within 15 days of first sale** |

*Value:* the three highest-volume structured EDGAR filings, each with a
published XML spec and a brutal statutory clock — Form 4's two-business-day
deadline is the sharpest in the library. The 13F table reconciles to
custodian holdings; Section 16 reconciles to the insider's prior filings
(the running beneficial-ownership balance is a genuine recompute).

### Payroll & workforce compliance (agent 7 → 11 skills)

| Proposed skill | Category | Target format | Who files / cadence |
|---|---|---|---|
| **Build SSA W-2c Correction File (EFW2C)** | `us/payroll/build-w2c-efw2c.md` | EFW2C (Publication 42-014) | Any employer correcting a filed W-2; per correction run |
| **Build the EEO-1 Component 1 Data File** | `us/payroll/build-eeo1-component1-upload.md` | EEOC data-file upload spec (CSV) | Employers ≥100 (federal contractors ≥50); **annual** |
| **Build the OSHA ITA Injury & Illness Submission (300A/300/301)** | `us/payroll/build-osha-ita-300a-csv.md` | OSHA ITA CSV / API JSON | Establishments ≥250, or ≥20 (≥100 for 300/301 data) in designated industries; **annual, March 2** |
| **Build a Certified Payroll Report (WH-347)** | `us/payroll/build-wh347-certified-payroll.md` | WH-347 dataset (federal contract certified payroll) | Every Davis-Bacon contractor; **weekly** |

*Value:* EFW2C completes the corrections symmetry (1099 corrections exist;
W-2 corrections don't) and reconciles against the original EFW2 and the 941-X
context. EEO-1 and OSHA ITA are the two universal, deadline-bound,
format-bound HR compliance uploads with zero current coverage. WH-347 is the
highest-frequency payroll filing in the library (weekly) for the entire
government-construction sector, and its rates reconcile to the wage-
determination and the payroll register.

### Information returns & withholding (agent 8 → 9 skills)

| Proposed skill | Category | Target format |
|---|---|---|
| **Validate W-9 / W-8 Series Forms & Determine Withholding** | `us/information-returns/validate-w8-w9-withholding.md` | Structured payee validation record: form completeness, TIN format, treaty claim (LOB), chapter 3/4 status, resulting withholding rate and 1099-vs-1042-S routing |

*Value:* the intake step the whole agent currently assumes — every 1099 and
1042-S the agent builds starts from a W-9/W-8 determination, and W-8BEN-E
treaty-rate validation is precisely the multi-code-table, ask-don't-guess
work the skill format is best at.

### Healthcare data exchange (agent 8 → 10 skills)

| Proposed skill | Category | Target format |
|---|---|---|
| **Parse X12 999 / 277CA Acknowledgments** | `us/healthcare-edi/parse-999-277ca-acknowledgment.md` | ASC X12 999 (005010X231) + 277CA (005010X214) |
| **Build Premium Payment EDI (X12 820)** | `us/healthcare-edi/build-820-premium-payment-edi.md` | ASC X12N 820 (005010X218) |

*Value:* the 999/277CA parser closes the only open loop in the revenue
cycle — today the agent can build an 837 and parse the 835 but cannot read
the accept/reject responses in between, which is where rework actually
starts. The 820 is the remaining HIPAA-mandated transaction (group premium
payment), reconciling headcount and premium against the 834 enrollment the
library already builds.

### Employee benefits & audit (agents 7 → 8 and 3 → 4 skills)

| Proposed skill | Category | Target format | Who files / cadence |
|---|---|---|---|
| **Build Form 8955-SSA (Separated Participants)** | `us/employee-benefits/build-8955-ssa.md` | IRS 8955-SSA e-file layout | Every plan with separated vested participants; **annual, with the 5500** |
| **Build the Single Audit SF-SAC Submission** | `us/audit-support/build-sf-sac-single-audit.md` | Federal Audit Clearinghouse SF-SAC dataset | Every entity spending ≥$1M federal awards (FY2025+ threshold); **annual** |

*Value:* the 8955-SSA is prepared from the same census as the Form 5500 the
agent already files — a direct reconciliation pair. The SF-SAC turns the
audit agent outward: its federal-awards schedule (SEFA) must tie to the books
the existing lead-schedule and sampling skills already work from, and the
uniform-guidance threshold change makes 2025–26 the moment teams re-tool.

### Federal business income tax (agent 3 → 5 skills)

| Proposed skill | Category | Target format | Why it's high value |
|---|---|---|---|
| **Parse a Schedule K-1 (1065 / 1120-S) into a Structured Dataset** | `us/business-tax/parse-schedule-k1.md` | Structured JSON of all K-1 boxes, codes and footnotes | The consumption side of the 1065/1120-S skills the library already has: funds and investors re-key thousands of K-1s each spring; box/code extraction with basis and 199A detail is a perfect parse skill |
| **Build the Delaware Annual Franchise Report Dataset** | `us/business-tax/build-delaware-franchise-report.md` | DE Division of Corporations annual-report dataset + franchise-tax computation | ~2M Delaware entities; **annual, March 1**; the authorized-shares vs. assumed-par-value dual computation is a textbook recompute-and-take-the-lower rule |

---

## 6. Tier 4 — Non-US tail: the last 4-skill regions and Canada

Compact, but each row gives a thin region its missing annual-close leg (or
completes a filing family), per the Round 1 playbook.

| Proposed skill | Region / category | Target format / cadence |
|---|---|---|
| **Build the INK2 Corporate Tax Return (SRU Files)** | `sweden/tax/build-ink2-sru.md` | Skatteverket SRU file pair (INFO.SRU + BLANKETTER.SRU); annual |
| **Build the Digital Annual Report (Bolagsverket iXBRL)** | `sweden/financial-statements/build-bolagsverket-arsredovisning-ixbrl.md` | Bolagsverket digital årsredovisning (K2/K3 taxonomy iXBRL); annual |
| **Build the Norwegian Corporate Tax Return (Skattemelding)** | `norway/tax/build-skattemelding-company.md` | Skatteetaten new company tax-return XML/JSON via Altinn; annual, May 31 |
| **Build the Annual Accounts Filing (Regnskapsregisteret)** | `norway/financial-statements/build-regnskapsregisteret-arsregnskap.md` | Regnskapsregisteret filing dataset; annual, July 31 |
| **Build a Swiss QR-Bill Payment Part** | `switzerland/payments/build-swiss-qr-bill.md` | Swiss QR-bill (QR-IBAN, QR reference, Swiss QR Code data record); per invoice |
| **Build the NR4 Non-Resident Withholding Return XML** | `canada/tax/build-nr4-xml.md` | CRA NR4 Internet-file XML; annual, March 31 |

*Value:* Sweden and Norway each gain the tax + reporting pair that unlocks a
`direct-tax-reporting` agent (their SRU/Altinn formats are strictly
format-bound — ideal skill material), following the exact pattern that
unlocked Singapore and the other Round 1 regions. The Swiss QR-bill is
universal on every Swiss invoice and pairs with the existing MWST skills.
NR4 completes Canada's CRA XML family (T4/T4A, T5 exist) for every payer of
amounts to non-residents.

---

## 7. Maintenance follow-ups in `build-agents.mjs` (no new skills required)

1. **Fix the US override drift (do this first).** Add
   `fincen/build-ctr-bsa-xml.md` and `escheat/build-naupa2-unclaimed-property.md`
   to `REGION_OVERRIDES.us` → `risk-compliance.files`, then regenerate. Two
   already-shipped skills join the agent layer at zero authoring cost. When
   Tier 1/2 land, add `build-sar-bsa-xml.md`, `build-8300-bsa-efile.md` and
   `build-escheat-due-diligence-batch.md` to the same list.
2. **Remember which US domains bypass the override.** `REGION_OVERRIDES.us`
   replaces only `risk-compliance-legal` and `direct-tax-reporting`; payroll,
   healthcare, audit, indirect-tax and payments agents come from the default
   bundles and pick up new skills automatically. Consequence: every new
   `compliance`/`legal`/`tax`/`reporting`-domain US skill **must** be added to
   an override `files` array or it becomes the next orphan — the Tier 1 990,
   Tier 3 SEC and business-tax skills all fall in this class (990 likely
   warrants its own `exempt-orgs-reporting` grouping or a slot in
   `federal-business-income-tax`; the SEC trio extends
   `statutory-securities-reporting`).
3. **New `SLUG_DOMAIN` entries** for the new category folders:
   `exempt-orgs → tax` (us). `banking`, `customs`, `payments`,
   `escheat`, `sec`, `employee-benefits`, `audit-support`,
   `financial-statements` already map.
4. **Consider an orphan guard.** The structural test suite should assert that
   every skill in a region with agents appears in ≥1 agent step (or is
   explicitly allow-listed), so override drift like finding 1 cannot recur
   silently.

---

## 8. Agent impact summary

| Agent (us unless noted) | Today | After proposals |
|---|---|---|
| Payments & Treasury | **does not exist** (NACHA orphaned) | emitted: NACHA + BAI2 + Fedwire pacs.008 + positive pay (4) |
| Indirect Tax & E-Invoicing | **does not exist** (sales-tax orphaned) | emitted: sales-tax + AES/EEI + 7501 + ISF (4) |
| Risk & Compliance | 5 skills; CTR & NAUPA II orphaned | 10 — full BSA cycle (SAR, CTR, 8300, FBAR, BOI) + FATCA + OFAC + call report + escheat pair |
| Statutory & Securities Reporting | 3 skills, no high-volume EDGAR forms | 6 — + Section 16, 13F, Form D |
| Payroll & Workforce | 7 skills; no corrections, no HR regulatory | 11 — + EFW2C, EEO-1, OSHA ITA, WH-347 |
| Information Returns & Withholding | 8 skills; no payee intake | 9 — W-8/W-9 validation feeds every downstream return |
| Healthcare Data Exchange | 8 skills; acknowledgment gap | 10 — 837 → **999/277CA** → 835 loop closed; 834 ↔ 820 premium reconciliation |
| Federal Business Income Tax | 3 skills | 5 — + K-1 parsing (consumption side) + DE franchise |
| Audit & Assurance | 3 skills | 4 — + SF-SAC single audit |
| sweden / norway | end-to-end fallback only | `direct-tax-reporting` unlocked in each |
| canada / switzerland | — | NR4 completes CRA XML family; QR-bill pairs with MWST |

US total: 77 → **97 skills**; agents 14 → **16**, with zero orphans.

---

## 9. Suggested sequencing

1. **Wave 0 — maintenance:** the `REGION_OVERRIDES.us` fix and the orphan
   guard (§7.1, §7.4). Ships value with no authoring.
2. **Wave 1 — Tier 1:** SAR, 8300, 990. Highest filer volume and legal
   exposure; SAR/8300 reuse the CTR skill's BSA E-Filing mechanics.
3. **Wave 2 — Tier 2:** the payments/treasury trio, the customs trio, and the
   escheat due-diligence skill — the two new agents plus all four orphans
   adopted.
4. **Wave 3 — Tier 3:** SEC trio, payroll quartet, W-8/W-9 intake, healthcare
   pair, 8955-SSA, SF-SAC, K-1 parse, DE franchise.
5. **Wave 4 — Tier 4:** Sweden, Norway, Switzerland, Canada.

---

## 10. Before authoring — verification checklist

Formats drift; confirm each item against the **current** official spec at
authoring time:

- [ ] Current BSA E-Filing XML schema versions for the SAR (Form 111) and
      Form 8300 batch formats; current 990 MeF schema year and in-scope
      schedules.
- [ ] Fedwire ISO 20022 usage guidelines (MyStandards) and the pacs.008
      variant in force; BAI2 spec edition; confirm the positive-pay skill's
      canonical-layout-plus-bank-variants approach against 2–3 major bank
      specs.
- [ ] Current AESTIR / AESDirect data-element set, CATAIR entry-summary
      chapter, and ISF element list (10 importer + 2 carrier).
- [ ] EDGAR technical specifications for ownership forms (3/4/5), 13F XML and
      Form D XML — versions change with EDGAR releases.
- [ ] EFW2C Publication 42-014 edition; current EEO-1 data-file spec and
      collection-year status; OSHA ITA CSV/API spec and the ≥100-establishment
      300/301 rule; WH-347 field set.
- [ ] 8955-SSA e-file channel status (FIRE retirement timeline); SF-SAC
      dataset shape on fac.gov after the $1M uniform-guidance threshold.
- [ ] Skatteverket SRU record layout and Bolagsverket taxonomy version;
      Skatteetaten's new company skattemelding schema; Swiss QR-bill
      implementation guidelines version; CRA NR4 XML schema year.
- [ ] Confirm no partial overlap with existing skills (the 941-X context in
      EFW2C vs. the existing 94x skills; the DSAR/consumer-rights logs vs. the
      escheat due-diligence letters; the ACA AIR skill already covers 1094-C
      transmittals).
- [ ] New UUIDv4 per skill in the region's `skills.json`; `SLUG_DOMAIN` and
      `REGION_OVERRIDES.us` updates per §7; run `npm test` and
      `node build-agents.mjs`; add the `*Last updated: YYYY-MM-DD — verify …*`
      line to every new skill.

---

*Prepared as the Round 3 review-and-proposal artifact (US focus). No skills
are added by this document; say which waves to author and they can be built
to the repository standard.*
