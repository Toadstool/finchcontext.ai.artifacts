# Skill Review & New-Skill Proposals

> A review of the existing FinchContext skill library and a prioritized set of
> proposed new skills, chosen for **high business value** — mandatory, recurring,
> high-volume filings that real compliance roles repeat on a calendar.
>
> Scope: this is a planning document (like the earlier `AUDIT-PLAN.md` /
> `AGENTS-PLAN.md`). It does not add skills by itself. Each proposal is sized so
> it can be authored to the standard in `README.md` and slotted into the existing
> `skills.json` / `build-agents.mjs` pipeline.

> **Status — implemented.** All four waves were authored: the library grew to
> **425 skills across 40 regions**, the nine 3-skill regions gained proper
> process agents, and the Tier 2/3 items (transfer pricing, pain.002/camt.054,
> US 1120-S/5500/CTR, Germany Gewerbesteuer, France DAS2, China CIT annual,
> Mexico IMSS SUA, …) all exist in the tree. The follow-up review and the next
> round of proposals live in **`SKILL-PROPOSALS-2.md`**.

---

## 1. What was reviewed

The library currently holds **~530 skills across 43 regions**, plus a generated
agent layer. Coverage by region (skill count → category folders):

| Tier | Regions | Skills each |
|---|---|---|
| Deep | us (71), uk (24), germany (19), poland (18), eu (17) | very broad |
| Solid | slovakia, hungary, france, czech (16), india/uae (14), japan (12), spain/global (11) | core cycles covered |
| Mid | italy/australia/canada (9), brazil (8), mexico/romania/south-africa (6) | one or two processes |
| **Thin** | argentina, china, indonesia, korea, portugal, saudi-arabia, turkey (5); belgium (4) | partial |
| **Minimal** | **ireland, israel, netherlands, norway, singapore, sweden, switzerland, taiwan, thailand (3)**; greece (2); malaysia (1) | VAT + payroll + tax-plan only |

### Strengths (keep doing this)

- **Right unit of work.** Every skill is one auditable conversion (source → exact
  official format), with a field map, worked example, code tables, calculation
  rules, and a validation checklist. The depth is consistent and genuinely useful.
- **E-invoicing and VAT/GST are well covered** in nearly every active market — the
  highest-frequency filings are the ones most complete.
- **The US legal/e-discovery and audit suites are exceptional** and correctly split
  into fine-grained agents via `REGION_OVERRIDES`.
- **Cross-border standards are present**: EN 16931/Peppol, ISO 20022, SAF-T, CRS,
  FATCA, Pillar Two, the DAC suite, CBAM.

### The core structural gap

Nine major economies sit at **exactly 3 skills** (VAT + payroll + a tax-optimization
plan). Because no single *process* bundle reaches the 3-skill threshold, each of them
gets only a fallback **`end-to-end` agent** rather than the sharper process agents
(`indirect-tax`, `payroll-workforce`, `direct-tax-reporting`) that deeper regions
ship. Confirmed from `agents.json`:

```
ireland, israel, netherlands, norway, singapore,
sweden, switzerland, taiwan, thailand   →  end-to-end(3) only
```

This makes the thin markets the **highest-leverage place to add skills**: each
well-chosen addition both fills a mandatory-filing gap *and* helps convert a vague
end-to-end agent into the process agents users actually want. That principle drives
the prioritization below.

---

## 2. How "high business value" was scored

A proposed skill scores high when it is:

1. **Mandatory** — a legal filing/obligation, not a nice-to-have.
2. **Recurring & high-volume** — monthly/quarterly/annual, filed by many entities.
3. **Format-bound** — there is an exact target format (XML/JSON/EDI/fixed-width),
   so the "convert to the precise structure" model fits and adds real value.
4. **Agent-unlocking** — closes a skill gap that promotes a region from a single
   end-to-end agent to a proper process agent, or deepens a weak one.
5. **Distinct** — not already covered, and not a thin re-skin of an existing skill.

