# Agent: Malaysia Payroll & Workforce Compliance Agent

Complex, multi-step Payroll & Workforce Compliance process for Malaysia: the pay-cycle close — payroll tax returns, social-security / pension contributions and year-end wage statements. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Malaysia  
**Process:** Payroll & Workforce Compliance  
**Skill steps:** 3  
**Agent ID:** `3d1592ed-b232-553c-af0b-ee9625a41b8a`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Malaysia Payroll & Workforce Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the CP39 Monthly Tax Deduction File (PCB); Build the EPF Form A Contribution File; Build the SOCSO/EIS Contribution File.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the CP39 Monthly Tax Deduction File (PCB)

**Type:** Skill  
**Region:** malaysia  
**Skill ID:** `ffd93512-8809-4b7d-887c-dde487586dc9`

Convert monthly payroll into the LHDN e-Data PCB/CP39 submission — per-employee PCB and CP38 amounts with validated identifiers and the remittance total

**Full skill instructions — Build the CP39 Monthly Tax Deduction File (PCB):**

# Build the CP39 Monthly Tax Deduction File (PCB/MTD)

## Skill: Convert monthly payroll into the LHDN CP39 PCB submission file

**Region:** Malaysia
**Category:** Payroll — PCB/MTD (Potongan Cukai Bulanan / Monthly Tax Deduction), LHDN e-PCB / e-Data PCB, form CP39
**Does:** Takes the month's payroll register and produces the **CP39** submission — one record per employee with income-tax number, identification, PCB amount and CP38 instalments — as the e-Data PCB text file / e-PCB dataset, with the payment total the employer must remit to LHDN.
**Schema version:** e-Data PCB file layout (LHDN specification; CP39 data set)

> The PCB amount itself comes from the **MTD schedule/formula** (computerised-calculation method) applied by payroll — this skill validates and packages those amounts; if a PCB value is missing it must be computed per the current MTD rules or asked for, never guessed. **CP38** (LHDN-directed extra instalments) are separate amounts and separate columns — don't merge them into PCB. Deadline: file + pay by the **15th of the following month**. Employee identifiers (income tax number, IC/passport) drive LHDN matching — invalid IDs bounce records.

---

## When this applies

- Every Malaysian employer deducting PCB from employment income — monthly, via e-PCB (small employers) or **e-Data PCB** file upload (payroll systems), with payment by the 15th.
- Year-end: the monthly CP39 totals must reconcile to each employee's **EA form** and the employer's **Form E** return.

---

## Conversion procedure

1. **Read the source.** Accept the payroll register (CSV/JSON): employee name, income tax number, IC (new/old) or passport number, employee number, PCB for the month, CP38 instalment if directed, and gross remuneration data.
2. **Extract employer data:** employer's E number (`E` + digits), name, payment month/year, and payment method reference.
3. **Extract per employee:** income tax number (format `SG`/`OG` + digits, or the new all-digit TIN), **IC number** (12-digit new format preferred), name as per IC, employee number, PCB amount, CP38 amount.
4. **Normalize:** amounts 2-decimal MYR; IC digits only; names uppercase; month `MM/YYYY`. Zero-PCB employees are normally excluded — include them only where the spec requires.
5. **Validate identifiers:** every record needs at least a valid IC/passport; tax number strongly preferred. Missing both → **ask**.
6. **Total:** Σ PCB + Σ CP38 = remittance amount; counts per type.
7. **Emit the file** per *Document structure* (header + detail records per the e-Data PCB layout); upload and pay by the 15th.

---

## Source → CP39 field map

| From payroll | → CP39/e-Data PCB field |
|---|---|
| Employer E number | Header — employer number |
| Payment month/year | Header — bulan/tahun kena cukai |
| Employee income tax no. | Detail — no. cukai pendapatan |
| IC number (new/old) / passport | Detail — no. KP baru/lama / passport |
| Employee name | Detail — nama |
| Employee number | Detail — no. pekerja |
| PCB amount | Detail — amaun PCB |
| CP38 amount | Detail — amaun CP38 |
| (computed) totals + counts | Trailer/summary |

