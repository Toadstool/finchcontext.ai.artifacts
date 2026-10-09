# Build the Single Audit SF-SAC Submission

## Skill: Convert single-audit results into the Federal Audit Clearinghouse SF-SAC dataset

**Region:** United States
**Category:** Audit Support — Single Audit Data Collection Form (SF-SAC, Federal Audit Clearinghouse)
**Does:** Takes the schedule of expenditures of federal awards (SEFA), the auditor's reports and the findings and produces the **SF-SAC dataset** for fac.gov — general info, federal-awards rows with ALN/cluster/major-program determinations, recomputed totals, audit-findings rows keyed to award lines, and the summary-schedule flags — ready to upload and certify.
**Standard:** SF-SAC via the Federal Audit Clearinghouse (fac.gov) submission workbooks/API; 2 CFR Part 200 Subpart F (Uniform Guidance)

> The AI assembles and recomputes; certification is by the auditee and auditor on fac.gov. A single audit is required when federal awards **expended** reach the Uniform Guidance threshold (**$1,000,000** for fiscal years beginning on/after Oct 1, 2024 — $750,000 before). Submission is due the earlier of **30 days after receiving the auditor's reports or 9 months after fiscal year end**. The SEFA is the spine: every SF-SAC total must recompute from it, and every finding must reference an award row that exists.

---

## When this applies

- Any non-federal entity (nonprofit, state/local government, university, tribe) expending federal awards past the threshold — the SF-SAC accompanies every single audit.
- Preparing the auditee side (SEFA + general info) or assembling the full joint submission with the auditor's results.
- Pairs with the PBC-list, lead-schedule and sampling skills: the SEFA reconciles to the books they work from.

---

## Conversion procedure

