# Build the DmfA Quarterly Social Security Declaration

## Skill: Convert quarterly payroll into the ONSS/RSZ DmfA declaration XML

**Region:** Belgium (België/Belgique)
**Category:** Social Security — DmfA (Déclaration multifonctionnelle / multifunctionele Aangifte), ONSS/RSZ, batch XML
**Does:** Takes the quarter's payroll data and produces the **DmfA** declaration — per worker the occupation lines, remuneration and working-time codes, and the computed social-security contributions — as the batch XML for the social-security portal, with the employer-level totals the ONSS invoice must match.
**Schema version:** DmfA batch XML (quarterly schema versions published by the NSSO; glossary/annex codes per the current quarter)

> The DmfA is **the** Belgian wage declaration: its remuneration codes feed pensions, unemployment, health insurance and the employer's contribution bill. Structure is strict — employer → natural person (NISS) → worker line (employer category + worker code) → occupation → remuneration/working-time codes — and the **schema and code annexes change quarterly**; validate against the current quarter's XSD and glossary. Deadline: by the **end of the month following the quarter**; sanctions apply for late/incorrect filings. Employer category and worker-code combinations determine contribution rates — take them from the NSSO tables; never guess a rate.

---

## When this applies

- Every Belgian employer, **quarterly**, for all workers (blue/white collar, students, apprentices) — normally via payroll software or a social secretariat; this skill builds the same batch content for review or direct filing.
- The quarter's wage bases must reconcile to payroll and, annually, to the **281.10 fiches** (see `payroll/skills/build-belcotax-281-xml.md`).

---

## Conversion procedure

1. **Read the source.** Accept quarterly payroll exports (CSV/JSON): worker NISS, name, employer category, worker code, occupation dates, days/hours by working-time code, gross remuneration by remuneration code, and any reductions (structural, target-group).
2. **Extract employer data:** ONSS number (matricule), enterprise number (KBO/BCE), quarter (`YYYY/Q`), and the notion of curtailment/joint committee where the codes depend on it.
3. **Build the hierarchy per worker:** natural person (NISS, name) → worker line (employer category + worker code, e.g. `495` blue collar / `015`? — per current tables) → occupation(s) with start/end, joint committee, work schedule → per occupation the **remuneration codes** (code 1 ordinary salary, code 2 premiums… per the glossary) and **working-time codes** (code 1 normal actual work, code 3 vacation…).
4. **Compute contributions:** per worker line apply the NSSO rate for the category/worker code to the contributable wage (blue-collar wages at **108%** for contribution purposes); apply reductions (structural/target-group) as separate deduction blocks with their codes.
5. **Normalize:** amounts in euro cents in the XML; dates `YYYY-MM-DD`; NISS 11-digit; codes from the current annexes.
6. **Total:** per employer the contributions due; reconcile Σ declared gross to payroll.
7. **Emit the XML** per *Document structure*; validate against the quarter's XSD; submit via the portal/batch channel; check the ONSS invoice against the computed totals.

---

## Source → DmfA field map

| From payroll | → DmfA element |
|---|---|
| Employer ONSS matricule / KBO number | `EmployerDeclaration` ids |
| Quarter | `Quarter` |
| Worker NISS + name | `NaturalPerson` |
| Employer category + worker code | `WorkerRecord` (line key) |
| Occupation dates, JC, schedule | `Occupation` |
| Days/hours by code | `Service` (working-time codes) |
| Gross pay by code | `Remun` (remuneration codes) |
| Contributions per line | `Contribution` (computed) |
| Reductions | `Deduction` (code + amount + basis) |

---

## Worked example (end-to-end)

### Input — quarter export (2026/Q2, one white-collar worker)

```
Employer: Voorbeeld BV, ONSS 0123456-78, KBO 0412.345.614
Worker: NISS 85051512345, DE SMET, ANNA — bediende (white collar),
employer category 010, worker code 495, JC 200, full-time.
Q2 gross salary: 3 × 3,400.00 = 10,200.00 (code 1)
Days worked: 63 (code 1), vacation 2 (code 3? per glossary)
Base employer contribution ~25% → 2,550.00; structural reduction 400.00.
```

### After extraction + normalization (intermediate)

```json
{
  "employer": {"onss": "012345678", "kbo": "0412345614", "quarter": "2026/2"},
  "workers": [{
    "niss": "85051512345", "lastName": "DE SMET", "firstName": "ANNA",
    "line": {"employerCategory": "010", "workerCode": "495"},
    "occupation": {"from": "2026-04-01", "to": "2026-06-30", "jointCommittee": "200",
                   "regime": "full-time"},
    "services": [{"code": 1, "days": 63}, {"code": 3, "days": 2}],
    "remunerations": [{"code": 1, "amount": 10200.00}],
    "contribution": {"basis": 10200.00, "employerAmount": 2550.00},
    "deductions": [{"code": "STRUCTURAL", "amount": 400.00}]
  }],
  "totals": {"gross": 10200.00, "contributions": 2550.00, "deductions": 400.00,
             "netDue": 2150.00}
}
```