---

## Worked example (end-to-end)

### Input — payroll register (CSV; June 2026)

```csv
name,tax_no,ic,emp_no,pcb,cp38
TAN WEI MING,SG10234567080,880305105533,E0012,412.35,0.00
NURUL AISYAH BINTI HASSAN,SG10998877020,910712145566,E0034,286.90,100.00
RAJESH A/L KUMAR,OG11223344060,850921086677,E0051,0.00,0.00
```

### After extraction + normalization (intermediate)

```json
{
  "employer": {"eNo": "E9101234506", "name": "MENARA TECH SDN BHD",
               "period": {"month": 6, "year": 2026}},
  "records": [
    {"name": "TAN WEI MING", "taxNo": "SG10234567080", "ic": "880305105533",
     "empNo": "E0012", "pcb": 412.35, "cp38": 0.00},
    {"name": "NURUL AISYAH BINTI HASSAN", "taxNo": "SG10998877020",
     "ic": "910712145566", "empNo": "E0034", "pcb": 286.90, "cp38": 100.00}
  ],
  "excluded": [{"name": "RAJESH A/L KUMAR", "reason": "zero PCB and zero CP38"}],
  "totals": {"pcb": 699.25, "cp38": 100.00, "remit": 799.25, "count": 2}
}
```

### Output — e-Data PCB file (schematic of the fixed layout)

```
H|E9101234506|MENARA TECH SDN BHD|06|2026|
D|SG10234567080|880305105533||TAN WEI MING|E0012|000041235|000000000|
D|SG10998877020|910712145566||NURUL AISYAH BINTI HASSAN|E0034|000028690|000010000|
T|000002|000069925|000010000|
```

Amounts render as unsigned cents zero-padded (`412.35` → `000041235`); the `|` separators are illustrative — the shipped file is fixed positions per the current e-Data PCB specification. The zero-deduction employee was excluded and logged; the remittance (RM 799.25) = Σ PCB + Σ CP38 and must equal the payment made with the submission.

---

## Document structure

```
e-Data PCB file
├── Header   (employer E number, name, month/year)
├── Detail   (one per employee with PCB and/or CP38 > 0)
│   ├── tax number + IC/passport + name + employee number
│   └── PCB amount · CP38 amount (separate)
└── Trailer  (record count, Σ PCB, Σ CP38)
```

---

## Code tables

- **Identifier priority:** income tax number (TIN) → new IC (12 digits) → old IC → passport (with country)
- **Remittance channels:** e-PCB/e-Data PCB via MyTax; payment via FPX/bank by the 15th
- **Related year-end filings:** **EA form** per employee (by end of February) and **Form E** employer return (by 31 March) — CP39 totals must tie to both

---

## Calculation rules

- **PCB** per employee = the MTD computerised-calculation result for the month (cumulative-remuneration formula with reliefs); this file must carry exactly what payroll deducted.
- **CP38** = the instalment on the LHDN directive — fixed amount, until the directive ends.
- **Remittance** = Σ PCB + Σ CP38; trailer counts/sums recomputed from detail records.
- Year-to-date: Σ monthly PCB per employee must equal the EA form's PCB box at year end — keep the ledger.

---

## Validation checklist

- [ ] Every record has a valid IC/passport; tax numbers present wherever held; missing IDs asked about
- [ ] PCB values are payroll's MTD results; CP38 kept separate and only for directive holders
- [ ] Zero-deduction employees excluded (unless the spec requires inclusion)
- [ ] Trailer totals recomputed; remittance equals the payment
- [ ] File matches the current e-Data PCB layout and passes the portal validation
- [ ] Filed and paid by the 15th of the following month; ledger retained for EA/Form E reconciliation

---

