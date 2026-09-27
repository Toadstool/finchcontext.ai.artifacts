# Build the Swiss Payroll Declaration (swissdec ELM / Lohnausweis)

## Skill: Convert payroll data into a Swiss swissdec ELM salary declaration and Lohnausweis

**Region:** Switzerland (Schweiz / Suisse / Svizzera)
**Category:** Payroll — Lohnstandard-CH (ELM) salary declaration + Lohnausweis (salary certificate, Form 11)
**Does:** Takes a period's payroll register and produces the **swissdec ELM** (*Einheitliches Lohnmeldeverfahren*) salary-declaration dataset and each employee's **Lohnausweis** — gross pay, AHV/IV/EO and ALV social-security bases and deductions, BVG (pension), source tax (Quellensteuer) for the relevant recipients, and the certified totals distributed to AHV, the tax authorities, SUVA/accident insurer and the BVG fund.
**Standard:** swissdec Lohnstandard-CH (ELM) uniform salary-declaration process; Lohnausweis per the Federal Tax Administration (ESTV) Form 11 layout.

> swissdec ELM sends **one** certified salary declaration that fans out to AHV compensation offices, cantonal tax authorities, accident insurers and pension funds — figures must reconcile across all recipients. Social-security rates change yearly (AHV/IV/EO and ALV are split employer/employee); the **ALV ceiling** caps the contribution. **Quellensteuer** applies to non-C-permit employees at cantonal tariff codes. Amounts are in **CHF**.

---

## When this applies

- A Swiss employer files the **annual** salary declaration (and monthly Quellensteuer settlements) through a swissdec-certified payroll system via ELM.
- The **Lohnausweis** is issued to every employee for the tax year and to the cantonal authority.
- Quellensteuer is withheld monthly for employees without a C permit (and certain cross-border workers) and settled with the canton.
- Excluded: the AHV-exempt (below the minor income threshold per employer) and recipients outside the mandatory schemes; pure expense reimbursements are not salary.

---

## Conversion procedure

1. **Read the source.** Accept a payroll register as CSV/JSON (employee, AHV-Nr (756.x social-security number), gross pay, allowances, BVG, permit type, canton). OCR scanned registers first.
2. **Compute the AHV/IV/EO base** = AHV-liable gross; apply the combined employee rate (verify current %).
3. **Compute the ALV base** = AHV base capped at the ALV ceiling; apply the ALV employee rate; handle the solidarity tier if present.
4. **Add BVG (pension)** employee/employer split per the fund's certificate.
5. **Apply Quellensteuer** for in-scope employees using the canton's tariff code (A0, B0, …) on the source-tax base.
6. **Build the Lohnausweis** per employee (boxes 1–15: gross salary, contributions, benefits in kind, expenses).
7. **Assemble the ELM declaration** with per-employee records and the institution totals.
8. **Validate.** Run the checklist; confirm cross-recipient reconciliation.

---

## Source → declaration field map

| From the source | → Field | Meaning |
|---|---|---|
| Employee AHV-Nr | `EmployeeSV-AS-Number` | 756.xxxx.xxxx.xx |
| Gross salary | Lohnausweis box 1 | Bruttolohn |
| AHV/IV/EO + ALV + NBUV deductions | Lohnausweis box 9 | AHV/IV/EO/ALV/NBUV-Beiträge |
| BVG (occupational pension) | Lohnausweis box 10 | Berufliche Vorsorge |
| Benefits in kind / car | boxes 2–7 | Gehaltsnebenleistungen |
| Net salary | box 11 | Nettolohn |
| Source tax withheld | box 12 | Quellensteuer |
| Effective expenses | box 13 | Spesen |
| AHV gross (declaration) | ELM AHV record | Compensation-office base |
| ALV gross (capped) | ELM ALV record | Unemployment-insurance base |
| Quellensteuer base + tariff | ELM tax record | Cantonal source-tax settlement |

---

## Code tables

### Social-security components (verify current rates/ceilings)

