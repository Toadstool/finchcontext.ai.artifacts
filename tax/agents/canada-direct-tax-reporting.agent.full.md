# Agent: Canada Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Canada: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 4 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Canada  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 4  
**Agent ID:** `d9836ce1-a204-561a-a357-c62b20243f12`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Canada Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the GST/HST Return (Form GST34) for CRA NETFILE; Build the NR4 Non-Resident Withholding Return XML; Build a T2 Corporation Income Tax Return (Corporation Internet Filing); Build a T5 Statement of Investment Income Return (XML).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the GST/HST Return (Form GST34) for CRA NETFILE

**Type:** Skill  
**Region:** canada  
**Skill ID:** `771912a5-f7df-4d70-9945-3f26bb768a41`

Convert sales/purchase data into the GST/HST return (form GST34) filed via CRA GST/HST NETFILE — line 101 sales, 103 tax collected, 106 input tax credits and 109 net tax — accounting for place-of-supply HST rates by province


**Full skill instructions — Build the GST/HST Return (Form GST34) for CRA NETFILE:**

# Build the GST/HST Return (Form GST34) for CRA NETFILE

## Skill: Convert sales and purchase data into the GST/HST return line figures filed via GST/HST NETFILE

**Region:** Canada
**Category:** Indirect tax — GST/HST
**Does:** Takes a period's taxable sales, tax collected/collectible, and input tax credits, and produces the line-by-line figures for the GST/HST return (form **GST34**) submitted to the Canada Revenue Agency (CRA) through **GST/HST NETFILE**.
**System:** CRA GST/HST NETFILE (form GST34)

> Place of supply, not where the seller sits, determines whether you charge 5% GST or HST at the provincial rate. Quebec is administered separately by **Revenu Québec** (QST + GST on form FPZ-500), not by CRA. Confirm your reporting period (monthly/quarterly/annual) and filing method before submitting.

---

## When this applies

- You are a GST/HST registrant filing a periodic GST/HST return for a reporting period.
- You make taxable (including zero-rated) supplies in Canada and want to remit net tax or claim a refund.
- File via GST/HST NETFILE (or My Business Account / a certified provider). Quebec-resident registrants generally file the combined GST/QST return with Revenu Québec instead.

---

## Input data required

| Input | Use |
|---|---|
| Business Number with RT program account (`#########RT0001`) | Identifies the GST/HST account |
| Reporting period start and end dates | Defines the return |
| Total revenue (taxable + zero-rated + exempt) | Line 101 |
| GST/HST charged and collectible by province/rate | Line 103 |
| Adjustments (e.g., bad-debt recoveries, GST/HST on appropriations) | Line 104 |
| Input tax credits (GST/HST paid on business purchases) | Line 106 |
| ITC adjustments | Line 107 |
| Instalments / net tax already paid | Line 110 |
| Rebates (e.g., line 111) | Line 111 |

---

## Field / line mapping (GST34)

| Line | Meaning |
|---|---|
| 101 | Total sales and other revenue (excluding GST/HST, before adjustments) |
| 103 | GST/HST collected or collectible |
| 104 | Adjustments to be added to net tax |
| 105 | Total GST/HST and adjustments (103 + 104) |
| 106 | Input tax credits (ITCs) |
| 107 | Adjustments to ITCs |
| 108 | Total ITCs and adjustments (106 + 107) |
| 109 | **Net tax** (105 − 108) |
| 110 | Instalments and net tax paid |
| 111 | Rebates |
| 112 | Total other credits (110 + 111) |
| 113A | Balance (109 − 112) |
| 114 | Refund claimed / 115 Amount owing |

---

## Calculation rules

