# Build the Modelo 111 Quarterly Withholding Return

## Skill: Convert payroll and supplier-withholding data into the AEAT Modelo 111 dataset

**Region:** Spain (España)
**Category:** Tax — Modelo 111 (retenciones e ingresos a cuenta, IRPF), AEAT Sede Electrónica
**Does:** Takes the quarter's payroll and professional-fee withholding data and produces the **Modelo 111** casilla-level dataset — perceptores, percepciones, and retenciones per income block — plus the fixed-width presentation record per the AEAT diseño de registro, ready to file at the Sede Electrónica.
**Schema version:** Modelo 111 (current AEAT diseño de registro / form; boxes stable, layout republished with model orders)

> The 111 is the **quarterly cash leg** of Spanish withholding: what was withheld from wages and professional invoices in the quarter and must be paid by the 20th of the following month. Its four quarters must later reconcile line-for-line with the annual **Modelo 190** (see `build-modelo-190.md`) — build both from the same ledger. Amounts are self-assessed: recompute every total from the per-perceptor detail; validate the file with the AEAT form/validator before filing.

---

## When this applies

- Every Spanish employer or business that withheld IRPF during the quarter on: employee wages (**rendimientos del trabajo**), invoices from professionals (**actividades económicas**, typically 15%/7%), prizes, or imputed income — filed **quarterly** (large companies file the monthly Modelo 111 variant).
- Deadline: days 1–20 of April, July, October, January; direct debit windows close earlier.

---

## Conversion procedure

1. **Read the source.** Accept payroll quarter exports and supplier-invoice withholding ledgers (CSV/JSON), or pasted totals with per-person detail.
2. **Extract the declarant:** NIF, razón social/name, ejercicio (year), período (`1T`–`4T`), and contact data.
3. **Extract per block:** for each income block the **number of perceptores**, total **percepciones** (gross), and total **retenciones**:
   - work income in money and in kind,
   - professional/economic-activity income in money and in kind,
   - prizes and other blocks if present.
   Count each person once per block; a person may appear in several blocks.
4. **Normalize:** NIFs uppercase without separators; amounts 2-decimal euro; the period to `1T`/`2T`/`3T`/`4T`.
5. **Compute** the casillas (see the map): block totals from the per-person ledger — never from a pre-summed report alone; **total liquidación** = Σ retenciones of all blocks; subtract prior negative results of the same year only where the rules allow (complementaria logic differs — ask if the user mentions an amended return).
6. **Emit the dataset** and the fixed-width record per *Document structure*.
7. **Validate** with the checklist; the user files at the Sede (form or file upload) and pays or direct-debits casilla 30.

---

## Source → Modelo 111 casilla map

| From the source | → Casilla |
|---|---|
| Employees with wage withholding (count) | `01` (perceptores — trabajo, dinerarios) |
| Gross wages paid | `02` (percepciones) |
| IRPF withheld on wages | `03` (retenciones) |
| Benefits in kind: perceptores / value / ingresos a cuenta | `04` / `05` / `06` |
| Professionals (count) | `07` (perceptores — actividades económicas) |
| Professional fees gross | `08` |
| Withholding on professional fees | `09` |
| Activities in kind | `10`–`12` |
| Prizes (money / kind) | `13`–`18` |
| Imputed income blocks | `19`–`27` per the form |
| Sum of withholdings (total liquidación) | `28` (= 03+06+09+12+…) |
| Results already paid for the period (complementaria) | `29` |
| **Result to pay** | `30` (= 28 − 29) |

---

## Worked example (end-to-end)

### Input — quarter ledger (pasted)

```
Declarante: Ejemplo Consulting SL, NIF B12345674 — Ejercicio 2026, 2T

Nóminas abril–junio: 14 empleados
  Sueldos brutos: 182.400,00 €   IRPF retenido: 27.360,00 €
Retribución en especie (seguro salud, 3 empleados):
  Valor: 1.800,00 €   Ingreso a cuenta: 270,00 €
Facturas profesionales (4 profesionales, 15%):
  Honorarios: 22.000,00 €   Retención: 3.300,00 €
```

### After extraction + normalization (intermediate)