---

## 3. Proposals — Tier 1: fill mandatory gaps in thin major markets

These are the highest-value additions: each one is a payroll/social-security or
direct-tax filing every registered employer or company in that country must make,
and each helps unlock a process agent.

### Singapore (currently 3 → propose +3)

| Proposed skill | Category | Target format | Who files / cadence |
|---|---|---|---|
| **Build the CPF Contribution Submission File** | `payroll/build-cpf-contribution-file.md` | CPF e-Submit file (CSV/.txt schema) | Every SG employer, **monthly** |
| **Build IR8A / Auto-Inclusion Scheme (AIS) Employment Income** | `payroll/build-ir8a-ais.md` | IRAS AIS file (validated TXT/XML) | Every AIS employer, **annual** |
| **Build the Form C-S Corporate Income Tax Return** | `corporate-tax/build-form-c-s.md` | IRAS Form C-S dataset (myTax Portal) | SG companies, **annual (YA)** |

*Value:* CPF and IR8A are universal Singapore employer obligations and currently
absent. Adding CPF + IR8A creates a 2-skill payroll base; with the existing GST F5
this region can support an `indirect-tax` view and, with Form C-S, a
`direct-tax-reporting` agent — replacing the bare end-to-end agent.

### Netherlands (currently 3 → propose +2)

| Proposed skill | Category | Target format | Cadence |
|---|---|---|---|
| **Build the ICP Declaration (EC Sales List)** | `vat/build-icp-opgaaf.md` | Belastingdienst ICP (Digipoort/SBR) | Monthly/quarterly |
| **Build the VPB Corporate Income Tax Return** | `corporate-tax/build-vpb-return.md` | SBR/XBRL (Vennootschapsbelasting) | Annual |

*Value:* ICP pairs directly with the existing BTW-aangifte to reconcile intra-EU
supplies (a real `indirect-tax` agent); VPB adds the `direct-tax-reporting` process.

### Ireland (currently 3 → propose +3)

| Proposed skill | Category | Target format | Cadence |
|---|---|---|---|
| **Build the VAT Return of Trading Details (RTD)** | `vat/build-rtd-return.md` | ROS RTD | Annual |
| **Build the VIES Statement (EC Sales List)** | `vat/build-vies-statement.md` | ROS VIES | Monthly/quarterly |
| **Build the CT1 Corporation Tax Return** | `corporate-tax/build-ct1-return.md` | ROS CT1 | Annual |

*Value:* RTD + VIES + the existing VAT3 form a genuine `indirect-tax` cycle that
reconciles to the VAT3; CT1 unlocks `direct-tax-reporting`.

### Israel (currently 3 → propose +2)

| Proposed skill | Category | Target format | Cadence |
|---|---|---|---|
| **Build the Uniform Format File (SHAAM 1.31, מבנה אחיד)** | `audit/build-uniform-format-file.md` | Israel Tax Authority uniform structure (BKMVDATA + INI) | On audit demand / mandatory accounting export |
| **Build the Form 126 Annual Payroll Reconciliation** | `payroll/build-form-126.md` | ITA Form 126 (ניכויים) | Annual (reconciles to Form 102) |

*Value:* The uniform-format file is Israel's SAF-T equivalent and is mandatory for
audited businesses — it would seed an `audit` process; Form 126 reconciles the
monthly Form 102 already present, strengthening `payroll-workforce`.

### Sweden / Norway (currently 3 each → propose +1–2)

| Proposed skill | Region | Category | Target format |
|---|---|---|---|
| **Build the Periodisk sammanställning (EC Sales List)** | sweden | `vat/build-periodisk-sammanstallning.md` | Skatteverket EU-sales (XML/eservice) |
| **Build the Norwegian SAF-T Financial export** | norway | `saf-t/build-saft-financial.md` | Norwegian SAF-T Financial XML |
| **Build the Norwegian EC Sales / RF-0004-style return** | norway | `vat/...` | (confirm exact form) |

