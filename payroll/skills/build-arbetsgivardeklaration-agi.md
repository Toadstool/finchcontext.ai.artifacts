# Build the Swedish Employer Declaration (Arbetsgivardeklaration / AGI)

## Skill: Convert payroll data into the Swedish arbetsgivardeklaration på individnivå (AGI)

**Region:** Sweden (Sverige)
**Category:** Payroll — Arbetsgivardeklaration på individnivå (AGI) via Skatteverket
**Does:** Takes a period's payroll register and produces the **arbetsgivardeklaration** with **individual (individnivå)** records — per-employee gross pay, benefits, preliminary tax (A-skatt) withheld and the basis for **arbetsgivaravgifter** (employer social contributions) — plus the employer-level summary (HU) for monthly submission to Skatteverket.
**Standard:** Skatteverket arbetsgivardeklaration (AGI); employer summary record **HU** + individual records **IU**; filed monthly via *Mina sidor* / file upload.

> Since 2019 the AGI reports **per employee every month** (not just an annual KU). Each individual record (IU) carries the employee's personnummer, cash pay, benefits, and withheld preliminary tax; the employer record (HU) totals the contribution basis and the **arbetsgivaravgifter** (standard ~31.42%, reduced rates for certain ages/groups — verify). Filed and paid by the **12th** (the 17th in January and August) of the following month. Amounts are whole **SEK**.

---

## When this applies

- A Swedish employer registered as an *arbetsgivare* files the **AGI monthly**, including nil months once registered.
- Due by the **12th** of the month after the pay month (the 17th in January and August); the contribution and withheld tax are paid to the *skattekonto* by the same date.
- Age-based reduced contribution rates apply (e.g. young workers / those over the threshold) — verify the current bands.
- Excluded: payments to F-skatt holders (the recipient handles their own tax/contributions); pure expense reimbursements at the standard rate are not pay.

---

## Conversion procedure

1. **Read the source.** Accept a payroll register as CSV/JSON (employee personnummer, gross cash pay, benefits, withheld tax, age band). OCR scanned registers first.
2. **Build each IU (individual record)** — cash pay (ruta 011), taxable benefits (012), withheld preliminary tax (001), and benefit/expense detail codes.
3. **Determine the contribution basis** per employee = cash pay + taxable benefits, and the applicable **arbetsgivaravgift rate** for the age band.
4. **Compute arbetsgivaravgifter** = basis × rate, aggregated into the HU record.
5. **Aggregate the HU (employer record)** — total pay, total withheld tax, total contributions to pay.
6. **Net the skattekonto liability** = withheld preliminary tax + employer contributions.
7. **Validate.** Run the checklist; confirm IU totals reconcile to the HU.

---

## Source → AGI field map

| From the source | → Field (ruta) | Meaning |
|---|---|---|
| Employee personnummer | IU 215 | Identity of the income earner |
| Cash gross pay | IU 011 | Kontant ersättning |
| Taxable benefits | IU 012 | Förmåner |
| Preliminary tax withheld | IU 001 | Avdragen skatt |
| Car/other benefit detail | IU 013/018… | Förmånsdetaljer |
| Employer total pay + benefits | HU 487 | Sum underlag |
| Employer social contributions | HU 487/475 | Arbetsgivaravgifter |
| Total withheld tax | HU 001 | Avdragen skatt totalt |

---

## Code tables

### Contribution bands (verify current rates)

| Group | Rate (approx) |
|---|---|
| Standard | 31.42% |
| Young / certain ages | Reduced |
| Over the age threshold | Reduced (only pension fee) |

### Filing dates

| Pay month | Declaration due |
|---|---|
| March | 12 April |
| July | 17 August |
| December | 17 January |

---

## Calculation rules

- **Contribution basis** per employee = cash pay + taxable benefits (less deductible expenses where allowed).
- **Arbetsgivaravgifter** = basis × the age-band rate; sum across employees into the HU.
- **Preliminary tax (A-skatt)** withheld per the employee's tax table / column; non-residents may use SINK.
- **Skattekonto payment** = total withheld tax (HU 001) + total contributions (HU 487).
- IU totals **must reconcile** to the HU totals; whole SEK; never copy a printed figure — recompute per employee.

---

## Worked example (end-to-end)

**Exempel AB**, org.nr **556677-8899**, one employee **personnummer 19850101-1234**, March 2026:

| Item | SEK |
|---|---|
| Cash pay (IU 011) | 40,000 |
| Taxable benefit (IU 012) | 2,000 |
| Preliminary tax withheld (IU 001) | 12,000 |
| Contribution basis | 42,000 |
| Arbetsgivaravgifter (31.42%) | 13,196 |

Skattekonto due = 12,000 + 13,196 = **SEK 25,196**.

```json
{
  "orgNumber": "5566778899",
  "period": "2026-03",
  "currency": "SEK",
  "individuals": [
    {
      "personnummer": "198501011234",
      "ru011_cash": 40000,
      "ru012_benefits": 2000,
      "ru001_tax_withheld": 12000
    }
  ],
  "employer": {
    "contribution_basis": 42000,
    "arbetsgivaravgifter": 13196,
    "total_tax_withheld": 12000,
    "skattekonto_due": 25196
  }
}
```

Normalisations shown: contribution basis = cash + benefits; arbetsgivaravgifter recomputed at 31.42% × 42,000 = 13,196; skattekonto due = withheld tax + contributions. The rate is illustrative — confirm the current bands.

---

## Validation checklist

- [ ] An IU exists for every paid employee with a valid personnummer; nothing invented
- [ ] Cash pay and taxable benefits separated; withheld preliminary tax per the correct tax table/SINK
- [ ] Correct arbetsgivaravgift rate applied per age band (standard vs reduced)
- [ ] HU totals = sum of the IU records (pay, benefits, withheld tax, contributions)
- [ ] Skattekonto liability = total withheld tax + total contributions
- [ ] Amounts whole SEK
- [ ] Filed and paid by the 12th (the 17th in January and August) of the month after the pay month via Skatteverket

---

*Last updated: 2026-09-27 — verify the current Skatteverket AGI field (ruta) codes, arbetsgivaravgift rates and bands, and the monthly filing/payment dates against the active Skatteverket specification before use.*
