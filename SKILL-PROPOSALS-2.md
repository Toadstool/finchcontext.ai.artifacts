# Skill Review & New-Skill Proposals — Round 2

> A fresh review of the FinchContext skill library **after Round 1 shipped**
> (`SKILL-PROPOSALS.md`, now fully implemented) and a new prioritized set of
> proposed skills, chosen for **high business value in complex business
> processes** — mandatory, recurring, format-bound filings that complete a real
> multi-step cycle a nameable role owns, and that (per the agent criteria in
> `README.md`) create or deepen a reconciling process agent.
>
> Scope: this is a planning document. It adds no skills by itself. Each proposal
> is sized so it can be authored to the standard in `README.md`, given a UUIDv4
> entry in the region's `skills.json`, verified with the structural test suite,
> and picked up by `node build-agents.mjs`.

> **Status — implemented.** All 29 proposed skills were authored and registered
> (library: **425 → 454 skills**), and the agent layer regenerated (**81 → 89
> agents, 0 regions skipped**): Greece and Malaysia gained their first agents
> (`indirect-tax`, `payroll-workforce`), Italy, Spain and **Belgium** gained
> Annual Statutory Close workflow agents (Belgium via a new override — its three
> legs span domains that no default bundle reaches), Brazil gained
> `direct-tax-reporting` over the SPED set, and Global gained the
> **Information Exchange (AEOI)** agent (CRS + OECD CbC + status-message triage),
> closing the orphan documented in `AGENTS-PROPOSALS.md` §3.2. `SLUG_DOMAIN`
> gained `escheat → compliance`. Two placement deviations from the proposal:
> Brazil ECD lives in `accounting/` and ECF in `tax/` (instead of `sped/`, which
> maps to the e-invoicing domain) so the books→return chain lands in the
> audit/direct-tax agents; Malaysia SST-02 lives in `vat/` (instead of `tax/`)
> so it joins the indirect-tax bundle. All 4166 structural tests and 295
> example-validation tests pass after regeneration.

---

## 1. What was reviewed

The library now holds **425 skills across 40 regions**, orchestrated by **81
generated agents** (see `AGENTS-PROPOSALS.md`, also implemented). Round 1's
proposals were all authored: the nine 3-skill regions were unlocked into process
agents, transfer pricing (Master/Local File) and the ISO 20022 loop-closers
(pain.002, camt.054) exist, and the mature-market gaps (US 1120-S/5500/CTR,
Germany Gewerbesteuer, France DAS2, China CIT annual, Mexico IMSS SUA) are in.

### Strengths (unchanged, and worth restating)

- **The unit of work is right and the depth is consistent.** Spot-checks across
  regions (e.g. `greece/mydata/build-mydata-invoice.md`) show the full required
  anatomy — exact schema paths, official code tables, recompute-don't-copy
  calculation rules, ask-don't-guess extraction, a closing validation checklist,
  and a dated verify line.
- **The highest-frequency cycles are the deepest.** E-invoicing, VAT/GST, and
  payroll — the filings run monthly by the most users — are covered in nearly
  every active market.
- **The agent layer is disciplined**: every agent reconciles across its outputs,
  and the coarse-bundle failure mode was fixed in the agent round.

### Findings — where the value now is

Round 1 fixed the *thin-region* problem. The review surfaced five different,
higher-order gaps, which drive the tiers below:

1. **Regulatory clock risk (version drift on live mandates).** The Poland KSeF
   skill targets **FA(2)**, but the KSeF 2.0 mandate phasing in during **2026**
   runs on the **FA(3)** schema — the library's single most urgent update,
   since it sits in the most exposed position (a mandatory, dated cutover).
   Similarly, several 2025–26 EU regimes with brand-new structured formats
   (EUDR due-diligence statements, the DORA register of information, IOSS) have
   **no coverage at all** despite being exactly the format-bound, deadline-bound
   conversions the library exists for.
