# Build the Modelo 190 Annual Withholding Summary

## Skill: Convert the year's per-perceptor withholding ledger into the AEAT Modelo 190 file

**Region:** Spain (España)
**Category:** Tax — Modelo 190 (resumen anual de retenciones IRPF), AEAT Sede Electrónica, diseño de registro (BOE)
**Does:** Takes the year's per-person payroll and professional-withholding detail and produces the **Modelo 190** file — a type-1 declarant record plus one type-2 record per perceptor with clave/subclave, percepciones and retenciones — as the fixed-width upload the AEAT Sede accepts, reconciled to the four Modelo 111 quarters.
**Schema version:** Modelo 190 diseño de registro (positional records; republished with the annual model order)

> The 190 is the **annual, per-person mirror** of the quarterly 111s: same ledger, different grain. The AEAT cross-checks it against the 111 casillas and against each perceptor's pre-filled IRPF return, so the two invariants below (clave totals ↔ 111 quarters; per-person data ↔ payroll certificates) are the whole job. The record layout is positional (BOE-published field designs); this skill fixes the field content — generate byte positions from the current diseño and validate with the AEAT checker before upload. Deadline: **1–31 January** for the previous year.

---

## When this applies

- Every filer of Modelo 111 during the year must file one Modelo 190 summarising **all perceptores**: employees (clave A), pensions (B), unemployment, professional fees (G), prizes, and the other claves of the model.
- Filed once per year in January; corrections go via substitute/complementary declarations keyed by the original's número identificativo.

---

## Conversion procedure