### Output — DmfA XML (schematic; validate against the quarter's XSD)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<DmfAOriginal xmlns="http://www.socialsecurity.be/xml/dmfa">
  <Form>
    <EmployerDeclaration>
      <NOSSRegistrationNbr>012345678</NOSSRegistrationNbr>
      <CompanyID>0412345614</CompanyID>
      <Quarter>20262</Quarter>
      <NaturalPerson>
        <INSS>85051512345</INSS>
        <Name>DE SMET</Name>
        <FirstName>ANNA</FirstName>
        <WorkerRecord>
          <EmployerClass>010</EmployerClass>
          <WorkerCode>495</WorkerCode>
          <Occupation>
            <OccupationStartingDate>2026-04-01</OccupationStartingDate>
            <OccupationEndingDate>2026-06-30</OccupationEndingDate>
            <JointCommissionNbr>200</JointCommissionNbr>
            <Service><ServiceCode>1</ServiceCode><ServiceNbrDays>63</ServiceNbrDays></Service>
            <Service><ServiceCode>3</ServiceCode><ServiceNbrDays>2</ServiceNbrDays></Service>
            <Remun><RemunCode>1</RemunCode><RemunAmount>1020000</RemunAmount></Remun>
          </Occupation>
          <Contribution>
            <ContributionCalculationBasis>1020000</ContributionCalculationBasis>
            <ContributionAmount>255000</ContributionAmount>
          </Contribution>
          <Deduction>
            <DeductionCode>STRUCTURAL</DeductionCode>
            <DeductionAmount>40000</DeductionAmount>
          </Deduction>
        </WorkerRecord>
      </NaturalPerson>
    </EmployerDeclaration>
  </Form>
</DmfAOriginal>
```

Amounts are euro **cents** in the XML (`10,200.00` → `1020000`); element names/codes are schematic of the DmfA structure — generate against the current quarter's XSD and glossary (worker codes, service codes, and deduction codes are versioned annexes). Net due (2,550.00 − 400.00 = **2,150.00**) is what the ONSS invoice must show.

---

## Document structure

```
DmfA declaration
└── EmployerDeclaration (ONSS matricule, KBO, quarter)
    └── NaturalPerson ...        (NISS, name)
        └── WorkerRecord ...     (employer category + worker code)
            ├── Occupation ...   (dates, joint committee, regime)
            │   ├── Service ...  (working-time codes: days/hours)
            │   └── Remun ...    (remuneration codes: amounts)
            ├── Contribution     (basis + amount per contribution code)
            └── Deduction ...    (reduction codes)
```

---

## Code tables

### Remuneration codes (headline): `1` ordinary salary · `2` premiums/bonuses · `3` severance-type indemnities · `7` simple vacation pay (white collar) — per the current glossary
### Working-time codes (headline): `1` actual work · `3` legal vacation · `5` illness · `10` temporary unemployment — per the current glossary
### Contribution notes: blue-collar contributable wage = gross × **108%** (vacation-pay financing); white-collar 100%; rates per employer category/worker code tables
### Reductions: structural reduction + target-group reductions (first hires, young/older workers) with their own codes and bases

---

## Calculation rules

- **Contribution basis** per line = Σ remuneration codes in scope × (108% if blue collar).
- **Employer contribution** = basis × the category/worker-code rate (plus special contributions per annex); **employee share** (13.07%) is withheld in payroll and declared per the scheme's rules.
- **Reductions** never exceed the contributions they reduce; each carries its code and computation basis.
- Days across service codes must equal the quarter's schedule for the regime (full-time ≈ 65 weekdays ± calendar); gaps need a code, not silence.
- Σ worker gross = payroll gross for the quarter; annual: 4 × DmfA wage base ↔ 281.10 fiches.

---

## Validation checklist

- [ ] NISS numbers valid; employer category/worker codes from the current annex
- [ ] Occupations cover the quarter without unexplained gaps; JC and regime set
- [ ] Every euro of gross mapped to a remuneration code; every day to a service code
- [ ] 108% rule applied for blue collar; contributions recomputed from the rate tables
- [ ] Reductions coded with bases; net due = contributions − reductions
- [ ] XML validates against the current quarter's XSD; totals match the ONSS invoice
- [ ] Filed by the end of the month after the quarter

---

*Last updated: 2026-09-27 — verify the quarterly DmfA schema, glossary codes, rates, and reduction rules against the current NSSO/ONSS publications.*
