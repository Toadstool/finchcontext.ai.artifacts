# Skill Review & New-Skill Proposals (Round 2)

> A fresh review of the FinchContext skill library and a prioritized set of
> proposed new skills, chosen for **high business value** — mandatory, recurring,
> high-volume filings that real compliance roles repeat on a calendar.
>
> Scope: this is a planning document. **It does not add skills by itself.** Each
> proposal is sized so it can be authored to the standard in `README.md` and
> slotted into the existing `skills.json` / `build-agents.mjs` pipeline. Nothing
> here should be built until a wave/region is chosen.

---

## 0. What changed since Round 1

The previous `SKILL-PROPOSALS.md` round has, in effect, **fully shipped**. Every
Tier-1/2/3 item it proposed is now in the tree — confirmed present:

- Ireland RTD / VIES / CT1; Netherlands ICP + VPB; Singapore direct-tax set;
  Israel Uniform Format File + Form 126; Sweden Periodisk sammanställning;
  Norway SAF-T Financial; Thailand PND3/53 + SSO; Taiwan Form 401 + labor/health.
- Global Transfer Pricing **Local + Master File**; ISO 20022 **pain.002** +
  **camt.054**.
- US **1120-S**, **Form 5500**, **FinCEN CTR**; Germany **Gewerbesteuer**;
  France **DAS2**; China **CIT annual reconciliation**; Mexico **IMSS SUA/IDSE**.

So this is a genuine clean-slate second pass, scored against the **current** tree.

---

## 1. What was reviewed

The library currently holds **425 skills across 40 regions**, plus a generated
agent layer. Measured coverage (skill count per region):

| Tier | Regions (skill count) |
|---|---|
| Deep | us (74), uk (24), germany (20), poland (18), eu (17), france (17) |
| Solid | czech / hungary / slovakia (16), global (15), india / uae (14), japan (12), spain (11) |
| Mid | australia / canada / italy (9), brazil (8), mexico (7), china / ireland / romania / singapore / south-africa (6) |
| **Thin** | argentina, indonesia, israel, korea, netherlands, portugal, saudi-arabia, taiwan, thailand, turkey (5) |
| **Minimal** | belgium, norway, sweden, switzerland (4); **greece (2); malaysia (1)** |

### Strengths (unchanged — keep doing this)

- **Right unit of work.** Every skill is one auditable conversion (source → exact
  official format) with a field map, worked example, code tables, calculation
  rules, and a validation checklist.
- **E-invoicing and VAT/GST are well covered** in nearly every active market.
- **The US legal / audit / information-return suites are exceptional** and correctly
  split into fine-grained agents via `REGION_OVERRIDES`.
- **Cross-border standards are present**: EN 16931/Peppol, ISO 20022 (now including
  pain.002 + camt.054), SAF-T, CRS, FATCA, Pillar Two, the DAC suite, CBAM,
  BEPS Action 13 (CbCR + Local + Master File).

### The core structural gap (this round's target)

The agent generator emits a **process agent only when its bundle reaches ≥3 skills**
in that region (`indirect-tax` = einvoicing+vat+customs; `payroll-workforce` =
payroll; `direct-tax-reporting` = tax+reporting; etc.). Below that it falls back to
one vague **`end-to-end`** agent, and below 3 skills total it emits **no agent**.

Confirmed from the current `agents.json` files:

```
end-to-end (fallback) only:  argentina, indonesia, israel, korea, netherlands,
                             norway, saudi-arabia, south-africa, sweden,
                             switzerland, taiwan, thailand      (12 regions)
no agent at all (<3 skills):  greece (2), malaysia (1)          (2 regions)
```

**The good news:** almost every one of these 12 regions is *one or two skills away*
from a real process agent. The bucket math (below) shows exactly which filing
unlocks each. That makes this the highest-leverage place to add skills — each
well-chosen addition fills a mandatory-filing gap **and** converts a vague
end-to-end agent into the process agents users actually want.

---

## 2. How "high business value" was scored

A proposed skill scores high when it is:

1. **Mandatory** — a legal filing/obligation, not a nice-to-have.
2. **Recurring & high-volume** — monthly/quarterly/annual, filed by many entities.
3. **Format-bound** — an exact target format (XML/JSON/EDI/fixed-width) exists,
   so the "convert to the precise structure" model fits and adds real value.
4. **Agent-unlocking** — pushes a bundle to the ≥3 threshold, promoting a region
   from a bare `end-to-end` agent (or none) to a proper process agent.
5. **Distinct** — not already covered, not a thin re-skin of an existing skill.

Each proposal below lists the **current bundle count → after**, so the unlock is
verifiable before anything is authored.

---

## 3. Tier 1 — unlock the 12 `end-to-end` regions