2. **Whole mandatory cycles still missing in mature markets.** Brazil's annual
   SPED accounting/tax books (ECD/ECF), Italy's employer year-end (CU + 770),
   Spain's withholding cycle (Modelo 111/190), India's tax-audit report (3CD),
   and the US unclaimed-property (escheat) cycle are each filed by essentially
   every in-scope business, yet absent even though those regions are otherwise
   deep.
3. **The annual-close archetype is stuck at two regions.** The Annual Statutory
   Close workflow agent (the highest-value finance cycle — see
   `AGENTS-PROPOSALS.md` §4.2) exists only for the UK and Germany. **Spain and
   Italy are each exactly one payroll year-end skill away** from having all
   three legs (payroll year-end ↔ statutory accounts ↔ corporate tax return).
4. **The AEOI orphan is still open.** `AGENTS-PROPOSALS.md` §3.2 documented the
   global CRS skill as a stranded single; two companion skills stand up a real
   *Global Information Exchange (AEOI)* agent.
5. **Two regions remain below the agent threshold.** Greece (2 skills) and
   Malaysia (1) are the only regions still emitting **no agent at all**; Belgium
   (4) has no payroll/social-security coverage despite hosting the EU
   institutions' densest employer-compliance regime.

---

## 2. How "high business value" was scored

Same rubric as Round 1, with one addition (criterion 6) reflecting this round's
focus on complex processes:

1. **Mandatory** — a legal obligation, not a nice-to-have.
2. **Recurring & high-volume** — monthly/quarterly/annual, filed by many entities.
3. **Format-bound** — an exact target structure (XML/JSON/EDI/fixed-width/SPED
   records), so the convert-to-the-precise-structure model adds real value.
4. **Agent-unlocking** — creates a new process agent or converts an end-to-end
   fallback into a proper one.
5. **Distinct** — not already covered, not a re-skin.
6. **Process-completing** — closes a loop in a complex multi-step cycle
   (request→response, monthly→annual reconciliation, books→return→publication),
   because the reconciliation across those outputs is where agents earn their keep.

---

## 3. Tier 1 — Regulatory-clock items (2026 mandates; author first)

Each of these is a new or changing **mandatory** regime with a hard date and a
published structured format. They are the round's most time-sensitive items.

| Proposed skill | Region / category | Target format | Who files / cadence |
|---|---|---|---|
| **Generate a KSeF FA(3) Invoice XML** | `poland/ksef/generate-ksef-fa3-xml.md` | KSeF 2.0 `FA(3)` XSD | Every Polish VAT taxpayer as the 2026 KSeF mandate phases in; per-invoice, real time |
| **Build an EUDR Due Diligence Statement** | `european-union/customs/build-eudr-dds.md` | EU Deforestation Regulation DDS (TRACES / EUDR Information System JSON), incl. geolocation plots and HS-code commodity scope | Operators/traders placing in-scope commodities on the EU market; per consignment, from the 2025/2026 application dates |
| **Build the DORA Register of Information** | `european-union/regulatory/build-dora-register-of-information.md` | ESA xBRL-CSV taxonomy (RT.01.01…RT.15.02 templates) | Every EU financial entity in DORA scope; **annual** submission to the competent authority |
| **Build the VAT IOSS Monthly Return** | `european-union/vat/build-vat-ioss-return-xml.md` | IOSS return dataset (member state of identification portal) | Every IOSS-registered seller/marketplace of imported ≤€150 consignments; **monthly** |

*Value:* The FA(3) item is drift-repair on the library's most exposed skill —
author it alongside (not instead of) the FA(2) skill, since both schemas are in
circulation during the phase-in. EUDR and DORA are brand-new, complex,
multi-source compilations (supply-chain geodata; a 15-template ICT third-party
register spanning procurement, risk and legal) — precisely "complex business
process" territory, with no incumbent tooling. IOSS completes the OSS family the
library already covers and reconciles against marketplace order exports.
*Verify at authoring time:* the exact KSeF 2.0 cutover dates and FA(3) XSD
version; the current EUDR IS submission schema; the ESAs' current RoI taxonomy
version.

---

## 4. Tier 2 — Complete missing mandatory cycles in mature markets