- **Line 105** = 103 + 104; **Line 108** = 106 + 107.
- **Line 109 (net tax)** = 105 − 108. Positive = remit; negative = refund.
- Line 101 excludes the tax itself and excludes provincial sales tax; report it rounded to the nearest dollar (cents allowed but commonly rounded).
- **Place-of-supply HST rates (2025):** GST-only provinces (AB, BC, SK, MB, QC, plus territories) = **5%**; Ontario = **13%**; New Brunswick, Newfoundland and Labrador, Nova Scotia, Prince Edward Island = **15%**. (Nova Scotia's HST rate moved to 14% on 1 April 2025 — confirm the current provincial component.)
- ITCs may be claimed only on the GST/HST actually paid or payable on eligible business inputs, subject to documentary and time-limit rules.

---

## Worked example

A quarterly filer in Ontario (HST 13%): $200,000 taxable sales, $26,000 HST collected, $9,500 ITCs.

```
GST/HST NETFILE — Form GST34
Business Number:        123456789 RT0001
Reporting period:       2025-04-01 to 2025-06-30

Line 101  Sales and other revenue ............... 200,000.00
Line 103  GST/HST collected/collectible .........  26,000.00
Line 104  Adjustments (add) .....................       0.00
Line 105  Total GST/HST + adjustments (103+104) .  26,000.00
Line 106  Input tax credits (ITCs) ..............   9,500.00
Line 107  ITC adjustments .......................       0.00
Line 108  Total ITCs + adjustments (106+107) ....   9,500.00
Line 109  NET TAX (105 - 108) ...................  16,500.00
Line 110  Instalments / net tax paid ............       0.00
Line 111  Rebates ...............................       0.00
Line 112  Total other credits (110+111) .........       0.00
Line 115  Amount owing (109 - 112) ..............  16,500.00
```

---

## Validation checklist

- [ ] Business Number includes the correct RT0001 GST/HST program account
- [ ] Reporting period matches the assigned filing frequency (monthly/quarterly/annual)
- [ ] Line 101 excludes GST/HST and provincial sales tax
- [ ] HST charged at the correct place-of-supply provincial rate
- [ ] Line 105 = 103 + 104 and Line 108 = 106 + 107
- [ ] Line 109 net tax = 105 − 108; refund (114) vs amount owing (115) set correctly
- [ ] ITCs supported by valid documentation and within the claim period
- [ ] Quebec activity reported to Revenu Québec where applicable, not duplicated here

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and CRA portal requirements against the current Canada Revenue Agency specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the NR4 Non-Resident Withholding Return XML

**Type:** Skill  
**Region:** canada  
**Skill ID:** `450bc98f-e2ce-4cd6-b054-b57eb428c309`

Convert non-resident payment records into the CRA NR4 return XML — slips with income/exemption codes, recomputed Part XIII withholding and summary totals tied to remittances


**Full skill instructions — Build the NR4 Non-Resident Withholding Return XML:**

# Build the NR4 Non-Resident Withholding Return XML

## Skill: Convert non-resident payment records into a CRA NR4 internet-file XML

**Region:** Canada
**Category:** Tax — NR4 Return of Amounts Paid or Credited to Non-Residents (CRA Internet file transfer)
**Does:** Takes a payer's record of amounts paid to non-residents (interest, dividends, royalties, rents, pensions…) and produces the **NR4 return XML** — T619 transmittal, NR4 slips with income/currency/exemption codes and Part XIII withholding, and the summary with **recomputed totals** — ready for CRA Internet file transfer.
**Standard:** CRA NR4 slip/summary XML (T619 transmittal envelope), current tax-year schema

> The AI builds the return; filing uses CRA's Internet file transfer with a Web Access Code / transmitter number, and e-filing is mandatory above the slip-count threshold. NR4 is due by **March 31** after the calendar year (estates/trusts: 90 days after year end). Part XIII tax is generally **25%**, reduced by treaty — the withholding actually remitted during the year (NR76 statements) must reconcile to the slips, and gross income is reported **even when exempt** (with the exemption code).

---

## When this applies

- Any Canadian payer (corporation, trust, financial institution, property manager) paying Part XIII amounts to non-residents.
- Year-end slip production plus the summary; correcting runs use the amended/cancelled report-type codes.
- Pairs with the T4/T4A and T5 XML skills — same T619 envelope mechanics, different slip family.

---

## Conversion procedure

1. **Read the source.** Accept a payments extract (CSV/JSON): recipient name/address/country, recipient type, income type, gross amount, currency, tax withheld, and any treaty/exemption basis. Ask for the payer's **non-resident account number (NRxxxxxxx)** and transmitter details if missing.
2. **Assign codes per slip** — income code (interest `61`, dividends `09`, royalties, rents `13`, pensions…), country code (ISO 3166), recipient-type code (1 individual, 3 corporation…), and the **exemption code** when treaty/domestic law reduces or removes withholding.
3. **Currency handling** — report in CAD, or use the currency code for the reporting currency consistently across gross income and tax.
4. **Recompute withholding** — gross × applicable rate (25% or treaty); compare with the amounts actually withheld/remitted and flag differences.
5. **Build the slips** — two income boxes per slip line (16/26 gross, 17/27 tax) with codes (14/24 income code, 15/25 currency, 18/28 exemption).
6. **Build the summary** — totals of gross income and tax withheld across all slips, remittances per the NR account, and the balance (nil when fully remitted).
7. **Wrap in T619** and emit; run the checklist.

---

## Source → NR4 field map

| From the source | → NR4 element |
|---|---|
| Transmitter identity | `T619` (transmitter number, contact) |
| Payer NR account | `NR4Summary/AccountNumber` (NRxxxxxxx) |
| Recipient name/address/country | `NR4Slip/RecipientName`, `Address`, `CountryCode` |
| Recipient type | `RecipientTypeCode` |
| Income type | `IncomeCode` (box 14/24) |
| Currency | `CurrencyCode` (box 15/25) |
| Gross amount | `GrossIncome` (box 16/26) |
| Tax withheld | `NonResidentTax` (box 17/27) |
| Treaty/exempt basis | `ExemptionCode` (box 18/28) |
| Totals + remittances | `NR4Summary` (recomputed) |

---

## Worked example (end-to-end)

### Input — payments extract (CSV)

```csv
recipient,country,type,income,currency,gross,treaty_rate,withheld
Beispiel Holding GmbH,DE,corporation,dividends,CAD,100000.00,5,5000.00
J Smith,US,individual,interest (arm's length),CAD,8000.00,exempt,0.00
```

### After extraction + normalization (intermediate)

```json
{
  "payer": { "name": "Exemple Investissements Ltée", "nrAccount": "NR1234567", "taxYear": 2025 },
  "slips": [
    {
      "recipient": "Beispiel Holding GmbH",
      "countryCode": "DEU",
      "recipientTypeCode": "3",
      "incomeCode": "09",
      "currencyCode": "CAD",
      "grossIncome": 100000.00,
      "rateApplied": 0.05,
      "nonResidentTax": 5000.00,
      "exemptionCode": null,
      "basis": "Canada-Germany treaty dividend rate 5% (>=10% corporate holder)"
    },
    {
      "recipient": "J Smith",
      "countryCode": "USA",
      "recipientTypeCode": "1",
      "incomeCode": "61",
      "currencyCode": "CAD",
      "grossIncome": 8000.00,
      "nonResidentTax": 0.00,
      "exemptionCode": "S",
      "basis": "fully exempt arm's-length interest — gross still reported"
    }
  ],
  "summary": { "totalGross": 108000.00, "totalTax": 5000.00, "remitted": 5000.00, "balance": 0.00 }
}
```

### Output — NR4 XML (slips + summary, T619-wrapped)

```xml
<Submission>
  <T619>
    <TransmitterNumber>MM123456</TransmitterNumber>
    <SummaryCount>1</SummaryCount>
    <ContactName>Pat Tremblay</ContactName>
  </T619>
  <Return>
    <NR4>
      <NR4Slip>
        <RecipientName>Beispiel Holding GmbH</RecipientName>
        <CountryCode>DEU</CountryCode>
        <RecipientTypeCode>3</RecipientTypeCode>
        <IncomeCode>09</IncomeCode>
        <CurrencyCode>CAD</CurrencyCode>
        <GrossIncome>100000.00</GrossIncome>
        <NonResidentTax>5000.00</NonResidentTax>
      </NR4Slip>
      <NR4Slip>
        <RecipientName>J Smith</RecipientName>
        <CountryCode>USA</CountryCode>
        <RecipientTypeCode>1</RecipientTypeCode>
        <IncomeCode>61</IncomeCode>
        <CurrencyCode>CAD</CurrencyCode>
        <GrossIncome>8000.00</GrossIncome>
        <NonResidentTax>0.00</NonResidentTax>
        <ExemptionCode>S</ExemptionCode>
      </NR4Slip>
      <NR4Summary>
        <AccountNumber>NR1234567</AccountNumber>
        <TaxYear>2025</TaxYear>
        <SlipCount>2</SlipCount>
        <TotalGrossIncome>108000.00</TotalGrossIncome>
        <TotalNonResidentTax>5000.00</TotalNonResidentTax>
        <TotalRemitted>5000.00</TotalRemitted>
        <BalanceDue>0.00</BalanceDue>
      </NR4Summary>
    </NR4>
  </Return>
</Submission>
```

*Normalisation notes:* withholding **recomputed**: 100,000 × 5% treaty rate = 5,000 ✓; the exempt interest still reports **gross 8,000** with exemption code `S` and zero tax; summary totals recomputed from the slips (100,000 + 8,000 = 108,000; 5,000 + 0 = 5,000) and the balance nets to zero against remittances. *(Element names simplified — map to the current CRA schema tag set at generation time.)*

---

## Document structure

```
Submission
├── T619 transmittal (transmitter number, counts, contact)
└── Return / NR4
    ├── NR4Slip[] (recipient, country, type, income/currency codes,
    │              gross, tax, exemption code)
    └── NR4Summary (NR account, slip count, totals, remitted, balance)
```

---

## Code tables

### Income codes (selection)

| Code | Income |
|---|---|
| `09` | Dividends |
| `13` | Rental income (real property) |
| `61` | Arm's-length interest |
| `39` | Pension benefits |
| `43` | RRSP payments |
| `12` | Royalties |

### Recipient type

| Code | Type |
|---|---|
| `1` | Individual |
| `3` | Corporation |
| `4` | Other (trust, partnership…) |
| `5` | Government / international org |

### Exemption codes (selection)

| Code | Basis |
|---|---|
| `S` | Exempt under domestic law (e.g. fully exempt arm's-length interest) |
| `T` | Treaty exemption |
| `U` | Exempt — RRSP/RRIF transfers |

---

## Calculation rules

- **Withholding** = gross × 25%, or the treaty rate for the recipient's residence country and income type; recompute per slip and flag deviations from amounts actually withheld.
- **Report gross even when exempt** — a zero-tax slip still carries the full gross with its exemption code.
- **Summary totals** = Σ slips; balance = total tax − total remitted (should be nil at year end; a shortfall means arrears interest).
- Reporting threshold: file when gross ≥ CAD 50 or any tax was withheld (verify current de minimis).

---

## Validation checklist

- [ ] Payer NR account (NRxxxxxxx) and transmitter identity present
- [ ] Income, currency, country, recipient-type and exemption codes assigned per slip — none guessed
- [ ] Withholding recomputed at 25%/treaty and reconciled to actual remittances
- [ ] Exempt amounts reported gross with the right exemption code
- [ ] Summary totals recomputed from slips; balance vs remittances explained
- [ ] March 31 deadline (or 90 days for estates/trusts) stated; XML validated against the current CRA schema and filed via Internet file transfer

*Last updated: 2026-07-04 — verify the current NR4 XML schema, income/exemption code lists and treaty rates (CRA NR4 guide T4061) before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build a T2 Corporation Income Tax Return (Corporation Internet Filing)

**Type:** Skill  
**Region:** canada  
**Skill ID:** `ccf64486-3f6f-4360-863a-8fe9e6d4d5a3`

Convert corporate financial statements into the T2 return for CRA Corporation Internet Filing — GIFI-coded balance sheet and income statement (Schedules 100/125), Schedule 1 reconciliation, CCA and the small-business deduction — transmitted as certified-software output


**Full skill instructions — Build a T2 Corporation Income Tax Return (Corporation Internet Filing):**

# Build a T2 Corporation Income Tax Return (Corporation Internet Filing)

## Skill: Convert corporate financials into the T2 return for CRA Corporation Internet Filing

**Region:** Canada
**Category:** Tax — Corporate income tax (CRA)
**Does:** Takes a corporation's financial statements and tax data and produces the **T2 Corporation Income Tax Return** — the **GIFI-coded** financial statements plus the required schedules — transmitted to the **Canada Revenue Agency** via **Corporation Internet Filing (CIF)** as the CRA-certified return data.
**System:** CRA — Corporation Internet Filing (T2 return; GIFI; .cor certified-software output)

> Most corporations must file a T2 **within six months** of their tax-year-end, and corporations over the gross-revenue threshold must file **electronically** using CRA-certified software. Financial statement data is encoded with the **General Index of Financial Information (GIFI)** codes; net income for tax is reconciled on **Schedule 1**. Québec corporations also file a **CO-17** with Revenu Québec. Confirm the current T2 / GIFI / schedule versions before generating.

---

## When this applies

- Resident corporations (and many non-residents carrying on business in Canada) for each tax year.
- Filing due 6 months after year-end; balance generally due 2–3 months after year-end.
- Electronic filing mandatory above the revenue threshold via certified software (CIF).

---

## Input data required

| Group | Fields |
|---|---|
| Identification | Business Number (BN/RC program account), legal name, tax-year start/end, address |
| GIFI financials | Balance sheet (Schedule 100), income statement (Schedule 125), notes (Schedule 141) by GIFI code |
| Reconciliation | Schedule 1 (net income for tax — add-backs/deductions), Schedule 8 (CCA), Schedule 50 (shareholders) |
| Tax & credits | taxable income, Part I tax, small-business deduction (Schedule 7/ABI), credits, instalments |
| Province | provincial/territorial tax + allocation (Schedule 5) |

---

## Structure (T2 return data)

```
T2Return
├── Identification (BN, Name, TaxYearStart, TaxYearEnd, Address)
├── GIFI
│   ├── Schedule100 (Balance sheet by GIFI code)
│   ├── Schedule125 (Income statement by GIFI code)
│   └── Schedule141 (Notes checklist)
├── Schedule1 (net income for tax reconciliation)
├── Schedules (8 CCA, 7 ABI, 50 shareholders, 5 provincial allocation, …)
└── TaxSummary (taxable income, Part I tax, SBD, credits, balance/refund)
```

Certified software emits the CRA `.cor` transmission output for CIF.

---

## Calculation rules

- **Net income for tax (Schedule 1)** = accounting net income ± tax adjustments (non-deductible expenses, CCA vs depreciation, reserves, etc.).
- **CCA** (tax depreciation) is computed per class on Schedule 8 (declining-balance, half-year/AIIP rules).
- **Small-business deduction** applies the SBD rate to active business income up to the business limit (subject to associated-corporation sharing and grind).
- Provincial tax via Schedule 5 with permanent-establishment allocation.

---

## Worked example (summary, outline)

```
BN: 123456789RC0001   Tax year: 2025-01-01 to 2025-12-31
GIFI S125 net income (accounting):         500,000
Schedule 1 add-backs (50% meals, CCA adj):  +40,000  /  CCA (S8): -60,000
Taxable income:                             480,000
Active business income within limit:        480,000
Part I tax after SBD + provincial:          (per rates) ...
```

---

## Validation checklist

- [ ] BN, legal name, and tax-year dates correct; certified software used for CIF
- [ ] GIFI Schedules 100/125 balance and tie to the financial statements; Schedule 141 completed
- [ ] Schedule 1 reconciliation complete; CCA (Schedule 8) by class
- [ ] SBD / business limit (associated corporations) applied correctly
- [ ] Provincial tax and allocation (Schedule 5); Québec CO-17 filed separately if applicable
- [ ] Return passes certified-software validation; filed within 6 months of year-end

---

*Last updated: 2026-06-04 — confirm the active T2 return, GIFI codes, schedule versions, and Corporation Internet Filing requirements against the current Canada Revenue Agency specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a T5 Statement of Investment Income Return (XML)

**Type:** Skill  
**Region:** canada  
**Skill ID:** `16eee4da-90a3-4835-805d-fd6d2f6ad714`

Convert investment income into the T5 information return XML filed via CRA Internet File Transfer — eligible/other-than-eligible dividends with gross-up and dividend tax credit, Canadian-source interest, and the T5 Summary box totals


**Full skill instructions — Build a T5 Statement of Investment Income Return (XML):**

# Build a T5 Statement of Investment Income Return (XML)

## Skill: Convert investment-income data into the T5 information return XML for CRA

**Region:** Canada
**Category:** Tax — Information returns (CRA)
**Does:** Takes investment income paid to recipients (dividends, interest, certain other income) and produces the **T5 information return** as the **CRA XML** filed via **Internet File Transfer (XML)** — the T5 slips plus the T5 Summary — and provides the recipient slips.
**System:** CRA — Internet File Transfer (information return XML; T5 slip + summary)

> Payers of investment income issue **T5 slips** and file the return by the **last day of February** following the calendar year. Filers issuing slips above the electronic-filing threshold must file by **Internet File Transfer** using the CRA information-return **XML schema** (the same envelope used for T4/T5/T5018 etc., keyed by the payer's BN/Account number and Web Access Code or transmitter number). Confirm the current XML schema version before generating.

---

## When this applies

- You paid **eligible/other-than-eligible dividends**, **interest**, or other reportable investment income to a resident.
- Annual filing by end of February; slips to recipients by the same date.
- Electronic filing via Internet File Transfer XML (mandatory above the slip-count threshold).

---

## Input data required

| Group | Fields |
|---|---|
| Transmitter / payer | BN (RZ account), payer name, address, transmitter number / Web Access Code |
| Per recipient (slip) | recipient name, address, SIN/BN, recipient type |
| Amounts (T5 boxes) | actual eligible dividends (24) + taxable (25) + credit (26); other-than-eligible (10/11/12); interest from Canadian sources (13); foreign income/tax |
| Summary | totals per box across all slips |

---

## Structure (CRA information-return XML)

```
Submission
├── Transmitter (BN, Name, transmitter number)
└── Return (T5)
    ├── T5Slip ...
    │   ├── RecipientName / Address / SIN
    │   └── Amounts: ELG_DIV_AMT (24), TXBL_ELG_DIV_AMT (25), DIV_TX_CR (26),
    │                OTH_THAN_ELG_DIV (10/11), FED_DIV_TX_CR (12), INT_FRM_CDN_SRC (13)
    └── T5Summary (per-box totals, slip count)
```

---

## Calculation rules

- **Eligible dividends:** taxable amount (box 25) = actual (box 24) × the eligible **gross-up**; dividend tax credit (box 26) per the eligible rate.
- **Other-than-eligible dividends:** box 11 = box 10 × the non-eligible gross-up; box 12 credit accordingly.
- **Interest** from Canadian sources in box 13.
- **Summary** box totals must equal the sum of the corresponding slip boxes; slip count must match.

---

## Worked example (one slip, outline)

```xml
<T5Slip>
  <RECIPIENT><snm>Smith</snm><gvn_nm>John</gvn_nm><sin>123456789</sin></RECIPIENT>
  <T5_AMT>
    <elg_div_amt>1000.00</elg_div_amt>        <!-- box 24 actual eligible -->
    <txbl_elg_div_amt>1380.00</txbl_elg_div_amt> <!-- box 25 grossed-up -->
    <div_tx_cr>207.00</div_tx_cr>              <!-- box 26 dividend tax credit -->
    <int_frm_cdn_src>250.00</int_frm_cdn_src>  <!-- box 13 interest -->
  </T5_AMT>
</T5Slip>
```

(Box 25 = 1,000 × eligible gross-up; box 26 = box 25 × eligible DTC rate — use current rates.)

---

## Validation checklist

- [ ] Payer BN (RZ account) and transmitter credentials correct
- [ ] Each slip: recipient name, address, SIN/BN, recipient type
- [ ] Dividend gross-up (box 25/11) and tax credit (box 26/12) computed at current rates; interest in box 13
- [ ] T5 Summary box totals = sum of slip boxes; slip count matches
- [ ] Validates against the current CRA information-return **XML schema**; filed by end of February

---

*Last updated: 2026-06-04 — confirm the active T5 / information-return XML schema, box codes, and gross-up/credit rates against the current Canada Revenue Agency specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
