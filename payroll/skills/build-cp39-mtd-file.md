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