*Last updated: 2026-07-04 — verify the e-Data PCB file specification, MTD formula parameters, and deadlines against current LHDN publications.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the EPF Form A Contribution File

**Type:** Skill  
**Region:** malaysia  
**Skill ID:** `2a628cb0-1b99-47be-8be6-2264bbf77645`

Convert monthly payroll into the KWSP/EPF Form A CSV — EPF-liable wages and Third Schedule banded employee/employer shares per member, with the remittance total

**Full skill instructions — Build the EPF Form A Contribution File:**

# Build the EPF Form A Contribution File

## Skill: Convert monthly payroll into the KWSP/EPF Form A contribution submission

**Region:** Malaysia
**Category:** Payroll — EPF/KWSP (Employees Provident Fund), i-Akaun (Majikan), Borang A
**Does:** Takes the month's payroll register and produces the **EPF Form A** contribution data — one row per employee with EPF number, IC, wages, and employee/employer shares per the current contribution schedule — as the CSV upload for i-Akaun (Majikan), with the remittance total.
**Schema version:** i-Akaun (Majikan) Form A upload (CSV layout per the current KWSP specification; Third Schedule rates)

> EPF shares come from the **Third Schedule** wage bands, not raw percentages: for wages ≤ RM 20,000 the schedule's banded amounts apply (roughly employee 11%, employer 13% for wages ≤ RM 5,000 / 12% above, rounded **up** to the ringgit per the bands); above the schedule's range, straight percentages on actual wages apply. Rates differ for age ≥ 60 and by residency/election — always price from the current schedule. Deadline: contribution payment by the **15th of the following month**.

---

## When this applies