1. **Read the source.** The same ledger the 111s were built from: per person and per payment type — NIF, name, province, clave/subclave, yearly gross, withholding, and for employees the family/personal situation data payroll used.
2. **Extract the declarant (type-1 record):** NIF, name, ejercicio, contact phone/person, **número identificativo** (13 digits starting `190`), and the summary totals (number of perceptores, total percepciones, total retenciones).
3. **Extract each perceptor (type-2 records):** NIF (and representative's NIF for minors), full name uppercase, province code, **clave + subclave**, percepciones dinerarias and retenciones, en-especie valuations and ingresos a cuenta, plus the employee-only blocks (contract type, family situation, deductible Social Security, etc.) for clave A.
4. **Normalize:** names `SURNAME1 SURNAME2, NAME` uppercase without accents per the layout; NIF 9 chars; amounts in **cents, unsigned, zero-padded** with separate sign markers where the design provides them; province codes 2-digit.
5. **Aggregate per person:** one record per (perceptor × clave × subclave) with the year's totals — merge the four quarters; a professional paid in Q1 and Q3 yields one record.
6. **Reconcile (the core step):** per clave, Σ retenciones must equal the corresponding 111 casillas summed over the four quarters (clave A/B/C ↔ casilla 03; clave G/H ↔ casilla 09; especie ↔ 06/12). **Flag any difference — do not force it.**
7. **Emit the file** per *Document structure* (type-1 + type-2 fixed-width records) and validate with the AEAT informativas checker.

---

## Source → Modelo 190 field map

| From the source | → 190 field (record type 2) |
|---|---|
| Perceptor NIF | NIF del perceptor |
| Full name | Apellidos y nombre (uppercase) |
| Province of work/residence | Código provincia |
| Payment type | **Clave** (A, B, G, …) + **Subclave** |
| Yearly gross (money) | Percepciones dinerarias |
| Yearly IRPF withheld | Retenciones practicadas |
| Benefits in kind value | Percepciones en especie (valoración) |
| Ingresos a cuenta made / repercutidos | Dedicated fields |
| Prior-year arrears (atrasos) | Ejercicio devengo + atrasos fields |
| Employee data (clave A): contract type, family situation, NIF cónyuge, descendants | Datos adicionales block |
| Deductible Social Security (employee share) | Gastos deducibles field |

Type-1 record carries declarant identification and the file-level totals (perceptores count, Σ percepciones, Σ retenciones).

---

## Worked example (end-to-end)

### Input — annual ledger (CSV)

```csv
nif,name,prov,clave,subclave,gross_eur,ret_eur,ss_eur,contract
12345678Z,"GARCIA LOPEZ, MARIA",28,A,01,42000.00,8820.00,2667.00,1
87654321X,"PEREZ RUIZ, JUAN",28,A,01,31200.00,5304.00,1981.20,1
11223344B,"SANZ MOTA, CARLA",08,G,01,22000.00,3300.00,,
```

### After extraction + normalization (intermediate)

```json
{
  "declarant": {"nif": "B12345674", "name": "EJEMPLO CONSULTING SL",
                "ejercicio": 2026, "numeroIdentificativo": "1900000000001"},
  "perceptores": [
    {"nif": "12345678Z", "name": "GARCIA LOPEZ, MARIA", "prov": "28",
     "clave": "A", "subclave": "01", "dinerarias": 42000.00, "retenciones": 8820.00,
     "gastosDeducibles": 2667.00, "contrato": "1"},
    {"nif": "87654321X", "name": "PEREZ RUIZ, JUAN", "prov": "28",
     "clave": "A", "subclave": "01", "dinerarias": 31200.00, "retenciones": 5304.00,
     "gastosDeducibles": 1981.20, "contrato": "1"},
    {"nif": "11223344B", "name": "SANZ MOTA, CARLA", "prov": "08",
     "clave": "G", "subclave": "01", "dinerarias": 22000.00, "retenciones": 3300.00}
  ],
  "totals": {"perceptores": 3, "percepciones": 95200.00, "retenciones": 17424.00},
  "reconciliation111": {
    "claveA_vs_casilla03_4q": {"m190": 14124.00, "m111": 14124.00, "ok": true},
    "claveG_vs_casilla09_4q": {"m190": 3300.00, "m111": 3300.00, "ok": true}
  }
}
```

### Output — Modelo 190 file (schematic of the positional records)

```
Tipo 1: 1 | 190 | 2026 | B12345674 | EJEMPLO CONSULTING SL | nº id 1900000000001
        perceptores 0000003 | percepciones 000000009520000 | retenciones 000000001742400

Tipo 2: 2 | 190 | 2026 | B12345674 | 12345678Z | 28 | A 01
        dinerarias 000000004200000 | retenciones 000000000882000
        gastos deducibles 000000000266700 | contrato 1
Tipo 2: 2 | 190 | 2026 | B12345674 | 87654321X | 28 | A 01
        dinerarias 000000003120000 | retenciones 000000000530400
        gastos deducibles 000000000198120 | contrato 1
Tipo 2: 2 | 190 | 2026 | B12345674 | 11223344B | 08 | G 01
        dinerarias 000000002200000 | retenciones 000000000330000
```

Amounts are rendered as unsigned cents zero-padded to the field width (e.g. `42.000,00 €` → `000000004200000`); the `|` separators are illustrative — the real file is contiguous fixed positions per the current BOE diseño. Reconciliation shown in the intermediate: clave A retenciones (8.820,00 + 5.304,00 = 14.124,00) equal the year's four 111 casilla-03 values; clave G (3.300,00) equals the casilla-09 total.

---

## Document structure

```
modelo190.txt
├── Registro tipo 1   (declarante — one record)
│   ├── modelo 190, ejercicio, NIF, denominación
│   ├── número identificativo (190 + 10 digits) / substitute-complementary flags
│   └── totals: nº perceptores, Σ percepciones, Σ retenciones
└── Registro tipo 2   (one per perceptor × clave × subclave)
    ├── NIF perceptor (+ NIF representante), apellidos y nombre, provincia
    ├── clave / subclave
    ├── percepciones dinerarias + retenciones
    ├── percepciones en especie + ingresos a cuenta
    ├── ejercicio devengo (atrasos), ceuta/melilla marker
    └── datos adicionales (clave A/B: contrato, situación familiar, gastos deducibles…)
```

---

## Code tables

### Claves (headline)

| Clave | Meaning |
|---|---|
| `A` | Employees (rendimientos del trabajo — cuenta ajena) |
| `B` | Pensions and passive income |
| `C` | Unemployment benefits |
| `E` | Directors' remuneration |
| `F` | Courses, conferences, IP where recipient is the author |
| `G` | Professional activities |
| `H` | Agricultural/forestry/livestock activities and objective-estimation businesses |
| `I` | Imputed income |
| `K` | Prizes |
| `L` | Exempt income and diets (per subclave) |

Subclaves refine each clave (e.g. G 01 general 15%, G 02 reduced 7%, G 03 objective) — take the exact list from the current order.

### Province codes: 2-digit INE codes (`28` Madrid, `08` Barcelona, …)

---

## Calculation rules

- **One type-2 record** per perceptor × clave × subclave, merging the year's quarters; atrasos of earlier years go in separate records with the ejercicio-devengo field set.
- **Type-1 totals** = recomputed Σ over type-2 records (count, percepciones = dinerarias + especie, retenciones = retenciones + ingresos a cuenta).
- **111 tie-outs per clave** (recompute, never assume): clave A+B+C dinerarias/retenciones ↔ 111 casillas 02/03 summed over 4 quarters; clave G/H ↔ 08/09; especie ↔ 05/06 and 11/12.
- Amounts to cents; truncation vs rounding follows the design (round half up at the euro-cent level, then strip separators).
- NIF checksum-pattern check on every perceptor (letter matches the number); ask for corrections rather than filing invalid NIFs.

---

## Validation checklist

- [ ] Every perceptor from the year's ledger present exactly once per clave/subclave (atrasos separated)
- [ ] Clave/subclave assigned from the current table; employee additional-data block complete for clave A
- [ ] Type-1 totals recomputed from the type-2 set
- [ ] Per-clave totals reconcile to the four Modelo 111 returns — differences flagged with the offending quarter
- [ ] NIFs valid; names uppercase in the layout's format; province codes valid
- [ ] Amount fields unsigned cents at the design's widths; substitute/complementary flags only when the user confirmed
- [ ] File passes the AEAT informativas validator; filed 1–31 January

---

*Last updated: 2026-09-27 — verify claves/subclaves, field positions, and the January window against the current AEAT Modelo 190 order and diseño de registro.*