| Scheme | Base | Split |
|---|---|---|
| AHV/IV/EO | AHV-liable gross (no ceiling) | Employer = employee |
| ALV | AHV base up to the ALV ceiling | Employer = employee |
| BVG | Coordinated salary per the fund | Age-banded |
| UVG (accident) | Up to the UVG ceiling | NBU employee / BU employer |

### Quellensteuer tariff codes (examples)

| Code | Situation |
|---|---|
| A0 | Single, no children |
| B0 | Married, single earner |
| C0 | Married, dual earner |
| H0 | Single parent |

---

## Calculation rules

- **AHV/IV/EO deduction** = AHV gross × employee rate (verify current %); no upper ceiling.
- **ALV deduction** = min(AHV gross, ALV ceiling) × ALV employee rate; apply the solidarity rate above the ceiling if in force.
- **Quellensteuer** = source-tax base × the cantonal tariff rate for the employee's code; settled monthly with the canton.
- **Net salary** (Lohnausweis box 11, Nettolohn) = gross (box 8) − AHV/IV/EO/ALV/NBUV (box 9) − BVG (box 10); Quellensteuer (box 12) and reimbursed expenses (box 13) are shown separately and do not enter box 11 (expenses are not salary).
- **Reconciliation**: the sum of per-employee bases must equal each institution's declared total (AHV, ALV, BVG, accident); never copy a printed total.

---

## Worked example (end-to-end)

**Muster GmbH**, one employee, **Anna Beispiel**, AHV-Nr **756.1234.5678.97**, canton Zürich, B permit (Quellensteuer), monthly gross **CHF 8,000**:

| Item | Amount CHF |
|---|---|
| Gross salary (box 1) | 8,000.00 |
| AHV/IV/EO + ALV (box 9, illustrative ~6.4%) | 512.00 |
| BVG (box 10) | 400.00 |
| Quellensteuer (box 12, tariff B0, illustrative) | 600.00 |
| Net salary (box 11 before tax) | 7,088.00 |

```json
{
  "employer": { "ahvAccount": "...", "uid": "CHE-123.456.789" },
  "period": { "year": 2026, "month": 3 },
  "currency": "CHF",
  "employee": {
    "ahvNumber": "756.1234.5678.97",
    "name": "Anna Beispiel",
    "canton": "ZH",
    "permit": "B",
    "lohnausweis": {
      "box1_gross": 8000.00,
      "box9_social": 512.00,
      "box10_bvg": 400.00,
      "box11_net": 7088.00,
      "box12_quellensteuer": 600.00
    },
    "elm": {
      "ahvBase": 8000.00,
      "alvBase": 8000.00,
      "quellensteuerTariff": "B0",
      "quellensteuerBase": 8000.00
    }
  }
}
```

Normalisations shown: social-security deductions recomputed on the AHV/ALV bases; ALV base capped at the ceiling; Quellensteuer applied via the cantonal tariff; net (box 11) = 8,000.00 − 512.00 − 400.00 = 7,088.00, with source tax shown separately in box 12. Rates shown are illustrative — confirm the current year.

---

## Validation checklist

- [ ] Every employee carries a valid AHV-Nr (756.xxxx.xxxx.xx); nothing invented
- [ ] AHV/IV/EO computed on full AHV gross; ALV capped at the current ceiling
- [ ] Current-year social-security rates used (employer/employee split correct)
- [ ] BVG taken from the fund certificate; UVG/accident handled
- [ ] Quellensteuer applied only to in-scope employees with the correct cantonal tariff code
- [ ] Lohnausweis boxes 1–15 populated; net (box 11) = gross (box 8) − contributions (box 9) − BVG (box 10); Quellensteuer (box 12) and expenses (box 13) shown separately, not in box 11
- [ ] Per-employee bases reconcile to the AHV / ALV / BVG / accident institution totals in the ELM declaration
- [ ] Declaration transmitted via a swissdec-certified system (ELM); Lohnausweis issued for the tax year

---

*Last updated: 2026-09-27 — verify the current swissdec Lohnstandard-CH (ELM) guidelines, AHV/IV/EO and ALV rates and ceilings, Quellensteuer tariffs and the Lohnausweis Form 11 layout against the active swissdec / ESTV specification before use.*
