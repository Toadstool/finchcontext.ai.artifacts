# Agent: Ireland Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Ireland: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Ireland  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 3  
**Agent ID:** `fe5e085c-735b-5083-a87c-a5ca53a34ca7`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Ireland Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the VAT Return of Trading Details (RTD); Build the Irish VAT3 Return (ROS); Build the VIES Statement (EC Sales List).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the VAT Return of Trading Details (RTD)

**Type:** Skill  
**Region:** ireland  
**Skill ID:** `af51a1a7-92b1-4ae8-996f-751c7a658819`

Convert a year's sales and purchases into the Irish RTD — supplies and acquisitions/purchases by VAT rate — reconciled to the year's VAT3 returns, for ROS

**Full skill instructions — Build the VAT Return of Trading Details (RTD):**

# Build the VAT Return of Trading Details (RTD)

## Skill: Convert a year's sales and purchases into the Irish RTD dataset

**Region:** Ireland
**Category:** VAT — Return of Trading Details (RTD, Revenue ROS)
**Does:** Takes a year's sales and purchases analysed by VAT rate and produces the **Return of Trading Details (RTD)** dataset — supplies and acquisitions/purchases broken down by VAT rate, and deductible inputs — ready to file on **Revenue Online Service (ROS)**.
**Standard:** Revenue Return of Trading Details (RTD), filed via ROS

> The AI builds the RTD breakdown from your data; it does **not** file. The RTD is an **annual** statistical return due after the end of the accounting period (by the **23rd** of the month following the period-end on ROS). The RTD's net figures must reconcile to the sum of the periodic VAT3 returns for the year; a mismatch can hold up tax clearance.

---

## When this applies

- An Irish VAT-registered trader completing the annual RTD that analyses the year's trade by VAT rate.
- Use it to allocate sales, EU/non-EU acquisitions and purchases-for-resale and other deductible purchases into the RTD's rate columns.
- Not for the periodic VAT3 return (see `indirect-tax-trade/skills/build-vat3-return.md`) — the RTD reconciles to it.

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON trial balance or VAT analysis for the accounting year. Identify the period start/end and the trader's VAT number.
2. **Bucket sales** by VAT rate (standard, reduced, second reduced, zero, exempt) — net amounts only (the RTD records net values, not VAT).
3. **Bucket acquisitions/purchases** for resale and "other deductible" by rate, including intra-EU acquisitions and imports.
4. **Allocate** postponed-accounting imports and reverse-charge items to the correct cells.
5. **Emit** the rate-by-cell dataset with totals.
6. **Validate** with the checklist — reconciling to the year's VAT3 returns.

---

## Source → RTD field map

| From the source | → RTD field |
|---|---|
| VAT number | `trader.vatNumber` |
| Accounting period | `period` |
| Net sales by rate | `supplies[rate]` |
| Net intra-EU/imports acquisitions by rate | `acquisitions[rate]` |
| Purchases for resale by rate | `purchasesResale[rate]` |
| Other deductible purchases by rate | `purchasesOther[rate]` |

---

## Worked example (end-to-end)

### Input — annual VAT analysis (CSV)

```
category,rate,net
sales,23,800000
sales,13.5,50000
sales,0,120000
purchases_resale,23,300000
purchases_other,23,90000
eu_acquisitions,23,40000
```

### After extraction + normalization (intermediate)

```json
{
  "trader": { "vatNumber": "IE1234567T" },
  "period": { "start": "2025-01-01", "end": "2025-12-31" },
  "supplies": { "23": 800000.00, "13.5": 50000.00, "0": 120000.00 },
  "acquisitions": { "23": 40000.00 },
  "purchasesResale": { "23": 300000.00 },
  "purchasesOther": { "23": 90000.00 },
  "reconciliation": { "vat3_net_payable_year": 101050.00 }
}
```

### Output — RTD dataset

The intermediate is the RTD payload, keyed into the RTD grid on ROS (each rate populates the supplies / acquisitions / purchases-for-resale / other-deductible columns).

*Normalisation notes:* the RTD records **net** values only; VAT is not entered. The implied output/input VAT across all rates must reconcile to the total of the year's VAT3 returns (output VAT ≈ 800,000×23% + 50,000×13.5% = 190,750, plus self-assessed VAT on the EU acquisitions 40,000×23% = 9,200, so T1 ≈ 199,950; input VAT ≈ (300,000+90,000+40,000)×23% = 98,900 = T2; net payable ≈ 101,050).

---

## Document structure

```
RTD
├── trader (vatNumber)
├── period (start, end)
├── supplies { rate: net }              # sales by rate
├── acquisitions { rate: net }          # intra-EU / imports
├── purchasesResale { rate: net }       # stock for resale
└── purchasesOther { rate: net }        # other deductible
```

