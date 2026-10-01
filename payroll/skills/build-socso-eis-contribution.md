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
