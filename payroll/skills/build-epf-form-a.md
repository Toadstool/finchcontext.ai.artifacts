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
