# Build Form 5500 / 5500-SF E-File (EFAST2 XML)

## Skill: Convert plan data into a Form 5500 EFAST2 filing dataset

**Region:** United States
**Category:** Employee Benefits — Form 5500 / 5500-SF (DOL/IRS/PBGC, EFAST2)
**Does:** Takes an employee benefit plan's identification, participant counts and financial data and produces the **Form 5500** (or **5500-SF** for small plans) filing dataset — plan and sponsor identity, participant counts, and the financial schedules — ready to submit through **EFAST2**.
**Standard:** DOL/IRS/PBGC Form 5500 series, filed electronically via EFAST2

> The AI assembles the filing from your plan data; it does **not** submit (EFAST2 requires registered credentials and electronic signature). Form 5500 is due by the **last day of the 7th month** after the plan year-end (July 31 for a calendar-year plan), with an extension via Form 5558. Large plans require an Independent Qualified Public Accountant audit and Schedule H; small plans may use 5500-SF. Validate against the EFAST2 schema before submission.

---

## When this applies

- A plan administrator/sponsor filing the annual return/report for a pension or welfare benefit plan (e.g. a 401(k)).
- Use it to build the form identity, participant counts, and financial schedule figures, and to pick the right form (5500 vs 5500-SF).
- Not for the participant-level payroll deferral file.

---

## Conversion procedure

1. **Read the source.** Accept plan and sponsor identity, participant counts, and the trust financial statements (CSV/JSON/PDF text). Identify the plan year, EIN and 3-digit plan number (PN).
2. **Determine the form** — small plan (generally < 100 participants) eligible for 5500-SF; otherwise 5500 with the appropriate schedules.
3. **Populate plan/sponsor identity** — name, EIN, PN, plan characteristics codes.
4. **Populate participant counts** — beginning/end of year, active/retired/separated.
5. **Populate financials** — beginning/end-of-year assets, contributions, benefits paid, and the net change.
6. **Emit** the EFAST2 filing dataset (and well-formed XML).
7. **Validate** with the checklist — assets roll forward consistently.

---

## Source → Form 5500 field map

| From the source | → Form 5500 element |
|---|---|
| Sponsor name + EIN | `Filer/SponsorName`, `EIN` |
| Plan number (3-digit) | `PlanNumber` (PN) |
| Plan year | `PlanYearBeginDate`/`EndDate` |
| Participants (BOY/EOY) | `TotalParticipantsBOY`/`EOY` |
| Plan characteristics | `PlanCharacteristicsCodes` |
| Assets (BOY/EOY) | `TotalAssetsBOY`/`EOY` |
| Contributions / benefits paid | `Contributions`, `BenefitsPaid` |

---

## Worked example (end-to-end)

### Input — plan data

```
Sponsor: ACME Inc, EIN 12-3456789, Plan #001 (401(k)), plan year 2025
Participants: BOY 80, EOY 85 (small plan → 5500-SF)
Assets: BOY 5,000,000; contributions 600,000; benefits paid 250,000; earnings 350,000
```

### After computation (intermediate)

```json
{
  "form": "5500-SF",
  "filer": { "sponsorName": "ACME Inc", "ein": "123456789", "planNumber": "001" },
  "planYear": { "begin": "2025-01-01", "end": "2025-12-31" },
  "participants": { "boy": 80, "eoy": 85 },
  "financials": {
    "assetsBOY": 5000000.00,
    "contributions": 600000.00,
    "earnings": 350000.00,
    "benefitsPaid": 250000.00,
    "assetsEOY": 5700000.00
  }
}
```

### Output — Form 5500-SF EFAST2 XML

```xml
<Form5500SF xmlns="http://www.irs.gov/efile">
  <FilerInformation>
    <SponsorName>ACME Inc</SponsorName>
    <EIN>123456789</EIN>
    <PlanNumber>001</PlanNumber>
  </FilerInformation>
  <PlanYearBeginDate>2025-01-01</PlanYearBeginDate>
  <PlanYearEndDate>2025-12-31</PlanYearEndDate>
  <TotalParticipantsBOYCnt>80</TotalParticipantsBOYCnt>
  <TotalParticipantsEOYCnt>85</TotalParticipantsEOYCnt>
  <TotalPlanAssetsBOYAmt>5000000</TotalPlanAssetsBOYAmt>
  <TotalPlanAssetsEOYAmt>5700000</TotalPlanAssetsEOYAmt>
  <TotalContributionsAmt>600000</TotalContributionsAmt>
  <BenefitsPaidAmt>250000</BenefitsPaidAmt>
</Form5500SF>
```

*Normalisation notes:* small plan (80 participants at the beginning of the plan year < 100) → **5500-SF**; assets roll forward: 5,000,000 + 600,000 + 350,000 − 250,000 = **5,700,000**; EIN is 9 digits, PN is the 3-digit plan number.

---

## Document structure

```
Form 5500 / 5500-SF
├── FilerInformation (SponsorName, EIN, PlanNumber)
├── PlanYearBeginDate / EndDate
├── Participant counts (BOY / EOY)
├── Plan characteristics codes
└── Financials (assets BOY/EOY, contributions, earnings, benefits paid)
    └── (large plans: Schedule H + IQPA audit; Schedule SB/MB for DB plans)
```

---

## Code tables

### Form selection

| Form | Use |
|---|---|
| `5500-SF` | Small plans (generally < 100 participants), eligible |
| `5500` | Large plans / those requiring schedules |
| `5500-EZ` | One-participant (owners) plans |

---

## Calculation rules

- **Assets EOY** = assets BOY + contributions + earnings − benefits paid − expenses.
- **Form selection** keys off the participant count at the start of the plan year (the 80/120 participant rule for small-plan eligibility).
- Participant counts and financials must be internally consistent (the roll-forward must tie).
- Recompute every figure; never copy a printed asset total.

---

## Validation checklist

- [ ] Sponsor EIN (9 digits) and 3-digit plan number present
- [ ] Plan year dates correct
- [ ] Correct form selected (5500 / 5500-SF / 5500-EZ) for the participant count
- [ ] Participant counts (BOY/EOY) populated
- [ ] Asset roll-forward ties (BOY + contributions + earnings − benefits − expenses = EOY)
- [ ] Large plan: Schedule H and IQPA audit attached
- [ ] XML well-formed and validated against the EFAST2 schema before submission

*Last updated: 2026-09-27 — verify the Form 5500 series schema, small-plan thresholds and schedule requirements against efast.dol.gov before filing.*
