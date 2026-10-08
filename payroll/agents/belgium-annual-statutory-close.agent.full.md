# Agent: Belgium Annual Statutory Close Agent

Complex, multi-step Annual Statutory Close process for Belgium: the Belgian employer year-end — four DmfA quarters, the Belcotax 281.10/281.50 fiches reconciled to them and to the précompte payments, and the NBB/CBSO annual accounts whose personnel costs tie to the same wage base. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Belgium  
**Process:** Annual Statutory Close  
**Skill steps:** 3  
**Agent ID:** `bfff0354-0eb9-57d8-8b80-c49e146fa41c`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Belgium Annual Statutory Close cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the DmfA Quarterly Social Security Declaration; Build Belcotax-on-Web 281 Fiches (281.10/281.50); Build the NBB/CBSO Annual Accounts Filing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the DmfA Quarterly Social Security Declaration

**Type:** Skill  
**Region:** belgium  
**Skill ID:** `1b9ee593-a76c-401b-aa41-12f93324cd17`

Convert quarterly payroll into the ONSS/RSZ DmfA XML — worker lines with remuneration and working-time codes, recomputed contributions and reductions, totals matching the ONSS invoice

**Full skill instructions — Build the DmfA Quarterly Social Security Declaration:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build Belcotax-on-Web 281 Fiches (281.10/281.50)

**Type:** Skill  
**Region:** belgium  
**Skill ID:** `2ff2f21c-e172-4ccd-8b26-d7982f928640`

Convert annual pay and fee data into the Belcotax-on-Web XML — 281.10 wage fiches reconciled to DmfA and précompte, 281.50 fee fiches per beneficiary with control totals

**Full skill instructions — Build Belcotax-on-Web 281 Fiches (281.10/281.50):**

# Build Belcotax-on-Web 281 Fiches (281.10 / 281.50)

## Skill: Convert annual pay and fee data into the Belcotax-on-Web XML (fiches 281.x)

**Region:** Belgium (België/Belgique)
**Category:** Payroll / Withholding — Belcotax-on-Web (BOW), FPS Finance; fiches 281.10 (wages) & 281.50 (fees/commissions)
**Does:** Takes the year's payroll totals per employee (281.10) and payments of fees/commissions per beneficiary (281.50) and produces the **Belcotax-on-Web XML** — sender, declarer, and one fiche per beneficiary with the numbered zones filled — ready for upload to BOW.
**Schema version:** Belcotax-on-Web XML (schema + zone catalogue republished per income year)

> The fiches are Belgium's year-end income certificates: **281.10** must reconcile to the four **DmfA** quarters' wage bases and the year's **précompte professionnel** payments; **281.50** is the deductibility condition for fees — an unfiled 281.50 can cost the payer the deduction plus a special assessment. The BOW XML zones are numbered per fiche type and drift with income years — map against the current year's zone documentation and run the BOW validation module before submitting. Deadlines: 281.10 by end of **February**; 281.50 by **29/30 June** following the income year (confirm current dates).

---

## When this applies

- Every Belgian employer (281.10 per employee) and every business that paid **commissions, fees, trade discounts or attendance fees** of the kind requiring a 281.50 above the de-minimis (and not already invoiced with VAT by a Belgian supplier — the self-billing/invoice exemption rules decide; ask when unclear).
- Corrections flow through BOW as modifying/cancelling shipments referencing the original fiche numbers.

---

## Conversion procedure

1. **Read the source.** Accept payroll year-end exports (CSV/JSON: employee NISS, name, address, taxable salary, précompte withheld, benefits, private use of car etc.) and an AP extract of fee payments per beneficiary (name, enterprise number/NISS, address, nature, amount).
2. **Extract sender/declarer data:** enterprise number (KBO/BCE), name, address, income year, shipment type (original/corrective).
3. **Build 281.10 fiches:** per employee the remuneration zones — gross taxable pay, benefits in kind, précompte professionnel withheld, NSSO personal contributions, exempt elements — per the current zone list.
4. **Build 281.50 fiches:** per beneficiary the nature-of-payment zones — commissions, fees, benefits, actual costs — with the beneficiary's identifiers; group multiple payments to one beneficiary into one fiche.
5. **Normalize:** amounts in euro cents (zones are integer cents); NISS 11-digit; enterprise numbers 10-digit; country codes per the BOW list; names/addresses uppercase where the schema expects.
6. **Reconcile:** Σ 281.10 taxable pay ↔ DmfA wage base for the year; Σ précompte ↔ the year's withholding payments (274 returns); Σ 281.50 ↔ the deductible fee accounts in the ledger. Flag residues.
7. **Emit the XML** per *Document structure*; validate with the BOW module; upload; store the shipment number for corrections.