*Value:* The Swedish EC sales list reconciles to the existing Momsdeklaration
(`indirect-tax`); the Norwegian SAF-T Financial export is mandatory on tax-authority
demand and seeds an `audit` agent.

### Thailand / Taiwan (currently 3 each → propose +1–2)

| Proposed skill | Region | Category | Target format / cadence |
|---|---|---|---|
| **Build the Withholding Returns PND 3 / PND 53** | thailand | `tax/build-pnd3-pnd53.md` | RD e-filing, monthly |
| **Build the Social Security Fund (SSO) Contribution File (SPS 1-10)** | thailand | `payroll/build-sso-contribution.md` | SSO monthly |
| **Build the Business Tax Return (Form 401)** | taiwan | `vat/build-401-business-tax.md` | MOF bi-monthly |
| **Build the Labor & Health Insurance Contribution File** | taiwan | `payroll/build-labor-health-insurance.md` | Monthly |

*Value:* These add the second/third skills these regions need to support
`indirect-tax` and `payroll-workforce` agents instead of a single end-to-end one.

### Switzerland (currently 3 → propose +1)

| Proposed skill | Category | Target format / cadence |
|---|---|---|
| **Build the VAT EC/Reconciliation correction (Jahresabstimmung) or the AHV annual wage declaration** | `payroll/` or `vat/` | swissdec / ESTV; annual |

*Value:* one more payroll or VAT skill tips Switzerland into a real process agent.
(Confirm whether the existing swissdec ELM skill already covers the AHV wage
declaration before authoring, to avoid overlap.)

---

## 4. Proposals — Tier 2: cross-cutting global skills

These live in `global/` (or `european-union/`) and apply to **every** multinational,
so their value compounds across the whole user base.

### Transfer Pricing — the biggest single gap

| Proposed skill | Category | Target format |
|---|---|---|
| **Build a BEPS Action 13 Local File** | `global/transfer-pricing/build-tp-local-file.md` | Structured Local File (OECD Annex II outline) |
| **Build a BEPS Action 13 Master File** | `global/transfer-pricing/build-tp-master-file.md` | Structured Master File (OECD Annex I outline) |

*Value:* Transfer-pricing documentation is mandatory for virtually every
multinational group above local thresholds, is prepared annually, and is entirely
absent from the library. CbCR already exists (`european-union/.../build-cbcr-dac4-xml`),
so Local + Master File complete the BEPS Action 13 three-tier set and would seed a
genuinely new global process. These produce structured documents rather than a
government XML, but the field-map/worked-example model still applies.

### Complete the ISO 20022 payments suite

| Proposed skill | Category | Target format |
|---|---|---|
| **Parse a pain.002 Payment Status Report** | `global/payments/parse-pain002-status.md` | ISO 20022 pain.002 |
| **Parse a camt.054 Debit/Credit Notification** | `global/banking/parse-camt054-notification.md` | ISO 20022 camt.054 |

*Value:* The library already builds pain.001/pain.008 and parses camt.053/MT940.
pain.002 (the bank's acceptance/rejection response) and camt.054 (transaction-level
debit/credit advice) close the loop and strengthen the `payments-treasury` agent.

---

## 5. Proposals — Tier 3: deepen mature markets (clear mandatory gaps)

High-value even though these regions are already deep, because each is a very
high-volume mandatory filing that is currently missing.