---

## Code tables

### VAT rates (cells)

| Rate | Use |
|---|---|
| `23` | Standard rate |
| `13.5` | Reduced rate |
| `9` | Second reduced rate (where applicable) |
| `0` | Zero-rated |
| `exempt` | Exempt / non-deductible |

---

## Calculation rules

- **Cell value** = sum of net amounts for that category and rate over the year.
- The RTD is a **net-values** return — never enter VAT amounts.
- **Reconciliation:** the VAT implied by the RTD supplies/purchases at each rate must reconcile to the aggregate of the year's VAT3 returns.
- Recompute every cell from the underlying ledger; never copy a printed annual total.

---

## Validation checklist

- [ ] VAT number and accounting period present
- [ ] Sales bucketed into the correct rate cells (net only)
- [ ] Acquisitions and purchases (resale vs other deductible) bucketed by rate
- [ ] Postponed-accounting imports and reverse-charge items allocated correctly
- [ ] Implied VAT reconciles to the year's VAT3 returns
- [ ] Filed on ROS by the deadline after the accounting period-end

*Last updated: 2026-09-27 — verify the RTD cell layout, current VAT rates and the VAT3 reconciliation against revenue.ie before filing.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Irish VAT3 Return (ROS)

**Type:** Skill  
**Region:** ireland  
**Skill ID:** `87512afa-a04a-4664-90cb-acba2ce56ec0`

Convert a VAT ledger into the Irish VAT3 dataset for Revenue Online Service — T1-T4 net VAT, E1/E2 and ES1/ES2 intra-EU boxes, PA1 postponed accounting, 23/13.5/9% rates, and VIES/RTD consistency

**Full skill instructions — Build the Irish VAT3 Return (ROS):**

# Build the Irish VAT3 Return (ROS)

## Skill: Convert a VAT ledger into the Irish VAT3 dataset for Revenue Online Service (ROS)

**Region:** Ireland (Éire)
**Category:** VAT — VAT3 return via Revenue Online Service (ROS)
**Does:** Takes a period VAT ledger (sales and purchases by rate and scheme) and produces the **VAT3** figure set — boxes **T1–T4**, **E1/E2**, **ES1/ES2** and **PA1** — ready to enter in ROS or upload as a ROS file.
**Standard:** Revenue (Irish Tax & Customs) VAT3; filed bi-monthly (or per assigned period) via ROS. Standard rate **23%**, reduced **13.5%**, second reduced **9%**, livestock **4.8%**, zero **0%**.

> Ireland is in the EU VAT system: intra-EU acquisitions and services reverse charge self-assess output VAT (T1) **and** deductible input VAT (T2). **Postponed accounting (PA1)** lets importers self-account for import VAT instead of paying at the border. The annual **Return of Trading Details (RTD)** separately breaks down turnover by rate — keep the VAT3 consistent with it. E1/ES1 (intra-EU supplies) must tie to the **VIES** statement. Amounts are in **EUR**.

---

## When this applies

- A VAT-registered Irish trader files the periodic **VAT3** — bi-monthly by default (Jan/Feb, Mar/Apr, …), or four-monthly/bi-annually for smaller traders, plus the annual RTD.
- Due by the **19th** (ROS extended to the 23rd) of the month after the period end.
- Intra-EU supplies require a **VIES** return; intra-EU acquisitions and reverse-charge services self-assess.
- Excluded: businesses below the registration thresholds that have not elected to register; exempt activities for those supplies.

---

## Conversion procedure

1. **Read the source.** Accept a VAT ledger as CSV/JSON (date, counterparty, country, net, rate, VAT, scheme tag) or a trial-balance extract. OCR scanned ledgers first.
2. **Classify each line** by direction (output/input), rate (23/13.5/9/4.8/0), and scheme (domestic, intra-EU goods/services, import with postponed accounting, reverse charge, export).
3. **Compute T1 (VAT on sales)** = output VAT on domestic sales + self-assessed VAT on intra-EU acquisitions, reverse-charge services and postponed-accounting imports.
4. **Compute T2 (VAT on purchases)** = deductible input VAT, including the self-assessed amounts where deductible.
5. **Net the return.** T3 = T1 − T2 (if positive, payable); T4 = T2 − T1 (if positive, repayable).
6. **Fill the statistical boxes** — E1 (goods supplied to EU), E2 (goods acquired from EU), ES1 (services supplied), ES2 (services received), PA1 (postponed-accounting import value).
7. **Validate.** Run the checklist; confirm E1/ES1 tie to VIES and turnover ties to the RTD.

---

## Source → VAT3 box map