---

## Source → BOW field map

| From the source | → BOW element/zone |
|---|---|
| Sender/declarer KBO, name, address | `Verzending`/`Aangifte` header blocks |
| Income year | header `Inkomstenjaar` |
| Employee NISS / beneficiary id | fiche identification zones |
| Name + address + country | fiche name/address zones |
| Gross taxable remuneration | 281.10 remuneration zone (e.g. zone 2.060-area) |
| Précompte professionnel | 281.10 withholding zone |
| Benefits in kind (car, other) | dedicated 281.10 zones |
| Commissions / fees / benefits / costs | 281.50 nature zones (commissions, honoraires, avantages, frais) |
| Fiche number / sequence | per-fiche numbering zones |
| Totals per declarer | control totals block |

Zone numbers are year-versioned — pin them to the current BOW documentation.

---

## Worked example (end-to-end)

### Input — year-end extracts (income year 2025)

```
Declarer: Voorbeeld BV, KBO 0412.345.614, Brussel
281.10 — DE SMET ANNA, NISS 85051512345, Gentsesteenweg 12, 1080 Brussel
  Taxable salary 40,800.00 · précompte 12,240.00 · company car BIK 2,400.00
281.50 — CONSULT & PARTNERS BV, KBO 0498.765.486, Leuven
  Fees (honoraires) paid 2025: 15,000.00 · costs reimbursed: 500.00
```

### After extraction + normalization (intermediate)

```json
{
  "declarer": {"kbo": "0412345614", "name": "VOORBEELD BV", "incomeYear": 2025},
  "fiches28110": [{
    "niss": "85051512345", "name": "DE SMET ANNA",
    "address": "GENTSESTEENWEG 12, 1080 BRUSSEL", "country": "BE",
    "taxableSalaryCents": 4080000, "bikCarCents": 240000,
    "precompteCents": 1224000
  }],
  "fiches28150": [{
    "kbo": "0498765486", "name": "CONSULT & PARTNERS BV",
    "commissionsCents": 0, "feesCents": 1500000,
    "benefitsCents": 0, "costsCents": 50000, "totalCents": 1550000
  }],
  "reconciliation": {
    "dmfaWageBase2025": 4080000, "matches28110": true,
    "precompte274Paid": 1224000, "matchesWithholding": true
  }
}
```

### Output — Belcotax-on-Web XML (schematic; validate with the BOW module)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Verzendingen xmlns="http://www.belcotaxonweb.be/schema">
  <Verzending>
    <Inkomstenjaar>2025</Inkomstenjaar>
    <Afzender><KboNr>0412345614</KboNr><Naam>VOORBEELD BV</Naam></Afzender>
    <Aangifte>
      <Aangever><KboNr>0412345614</KboNr><Naam>VOORBEELD BV</Naam></Aangever>
      <Fiche28110>
        <VolgNr>1</VolgNr>
        <NISS>85051512345</NISS>
        <Naam>DE SMET ANNA</Naam>
        <Adres>GENTSESTEENWEG 12, 1080 BRUSSEL</Adres>
        <BezoldigingCent>4080000</BezoldigingCent>
        <VoordeelAutoCent>240000</VoordeelAutoCent>
        <BedrijfsvoorheffingCent>1224000</BedrijfsvoorheffingCent>
      </Fiche28110>
      <Fiche28150>
        <VolgNr>2</VolgNr>
        <KboNr>0498765486</KboNr>
        <Naam>CONSULT AND PARTNERS BV</Naam>
        <ErelonenCent>1500000</ErelonenCent>
        <KostenCent>50000</KostenCent>
        <TotaalCent>1550000</TotaalCent>
      </Fiche28150>
      <Controletotalen>
        <AantalFiches>2</AantalFiches>
        <TotaalBedragCent>5870000</TotaalBedragCent>
      </Controletotalen>
    </Aangifte>
  </Verzending>
