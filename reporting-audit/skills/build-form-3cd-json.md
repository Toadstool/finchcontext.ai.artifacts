# Build the Form 3CD Tax Audit Report JSON

## Skill: Convert books, GST and TDS data into the Form 3CA/3CB-3CD JSON for the e-filing portal

**Region:** India
**Category:** Tax Audit — Form 3CD (section 44AB), Income Tax e-filing portal JSON schema
**Does:** Takes the auditee's trial balance, GST returns, TDS filings and loan registers and produces the clause-by-clause **Form 3CD** dataset as the JSON the e-filing utility/portal accepts (paired with Form 3CA for audited companies or 3CB otherwise), ready for the chartered accountant to review, sign with DSC, and upload.
**Schema version:** e-filing Form 3CA-3CD / 3CB-3CD JSON schema (republished with utility updates each assessment year)

> Form 3CD is the **auditor's** statement of particulars — this skill assembles and cross-checks the data; the reporting opinions (qualifications, "in our opinion" fields) belong to the signing CA and must be confirmed, not generated. The clause set is stable but sub-fields and the JSON schema change every assessment year — regenerate against the current utility schema. Deadline: one month before the return due date (typically **30 September** of the assessment year for most auditees; confirm the current circulars).

---

## When this applies

- Businesses with turnover above the section 44AB threshold (higher limit where cash transactions are ≤ 5%), professionals above the receipts limit, and presumptive-scheme opt-outs — audited annually, report filed by the CA on the portal and **accepted by the assessee** online.
- The 3CD reconciles to the other filings this library covers: GSTR returns (clause 4 & 44), TDS returns (clause 34 ↔ `income-corporate-tax/skills/build-tds-return-26q-24q-fvu.md`), and the books.

---

## Conversion procedure

1. **Read the source.** Accept: trial balance/P&L (CSV), fixed-asset register, GST registration list and GSTR-1/3B summaries, TDS return summaries (26Q/24Q), loan/deposit registers, and payment-timing data for employee contributions and 43B items.
2. **Extract Part A (clauses 1–8):** assessee name, PAN, address, **GSTINs and other indirect-tax registrations (clause 4)**, status, previous year, assessment year, and the 44AB limb triggering the audit (clause 8).
3. **Extract Part B highlights (clauses 9–44)** — the load-bearing clauses to compute, not transcribe:
   - **11**: books maintained and their location;
   - **13**: accounting method + **ICDS** adjustments table;
   - **18**: depreciation per Income-tax rules — block-wise WDV computation;
   - **20(b)**: employee PF/ESI contributions — each month's due date vs actual payment date;
   - **21**: disallowables (penalties, personal expenses, 40(a)(ia) 30% for TDS default, 40A(3) cash > ₹10,000);
   - **26**: section 43B items (statutory dues) paid before/after the return due date;
   - **31**: loans/deposits ≥ ₹20,000 taken or repaid otherwise than by account-payee cheque/bank (269SS/269T details);
   - **34**: TDS/TCS compliance table — section, nature, amount paid, tax deductible, deducted, deposited;
   - **40**: turnover/ratio table with previous-year comparatives;
   - **44**: total expenditure split by GST-registered/unregistered suppliers.