1. **Read the source.** Accept the SEFA (CSV/JSON: federal agency, ALN/Assistance Listing Number, program name, pass-through entity + ID, expenditure amount, subrecipient passthrough amount, loan/loan-guarantee flags), the auditor's report conclusions (opinions, GAGAS findings) and the findings detail. Ask for the auditee EIN/UEI and fiscal period if missing.
2. **Build the general-info block** — auditee identity (EIN, UEI), period, audit type (single/program-specific), auditor identity (EIN, firm).
3. **Build federal-awards rows** — one per award line: ALN split (agency prefix + program extension), cluster name (apply the current Compendium cluster definitions), direct vs pass-through (with PTE name/ID), expenditure, loan balances.
4. **Recompute totals and determinations** — total federal expended; **Type A threshold** (formula from total expended); major-program determination flags per the risk-based approach (carry the auditor's determination — recompute only the thresholds); percentage-of-coverage check (20%/40% per low-risk-auditee status).
5. **Build findings rows** — reference numbers (`YYYY-NNN`), the award row(s) each attaches to, compliance-requirement letter(s), type flags (material weakness / significant deficiency / material noncompliance / questioned costs with amount), repeat-finding references.
6. **Set the report-level answers** — opinion units, going-concern, low-risk-auditee status — exactly as the reports state.
7. **Emit the dataset** and run the checklist.

---

## Source → SF-SAC field map

| From the source | → SF-SAC part / field |
|---|---|
| Auditee EIN / UEI / period | Part I General Info |
| Auditor firm / EIN | Part I (auditor block) |
| SEFA rows | Part II Federal Awards (`aln`, `programName`, `cluster`, `direct`, `passThroughEntity`, `amountExpended`) |
| Subaward amounts | Part II `passThroughAmount` |
| Major-program flags + Type A/B | Part II `majorProgram`, `typeAB` |
| Audit type (single / program-specific) | Part I `auditType` |
| Findings | Part III (`ref`, `awardRows`, `complianceRequirement`, `materialWeakness`, `questionedCosts`…) |
| Opinions / low-risk status | Part I/III report answers |
| CAP / summary schedule of prior findings | attachment flags |

---

## Worked example (end-to-end)

### Input — SEFA + audit results (extract)

```
Example Community Services Inc (EIN 41-2345678, UEI ABC123DEF456), FYE 2025-12-31.
SEFA: ALN 93.600 Head Start direct $2,400,000;
ALN 10.558 CACFP via Illinois State Board of Education (PTE ID IL-4471) $850,000,
of which $120,000 passed to subrecipients.
Auditor: Sample & Co CPAs (EIN 36-7654321). Unmodified opinions; not low-risk (first-year).
Finding 2025-001 on 93.600: significant deficiency, allowable costs (B), questioned costs $18,400.
Major programs: 93.600 (Type A, audited as major).
```

### Output — SF-SAC dataset

```json
{
  "generalInfo": {
    "auditee": { "name": "Example Community Services Inc", "ein": "412345678", "uei": "ABC123DEF456" },
    "period": { "fyEnd": "2025-12-31", "months": 12 },
    "auditType": "single-audit",
    "auditor": { "firm": "Sample & Co CPAs", "ein": "367654321" }
  },
  "federalAwards": [
    { "row": 1, "aln": "93.600", "programName": "Head Start", "cluster": "HEAD START CLUSTER", "direct": true, "amountExpended": 2400000, "passThroughAmount": 0, "majorProgram": true, "typeAB": "A" },
    { "row": 2, "aln": "10.558", "programName": "Child and Adult Care Food Program", "cluster": null, "direct": false, "passThroughEntity": { "name": "Illinois State Board of Education", "id": "IL-4471" }, "amountExpended": 850000, "passThroughAmount": 120000, "majorProgram": false, "typeAB": "B" }
  ],
  "totals": {
    "totalFederalExpended": 3250000,
    "typeAThreshold": 1000000,
    "coverage": { "majorProgramExpended": 2400000, "pct": 73.8, "requiredPct": 40, "lowRiskAuditee": false, "meets": true }
  },
  "findings": [
    { "ref": "2025-001", "awardRows": [1], "complianceRequirement": "B", "significantDeficiency": true, "materialWeakness": false, "materialNoncompliance": false, "questionedCosts": 18400, "repeatFinding": false }
  ],
  "reportAnswers": { "financialStatementOpinion": "unmodified", "majorProgramOpinion": "unmodified", "goingConcern": false, "lowRiskAuditee": false },
  "deadline": { "fyEnd": "2025-12-31", "dueNoLaterThan": "2026-09-30", "rule": "earlier of reports+30d or FYE+9 months" }
}
```

*Normalisation notes:* EIN/UEI unpunctuated; total expended **recomputed** 2,400,000 + 850,000 = 3,250,000; Type A threshold for totals in the lowest band of the sliding scale is the flat floor — **$1,000,000** under the current edition — so 93.600 ($2.4M) is Type A and 10.558 ($850k) is Type B; coverage 2,400,000 ÷ 3,250,000 = **73.8% ≥ 40%** (not low-risk) ✓; finding 2025-001 references award row 1, requirement letter `B` (allowable costs/cost principles).

---

## Dataset structure

```
SF-SAC
├── Part I  General info (auditee, auditor, period, audit type, report answers)
├── Part II Federal awards[] (ALN, cluster, direct/PTE, expended, subawards,
│          loan flags, Type A/B, major-program flags)
├── Part III Findings[] (ref no., award link, requirement letter, severity flags,
│          questioned costs, repeat refs)
└── Attachments (findings text, CAP, summary schedule of prior findings)
```

---

## Code tables

### Compliance requirement letters (selection)

| Letter | Requirement |
|---|---|
| `A` | Activities allowed / unallowed |
| `B` | Allowable costs / cost principles |
| `C` | Cash management |
| `E` | Eligibility |
| `F` | Equipment & real property |
| `G` | Matching, level of effort, earmarking |
| `H` | Period of performance |
| `I` | Procurement, suspension & debarment |
| `L` | Reporting |
| `M` | Subrecipient monitoring |
| `N` | Special tests & provisions |

### Finding severity flags

| Flag | Meaning |
|---|---|
| `materialWeakness` | ICFR material weakness |
| `significantDeficiency` | ICFR significant deficiency |
| `materialNoncompliance` | Material noncompliance with a requirement |
| `questionedCosts` | Known/likely questioned costs (amount > $25,000 reportable) |

---

## Calculation rules

- **Single-audit trigger**: total federal **expended** ≥ $1,000,000 (FY beginning ≥ 2024-10-01).
- **Total expended** = Σ award rows (including loan-program values per the loan valuation rules); recompute from the SEFA.
- **Type A threshold**: from the Uniform Guidance sliding scale on total expended (base $1M band at the current edition ≤ $34M — verify).
- **Coverage**: major-program expenditures ÷ total ≥ 40% (20% if low-risk auditee).
- **Findings linkage**: every finding references ≥ 1 existing award row; questioned costs carried per finding, not netted.
- **Deadline** = earlier of (report date + 30 days, FYE + 9 months).

---

## Validation checklist

- [ ] Threshold check on recomputed total expended; audit type right for the period's edition
- [ ] Every SEFA line carried once — ALN format `NN.NNN`, clusters per the current Compendium
- [ ] Pass-through rows carry the PTE name/ID; subaward amounts ≤ line expenditures
- [ ] Type A/B, major-program flags and coverage recomputed against the auditor's determination
- [ ] Findings reference real award rows with requirement letters and severity flags matching the report text
- [ ] Report-level answers (opinions, low-risk, going concern) transcribed exactly
- [ ] Deadline computed; submission certified by both auditee and auditor on fac.gov

*Last updated: 2026-09-27 — verify the current fac.gov workbook/API layout, the Uniform Guidance edition's thresholds (Type A scale, questioned-costs floor) and the Compliance Supplement cluster list before submitting.*