</Verzendingen>
```

Amounts are integer **cents**; the `&` in the beneficiary name was normalised to `AND` to keep the XML well-formed (BOW's character rules are stricter still — apply its transliteration). Element names here are schematic of the BOW structure; generate against the current year's schema and zone catalogue. Control totals are recomputed from the fiches.

---

## Document structure

```
Verzendingen (shipment)
└── Verzending          (sender, income year, shipment type)
    └── Aangifte        (declarer)
        ├── Fiche 281.10 ...   (per employee: identity + remuneration/withholding zones)
        ├── Fiche 281.50 ...   (per beneficiary: commissions/fees/benefits/costs)
        └── Control totals     (fiche count, amount totals)
```

---

## Code tables

### Fiche types (headline): `281.10` wages · `281.20` directors · `281.30` … · `281.50` fees/commissions
### 281.50 nature buckets: commissions · honoraires/erelonen (fees) · avantages (benefits) · frais (reimbursed costs) — one fiche per beneficiary, buckets summed separately
### Key reconciliations: 281.10 ↔ DmfA (4 quarters) and ↔ précompte payments; 281.50 ↔ ledger fee accounts

---

## Calculation rules

- One fiche per beneficiary per type per year; multiple payments aggregate into the nature buckets.
- Fiche total = Σ its buckets; declarer control totals = Σ fiches (count and cents) — recompute both.
- 281.10 taxable pay = gross − personal NSSO contributions (13.07%) ± the zone-specific items; précompte zone = actual withholding, not a recomputed theoretical value.
- 281.50 threshold and the invoice/VAT exemption applied per current rules; when in doubt whether a payment needs a fiche, **ask** — the deduction is at stake.

---

## Validation checklist

- [ ] Every employee has a 281.10; every qualifying fee beneficiary a 281.50 (threshold/exemption checked)
- [ ] Identifiers valid (NISS/KBO); names/addresses per BOW character rules
- [ ] Zones mapped against the current income year's catalogue; amounts in integer cents
- [ ] 281.10 totals reconcile to DmfA wage bases and précompte payments; 281.50 to the ledger
- [ ] Control totals recomputed; XML passes the BOW validation module
- [ ] Filed by the fiche type's deadline (281.10 end-Feb; 281.50 end-June — verify)

---

*Last updated: 2026-09-27 — verify the BOW schema, zone numbering, thresholds, and deadlines against the current FPS Finance Belcotax documentation.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the NBB/CBSO Annual Accounts Filing

**Type:** Skill  
**Region:** belgium  
**Skill ID:** `3c297636-0319-4e44-9a5f-6e12d655b0de`

Convert a trial balance into the NBB Central Balance Sheet Office annual accounts XBRL — rubriek mapping, balance and result controls, social balance tied to payroll

**Full skill instructions — Build the NBB/CBSO Annual Accounts Filing:**

# Build the NBB/CBSO Annual Accounts Filing

## Skill: Convert a trial balance into the NBB Central Balance Sheet Office annual accounts (XBRL)

**Region:** Belgium (België/Belgique)
**Category:** Financial Statements — NBB CBSO (Centrale des bilans / Balanscentrale), Filing portal, Belgian GAAP models
**Does:** Takes the year-end trial balance and produces the **annual accounts** dataset in the CBSO structure — balance sheet, income statement, and the mandatory disclosures/social balance mapped to the standardised model (micro/abbreviated/full) — as the XBRL instance the NBB Filing application accepts.
**Schema version:** NBB CBSO XBRL taxonomy (annual releases; models: full/abbreviated/micro per company size)

> Belgian annual accounts are filed with the **National Bank**, not the registry, in a **standardised model** whose line codes (rubrieken, e.g. `10/15` equity, `70` turnover) come from the Belgian GAAP chart (MAR). The model (micro `MIC`, abbreviated `VKT`, full `VOL`) follows the size criteria — ask which applies rather than inferring from one metric. Deadline: within **30 days of approval by the general meeting** and at latest **7 months after year-end**; late filing triggers tariff surcharges. Validate the instance against the current CBSO taxonomy and the arithmetical/logical controls the Filing app enforces.

---

## When this applies

- Every Belgian company (and Belgian branches of foreign companies) filing statutory annual accounts — annually after AGM approval.
- The accounts' payroll and tax figures must reconcile to the year's DmfA quarters and fiches (see the Belgium payroll skills) — the annual-close tie-out.

---

## Conversion procedure

1. **Read the source.** Accept a trial balance export (CSV: MAR account, description, debit/credit balance), prior-year figures, and the company's registry data.
2. **Extract entity data:** enterprise number (KBO/BCE), name, legal form, address, financial year start/end, AGM date, model type (MIC/VKT/VOL), and the directors/auditor lists for the disclosure pages.
3. **Map MAR accounts to rubriek codes:** group trial-balance accounts into the model's line codes (assets `20/28`, `29/58`; equity & liabilities `10/15`, `16`, `17/49`; income statement `70`, `60/66`, `9901`…), respecting the model's level of detail.
4. **Normalize:** amounts in euro (whole euros or cents per the taxonomy's precision); credits/debits signed per the model's conventions; prior-year comparatives aligned to the same codes.
5. **Compute the controls:** total assets = total equity + liabilities; result of the year (`9904`) consistent between balance sheet (accumulated result movement) and income statement; social-balance headcounts consistent with payroll.
6. **Complete the disclosures:** valuation rules, participations, remuneration of directors/auditor, social balance (FTE, hours, personnel costs) — from user-provided data; **ask** for anything missing rather than defaulting.
7. **Emit the XBRL instance** per *Document structure*; run the Filing app validation; file after AGM approval and pay the filing fee.

---

## Source → CBSO field map

| From the source | → CBSO rubriek/element |
|---|---|
| Enterprise number, name, legal form | Identification page |
| Fixed assets balances | `20/28` |
| Current assets | `29/58` (stocks `3`, receivables `40/41`, cash `54/58`) |
| Equity | `10/15` (capital `10`, reserves `13`, result carried `14`) |
| Provisions | `16` |
| Debts | `17/49` (payable after more than one year `17`; short-term financial `43`, trade `44`, tax/social `45`) |
| Turnover | `70` |
| Goods/services/other costs | `60`, `61`, `64` |
| Personnel costs | `62` |
| Depreciation | `630` |
| Operating result | `9901` |
| Result of the year | `9904` |
| Average FTE / hours / personnel cost | Social balance codes (`100x` series) |

---

## Worked example (end-to-end)

### Input — trial balance extract (year ended 31-12-2025)

```
Voorbeeld BV, KBO 0412.345.614, model VKT (abbreviated), AGM 2026-05-19
MAR 22 buildings ................. 250,000.00 D
MAR 40 trade receivables ......... 118,000.00 D
MAR 55 banks .....................  64,500.00 D
MAR 10 capital ................... 100,000.00 C
MAR 14 accumulated profits ....... 152,300.00 C
MAR 44 trade payables ............ 113,400.00 C
MAR 70 turnover .................. 910,000.00 C
MAR 60/61 goods & services ....... 655,000.00 D
MAR 62 personnel costs ........... 163,200.00 D  (= DmfA + fiches year total)
MAR 630 depreciation .............  25,000.00 D
Result of the year (9904): 66,800.00 profit → appropriation: carried forward
```

### After extraction + normalization (intermediate)

```json
{
  "entity": {"kbo": "0412345614", "name": "Voorbeeld BV", "model": "VKT",
             "yearEnd": "2025-12-31", "agmDate": "2026-05-19"},
  "balanceSheet": {
    "20_28_fixedAssets": 250000.00,
    "29_58_currentAssets": 182500.00,
    "totalAssets": 432500.00,
    "10_15_equity": 319100.00,
    "17_49_debts": 113400.00,
    "totalEquityLiabilities": 432500.00,
    "note": "equity = 100000 capital + 152300 carried + 66800 result appropriated 2025"
  },
  "incomeStatement": {
    "70_turnover": 910000.00,
    "60_61_goodsServices": 655000.00,
    "62_personnel": 163200.00,
    "630_depreciation": 25000.00,
    "9901_operatingResult": 66800.00,
    "9904_resultOfYear": 66800.00
  },
  "reconciliation": {"personnel62_vs_dmfa_fiches": true},
  "controls": {"balance": true, "resultConsistency": true}
}
```

### Output — CBSO XBRL instance (schematic; generate against the current taxonomy)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrl xmlns="http://www.xbrl.org/2003/instance"
      xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
      xmlns:pfs="http://www.nbb.be/be/fr/pfs/ci/vkt">
  <context id="CY"><entity><identifier scheme="http://www.kbo.be">0412345614</identifier></entity>
    <period><startDate>2025-01-01</startDate><endDate>2025-12-31</endDate></period></context>
  <unit id="EUR"><measure>iso4217:EUR</measure></unit>
  <pfs:FixedAssets contextRef="CY" unitRef="EUR" decimals="2">250000.00</pfs:FixedAssets>
  <pfs:CurrentAssets contextRef="CY" unitRef="EUR" decimals="2">182500.00</pfs:CurrentAssets>
  <pfs:Equity contextRef="CY" unitRef="EUR" decimals="2">319100.00</pfs:Equity>
  <pfs:AmountsPayable contextRef="CY" unitRef="EUR" decimals="2">113400.00</pfs:AmountsPayable>
  <pfs:Turnover contextRef="CY" unitRef="EUR" decimals="2">910000.00</pfs:Turnover>
  <pfs:RemunerationSocialSecurityPensions contextRef="CY" unitRef="EUR" decimals="2">163200.00</pfs:RemunerationSocialSecurityPensions>
  <pfs:GainLossPeriod contextRef="CY" unitRef="EUR" decimals="2">66800.00</pfs:GainLossPeriod>
</xbrl>
```