- Every Malaysian employer, monthly, for all employees with EPF-liable wages (salary, allowances, bonus, commission — but **not** overtime pay, service charges, or termination benefits, per the EPF Act's wage definition).
- The monthly totals feed the payroll close alongside SOCSO/EIS (see `build-socso-eis-contribution.md`) and PCB (see `build-cp39-mtd-file.md`) — same gross-wage base discipline.

---

## Conversion procedure

1. **Read the source.** Accept the payroll register (CSV/JSON): employee name, EPF member number, IC number, EPF-liable wages for the month, age/category if rates differ.
2. **Extract employer data:** EPF employer number, name, contribution month (`MM/YYYY`).
3. **Determine EPF-liable wages per employee:** include salary, allowances, bonus, commission, arrears; exclude overtime, service charge, gratuity/termination payments. If an element's liability is unclear, **ask**.
4. **Price each employee from the Third Schedule:** find the wage band, read employee and employer amounts (or apply the straight rates above the banded range / for special categories). Note the schedule's round-up behavior — banded amounts are already whole ringgit.
5. **Normalize:** IC 12-digit; EPF numbers digits-only; amounts whole MYR for the shares, 2-decimal for wages.
6. **Total:** Σ employee shares + Σ employer shares = remittance; counts.
7. **Emit the CSV** per *Document structure*; upload in i-Akaun (Majikan) and pay by the 15th.

---

## Source → Form A field map

| From payroll | → Form A field |
|---|---|
| Employer EPF number | Header — no. majikan |
| Contribution month | Header — bulan caruman |
| EPF member number | Row — no. ahli KWSP |
| IC number | Row — no. KP |
| Employee name | Row — nama ahli |
| EPF-liable wages | Row — upah |
| Employee share | Row — caruman pekerja (schedule) |
| Employer share | Row — caruman majikan (schedule) |
| (computed) totals | Summary + payment |

---

## Worked example (end-to-end)

### Input — payroll register (June 2026)

```
Employer: Menara Tech Sdn Bhd, EPF employer no. 1234567
TAN WEI MING       EPF 22334455  IC 880305105533  wages 4,250.00 (u60)
NURUL AISYAH BINTI HASSAN  EPF 33445566  IC 910712145566  wages 6,300.00 (u60)
LIM AH KOW         EPF 44556677  IC 630820105599  wages 3,000.00 (age 62)
```

### After extraction + normalization (intermediate)

```json
{
  "employer": {"epfNo": "1234567", "name": "MENARA TECH SDN BHD",
               "month": "06/2026"},
  "rows": [
    {"name": "TAN WEI MING", "epf": "22334455", "ic": "880305105533",
     "wages": 4250.00, "band": "4200.01-4300.00", "employee": 473, "employer": 559},
    {"name": "NURUL AISYAH BINTI HASSAN", "epf": "33445566", "ic": "910712145566",
     "wages": 6300.00, "band": "6200.01-6400.00", "employee": 704, "employer": 768},
    {"name": "LIM AH KOW", "epf": "44556677", "ic": "630820105599",
     "wages": 3000.00, "category": "age>=60 (reduced rates)", "employee": 0, "employer": 120}
  ],
  "totals": {"employee": 1177, "employer": 1447, "remit": 2624, "count": 3}
}
```

### Output — Form A upload (CSV)

```csv
no_ahli,no_kp,nama,upah,caruman_pekerja,caruman_majikan
22334455,880305105533,TAN WEI MING,4250.00,473,559
33445566,910712145566,NURUL AISYAH BINTI HASSAN,6300.00,704,768
44556677,630820105599,LIM AH KOW,3000.00,0,120
```

The share amounts are **read from the Third Schedule bands** (illustrative values here — the banded amounts round up and differ from naive `wages × %`); the over-60 employee uses the reduced-rate part of the schedule (illustrated with the employees-share-0% election for Malaysians ≥ 60). Remittance = 1,177 + 1,447 = **RM 2,624**. Column names/order follow the current i-Akaun CSV template.

---

## Document structure

```
Form A submission
├── Header    (employer EPF number, name, contribution month)
├── Rows      (one per employee: member no., IC, name, wages, employee/employer shares)
└── Summary   (counts, Σ employee, Σ employer, total remittance)
```

---

## Code tables

### Rate structure (verify current Third Schedule)

| Category | Employee | Employer |
|---|---|---|
| < 60, wages ≤ RM 5,000 | 11% (banded) | 13% (banded) |
| < 60, wages > RM 5,000 | 11% (banded) | 12% (banded) |
| ≥ 60 (Malaysian) | 0% | ~4% (banded) |
| Voluntary excess | per election | per election |

**EPF-liable wages:** salary, allowances, commission, bonus, arrears — **exclude** overtime, service charge, travel/termination benefits (EPF Act definition)

---

## Calculation rules

- **Shares** from the Third Schedule band matching the month's EPF-liable wages; above the banded range apply the straight percentage on actual wages (round up to the ringgit).
- **Remittance** = Σ employee + Σ employer shares; recomputed from rows.
- Bonus months: wages = salary + bonus in the same band lookup (the band, not a separate calculation, absorbs it).
- Cross-check: the same wage base (minus the EPF-exempt elements) drives SOCSO/EIS and PCB — differences between the three files' populations must be explainable (new hires, exempt categories).

---

## Validation checklist

- [ ] Wage base built from EPF-liable elements only; unclear elements asked about
- [ ] Every share read from the current Third Schedule (banded, rounded up) — not computed as a flat %
- [ ] Age/category variants applied (≥ 60, non-Malaysian elections)
- [ ] IC/EPF numbers valid; totals recomputed; remittance equals the payment
- [ ] CSV matches the current i-Akaun template; uploaded and paid by the 15th

---

*Last updated: 2026-09-27 — verify the Third Schedule bands/rates and the i-Akaun CSV template against current KWSP publications.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the SOCSO/EIS Contribution File

**Type:** Skill  
**Region:** malaysia  
**Skill ID:** `ed02ff6c-7f8f-4da4-b161-48103143cd31`

Convert monthly payroll into the PERKESO ASSIST submission — SOCSO and EIS schedule amounts per employee with categories, wage ceiling, and the remittance total

**Full skill instructions — Build the SOCSO/EIS Contribution File:**

# Build the SOCSO/EIS Contribution File

## Skill: Convert monthly payroll into the PERKESO ASSIST contribution submission (SOCSO + EIS)

**Region:** Malaysia
**Category:** Payroll — SOCSO (PERKESO social security) + EIS/SIP (employment insurance), ASSIST portal
**Does:** Takes the month's payroll register and produces the **ASSIST contribution file** — one row per employee with IC, wages, and the SOCSO (employment injury + invalidity) and EIS contributions read from the rate schedules — ready for upload to the PERKESO ASSIST portal with the remittance total.
**Schema version:** PERKESO ASSIST upload (CSV/text per the current portal template; contribution schedules per the SOCSO/EIS Acts)

> SOCSO and EIS contributions are **banded schedule amounts**, not raw percentages: each wage band fixes the employer and employee sen amounts (First Category ≈ 1.75% employer + 0.5% employee for SOCSO; 0.2% + 0.2% for EIS), with a **wage ceiling** for contribution purposes (RM 5,000 → verify current, it was raised recently to RM 6,000). Employees ≥ 60 fall into the Second Category (employer-only, employment injury). Deadline: contribution payment by the **15th of the following month**. The same monthly wage discipline drives EPF and PCB — keep the three files' populations reconciled.

---

## When this applies

- Every Malaysian employer, monthly, for all employees (Malaysian citizens and permanent residents; registered foreign workers fall under the employment-injury scheme per current rules).
- Covers both schemes in one run: **SOCSO** (Employment Injury + Invalidity) and **EIS** (Employment Insurance System) — same wage base, separate schedules.

---

## Conversion procedure

1. **Read the source.** Accept the payroll register (CSV/JSON): name, IC, SOCSO number if distinct, monthly wages (SOCSO definition: salary, overtime, commission, allowances — **includes overtime**, unlike EPF), age/category.
2. **Extract employer data:** PERKESO employer code, name, contribution month.
3. **Determine each employee's category:** First (under 60 — both schemes, employer + employee shares) or Second (60+ or other injury-only cases — employer only, no EIS after 60).
4. **Cap wages at the ceiling** for contribution purposes; look up the wage band in the current SOCSO and EIS schedules and read the four amounts (SOCSO employer/employee, EIS employer/employee).
5. **Normalize:** IC 12-digit; amounts 2-decimal MYR; month `MM/YYYY`.
6. **Total:** per scheme and overall; remittance = Σ all four columns.
7. **Emit the file** per *Document structure*; upload in ASSIST and pay by the 15th.

---

## Source → ASSIST field map

| From payroll | → ASSIST field |
|---|---|
| Employer PERKESO code | Header — kod majikan |
| Contribution month | Header — bulan caruman |
| Employee IC | Row — no. KP |
| Employee name | Row — nama pekerja |
| Monthly wages (SOCSO definition) | Row — gaji |
| Category | Row — kategori (1/2) |
| SOCSO employer / employee amounts | Row — caruman majikan / pekerja (schedule) |
| EIS employer / employee amounts | Row — SIP majikan / pekerja (schedule) |
| (computed) totals | Summary + payment |

---

## Worked example (end-to-end)

### Input — payroll register (June 2026; ceiling illustrated at RM 6,000)

```
Employer: Menara Tech Sdn Bhd, PERKESO code A1234567890
TAN WEI MING   IC 880305105533  wages 4,250.00  (cat 1)
NURUL AISYAH BINTI HASSAN  IC 910712145566  wages 6,300.00  (cat 1, capped at ceiling)
LIM AH KOW     IC 630820105599  wages 3,000.00  (age 62 → cat 2)
```

### After extraction + normalization (intermediate)

```json
{
  "employer": {"code": "A1234567890", "name": "MENARA TECH SDN BHD", "month": "06/2026"},
  "rows": [
    {"name": "TAN WEI MING", "ic": "880305105533", "wages": 4250.00, "category": 1,
     "socsoEmployer": 74.35, "socsoEmployee": 21.25, "eisEmployer": 8.50, "eisEmployee": 8.50},
    {"name": "NURUL AISYAH BINTI HASSAN", "ic": "910712145566", "wages": 6300.00,
     "cappedWages": 6000.00, "category": 1,
     "socsoEmployer": 104.65, "socsoEmployee": 29.75, "eisEmployer": 11.90, "eisEmployee": 11.90},
    {"name": "LIM AH KOW", "ic": "630820105599", "wages": 3000.00, "category": 2,
     "socsoEmployer": 37.15, "socsoEmployee": 0.00, "eisEmployer": 0.00, "eisEmployee": 0.00}
  ],
  "totals": {"socsoEmployer": 216.15, "socsoEmployee": 51.00,
             "eisEmployer": 20.40, "eisEmployee": 20.40, "remit": 307.95}
}
```

### Output — ASSIST upload (CSV)

```csv
no_kp,nama,gaji,kategori,socso_majikan,socso_pekerja,sip_majikan,sip_pekerja
880305105533,TAN WEI MING,4250.00,1,74.35,21.25,8.50,8.50
910712145566,NURUL AISYAH BINTI HASSAN,6300.00,1,104.65,29.75,11.90,11.90
630820105599,LIM AH KOW,3000.00,2,37.15,0.00,0.00,0.00
```

Amounts are **schedule band values** (illustrative here — read them from the current PERKESO jadual, they are fixed sen amounts per band, not computed percentages); the second employee's wages were capped at the ceiling before the band lookup; the Second-Category employee carries employer-only SOCSO and no EIS. Remittance = **RM 307.95**. Column names/order follow the current ASSIST template.

---

## Document structure

```
ASSIST submission
├── Header    (employer code, name, month)
├── Rows      (one per employee: IC, name, wages, category, 4 contribution columns)
└── Summary   (per-scheme totals, remittance)
```

---

## Code tables

### Categories

| Category | Who | Schemes |
|---|---|---|
| `1` | Employees under 60 | SOCSO (both shares) + EIS (both shares) |
| `2` | 60+, or already receiving invalidity pension | SOCSO employer-only (injury); no EIS ≥ 60 |

- **Nominal rates behind the schedules (verify current):** SOCSO cat 1 ≈ 1.75% employer / 0.5% employee; cat 2 ≈ 1.25% employer; EIS 0.2% + 0.2%; wage ceiling RM 6,000 (recently raised — confirm)
- **Wages (SOCSO definition):** salary, **overtime**, commission, service charge, allowances — excludes gratuity/mileage/bonus per the Act's exclusions

---

## Calculation rules

- **Band lookup after capping:** contribution wages = min(monthly wages, ceiling); all four amounts come from that band's row in the current schedules.
- **Category 2**: employer SOCSO only; EIS stops at 60.
- **Remittance** = Σ SOCSO (both) + Σ EIS (both), recomputed from rows.
- Population reconciliation: everyone on EPF/PCB payroll appears here unless in an excluded class — list and explain exclusions.

---

## Validation checklist

- [ ] Wage base uses the SOCSO definition (overtime **in**, unlike EPF); unclear elements asked about
- [ ] Ceiling applied before band lookup; amounts read from the current schedules
- [ ] Categories assigned by age/status; EIS omitted for 60+
- [ ] Totals recomputed; remittance equals the payment
- [ ] File matches the current ASSIST template; uploaded and paid by the 15th
- [ ] Population reconciled against the EPF and PCB files for the same month

---

*Last updated: 2026-09-27 — verify the SOCSO/EIS contribution schedules, wage ceiling, and category rules against current PERKESO publications.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Payroll & Workforce Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