| Proposed skill | Region | Category | Why it's high value |
|---|---|---|---|
| **Build IRS Form 1120-S E-File (S-Corporation, MeF XML)** | us | `business-tax/build-1120s-mef-xml.md` | Millions of S-corps file annually; only 1120 and 1065 exist today. |
| **Build Form 5500 / 5500-SF (EFAST2 XML)** | us | `employee-benefits/build-5500-efast2-xml.md` | Mandatory annual filing for employee-benefit plan sponsors; no current coverage. |
| **Build a FinCEN CTR (Currency Transaction Report, BSA E-File)** | us | `fincen/build-ctr-bsa-xml.md` | Completes the BSA set alongside the existing SAR/FBAR/BOIR skills. |
| **Build the Gewerbesteuererklärung (Trade Tax, ELSTER XML)** | germany | `tax/build-gewerbesteuer-xml.md` | Every German business pays trade tax; currently absent despite deep DE coverage. |
| **Build the DAS2 Fees Declaration** | france | `tax/build-das2.md` | Mandatory annual declaration of fees/commissions; complements the DSN/PASRAU set. |
| **Build the China Corporate Income Tax Annual Reconciliation (企业所得税年度纳税申报 A类)** | china | `tax/build-cit-annual-reconciliation.md` | Every resident enterprise files annually; would unlock `direct-tax-reporting` for China. |
| **Build the Mexico IMSS SUA / IDSE Contribution File** | mexico | `payroll/build-imss-sua-idse.md` | Every Mexican employer; pairs with CFDI de Nómina to seed `payroll-workforce`. |

---

## 6. Agent impact summary

Authoring Tier 1 + the China/Mexico items in Tier 3 would **promote 9 regions from a
single `end-to-end` agent to proper process agents**, the single biggest qualitative
improvement to the agent catalogue:

| Region | Today | After proposals |
|---|---|---|
| singapore | end-to-end(3) | indirect-tax + payroll-workforce + direct-tax-reporting |
| ireland | end-to-end(3) | indirect-tax + direct-tax-reporting |
| netherlands | end-to-end(3) | indirect-tax + direct-tax-reporting |
| israel | end-to-end(3) | payroll-workforce + audit |
| sweden | end-to-end(3) | indirect-tax (deeper) |
| norway | end-to-end(3) | + audit (SAF-T) |
| thailand | end-to-end(3) | payroll-workforce + direct-tax-reporting |
| taiwan | end-to-end(3) | indirect-tax + payroll-workforce |
| china | indirect-tax(3) | + direct-tax-reporting |
| mexico | indirect-tax(4) | + payroll-workforce |

(After authoring the skills, agents regenerate automatically via
`node build-agents.mjs`; no agent files are hand-edited.)

---

## 7. Suggested sequencing

1. **Wave 1 — thin-market unlock (highest ROI):** Singapore (CPF, IR8A, Form C-S),
   Netherlands (ICP, VPB), Ireland (RTD, VIES, CT1). Three regions go from bare
   end-to-end to full process agents.
2. **Wave 2 — cross-cutting:** Transfer Pricing Local + Master File; ISO 20022
   pain.002 + camt.054.
3. **Wave 3 — remaining thin markets:** Israel, Sweden, Norway, Thailand, Taiwan,
   Switzerland.
4. **Wave 4 — mature-market gaps:** US 1120-S / 5500 / CTR, Germany Gewerbesteuer,
   France DAS2, China CIT annual, Mexico IMSS SUA.

Each skill follows the required section order in `README.md` (H1 → metadata →
procedure → field map → worked example → document structure → code tables →
calculation rules → validation checklist), gets a new UUIDv4 entry in the region's
`skills.json`, and is verified with the structural test suite (`npm test`) before the
agents are regenerated.

---

## 8. Before authoring — verification checklist

Each filing should be confirmed against the **current** official spec at authoring
time (formats drift), specifically:

- [ ] Confirm the exact current target format/schema version and submission channel.
- [ ] Confirm the skill is not already partially covered (e.g. swissdec ELM scope,
      whether Israel's uniform file overlaps any existing export).
- [ ] Confirm the correct `process`/domain mapping in `build-agents.mjs`
      (`SLUG_DOMAIN` / `PROCESSES`) so the new skill lands in the intended agent.
- [ ] Add a `*Last updated: YYYY-MM-DD — verify ...*` line per the style guide.

---

*Prepared as a review-and-proposal artifact. No skills are added by this document;
say which waves/regions to author and they can be built to the repository standard.*