Each row is a high-volume obligation that today leaves a hole in an otherwise
deep region — and most of them complete a multi-filing reconciliation loop
(criterion 6), which is what promotes them over other candidates.

### Brazil — the annual SPED books (biggest single-region gap)

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build the SPED ECD (Escrituração Contábil Digital)** | `brazil/sped/build-sped-ecd.md` | SPED pipe-delimited block records (0/I/J/K/9); annual, May |
| **Build the SPED ECF (Escrituração Contábil Fiscal)** | `brazil/sped/build-sped-ecf.md` | SPED block records incl. IRPJ/CSLL computation (blocks L/M/N); annual, July |

*Value:* Every Brazilian company under lucro real (and most others) files both.
The ECF **starts from the ECD** and computes corporate income tax from it — a
genuine books → tax-return reconciliation chain with the two existing EFD
skills, turning Brazil's `sped/` folder into a complete fiscal-bookkeeping
cycle and unlocking a real audit/direct-tax agent.

### Italy — the employer year-end (unlocks the Annual Statutory Close)

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build the Certificazione Unica (CU) XML** | `italy/payroll/build-certificazione-unica-xml.md` | Agenzia delle Entrate CU telematic XML (Entratel); annual, March |
| **Build the Modello 770 Withholding Agents' Return** | `italy/tax/build-modello-770.md` | AdE 770 telematic format; annual |

*Value:* Every Italian employer/withholding agent files both; the 770
**reconciles the year's F24 payments and CU certifications** — a textbook
cross-filing tie-out with the existing UniEmens and F24 skills. Together with
the existing `bilancio-xbrl` statutory accounts, this gives Italy all three
legs of an **Annual Statutory Close** agent (the UK/Germany archetype).

### Spain — the withholding cycle (unlocks the Annual Statutory Close)

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build the Modelo 111 Withholding Return** | `spain/tax/build-modelo-111.md` | AEAT BOE fixed-width design record; quarterly |
| **Build the Modelo 190 Annual Withholding Summary** | `spain/tax/build-modelo-190.md` | AEAT BOE fixed-width design record; annual, January |

*Value:* Universal for Spanish employers; the 190 must **reconcile to the four
quarterly 111s and to Sistema RED payroll bases** — and with the existing
`cuentas-anuales-xbrl` + `modelo-200`, Spain also gains all three
annual-close legs.

### India, United States, Australia, United Kingdom

| Proposed skill | Region / category | Target format | Why it's high value |
|---|---|---|---|
| **Build the Form 3CD Tax Audit Report JSON** | `india/tax-audit/build-form-3cd-json.md` | Income-tax e-filing portal 3CA-3CD/3CB-3CD JSON schema | Mandatory annual tax-audit report for every audited business; 40+ clauses compiled from books, GST and TDS data — reconciles to the existing GSTR and TDS skills |
| **Build a NAUPA II Unclaimed Property Report** | `us/escheat/build-naupa2-unclaimed-property.md` | NAUPA II standard record file | Every US holder (all states); annual escheat cycle with due-diligence letters and dormancy computation — a whole compliance process with zero current coverage |
| **Build Claim Status Inquiry/Response EDI (X12 276/277)** | `us/healthcare-edi/build-276-277-claim-status-edi.md` | ASC X12N 276/277 (005010X212) | Completes the revenue-cycle loop the library already covers (270/271 → 837 → 835): status-chasing is the step between claim and remittance |
| **Build Prior Authorization EDI (X12 278)** | `us/healthcare-edi/build-278-prior-authorization-edi.md` | ASC X12N 278 (005010X217) | The remaining mandated HIPAA transaction absent from an otherwise complete suite |
| **Build the FBT Return (Fringe Benefits Tax)** | `australia/tax/build-fbt-return.md` | ATO SBR/PLS FBT return dataset; annual (FBT year to 31 March) | Every employer providing benefits; reconciles to STP reportable-fringe-benefits amounts already covered |
| **Build a UK CDS Customs Declaration** | `uk/customs/build-cds-declaration.md` | CDS data-element declaration (UCC-aligned, 8 data-element groups) | Post-Brexit every GB import/export; the UK is the only deep region with no customs skill |