4. **Normalize:** PAN/TAN/GSTIN patterns validated; dates `YYYY-MM-DD`; amounts in INR (schema uses whole rupees in most fields — follow the current schema's types); section codes from the schema enums.
5. **Cross-check** (see *Consistency rules*): clause 34 vs the TDS returns; clause 4/44 vs GST data; clause 18 vs the asset register; flag every mismatch for the CA instead of silently adopting one side.
6. **Assemble the JSON** per *Document structure*; validate against the portal schema; hand to the CA for opinion fields, DSC signing, and upload; the assessee accepts online.

---

## Source → Form 3CD field map

| From the source | → 3CD clause |
|---|---|
| Name / PAN / address / status | `1`–`3`, `5`–`6` |
| GSTIN(s), excise/customs registrations | `4` |
| Assessment year / relevant 44AB clause | `7`–`8` |
| Books of account list + location | `11` |
| P&L method, changes, ICDS impact | `13` |
| Block-wise depreciation | `18` |
| Employer/employee contribution timing | `20(a)/(b)` |
| Disallowables by section | `21(a)–(h)` |
| Payments to specified persons (40A(2)(b)) | `23` |
| Section 43B statutory dues | `26` |
| Loans/deposits 269SS/269T | `31` |
| TDS/TCS section-wise table | `34(a)–(c)` |
| Quantitative details (trading) | `35` |
| Ratios with comparatives | `40` |
| GST-wise expenditure breakup | `44` |

---

## Worked example (end-to-end)

### Input — extracts (pasted)

```
Assessee: Vertex Fabricators Pvt Ltd, PAN AAACV1234F, GSTIN 27AAACV1234F1ZP
FY 2025-26 (AY 2026-27), audit under 44AB(a), books on Tally at Pune HO.
Turnover: 12,40,00,000. Net profit: 96,00,000.
EPF employee share March-2026: due 15-04-2026, paid 22-04-2026, ₹1,20,000.
Contract TDS 194C: paid 2,80,00,000, deductible 5,60,000, deducted 5,60,000,
deposited 5,60,000. Professional fees 194J: paid 24,00,000, deductible
2,40,000, deducted 2,16,000 (shortfall on one invoice).
Cash purchase 18-08-2025 ₹42,000 from one vendor in one day (40A(3)).
```

### After extraction + normalization (intermediate)

```json
{
  "partA": {
    "name": "Vertex Fabricators Pvt Ltd", "pan": "AAACV1234F",
    "gstins": ["27AAACV1234F1ZP"], "ay": "2026-27",
    "auditClause": "44AB(a)", "status": "Company"
  },
  "clause11": {"books": ["Cash book", "Ledger", "Journal"], "software": "Tally", "location": "Pune HO"},
  "clause20b": [{"fund": "EPF", "month": "2026-03", "amount": 120000,
                 "dueDate": "2026-04-15", "paidDate": "2026-04-22", "late": true}],
  "clause21": {"sec40a3": [{"date": "2025-08-18", "amount": 42000, "disallowed": 42000}],
               "sec40aia": [{"section": "194J", "shortDeducted": 24000, "disallowance30pct": 72000}]},
  "clause34a": [
    {"tan": "PNEV12345A", "section": "194C", "naturePaid": "Contract", "amountPaid": 28000000,
     "taxDeductible": 560000, "taxDeducted": 560000, "taxDeposited": 560000},
    {"tan": "PNEV12345A", "section": "194J", "naturePaid": "Professional fees", "amountPaid": 2400000,
     "taxDeductible": 240000, "taxDeducted": 216000, "taxDeposited": 216000}
  ],
  "clause40": {"turnover": 124000000, "netProfitRatio": 7.74, "prevYearRatio": 7.10},
  "flagsForCA": [
    "194J short deduction 24,000 -> clause 34 + 30% disallowance 72,000 in 21(b)",
    "EPF Mar-2026 employee share paid after due date -> clause 20(b); 36(1)(va) exposure 1,20,000"
  ]
}
```

### Output — Form 3CD JSON (extract of the portal payload)

```json
{
  "form3CD": {
    "partA": {
      "assesseeName": "Vertex Fabricators Pvt Ltd",
      "pan": "AAACV1234F",
      "indirectTaxRegistrations": [
        {"type": "GST", "registrationNo": "27AAACV1234F1ZP", "state": "27"}
      ],
      "assessmentYear": "2026-27",
      "sec44ABClause": "44AB(a)"
    },
    "clause20b": [
      {
        "natureOfFund": "EPF",
        "sumReceived": 120000,
        "dueDate": "2026-04-15",
        "actualPaymentDate": "2026-04-22",
        "actualAmountPaid": 120000
      }
    ],
    "clause34a": [
      {
        "tan": "PNEV12345A",
        "section": "194C",
        "natureOfPayment": "Contract",
        "totalAmountPaid": 28000000,
        "amountOnWhichTaxDeductible": 28000000,
        "taxDeductible": 560000,
        "taxDeducted": 560000,
        "taxDepositedToCredit": 560000
      },
      {
        "tan": "PNEV12345A",
        "section": "194J",
        "natureOfPayment": "Professional fees",
        "totalAmountPaid": 2400000,
        "amountOnWhichTaxDeductible": 2400000,
        "taxDeductible": 240000,
        "taxDeducted": 216000,
        "taxDepositedToCredit": 216000
      }
    ],
    "clause40": {
      "totalTurnover": 124000000,
      "netProfitToTurnover": 7.74,
      "netProfitToTurnoverPrevYear": 7.1
    }
  }
}
```

Field names are aligned to the current utility's JSON schema at generation time — the clause content above is the stable part; the wrapper/property names drift with schema releases. Note the built-in cross-checks: the 194J row's `taxDeducted < taxDeductible` is what generated the clause 21 disallowance flag.

---

## Document structure

```
form3CD JSON
├── partA               (clauses 1–8: identity, registrations, audit trigger)
├── partB
│   ├── clause11–13     (books, method, ICDS)
│   ├── clause18        (depreciation blocks)
│   ├── clause20–23     (contributions, disallowables, specified persons)
│   ├── clause26        (43B dues)
│   ├── clause31        (269SS/269T loans & repayments)
│   ├── clause34        (TDS/TCS tables a/b/c)
│   ├── clause35–40     (quantitative details, ratios)
│   └── clause44        (GST expenditure breakup)
└── (paired form)       Form 3CA (audited entity) or 3CB (others) with CA opinion + DSC
```

---

## Code tables

### Key disallowance triggers the data must be tested against

| Test | Clause |
|---|---|
| Employee PF/ESI paid after the fund's due date | `20(b)` (36(1)(va)) |
| Cash expense > ₹10,000/person/day | `21(d)` (40A(3)) |
| TDS not deducted / not deposited → 30% disallowance | `21(b)` (40(a)(ia)) |
| Statutory dues unpaid by return due date | `26` (43B) |
| Cash loan/deposit/repayment ≥ ₹20,000 | `31` (269SS/269T) |

### Clause 34 sections: `192`, `194C`, `194H`, `194I`, `194J`, `194Q`, `206C(1H)` … (schema enum)

---

## Consistency rules

- **Clause 34 ↔ TDS returns:** section-wise deducted/deposited must equal the year's 26Q/24Q totals; challan dates support the deposited figures.
- **Clause 4 & 44 ↔ GST:** every active GSTIN listed; clause 44 expenditure total = P&L expenditure (excluding depreciation) split across registered/unregistered suppliers, reconcilable to GSTR-2B where available.
- **Clause 18 ↔ asset register:** block WDV: opening + additions (with >180/<180-day split) − sales = closing before depreciation; depreciation at the block's rate.
- **Clause 40 ratios** recomputed from the P&L, with prior-year comparatives from last year's 3CD.
- Every flag (late payment, short deduction, cash breach) surfaces in `flagsForCA` — the CA decides the reporting, the data never hides it.

---

## Validation checklist

- [ ] PAN/TAN/GSTIN patterns valid; AY and 44AB limb correct
- [ ] Clause 20(b) built from actual payment dates, month by month
- [ ] Clause 34 reconciled to the filed TDS returns; shortfalls carried into clause 21(b) at 30%
- [ ] Clause 26 items classified paid-before vs paid-after the return due date
- [ ] Clause 44 total ties to the P&L; clause 18 blocks roll forward
- [ ] All auditor-opinion fields left for the CA; flags list complete
- [ ] JSON validates against the current utility schema; uploaded with DSC and accepted by the assessee before the due date

---

*Last updated: 2026-09-27 — verify the current AY's 3CD clause sub-fields, JSON schema, thresholds, and due dates against the e-filing utility and CBDT circulars.*