```json
{
  "declarant": {"nif": "B12345674", "name": "Ejemplo Consulting SL"},
  "ejercicio": 2026,
  "periodo": "2T",
  "trabajo": {
    "dinerarios": {"perceptores": 14, "percepciones": 182400.00, "retenciones": 27360.00},
    "especie": {"perceptores": 3, "percepciones": 1800.00, "ingresosACuenta": 270.00}
  },
  "actividades": {
    "dinerarios": {"perceptores": 4, "percepciones": 22000.00, "retenciones": 3300.00}
  },
  "casillas": {"01": 14, "02": 182400.00, "03": 27360.00,
               "04": 3, "05": 1800.00, "06": 270.00,
               "07": 4, "08": 22000.00, "09": 3300.00,
               "28": 30930.00, "29": 0.00, "30": 30930.00}
}
```

### Output — Modelo 111 presentation (casilla layout; fixed-width render per the AEAT diseño)

```
MODELO 111 — Ejercicio 2026 — Período 2T
Declarante: B12345674 EJEMPLO CONSULTING SL

I. Rendimientos del trabajo
   Dinerarios:   [01] 14        [02] 182.400,00   [03] 27.360,00
   En especie:   [04] 3         [05] 1.800,00     [06] 270,00
II. Actividades económicas
   Dinerarios:   [07] 4         [08] 22.000,00    [09] 3.300,00
...
Total liquidación
   [28] 30.930,00   [29] 0,00   [30] a ingresar: 30.930,00
```

Recomputation shown: casilla 28 = 27.360,00 + 270,00 + 3.300,00 = **30.930,00** — derived from the block totals, which were themselves summed from the per-person ledger, not copied from the payroll report's cover page. The electronic file uses the AEAT fixed-position record (constant `111`, ejercicio, período, NIF, then the casillas as unsigned cent amounts) — generate it from these casillas per the current diseño de registro.

---

## Document structure

```
Modelo 111
├── Identificación     (NIF, name, ejercicio, período)
├── I   Rendimientos del trabajo        (dinerarios 01–03, especie 04–06)
├── II  Actividades económicas          (dinerarios 07–09, especie 10–12)
├── III Premios                         (13–18)
├── IV  Ganancias de aprovechamientos forestales / V cesión derechos imagen
├── Liquidación        (28 total, 29 complementaria, 30 resultado)
└── Complementaria / negativa markers + IBAN (pago/domiciliación)
```

---

## Code tables

### Períodos: `1T` `2T` `3T` `4T` (monthly filers: `01`–`12`)

### Current headline withholding rates (verify at filing time)

| Income | Rate |
|---|---|
| Professionals — general | 15% |
| Professionals — first 3 years | 7% |
| Wages | Per-employee IRPF algorithm (from payroll) |
| Prizes | 19% |

---

## Calculation rules

- **Block totals** = Σ per-person amounts in the quarter's ledger; perceptores = distinct persons per block.
- **Casilla 28** = 03 + 06 + 09 + 12 + 15 + 18 + … (all retenciones/ingresos a cuenta casillas).
- **Casilla 30** = 28 − 29; negative is only possible on a complementaria — an ordinary return with nothing withheld files as **negativa** with zeros, not negative amounts.
- Professional withholding sanity check: retención ≈ percepción × 15% (or 7%) per person; flag deviations (they usually mean a mixed-rate block).
- The quarter's per-person detail must be retained: the annual 190's per-perceptor records must sum to these same casillas, quarter by quarter.

---

## Validation checklist

- [ ] Period and ejercicio correct; complementaria flag asked about, not assumed
- [ ] Perceptores counted as distinct persons per block; one person may appear in several blocks
- [ ] Block totals recomputed from the per-person ledger; deviations from source reports flagged
- [ ] Casilla 28 = sum of all withholding casillas; casilla 30 = 28 − 29
- [ ] Professional retenciones consistent with 15%/7% per person
- [ ] NIF formats valid; amounts 2-decimal euro
- [ ] Same ledger stored for the Modelo 190 annual reconciliation
- [ ] Filed at the AEAT Sede by the 20th of the month after the quarter (direct-debit window earlier)

---

*Last updated: 2026-09-27 — verify casilla numbering, withholding rates, and the diseño de registro against the current AEAT model order.*
