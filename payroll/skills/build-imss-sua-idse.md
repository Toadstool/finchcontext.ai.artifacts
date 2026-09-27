# Construir el archivo de cuotas IMSS (SUA / IDSE)

## Skill: Convert payroll into the Mexican IMSS social-security contribution dataset

**Region:** Mexico
**Category:** Payroll — IMSS social security (SUA / IDSE), cuotas obrero-patronales
**Does:** Takes a period's payroll and produces the **IMSS contribution** dataset — per-worker integrated daily wage (SBC), the employer and worker quotas across the social-security branches, plus the bimonthly **RCV** and **INFONAVIT** amounts — ready to determine and pay through **SUA** and confirm movements via **IDSE**.
**Standard:** IMSS cuotas obrero-patronales (SUA — Sistema Único de Autodeterminación; IDSE movements)

> The AI computes the contributions from the wages and rates you provide; it does **not** transmit. Monthly IMSS quotas are due by the **17th** of the following month; RCV (retiro/cesantía/vejez) and INFONAVIT are **bimonthly**. Contributions are based on the **Salario Base de Cotización (SBC)**, capped at 25 UMA. Verify the current rates, UMA value and the risk premium (prima de riesgo) before paying.

---

## When this applies

- A Mexican employer determining its monthly/bimonthly IMSS, RCV and INFONAVIT obligations.
- Use it to compute each worker's SBC and the employer/worker quotas across the branches, and the totals to pay via SUA.
- Not for the CFDI de Nómina payroll receipt (see `payroll/skills/generate-cfdi-nomina-xml.md`).

---

## Conversion procedure

1. **Read the source.** Accept a CSV/JSON payroll register. Identify the period, the employer registration (Registro Patronal) and its risk premium.
2. **Compute the SBC** per worker — fixed + variable pay including the integration factor; cap at **25 UMA**.
3. **Compute quotas per branch** — Enfermedades y Maternidad, Riesgos de Trabajo (× prima), Invalidez y Vida, Guarderías, splitting employer vs worker shares.
4. **Compute RCV** (retiro 2% + cesantía y vejez) and **INFONAVIT** (5%) on the SBC (bimonthly).
5. **Total** the employer and worker quotas and the amount payable.
6. **Emit** the dataset; **validate** with the checklist.

---

## Source → IMSS field map

| From the source | → IMSS field |
|---|---|
| Registro Patronal | `employer.registroPatronal` |
| Prima de riesgo | `employer.primaRiesgo` |
| Period | `period` |
| Worker NSS | `workers[].nss` |
| SBC components | `workers[].sbc` |
| — computed — | per-branch quotas, RCV, INFONAVIT, totals |

---

## Worked example (end-to-end)

### Input — payroll register (CSV)

```
nss,sbc_diario,dias
12345678901,500.00,30
98765432109,1200.00,30
```

### After extraction + normalization (intermediate)

```json
{
  "employer": { "registroPatronal": "B5510768108", "primaRiesgo": 0.0050 },
  "period": "2026-03",
  "umaCap": 113.14,
  "workers": [
    {
      "nss": "12345678901",
      "sbcDiario": 500.00,
      "dias": 30,
      "baseMensual": 15000.00,
      "cuotas": { "enfermedadMaternidad": 480.00, "riesgosTrabajo": 75.00, "invalidezVida": 281.25, "guarderias": 150.00 },
      "rcv": 1050.00,
      "infonavit": 750.00
    }
  ],
  "totals": { "patron": 2786.25, "obrero": 412.50, "porPagar": 3198.75 }
}
```

### Output — SUA contribution dataset

The intermediate is the determination payload; loaded into SUA it produces the payment line (SIPARE) and the worker movements are confirmed via IDSE.

*Normalisation notes:* the SBC is capped at 25 UMA (here UMA daily 113.14 × 25 = 2,828.50/day cap); base mensual = SBC diario × días; each branch quota splits employer/worker per the statutory rates; RCV and INFONAVIT are computed on the SBC for the bimonthly payment.

---

## Document structure

```
IMSS determination (SUA)
├── employer (registroPatronal, primaRiesgo)
├── period
├── umaCap
├── workers[]
│   ├── nss, sbcDiario, dias, baseMensual
│   ├── cuotas { enfermedadMaternidad, riesgosTrabajo, invalidezVida, guarderias }
│   ├── rcv (bimonthly)
│   └── infonavit (bimonthly)
└── totals { patron, obrero, porPagar }
```

---

## Code tables

### Contribution branches (ramos de seguro)

| Branch | Notes |
|---|---|
| Enfermedades y Maternidad | Fixed + wage-based quotas (employer & worker) |
| Riesgos de Trabajo | Employer only × prima de riesgo |
| Invalidez y Vida | Employer & worker |
| Guarderías y Prestaciones Sociales | Employer only |
| Retiro / Cesantía y Vejez (RCV) | Bimonthly; employer & worker |
| INFONAVIT (5%) | Bimonthly; employer |

---

## Calculation rules

- **SBC** = (fixed + variable pay) × integration factor; **capped at 25 UMA** per day.
- **Branch quotas** = SBC base × the statutory rate for that branch, split employer/worker; Riesgos de Trabajo uses the employer's **prima**.
- **RCV** = retiro (2% employer) + cesantía y vejez (employer + worker shares); **INFONAVIT** = 5% of SBC base — both bimonthly.
- **Amount payable** = employer quotas + worker quotas withheld.
- Recompute every quota from the SBC and current rates/UMA; never copy a printed amount.

---

## Validation checklist

- [ ] Registro Patronal, period and risk premium present
- [ ] SBC computed per worker and capped at 25 UMA
- [ ] Branch quotas split correctly employer vs worker
- [ ] RCV and INFONAVIT computed for the bimonthly payment
- [ ] Employer/worker totals and amount payable reconcile to per-worker figures
- [ ] Determined in SUA and paid via SIPARE by the 17th; movements confirmed in IDSE

*Last updated: 2026-06-26 — verify the current IMSS branch rates, the UMA value, the 25-UMA cap and the employer risk premium against imss.gob.mx before paying.*