Each row is a mandatory, recurring, format-bound filing. The **Unlocks** column
shows which process bundle crosses ≥3.

### Argentina — `end-to-end(5)` → **indirect-tax + payroll-workforce**

Buckets today: indirect-tax **2**, payroll-workforce **2**, direct-tax 1.

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the SIM/MALVINA Import Destination (Destinación de importación)** | `customs/build-sim-import-destination.md` | AFIP/ARCA SIM (Sistema Informático MALVINA) declaration | indirect-tax → **3** |
| **Build the F.649 Annual 4th-Category Income-Tax Reconciliation** | `payroll/build-f649-ganancias-anual.md` | AFIP F.649 employer annual reconciliation of salary WHT | payroll-workforce → **3** |

### Indonesia — `end-to-end(5)` → **indirect-tax + direct-tax-reporting**

Buckets today: indirect-tax **2**, direct-tax **2**, payroll 1.

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the PIB / PEB Customs Declaration (CEISA)** | `customs/build-pib-peb-ceisa.md` | DJBC CEISA import (PIB) / export (PEB) declaration | indirect-tax → **3** |
| **Build the SPT Masa PPh 23/26 Withholding Return** | `tax/build-spt-masa-pph-23-26.md` | DJP e-Bupot unifikasi PPh 23/26, monthly | direct-tax → **3** |

### Israel — `end-to-end(5)` → **payroll-workforce**

Buckets today: payroll-workforce **2** (Form 102, Form 126), vat 1, audit 1, tax 1.

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the Pension Clearing-House Contribution File (מסלקה פנסיונית)** | `payroll/build-pension-clearinghouse-file.md` | Maslaka standard employer contribution file (monthly) | payroll-workforce → **3** |