| From the source | → Box | Meaning |
|---|---|---|
| Output VAT on domestic sales (all rates) | T1 | VAT on sales |
| Self-assessed VAT (EU acquisitions, RC services, imports PA) | T1 | added to T1 |
| Deductible input VAT on purchases | T2 | VAT on purchases |
| Self-assessed VAT, deductible portion | T2 | added to T2 |
| Net payable (T1 − T2 > 0) | T3 | VAT payable |
| Net repayable (T2 − T1 > 0) | T4 | VAT repayable |
| Goods supplied to other EU states (net) | E1 | → VIES |
| Goods acquired from other EU states (net) | E2 | |
| Services supplied to other EU states (net) | ES1 | → VIES |
| Services received from other EU states (net) | ES2 | |
| Import value under postponed accounting | PA1 | Customs value of PA imports |

---

## Code tables

### Rates

| Rate | % | Applies to |
|---|---|---|
| Standard | 23 | Most goods and services |
| Reduced | 13.5 | Fuel, building services, certain repairs |
| Second reduced | 9 | Newspapers, certain hospitality (verify current scope) |
| Livestock | 4.8 | Livestock, greyhounds |
| Zero | 0 | Most food, children's clothes, exports, oral medicine |

### Period (default bi-monthly)

| Period | Months | Due (ROS) |
|---|---|---|
| Jan–Feb | 01–02 | 23 Mar |
| Mar–Apr | 03–04 | 23 May |
| … | … | 23rd of the next month |

---

## Calculation rules

- **Output VAT per rate** = net × rate, in EUR to the cent. 23% × €100,000 = €23,000.
- **T1** = domestic output VAT + self-assessed VAT (intra-EU acquisitions + reverse-charge services + postponed-accounting import VAT).
- **T2** = deductible input VAT, including the self-assessed amounts that are deductible (net effect nil when fully deductible).
- **T3** = T1 − T2 (payable); **T4** = T2 − T1 (repayable). Only one of T3/T4 is non-zero.
- **PA1** carries the **customs value** of postponed-accounting imports; the import VAT itself appears in T1 and (if deductible) T2.
- **E1/ES1 must equal** the period's VIES totals; **annual turnover by rate must reconcile to the RTD**.
- Never copy a printed total — recompute every box from the ledger.

---

## Worked example (end-to-end)

**Sample Trading Ltd**, VAT number **IE1234567T**, period Mar–Apr 2026:

| Item | Net EUR | VAT EUR |
|---|---|---|
| Domestic sales 23% | 100,000 | 23,000 |
| Domestic sales 13.5% | 20,000 | 2,700 |
| Intra-EU services received (RC) | 10,000 | 2,300 (T1 and T2) |
| Deductible input VAT on purchases | — | 8,000 |
| Goods supplied to EU (E1) | 30,000 | 0 |

T1 = 23,000 + 2,700 + 2,300 = **28,000**; T2 = 8,000 + 2,300 = **10,300**; T3 = 28,000 − 10,300 = **€17,700 payable**.

```json
{
  "vatNumber": "IE1234567T",
  "period": "2026-MAR-APR",
  "currency": "EUR",
  "boxes": {
    "T1": 28000.00,
    "T2": 10300.00,
    "T3": 17700.00,
    "T4": 0.00,
    "E1": 30000.00,
    "ES2": 10000.00
  }
}
```

Normalisations shown: output VAT recomputed (23% × 100,000 = 23,000; 13.5% × 20,000 = 2,700); reverse-charge services self-assessed in both T1 and T2; T3 = T1 − T2 = 17,700; E1 ties to VIES.

---

## Validation checklist

- [ ] All ledger lines classified to exactly one treatment; nothing invented (no guessed VAT number or amounts)
- [ ] Output VAT recomputed per rate (23 / 13.5 / 9 / 4.8 / 0)
- [ ] Self-assessed VAT (EU acquisitions, RC services, PA imports) added to T1 and to T2 where deductible
- [ ] T3 = T1 − T2 or T4 = T2 − T1; only one is non-zero; sign correct
- [ ] PA1 carries the import customs value; postponed-accounting VAT flows through T1/T2
- [ ] E1/ES1 tie to the VIES statement; turnover reconciles to the annual RTD
- [ ] Amounts in EUR to the cent
- [ ] Filed by the ROS deadline (23rd) for the period; figures validated before submission

---

*Last updated: 2026-06-24 — verify the current Revenue VAT rates, VAT3 boxes, postponed-accounting and RTD/VIES rules against the active Revenue (ROS) specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the VIES Statement (EC Sales List)