Element names above are schematic of the CBSO taxonomy's concept style — the real instance uses the current year's released taxonomy (per model) with its exact concepts, contexts and the identification/disclosure pages. Controls shown: assets (432,500.00) = equity + liabilities; personnel costs tie to the DmfA/fiches year total — the annual-close reconciliation.

---

## Document structure

```
CBSO annual accounts (per model MIC/VKT/VOL)
├── Identification    (entity, directors, auditor, AGM date)
├── Balance sheet     (rubriek codes, current + prior year)
├── Income statement  (rubriek codes, current + prior year)
├── Appropriation of result
├── Disclosures       (valuation rules, participations, rights & commitments)
└── Social balance    (headcount, FTE, hours, personnel costs)
```

---

## Code tables

### Models: `MIC` micro · `VKT` abbreviated · `VOL` full — per the Code of Companies and Associations' size criteria (balance-sheet total, turnover, headcount; verify current thresholds)
### Key rubriek codes: `20/28` fixed assets · `29/58` current assets · `10/15` equity · `16` provisions · `17/49` debts · `70` turnover · `62` personnel · `9901`/`9904` results

---

## Calculation rules

- **Balance control:** `20/28` + `29/58` = `10/15` + `16` + `17/49` (both years).
- **Result consistency:** `9904` on the income statement = the result appropriated in the appropriation table = the movement explaining equity (with dividends/reserves).
- **Social balance ↔ books:** personnel cost lines = MAR 62 = the DmfA/fiches year totals; FTE from actual payroll data.
- Signs follow the model conventions (costs positive in their own rubrics); prior-year comparatives from the previous filing, not recomputed.

---

## Validation checklist

- [ ] Correct model (MIC/VKT/VOL) confirmed with the user against the size criteria
- [ ] Every trial-balance account mapped to a rubriek; nothing dropped (mapping residue = 0)
- [ ] Balance and result-consistency controls pass; prior-year column aligned
- [ ] Personnel costs reconcile to DmfA quarters and 281.10 fiches
- [ ] Disclosures and social balance complete from user data (asked, not defaulted)
- [ ] Instance validates against the current CBSO taxonomy and the Filing app's controls
- [ ] Filed within 30 days of the AGM (≤ 7 months after year-end); fee paid

---

*Last updated: 2026-09-28 — verify the current CBSO taxonomy release, model size criteria, and filing tariffs against NBB Balance Sheet Office publications.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Annual Statutory Close filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