*Also worth authoring (deepens, doesn't yet unlock): **Form 1214 Corporate Income Tax Return** — with the existing tax-optimization plan it takes the `direct-tax` bundle to 2; a statutory-accounts/reporting skill would then unlock it.*

### Korea — `end-to-end(5)` → **indirect-tax + direct-tax-reporting**

Buckets today: indirect-tax **2**, direct-tax **2**, payroll 1.

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the Corporate Income Tax Return (법인세 신고서, HomeTax)** | `tax/build-corporate-income-tax-return.md` | NTS HomeTax CIT return, annual | direct-tax → **3** |
| **Build the Import/Export Declaration (수입·수출신고, UNI-PASS)** | `customs/build-unipass-declaration.md` | Korea Customs UNI-PASS declaration | indirect-tax → **3** |

### Netherlands — `end-to-end(5)` → **indirect-tax + direct-tax-reporting**

Buckets today: indirect-tax **2** (BTW + ICP), direct-tax **2** (VPB + plan), payroll 1.

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the Intrastat / IHG Declaration (CBS)** | `customs/build-cbs-intrastat.md` | CBS Intrastat (arrivals/dispatches), monthly | indirect-tax → **3** |
| **Build the SBR/XBRL Statutory Accounts (KVK deponering jaarrekening)** | `financial-statements/build-kvk-sbr-jaarrekening.md` | SBR/XBRL (NT taxonomy) filed to KVK/Digipoort, annual | direct-tax → **3** |

### Norway — `end-to-end(4)` → **direct-tax-reporting** *(needs +2)*

Buckets today: everything at **1** (vat, payroll, tax, audit). Cheapest unlock is the
corporate-tax cycle, which pairs with the existing tax-optimization plan.

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the Corporate Tax Return (Skattemelding for selskaper)** | `tax/build-skattemelding-selskap.md` | Skatteetaten company tax return (XML/Altinn), annual | (with below) |
| **Build the Business Income Specification (Næringsspesifikasjon)** | `reporting/build-naeringsspesifikasjon.md` | Skatteetaten næringsspesifikasjon, annual | direct-tax → **3** |

*Alternative single-skill unlock to weigh: a second **SAF-T** export (e.g. SAF-T Cash Register) plus the existing SAF-T Financial would still be only 2 in `audit`; the corporate-tax pair is the surer path.*

### Saudi Arabia — `end-to-end(5)` → **indirect-tax + direct-tax-reporting**

Buckets today: indirect-tax **2**, direct-tax **2** (Zakat + WHT), payroll 1.

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the Corporate Income Tax Return (ضريبة الدخل, ZATCA)** | `tax/build-corporate-income-tax-zatca.md` | ZATCA CIT return (foreign-owned share), annual | direct-tax → **3** |
| **Build the FASAH/Bayan Import Customs Declaration** | `customs/build-fasah-bayan-import.md` | Saudi Customs FASAH/Bayan declaration | indirect-tax → **3** |

### South Africa — `end-to-end(6)` → **payroll-workforce**

Buckets today: payroll-workforce **2** (EMP201, EMP501), indirect-tax **2**, tax 1, compliance 1.

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the Compensation Fund Return of Earnings (W.As.8 / ROE, COIDA)** | `payroll/build-coida-roe.md` | CompEasy Return of Earnings, annual | payroll-workforce → **3** |

*A second customs/excise skill (e.g. an SAD500 deferment or excise return) would take `indirect-tax` to 3 as an alternative; ROE is the higher-volume, universal-employer choice.*

### Sweden — `end-to-end(4)` → **indirect-tax**

Buckets today: indirect-tax **2** (Momsdeklaration + Periodisk sammanställning).

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the Intrastat Declaration (SCB)** | `customs/build-scb-intrastat.md` | SCB Intrastat (arrivals/dispatches), monthly | indirect-tax → **3** |

*Deepen later: **Inkomstdeklaration 2 (INK2)** corporate return (SRU files) takes `direct-tax` to 2 alongside the tax-optimization plan.*

### Switzerland — `end-to-end(4)` → **indirect-tax**

Buckets today: indirect-tax **2** (MWST return + annual reconciliation).

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the Import Customs Declaration (Passar / e-dec)** | `customs/build-passar-import-declaration.md` | FOCBS Passar (successor to e-dec) import declaration | indirect-tax → **3** |

*Deepen later: an **AHV annual wage declaration** (confirm it isn't already inside the swissdec ELM skill) would move `payroll-workforce` toward 3.*

### Taiwan — `end-to-end(5)` → **indirect-tax + payroll-workforce**

Buckets today: indirect-tax **2** (eGUI + Form 401), payroll-workforce **2** (WHT statement + labor/health), tax 1.

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the Customs Import/Export Declaration (關港貿單一窗口)** | `customs/build-customs-declaration.md` | Customs Administration single-window declaration | indirect-tax → **3** |
| **Build the Labor Pension Contribution File (勞退 6%)** | `payroll/build-labor-pension-contribution.md` | Bureau of Labor Funds monthly contribution file | payroll-workforce → **3** |

### Thailand — `end-to-end(5)` → **payroll-workforce + direct-tax-reporting**

Buckets today: payroll-workforce **2** (PND1 + SSO), direct-tax **2** (PND3/53 + plan), vat 1.

| Proposed skill | Category | Target format / cadence | Unlocks |
|---|---|---|---|
| **Build the PND1 Kor Annual Withholding Reconciliation (ภ.ง.ด.1ก)** | `payroll/build-pnd1-kor-annual.md` | RD annual employer WHT reconciliation | payroll-workforce → **3** |
| **Build the PND50 Corporate Income Tax Return (annual)** | `tax/build-pnd50-corporate.md` | RD PND50 (and optionally PND51 half-year) | direct-tax → **3** |

---

## 4. Tier 2 — give Greece & Malaysia their first agent

Both currently emit **no agent** (below the 3-skill floor). A small, mandatory core
gives each region a real process agent from a standing start.

### Greece — `2 skills` → seed **indirect-tax** (+ start payroll)

Has myDATA e-invoicing (einvoicing) + one tax skill.

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build the Greek VAT Return (Φ2 / F2, AADE myDATA-linked)** | `vat/build-f2-vat-return.md` | AADE VAT return, monthly/quarterly |
| **Build the Intrastat Declaration (ELSTAT)** | `customs/build-elstat-intrastat.md` | ELSTAT Intrastat, monthly |
| **Build the APD Analytical Periodic Declaration (EFKA)** | `payroll/build-efka-apd.md` | EFKA ΑΠΔ social-security declaration, monthly |

*myDATA + F2 + Intrastat → `indirect-tax` (3) unlocks immediately; APD begins a payroll bundle.*

### Malaysia — `1 skill` → seed **indirect-tax** (+ start payroll / direct-tax)

Has MyInvois e-invoicing only.

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build the SST-02 Sales & Service Tax Return** | `vat/build-sst-02-return.md` | RMCD SST-02, bi-monthly |
| **Build the EPF/SOCSO/EIS Monthly Contribution File** | `payroll/build-epf-socso-eis.md` | KWSP/PERKESO monthly contribution text file |
| **Build the Form C / CP204 Corporate Income Tax Filing** | `tax/build-form-c-cp204.md` | LHDN Form C return + CP204 estimate |

*MyInvois + SST-02 gets `indirect-tax` to 2 (a customs/import skill would complete it); EPF/SOCSO and Form C seed payroll and direct-tax. At minimum, 3+ skills gives Malaysia its first `end-to-end` agent.*

---

## 5. Tier 3 — selective mature-market deepening (candidates)

High-volume mandatory filings worth adding even to deep regions. These **do not
change** the agent topology (those regions already have the relevant process agent)
but fill real gaps. Each should be confirmed as genuinely absent at authoring time.

| Candidate skill | Region | Category | Why it's high value |
|---|---|---|---|
| **P11D Expenses & Benefits return** | uk | `payroll/` | Universal annual employer benefit-in-kind return; verify not already covered by the RTI/PAYE set. |
| **Intrastat (arrivals/dispatches)** | uk | `customs/` | Still required for GB↔NI / relevant movements; confirm current post-Brexit scope. |
| **DAC7 platform-operator report** | european-union | `compliance/` | Mandatory digital-platform reporting; confirm it isn't already in the DAC suite. |
| **e-Way Bill** | india | `customs/` | Very high-volume goods-movement document; confirm absence vs. the GST set. |
| **Beneficial-ownership / registry filing** | various thin regions | `compliance/` | UBO registers are now near-universal; cheap way to seed `risk-compliance-legal`. |

*(Tier 3 is deliberately short and flagged "verify first" — the deep regions have
had the obvious gaps closed in Round 1, so the ROI here is lower than Tier 1/2.)*

---

## 6. Agent impact summary

Authoring **Tier 1 + Tier 2** would promote **12 regions off the bare `end-to-end`
agent** and give **2 regions their first agent** — the single biggest qualitative
improvement available to the catalogue right now:

| Region | Today | After proposals |
|---|---|---|
| argentina | end-to-end(5) | indirect-tax + payroll-workforce |
| indonesia | end-to-end(5) | indirect-tax + direct-tax-reporting |
| israel | end-to-end(5) | payroll-workforce (+ direct-tax with follow-ups) |
| korea | end-to-end(5) | indirect-tax + direct-tax-reporting |
| netherlands | end-to-end(5) | indirect-tax + direct-tax-reporting |
| norway | end-to-end(4) | direct-tax-reporting |
| saudi-arabia | end-to-end(5) | indirect-tax + direct-tax-reporting |
| south-africa | end-to-end(6) | payroll-workforce |
| sweden | end-to-end(4) | indirect-tax |
| switzerland | end-to-end(4) | indirect-tax |
| taiwan | end-to-end(5) | indirect-tax + payroll-workforce |
| thailand | end-to-end(5) | payroll-workforce + direct-tax-reporting |
| **greece** | **no agent** | indirect-tax (first agent) |
| **malaysia** | **no agent** | end-to-end → indirect-tax (first agent) |

(After authoring the skills, agents regenerate automatically via
`node build-agents.mjs`; no agent files are hand-edited.)

---

## 7. Suggested sequencing

1. **Wave 1 — cheapest unlocks (single skill each):** Sweden (Intrastat),
   Switzerland (Passar import), South Africa (COIDA ROE), Israel (pension
   clearing-house). Four regions leave `end-to-end` for one skill apiece.
2. **Wave 2 — two-agent unlocks:** Indonesia, Korea, Netherlands, Saudi Arabia,
   Taiwan, Thailand, Argentina — each adds two skills and gains two process agents.
3. **Wave 3 — first agents & harder cases:** Greece, Malaysia (first agents);
   Norway (+2 corporate-tax pair).
4. **Wave 4 — mature-market deepening (Tier 3):** only after verifying absence.

Each skill follows the required section order in `README.md` (H1 → metadata →
procedure → field map → worked example → document structure → code tables →
calculation rules → validation checklist), gets a new UUIDv4 entry in the region's
`skills.json`, and is verified with `npm test` before agents are regenerated.

---

## 8. Before authoring — verification checklist

Each filing must be confirmed against the **current** official spec at authoring
time (formats drift):

- [ ] Confirm the exact current target format/schema version and submission channel.
- [ ] Confirm the skill is not already partially covered (e.g. whether Switzerland's
      swissdec ELM already includes the AHV wage declaration; whether Taiwan's WHT
      statement already covers annual reconciliation).
- [ ] Confirm the category folder maps to the intended domain in `build-agents.mjs`
      (`SLUG_DOMAIN`) so the new skill lands in the process bundle that unlocks the
      agent — the whole point of Tier 1. In particular: `customs`/`intrastat` →
      indirect-tax; `financial-statements`/`reporting` → direct-tax-reporting;
      `social-security`/`pensions` → payroll-workforce.
- [ ] Re-run the bucket math after adding: the target bundle must reach ≥3.
- [ ] Add a `*Last updated: YYYY-MM-DD — verify ...*` line per the style guide.

---

*Prepared as a review-and-proposal artifact. No skills are added by this document;
say which waves/regions to author and they can be built to the repository standard.*
