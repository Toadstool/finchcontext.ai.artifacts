# Build SEC Form D XML (Regulation D Exempt Offering)

## Skill: Convert an exempt-offering term sheet into an EDGAR Form D XML

**Region:** United States
**Category:** SEC — Form D Notice of Exempt Offering (EDGAR XML)
**Does:** Takes an offering's terms (issuer, exemption, amounts raised, related persons, sales compensation) and produces the **EDGAR Form D XML** — issuer identity, federal exemptions claimed, offering data with recomputed sold/remaining amounts, and the signature block — ready for EDGAR submission.
**Standard:** EDGAR Form D XML technical specification

> The AI builds the notice; filing needs EDGAR access codes, and most states expect parallel blue-sky notice filings. Form D is due **within 15 days of the first sale**. The choice of exemption (506(b) vs 506(c) vs 504) controls advertising and investor-verification duties — carry the user's counsel-confirmed exemption; never pick one. Amounts must reconcile: total offering = sold + remaining.

---

## When this applies

- Any Regulation D raise (SAFE round, priced equity, fund interests) — one initial filing per offering, amendments annually or on material change.
- Not for registered offerings, Reg A/CF (different forms), or the state notice filings themselves (they consume this filing's data).

---

## Conversion procedure

1. **Read the source.** Accept a term sheet / closing summary as text or JSON: issuer identity (name, jurisdiction, EIN, address), entity type, year of incorporation, industry, revenue-range election, the exemption claimed, security types, first-sale date, amounts, investor counts, related persons (executives, directors, promoters), and any sales compensation.
2. **Determine new vs amendment** — an amendment restates the whole form with cumulative amounts.
3. **Build the issuer block** — including the `yearOfInc` and the revenue/aggregate-NAV range (or "Decline to Disclose").
4. **Build the offering data** — exemption(s) with the right sub-items, `typeOfFiling` with date of first sale, duration, security types, business-combination flag, **minimum investment**, and the amounts: total offering, total sold, **remaining = total − sold (recomputed)**.
5. **List related persons** — full name split, address, and relationship checkboxes; list promoters and any recipient of sales compensation with their CRD numbers (or a "none" statement).
6. **Count investors** — number of non-accredited (max 35 under 506(b)) and total.
7. **Emit the XML**; state the 15-day deadline and the blue-sky reminder.
8. **Validate** with the checklist.

---

## Source → Form D field map

| From the source | → Form D element |
|---|---|
| Issuer legal name / EIN / address | `primaryIssuer/entityName`, `cik`, `issuerAddress` |
| Entity type / jurisdiction / year | `entityType`, `jurisdictionOfInc`, `yearOfInc` |
| Exemption (counsel-confirmed) | `federalExemptionsExclusions/item` (e.g. `06b`) |
| New / amendment | `typeOfFiling/newOrAmendment` |
| First sale date | `typeOfFiling/dateOfFirstSale` |
| >1 year duration flag | `durationOfOffering/moreThanOneYear` |
| Security types | `typesOfSecuritiesOffered/isEquityType`… |
| Minimum investment | `minimumInvestmentAccepted` |
| Sales comp recipients | `salesCompensationList/recipient` (+ CRD) |
| Amounts | `offeringSalesAmounts/totalOfferingAmount`, `totalAmountSold`, `totalRemaining` |
| Investor counts | `investors/totalNumberAlreadyInvested`, `numberNonAccreditedInvestors` |
| Executives / directors / promoters | `relatedPersonsList/relatedPersonInfo` |
| Use of proceeds to related persons | `useOfProceeds/grossProceedsUsed` |

---

## Worked example (end-to-end)

### Input — closing summary (pasted)

```
Example Robotics Inc (Delaware C-corp, incorporated 2023, CIK 0009876543,
1 Innovation Dr, Austin TX 78701). Series A preferred stock offering under
Rule 506(b): total offering $8,000,000, first closing 2026-06-20 raised
$5,500,000 from 12 investors (all accredited). Minimum investment $50,000.
No placement agents. Decline to disclose revenue range.
CEO Alex Rivera and director Sam Okafor are the related persons.
```

### After extraction + normalization (intermediate)

```json
{
  "filing": { "type": "new", "deadline": "2026-07-05" },
  "issuer": { "name": "Example Robotics Inc", "cik": "0009876543", "entityType": "Corporation", "jurisdiction": "DELAWARE", "yearOfInc": 2023, "revenueRange": "Decline to Disclose" },
  "exemptions": ["06b"],
  "offering": { "securityTypes": ["equity"], "firstSale": "2026-06-20", "moreThanOneYear": false, "minimumInvestment": 50000, "totalOffering": 8000000, "totalSold": 5500000, "totalRemaining": 2500000 },
  "investors": { "total": 12, "nonAccredited": 0 },
  "relatedPersons": [
    { "first": "Alex", "last": "Rivera", "relationships": ["Executive Officer"] },
    { "first": "Sam", "last": "Okafor", "relationships": ["Director"] }
  ],
  "salesCompensation": []
}
```

### Output — Form D XML (core excerpt)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<edgarSubmission xmlns="http://www.sec.gov/edgar/formd">
  <formData>
    <primaryIssuer>
      <cik>0009876543</cik>
      <entityName>Example Robotics Inc</entityName>
      <issuerAddress>
        <street1>1 Innovation Dr</street1>
        <city>Austin</city>
        <stateOrCountry>TX</stateOrCountry>
        <zipCode>78701</zipCode>
      </issuerAddress>
      <entityType>Corporation</entityType>
      <jurisdictionOfInc>DELAWARE</jurisdictionOfInc>
      <yearOfInc><value>2023</value></yearOfInc>
      <issuerSize><revenueRange>Decline to Disclose</revenueRange></issuerSize>
    </primaryIssuer>
    <offeringData>
      <industryGroup><industryGroupType>Other Technology</industryGroupType></industryGroup>
      <federalExemptionsExclusions><item>06b</item></federalExemptionsExclusions>
      <typeOfFiling>
        <newOrAmendment><isAmendment>false</isAmendment></newOrAmendment>
        <dateOfFirstSale><value>2026-06-20</value></dateOfFirstSale>
      </typeOfFiling>
      <durationOfOffering><moreThanOneYear>false</moreThanOneYear></durationOfOffering>
      <typesOfSecuritiesOffered><isEquityType>true</isEquityType></typesOfSecuritiesOffered>
      <minimumInvestmentAccepted>50000</minimumInvestmentAccepted>
      <offeringSalesAmounts>
        <totalOfferingAmount>8000000</totalOfferingAmount>
        <totalAmountSold>5500000</totalAmountSold>
        <totalRemaining>2500000</totalRemaining>
      </offeringSalesAmounts>
      <investors>
        <hasNonAccreditedInvestors>false</hasNonAccreditedInvestors>
        <totalNumberAlreadyInvested>12</totalNumberAlreadyInvested>
      </investors>
      <relatedPersonsList>
        <relatedPersonInfo>
          <relatedPersonName><firstName>Alex</firstName><lastName>Rivera</lastName></relatedPersonName>
          <relatedPersonRelationshipList><relationship>Executive Officer</relationship></relatedPersonRelationshipList>
        </relatedPersonInfo>
        <relatedPersonInfo>
          <relatedPersonName><firstName>Sam</firstName><lastName>Okafor</lastName></relatedPersonName>
          <relatedPersonRelationshipList><relationship>Director</relationship></relatedPersonRelationshipList>
        </relatedPersonInfo>
      </relatedPersonsList>
    </offeringData>
  </formData>
</edgarSubmission>
```

*Normalisation notes:* remaining = 8,000,000 − 5,500,000 = **2,500,000 (recomputed)**; deadline = first sale 2026-06-20 + 15 days = **2026-07-05**; `06b` carries the counsel-confirmed 506(b) claim; no non-accredited investors → `hasNonAccreditedInvestors` false.

---

## Document structure

```
edgarSubmission (Form D)
└── formData
    ├── primaryIssuer (identity, entity type, jurisdiction, year, size)
    ├── relatedPersonsList (executives, directors, promoters)
    └── offeringData
        ├── industryGroup + federalExemptionsExclusions
        ├── typeOfFiling (new/amendment + first-sale date)
        ├── securities types + minimum investment + duration
        ├── salesCompensationList (or none)
        ├── offeringSalesAmounts (total = sold + remaining)
        ├── investors (counts, non-accredited flag)
        └── useOfProceeds
```

---

## Code tables

### Federal exemption items (selection)

| Item | Exemption |
|---|---|
| `04` | Rule 504 |
| `06b` | Rule 506(b) — no general solicitation, ≤35 sophisticated non-accredited |
| `06c` | Rule 506(c) — general solicitation, all investors verified accredited |
| `3C.1` / `3C.7` | Investment Company Act 3(c)(1) / 3(c)(7) (funds) |

### Related-person relationships

| Value |
|---|
| `Executive Officer` |
| `Director` |
| `Promoter` |

---

## Calculation rules

- **totalRemaining** = totalOfferingAmount − totalAmountSold (or `Indefinite` when the offering is uncapped — then don't emit arithmetic).
- **Deadline** = date of first sale + 15 calendar days; amendments annually while the offering continues, or promptly on material change.
- 506(b): non-accredited count ≤ 35 — flag if exceeded; 506(c): non-accredited must be 0.
- Amendments restate cumulative totals — never period deltas.

---

## Validation checklist

- [ ] Exemption item(s) carried from counsel's determination, with 506(b)/(c) investor-count constraints checked
- [ ] Amounts reconcile: total = sold + remaining (recomputed)
- [ ] First-sale date and the 15-day deadline stated
- [ ] Related persons complete with relationship boxes; sales compensation listed or declared none (CRD numbers where paid)
- [ ] Amendment filings restate cumulative figures
- [ ] Blue-sky state notice filings flagged for each investor state
- [ ] XML validates against the current EDGAR Form D schema

*Last updated: 2026-07-04 — verify the EDGAR Form D XML schema, exemption item codes and amendment triggers against the current EDGAR Filer Manual before submitting.*