---

## 5. Tier 3 — Finish the last thin markets (Greece, Malaysia, Belgium)

The only regions still below (or barely at) the agent threshold. Each proposal
set is chosen so the region gains a **reconciling process agent**, not just a
count.

### Greece (2 skills → propose +3)

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build a myDATA Expenses Classification (ExpensesClassificationsDoc)** | `greece/mydata/build-mydata-expenses-classification.md` | AADE myDATA XML; per received document |
| **Build the Greek Periodic VAT Return (F2)** | `greece/vat/build-vat-return-f2.md` | myAADE F2 dataset; quarterly/monthly |
| **Build the APD Social Security Declaration (ΑΠΔ, e-EFKA)** | `greece/payroll/build-apd-efka-declaration.md` | e-EFKA APD file; monthly |

*Value:* the F2 return **must reconcile to the myDATA ledger** AADE already
holds — Greece's whole compliance model is that cross-check, so the
indirect-tax agent it unlocks is unusually genuine. APD gives Greece its first
payroll skill; the region goes from *no agent* to two process agents.

### Malaysia (1 skill → propose +4)

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build the SST-02 Sales & Service Tax Return** | `malaysia/tax/build-sst02-return.md` | MySST return dataset; bi-monthly taxable periods |
| **Build the PCB/MTD Monthly Tax Deduction File (CP39)** | `malaysia/payroll/build-cp39-mtd-file.md` | LHDN e-PCB/e-Data PCB text layout; monthly |
| **Build the EPF Form A Contribution File** | `malaysia/payroll/build-epf-form-a.md` | KWSP i-Akaun submission CSV; monthly |
| **Build the SOCSO/EIS Contribution File** | `malaysia/payroll/build-socso-eis-contribution.md` | PERKESO ASSIST portal file; monthly |

*Value:* Malaysia currently has **one skill and no agent** despite the ongoing
MyInvois e-invoicing mandate driving compliance attention there. The three
payroll files share gross-wage bases (a real monthly reconciliation) and unlock
`payroll-workforce`; SST-02 pairs with MyInvois for `indirect-tax`.

### Belgium (4 skills → propose +3)

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build the DmfA Quarterly Social Security Declaration** | `belgium/social-security/build-dmfa-declaration.md` | ONSS/RSZ DmfA XML; quarterly |
| **Build Belcotax-on-Web 281 Fiches (281.10/281.50)** | `belgium/payroll/build-belcotax-281-xml.md` | Belcotax-on-web BOW XML; annual |
| **Build the NBB/CBSO Annual Accounts Filing** | `belgium/financial-statements/build-nbb-cbso-annual-accounts.md` | NBB Central Balance Sheet Office XBRL; annual |

*Value:* DmfA and the 281 fiches are universal Belgian employer obligations
(and reconcile: annual fiches vs. four quarterly DmfA wage bases); the NBB
filing is every Belgian company's statutory publication. Belgium gains
`payroll-workforce` and, with Peppol going mandatory for B2B in 2026 (skill
already present), becomes a first-class EU region.

---

## 6. Tier 4 — Global cross-cutting: close the AEOI orphan, finish banking

| Proposed skill | Category | Target format |
|---|---|---|
| **Build an OECD CbC XML Report (Country-by-Country)** | `global/tax/build-cbc-oecd-xml.md` | OECD CbC XML Schema v2.0 (the non-EU counterpart of the existing DAC4 skill) |
| **Parse a CRS Status Message (CRS-STM)** | `global/tax/parse-crs-status-message.md` | OECD CRS Status Message XML Schema |
| **Parse a camt.052 Intraday Account Report** | `global/banking/parse-camt052-intraday.md` | ISO 20022 camt.052 |

*Value:* CbC XML completes the BEPS Action 13 three-tier set globally (Master
File + Local File exist; only the EU DAC4 variant of CbC does) **and**, with
the existing CRS build skill and the new status-message parser, stands up the
*Global Information Exchange (AEOI)* agent that `AGENTS-PROPOSALS.md` §3.2
documented as the open gap — request → report → status response is a complete
loop. camt.052 finishes the bank-statement family (053 end-of-day, 054 advice,
052 intraday) for the treasury agent's daily cash-positioning cycle.

