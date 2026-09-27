# Build the Norwegian a-melding Payroll Report

## Skill: Convert payroll data into the Norwegian a-melding for Altinn / the a-ordningen

**Region:** Norway (Norge)
**Category:** Payroll — a-melding (a-ordningen) via Altinn to Skatteetaten, NAV and SSB
**Does:** Takes a monthly payroll register and produces the **a-melding** — per-employee employment (*arbeidsforhold*) and income records, withheld tax (*forskuddstrekk*), and the **employer's National Insurance contribution** (*arbeidsgiveravgift*) by zone — the single coordinated report the a-ordningen distributes to the Tax Administration, NAV and Statistics Norway.
**Standard:** a-ordningen a-melding; income described by standardised income/benefit codes; employer's NI contribution (arbeidsgiveravgift) by municipal **sone**; filed monthly via Altinn or a payroll system.

> The a-melding replaces several legacy returns with **one monthly message** carrying both **employment details** (start/stop, position, hours) and **income** per employee, plus withheld tax and **arbeidsgiveravgift**. The contribution rate depends on the employer's **geographic zone (sone I–V)**. Filed by the **5th** of the following month; tax and contributions are paid bi-monthly per term. Amounts are whole **NOK**.

---

## When this applies

- A Norwegian employer reports the **a-melding monthly** (including nil months while registered), covering every active employment.
- Due by the **5th** of the month after the reporting month; payment of withheld tax and arbeidsgiveravgift follows the bi-monthly term schedule.
- The arbeidsgiveravgift rate is set by the employer's zone (sone), with reduced/zero rates in designated regions.
- Excluded: payments to genuinely self-employed contractors (no employment record); reimbursements that are not taxable income.

---

## Conversion procedure

1. **Read the source.** Accept a payroll register as CSV/JSON (employee fødselsnummer / D-number, employment details, salary, benefits, withheld tax, employer zone). OCR scanned registers first.
2. **Build the employment record** (`arbeidsforhold`) per employee — type, start date, position percentage, hours.
3. **Classify income** to standardised codes (fastlønn, timelønn, benefits, expense allowances).
4. **Record forskuddstrekk** (withheld advance tax) per the employee's tax card (*skattekort*).
5. **Compute arbeidsgiveravgift** = contribution basis × the zone rate.
6. **Aggregate the employer totals** — total withheld tax and total arbeidsgiveravgift for the term.
7. **Assemble the a-melding** with per-employee records and the employer summary.
8. **Validate.** Run the checklist; confirm employment records and totals.

---

## Source → a-melding field map

| From the source | → Field | Meaning |
|---|---|---|
| Employee fødselsnummer / D-number | `inntektsmottaker` | Income recipient ID (11 digits) |
| Employment type / start / % | `arbeidsforhold` | Employment relationship details |
| Salary income | income code `fastloenn` / `timeloenn` | Lønn |
| Taxable benefits | benefit codes | Naturalytelser |
| Withheld advance tax | `forskuddstrekk` | Per the skattekort |
| Contribution basis | `avgiftsgrunnlag` | Arbeidsgiveravgift base |
| Employer NI contribution | `arbeidsgiveravgift` | Basis × zone rate |
| Employer zone | `sone` | I–V |

---

## Code tables

### Arbeidsgiveravgift zones (verify current rates)

| Sone | Typical rate |
|---|---|
| I | 14.1% (standard) |
| II | 10.6% |
| III | 6.4% |
| IV | 5.1% |
| V | 0% |

### Filing & payment

| Item | When |
|---|---|
| a-melding | By the 5th of the next month |
| Tax + contribution payment | Bi-monthly term (6 terms/year) |

---

## Calculation rules

- **Forskuddstrekk** = withheld per the employee's electronic tax card (table or percentage); some income (e.g. holiday pay month) may be trekkfri.
- **Arbeidsgiveravgift** = contribution basis (salary + most benefits) × the employer's zone rate; a higher financial-sector surcharge applies to some employers.
- **Employer term liability** = Σ forskuddstrekk + Σ arbeidsgiveravgift for the two-month term.
- Employment records must be complete and consistent month to month (start/stop/percentage); whole NOK; never copy a printed figure — recompute per employee.

---

## Worked example (end-to-end)

**Eksempel AS**, org.nr **999 888 771**, sone I, one employee **fødselsnummer 01018512345**, March 2026:

| Item | NOK |
|---|---|
| Fixed salary (fastlønn) | 50,000 |
| Taxable benefit | 1,000 |
| Forskuddstrekk (per skattekort) | 15,000 |
| Contribution basis | 51,000 |
| Arbeidsgiveravgift (14.1%) | 7,191 |

```json
{
  "orgNumber": "999888771",
  "period": "2026-03",
  "currency": "NOK",
  "sone": "I",
  "recipients": [
    {
      "id": "01018512345",
      "arbeidsforhold": { "type": "ordinaert", "stillingsprosent": 100 },
      "income": { "fastloenn": 50000, "benefits": 1000 },
      "forskuddstrekk": 15000
    }
  ],
  "employer": {
    "avgiftsgrunnlag": 51000,
    "arbeidsgiveravgift": 7191,
    "sum_forskuddstrekk": 15000
  }
}
```

Normalisations shown: arbeidsgiveravgift recomputed at the sone I rate (14.1% × 51,000 = 7,191); forskuddstrekk per the skattekort; basis = salary + taxable benefit. Rates are illustrative — confirm the current zone rates.

---

## Validation checklist

- [ ] Every active employment has an `arbeidsforhold` record with a valid 11-digit ID; nothing invented
- [ ] Income classified to the correct standardised codes; benefits separated from cash salary
- [ ] Forskuddstrekk taken per the employee's skattekort (table/percentage; trekkfri months handled)
- [ ] Arbeidsgiveravgift = basis × the correct **sone** rate (plus any sector surcharge)
- [ ] Employer term liability = Σ forskuddstrekk + Σ arbeidsgiveravgift
- [ ] Employment details consistent month to month; amounts whole NOK
- [ ] a-melding submitted by the 5th via Altinn / payroll system; payment on the bi-monthly term

---

*Last updated: 2026-09-27 — verify the current a-ordningen a-melding income codes, arbeidsgiveravgift zone rates, forskuddstrekk rules and filing/payment dates against the active Skatteetaten specification before use.*