**Type:** Skill  
**Region:** ireland  
**Skill ID:** `7d7d7a3f-69d5-4b5d-8cb2-60cbdde798eb`

Convert intra-EU supplies into the Irish VIES statement — per-customer EU VAT number, value and goods/triangulation/services indicator — reconciled to the VAT3, for ROS

**Full skill instructions — Build the VIES Statement (EC Sales List):**

# Build the VIES Statement (EC Sales List)

## Skill: Convert intra-EU supplies into the Irish VIES statement dataset

**Region:** Ireland
**Category:** VAT — VIES statement (EC Sales List, Revenue ROS)
**Does:** Takes a period's intra-EU supplies and produces the **VIES statement** dataset — per-customer EU VAT number, total value, and the goods/services/triangulation indicator — ready to file on **Revenue Online Service (ROS)**.
**Standard:** Revenue VIES statement (VIES return), filed via ROS

> The AI builds the listing from your sales data; it does **not** file. File the VIES statement on ROS by the **23rd** of the month following the period (monthly for goods above the threshold; quarterly otherwise). The totals must reconcile to the intra-EU supplies declared on your VAT3 (and RTD).

---

## When this applies

- An Irish VAT-registered trader making intra-Community supplies of goods or B2B services to VAT-registered customers in other EU member states.
- Use it to list each customer and the value supplied for the period.
- Not for the VAT3 return or the annual RTD (see `indirect-tax-trade/skills/build-rtd-return.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON sales ledger of intra-EU transactions. Identify the period and the supplier's Irish VAT number.
2. **Filter** to intra-EU supplies of goods (0%), reverse-charge B2B services, and triangulation. Exclude domestic, non-EU exports and B2C.
3. **Validate counterparties.** Each customer VAT number must have a valid EU country prefix + number; flag format failures.
4. **Aggregate per customer** by indicator (goods = 0, triangulation = 1, services = 2).
5. **Emit** one line per customer per indicator, with the period total.
6. **Validate** with the checklist — reconciling to the VAT3.

---

## Source → VIES field map

| From the source | → VIES field |
|---|---|
| Supplier Irish VAT number | `supplier.vatNumber` |
| Period | `period` |
| Customer EU VAT (country + number) | `lines[].customerVatId` |
| Total value of supplies | `lines[].amount` |
| Indicator (goods/triangulation/services) | `lines[].indicator` |

---

## Worked example (end-to-end)

### Input — intra-EU sales ledger (CSV)

```
customer_vat,amount,kind
DE811234565,50000,goods
FR40303265045,15000,services
```

### After extraction + normalization (intermediate)

```json
{
  "supplier": { "vatNumber": "IE1234567T" },
  "period": "2026-03",
  "lines": [
    { "customerVatId": "DE811234565", "amount": 50000.00, "indicator": 0 },
    { "customerVatId": "FR40303265045", "amount": 15000.00, "indicator": 2 }
  ],
  "total": 65000.00
}
```

### Output — VIES statement dataset

The intermediate is the VIES payload, keyed into (or uploaded to) the ROS VIES return. Each line carries the customer VAT number, value and supply indicator.

*Normalisation notes:* amounts are whole euros; the indicator distinguishes goods (`0`), triangulation (`1`) and services (`2`); the goods total must tie to the intra-EU supplies on the VAT3 / RTD.

---

## Document structure

```
VIES statement
├── supplier (vatNumber)
├── period
├── lines[]
│   ├── customerVatId (EU VAT, prefix-validated)
│   ├── amount (whole euros)
│   └── indicator (0 goods | 1 triangulation | 2 services)
└── total
```

---

## Code tables

### Supply indicator

| Indicator | Meaning |
|---|---|
| `0` | Intra-Community supply of goods |
| `1` | Triangulation (intermediary supply) |
| `2` | Intra-Community supply of services (reverse charge) |

---

## Calculation rules

- **Per-customer amount** = sum of net values for that customer and indicator in the period; whole euros.
- **Total** = sum of all line amounts.
- **Reconciliation:** goods totals must equal intra-EU supplies of goods on the VAT3 for the period.
- Every customer VAT number must pass the EU format check; recompute aggregates, never copy a printed total.

---

## Validation checklist

- [ ] Period and supplier VAT number present
- [ ] Only intra-EU goods/services/triangulation included
- [ ] Every customer EU VAT number present and format-valid
- [ ] Amounts aggregated per customer and indicator, whole euros
- [ ] Total reconciled to the VAT3 intra-EU supplies
- [ ] Filing frequency (monthly/quarterly) correct; filed by the 23rd on ROS

*Last updated: 2026-09-28 — verify the VIES indicators, filing frequency/thresholds and the VAT3 reconciliation against revenue.ie before submitting.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