---

## 7. Agent impact summary

Authoring the tiers above changes the agent catalogue as follows (regeneration
via `node build-agents.mjs`; no agent files hand-edited):

| Region | Today | After proposals |
|---|---|---|
| greece | **no agent** (2 skills) | indirect-tax + end-to-end (first agents) |
| malaysia | **no agent** (1 skill) | payroll-workforce + indirect-tax view |
| belgium | indirect-tax only | + payroll-workforce; statutory-accounts leg in place |
| italy | no year-end; no employer annual | + **Annual Statutory Close** (CU/770 ↔ bilancio ↔ corporate tax) + deeper payroll-workforce |
| spain | no withholding cycle | + **Annual Statutory Close** (190 ↔ cuentas anuales ↔ Modelo 200) + deeper direct-tax |
| brazil | einvoicing/payroll only | + audit / direct-tax-reporting over the full SPED set |
| india | no tax-audit process | 3CD reconciles GST + TDS skills into the audit cycle |
| us | escheat & 2 HIPAA transactions missing | + unclaimed-property cycle; healthcare agent covers all mandated X12 transactions |
| global | CRS orphan; banking incomplete | + **Global Information Exchange (AEOI)** agent; payments-treasury completes the camt family |
| poland / eu | FA(2) drift; 3 new regimes uncovered | KSeF current through the 2026 mandate; EUDR / DORA / IOSS covered at go-live |

Follow-up for `build-agents.mjs`: the Italy/Spain Annual Statutory Close
entries are `REGION_OVERRIDES` additions following the UK/Germany pattern
(`replaces: []`), and the AEOI agent is a `REGION_OVERRIDES.global` entry —
both mechanisms already exist and are proven.

---

## 8. Suggested sequencing

1. **Wave 1 — regulatory clock (Tier 1):** KSeF FA(3) first, then DORA RoI,
   EUDR DDS, IOSS. These have external deadlines; everything else doesn't.
2. **Wave 2 — annual-close unlocks:** Italy CU + 770, Spain 111 + 190, plus the
   two `REGION_OVERRIDES` close agents. Highest agent-value per skill authored.
3. **Wave 3 — Brazil SPED books + India 3CD + US NAUPA/276-277/278.**
4. **Wave 4 — thin-market finish:** Greece, Malaysia, Belgium.
5. **Wave 5 — global:** OECD CbC XML, CRS status message, camt.052, and the
   AEOI agent override; UK CDS and Australia FBT close the tail.

---

## 9. Before authoring — verification checklist

Formats drift; confirm each item against the **current** official spec at
authoring time:

- [ ] Confirm the exact schema/version and submission channel (KSeF 2.0 FA(3)
      XSD and cutover dates; ESAs' current DORA RoI taxonomy; EUDR IS schema;
      AEAT BOE record designs for 111/190; SPED ECD/ECF layout versions;
      NAUPA II current standard; X12 005010 implementation guides).
- [ ] Confirm no partial overlap with existing skills (e.g. the myDATA invoice
      skill already explains income classifications — the expenses skill must
      complement, not duplicate; Modelo 190 vs. the existing Sistema RED scope).
- [ ] Confirm the `process`/domain mapping in `build-agents.mjs` (`SLUG_DOMAIN`
      / `PROCESSES`) so each new skill lands in the intended agent — new
      category folders proposed here (`us/escheat`, `india/tax-audit`,
      `uk/customs`, `greece/vat`, `malaysia/tax`) need `SLUG_DOMAIN` entries.
- [ ] New UUIDv4 per skill in the region's `skills.json`; run `npm test` and
      regenerate agents; add the `*Last updated: YYYY-MM-DD — verify …*` line.

---

*Prepared as the Round 2 review-and-proposal artifact. No skills are added by
this document; say which waves/regions to author and they can be built to the
repository standard.*
