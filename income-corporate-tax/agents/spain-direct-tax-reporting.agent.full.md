# Agent: Spain Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Spain: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Spain  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 5  
**Agent ID:** `98833621-fede-5c81-afbe-128ac2b900bf`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Spain Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build the Modelo 111 Quarterly Withholding Return; Build the Modelo 190 Annual Withholding Summary; Build the Modelo 200 Corporate Tax Return; Build a Spain Personal Tax-Optimization Plan (JSON); Build Cuentas Anuales XBRL (Registro Mercantil).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build the Modelo 111 Quarterly Withholding Return

**Type:** Skill  
**Region:** spain  
**Skill ID:** `d3ff0f71-7bec-48c0-8a5a-3b37667ed55b`

Convert quarterly payroll and professional-fee withholding into the AEAT Modelo 111 casilla dataset — trabajo and actividades blocks recomputed from the per-person ledger

**Full skill instructions — Build the Modelo 111 Quarterly Withholding Return:**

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
5. **Compute** the casillas (see the map): block totals from the per-person ledger — never from a pre-summed report alone; **total liquidación** = Σ retenciones of all blocks; deduct the result of the earlier return for the same period (casilla `29`) only on a complementaria — ask if the user mentions an amended return.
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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the Modelo 190 Annual Withholding Summary

**Type:** Skill  
**Region:** spain  
**Skill ID:** `764b0d28-e1ab-421c-b6af-606fa7dbd475`

Convert the year's per-perceptor withholding ledger into the AEAT Modelo 190 fixed-width file — clave/subclave records reconciled to the four Modelo 111 quarters

**Full skill instructions — Build the Modelo 190 Annual Withholding Summary:**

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

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the Modelo 200 Corporate Tax Return

**Type:** Skill  
**Region:** spain  
**Skill ID:** `e944e230-5987-44b3-8ded-39a025ec1760`

Convert annual accounts and tax adjustments into the AEAT Modelo 200 (Impuesto sobre Sociedades) return dataset — resultado contable to base imponible bridge, ajustes extracontables, tipo de gravamen, deducciones, retenciones y pagos fraccionados

**Full skill instructions — Build the Modelo 200 Corporate Tax Return:**

# Build the Modelo 200 Corporate Tax Return

## Skill: Convert annual accounts into the Modelo 200 casillas dataset (JSON)

**Region:** Spain (España)
**Category:** Corporate tax — Impuesto sobre Sociedades (Modelo 200, declaración del IS)
**Does:** Takes a company's annual accounts (resultado contable) and tax adjustments and produces a **strictly-valid JSON object of the key Modelo 200 casillas (box numbers)** — the resultado contable → base imponible bridge (ajustes extracontables, compensación de BINs), tipo de gravamen, cuota íntegra, deducciones y bonificaciones, retenciones y pagos fraccionados, and the líquido a ingresar / a devolver — ready to key into the AEAT Sociedades form.
**Standard:** AEAT Modelo 200 — Impuesto sobre Sociedades (Orden HFP vigente; declaración del IS / pago de la cuota)

> This skill produces the **box-by-box dataset** for the Modelo 200, not the signed AEAT presentation. The AI builds the resultado-contable-to-base-imponible bridge and computes the cuota; the taxpayer must validate every ajuste against the cuentas anuales and tax law, confirm the BINs available, and submit through the AEAT Sociedades web service. Casilla numbering and the tipo de gravamen change between exercises — verify against the current year's Modelo 200 before filing.

---

## When this applies

- Any entity subject to **Impuesto sobre Sociedades** (sociedades mercantiles, certain entities) files the Modelo 200 annual return after closing its cuentas anuales.
- **Deadline:** within **25 calendar days following the 6 months after the end of the tax period** — for a calendar-year company (período impositivo ending 31 December) that is **1–25 July** of the following year.
- The return bridges the **resultado contable** (accounting profit, casilla 500) to the **base imponible** (casilla 552) via ajustes extracontables (permanentes y temporarios) and the compensación de bases imponibles negativas (BINs), applies the tipo de gravamen, and nets retenciones y pagos fraccionados to a líquido a ingresar o a devolver.
- Excluded: the pagos fraccionados themselves (those are **Modelo 202**), entities in régimen de consolidación fiscal at group level (Modelo 220), and non-resident income tax (Modelo 210/206).

---

## Conversion procedure

1. **Read the source.** Accept the cuentas anuales (balance + pérdidas y ganancias), a trial balance, or pasted figures: the resultado contable antes de impuestos / después de impuestos, the gasto por impuesto, the list of ajustes extracontables, BINs pending, deducciones, retenciones, and pagos fraccionados.
2. **Extract fields.** Capture the resultado de la cuenta de pérdidas y ganancias (casilla 500), every ajuste (aumento / disminución, permanente / temporario) with its amount, the BINs available and the year they arose, the tipo de gravamen, deducciones y bonificaciones, retenciones e ingresos a cuenta, and pagos fraccionados (Modelo 202). If an ajuste or BIN is ambiguous, **ask** — do not invent.
3. **Normalize.** Amounts in EUR, dot decimal, 2 decimals, no thousands separator. NIF uppercased; ejercicio as `yyyy`.
4. **Bridge resultado → base imponible.** Start from casilla 500; add aumentos and subtract disminuciones (casillas of ajustes) and any reserva de capitalización (casilla 1032) to reach the base imponible antes de compensación (casilla 551), then subtract BINs (casilla 547) to reach the base imponible (casilla 552). Recompute — never copy a printed base.
5. **Compute the cuota.** Apply the tipo de gravamen (casilla 558) to get cuota íntegra (casilla 562); subtract deducciones por doble imposición and bonificaciones (cuota íntegra ajustada, casilla 582); subtract deducciones para incentivar (casilla 588…) to cuota líquida (casilla 592); subtract retenciones (casilla 595) and pagos fraccionados (casilla 599) to the cuota diferencial (casilla 611), then add any incrementos to reach the líquido a ingresar/devolver (casilla 621).
6. **Emit the JSON** keyed by casilla (see output structure and worked example) and **validate** against the checklist, reconciling casilla 500 with the cuenta de pérdidas y ganancias of the cuentas anuales.

---

## Source → Modelo 200 casilla map

| From the source | → Casilla (box) |
|---|---|
| Identification: NIF, name, ejercicio | header (`nif`, `razonSocial`, `ejercicio`) |
| Resultado de la cuenta de pérdidas y ganancias | `500` |
| Impuesto sobre Sociedades (gasto contable) — aumento | `301` (aumentos) |
| Ajuste por IS — disminución | `302` (disminuciones) |
| Ajustes por diferencias permanentes — aumentos | `303`, `305` … |
| Ajustes por diferencias permanentes — disminuciones | `304`, `306` … |
| Ajustes por diferencias temporarias (origen) — aumento | `307` |
| Ajustes por diferencias temporarias (reversión) — disminución | `308` |
| Total aumentos al resultado contable | `417` (suma de aumentos) |
| Total disminuciones al resultado contable | `418` (suma de disminuciones) |
| Base imponible antes de aplicación de la reserva de capitalización | `550` |
| Reserva de capitalización (reducción) | `1032` |
| Base imponible antes de compensación de BINs | `551` |
| Compensación de bases imponibles negativas de períodos anteriores | `547` |
| **Base imponible** | `552` |
| Tipo de gravamen (%) | `558` |
| **Cuota íntegra** | `562` |
| Deducciones por doble imposición | `570`/`571` … |
| Bonificaciones | `567` … |
| Cuota íntegra ajustada positiva | `582` |
| Deducciones para incentivar determinadas actividades | `588` |
| **Cuota líquida positiva** | `592` |
| Retenciones e ingresos a cuenta | `595` |
| Pagos fraccionados (Modelo 202) | `599` |
| **Cuota diferencial** | `611` |
| Incremento por pérdida de beneficios fiscales / intereses de demora | `612`/`613` |
| **Líquido a ingresar o a devolver** | `621` |

Boxes with no data are omitted. The casilla numbers follow the current official Modelo 200; several have shifted across recent exercises — confirm the active layout.

---

## Output structure

```
Modelo200 (JSON object)
├── modelo                          ("200")
├── identificacion                  (nif, razonSocial, ejercicio, periodoImpositivo)
├── resultadoContable
│   └── casilla500                  (resultado de pérdidas y ganancias)
├── ajustesExtracontables
│   ├── aumentos                    (casilla301/303/305/307…)  → total casilla417
│   ├── disminuciones               (casilla302/304/306/308…)  → total casilla418
│   └── reservaCapitalizacion       (casilla1032)
├── baseImponible
│   ├── casilla551                  (base antes de compensación)
│   ├── casilla547                  (compensación de BINs)
│   └── casilla552                  (base imponible)
├── liquidacion
│   ├── casilla558                  (tipo de gravamen)
│   ├── casilla562                  (cuota íntegra)
│   ├── casilla567 / 570 / 588…     (deducciones y bonificaciones)
│   ├── casilla592                  (cuota líquida)
│   ├── casilla595                  (retenciones)
│   ├── casilla599                  (pagos fraccionados)
│   ├── casilla611                  (cuota diferencial)
│   ├── casilla621                  (líquido a ingresar / a devolver)
│   └── tipoResultado               ("a ingresar" / "a devolver" / "cuota cero")
└── reconciliacionCuentasAnuales    (resultadoPyG, nota)
```

Mandatory: `identificacion`, `casilla500`, `casilla552`, `casilla558`, `casilla562`, `casilla592`, and `casilla621`.

---

## Code tables

### Tipo de gravamen (casilla 558)

| Tipo | Aplica a |
|---|---|
| `25` | Tipo general |
| `23` | Entidades de reducida dimensión con cifra de negocios < €1.000.000 (reducido) |
| `15` | Entidades de nueva creación (primer período con base positiva y el siguiente) |
| `20` | Cooperativas fiscalmente protegidas (resultado cooperativo) |
| `30` | Entidades de crédito y de hidrocarburos |
| `10` | Entidades sin fines lucrativos (Ley 49/2002) |
| `1` | Determinadas instituciones de inversión colectiva |
| `0` | SOCIMI en régimen fiscal especial (Ley 11/2009) |

### Tipo de ajuste extracontable

| Tipo | Efecto sobre el resultado |
|---|---|
| Permanente — aumento | Suma a la base, sin reversión futura (p.ej. multas, gastos no deducibles) |
| Permanente — disminución | Resta de la base, sin reversión (p.ej. dividendos exentos art. 21) |
| Temporario — aumento (origen) | Suma ahora, revierte (resta) en ejercicios futuros (p.ej. amortización contable > fiscal) |
| Temporario — disminución (reversión) | Resta ahora por reversión de un ajuste temporario previo |

### Resultado de la liquidación

| Valor | Casilla 621 | Significado |
|---|---|---|
| `a ingresar` | > 0 | Cuota a pagar a la AEAT |
| `a devolver` | < 0 | Devolución solicitada (exceso de retenciones / pagos fraccionados) |
| `cuota cero` | = 0 | Sin cuota diferencial |

---

## Calculation rules

- **Total aumentos (417)** = Σ de todos los ajustes que aumentan el resultado (301, 303, 305, 307…).
- **Total disminuciones (418)** = Σ de todos los ajustes que disminuyen el resultado (302, 304, 306, 308…).
- **Base imponible antes de compensación (551)** = `500` + `417` − `418` − reserva de capitalización (`1032`).
- **Base imponible (552)** = `551` − BINs compensadas (`547`). La compensación está limitada (regla general: 70 % de la base previa, con mínimo de €1.000.000 compensable en todo caso).
- **Cuota íntegra (562)** = `552` × tipo de gravamen (`558`) ÷ 100, 2 decimales. Si la base es negativa, cuota íntegra = 0 y la base negativa genera una BIN a compensar en el futuro.
- **Cuota líquida positiva (592)** = `562` − deducciones por doble imposición − bonificaciones − deducciones para incentivar actividades, sin que resulte negativa.
- **Cuota diferencial (611)** = `592` − retenciones e ingresos a cuenta (`595`) − pagos fraccionados (`599`).
- **Líquido a ingresar/devolver (621)** = `611` + incrementos (pérdida de beneficios fiscales, intereses de demora) − deducciones por reinversión, etc.
- **Reconciliation:** casilla `500` debe coincidir con el resultado de la cuenta de pérdidas y ganancias de las cuentas anuales depositadas. Flag any divergence. Recompute every total; never copy a printed cuota.
- Amounts in EUR, dot decimal, 2dp, no thousands separator.

---

## Worked example (end-to-end)

### Input — FY2025 corporate tax (pasted)

```
Sociedad: Tecnología Norte SL   NIF: B12345674
Período impositivo: 01/01/2025 – 31/12/2025 (ejercicio 2025, presentado 2026)
Entidad de reducida dimensión.

De las cuentas anuales:
  Resultado contable después de impuestos: 150.000,00 €
  Gasto por Impuesto sobre Sociedades contabilizado: 50.000,00 €

Ajustes fiscales:
  - Multa administrativa no deducible: +3.000,00 € (permanente, aumento)
  - Dividendos exentos art. 21 LIS: −20.000,00 € (permanente, disminución)
Compensación de BIN de 2022: 10.000,00 €
Tipo de gravamen: 25 % (general)
Retenciones soportadas: 4.000,00 €
Pagos fraccionados (Modelo 202): 18.000,00 €
```

### After extraction + normalization (intermediate)

```
casilla 500 (resultado de la cuenta de pérdidas y ganancias, DESPUÉS de impuestos) = 150000.00
  (resultado antes de impuestos = 150000.00 + 50000.00 = 200000.00; el gasto por IS se reincorpora con el ajuste 301)
Aumentos: IS contabilizado (301) = 50000.00 ; multa no deducible (303) = 3000.00
  → total aumentos (417) = 53000.00
Disminuciones: dividendos exentos (304) = 20000.00 → total disminuciones (418) = 20000.00
base antes compensación (551) = 150000.00 + 53000.00 − 20000.00 = 183000.00
  (comprobación desde el resultado antes de impuestos: 200000.00 + 3000.00 − 20000.00 = 183000.00)
compensación BIN (547) = 10000.00
base imponible (552) = 183000.00 − 10000.00 = 173000.00
cuota íntegra (562) = 173000.00 × 25 % = 43250.00
cuota líquida (592) = 43250.00 (sin otras deducciones)
cuota diferencial (611) = 43250.00 − 4000.00 (595) − 18000.00 (599) = 21250.00
líquido a ingresar (621) = 21250.00  → a ingresar
```

### Output — Modelo 200 casillas (JSON)

```json
{
  "modelo": "200",
  "identificacion": {
    "nif": "B12345674",
    "razonSocial": "Tecnología Norte SL",
    "ejercicio": "2025",
    "periodoImpositivo": { "inicio": "2025-01-01", "fin": "2025-12-31" }
  },
  "resultadoContable": {
    "casilla500": 150000.00
  },
  "ajustesExtracontables": {
    "aumentos": {
      "casilla301": 50000.00,
      "casilla303": 3000.00,
      "casilla417": 53000.00
    },
    "disminuciones": {
      "casilla304": 20000.00,
      "casilla418": 20000.00
    },
    "reservaCapitalizacion": { "casilla1032": 0.00 }
  },
  "baseImponible": {
    "casilla551": 183000.00,
    "casilla547": 10000.00,
    "casilla552": 173000.00
  },
  "liquidacion": {
    "casilla558": 25,
    "casilla562": 43250.00,
    "casilla592": 43250.00,
    "casilla595": 4000.00,
    "casilla599": 18000.00,
    "casilla611": 21250.00,
    "casilla621": 21250.00,
    "tipoResultado": "a ingresar"
  },
  "reconciliacionCuentasAnuales": {
    "resultadoPyG": 150000.00,
    "nota": "Casilla 500 debe coincidir con el resultado de la cuenta de pérdidas y ganancias de las cuentas anuales depositadas en el Registro Mercantil."
  }
}
```

Normalisations shown: amounts `150.000,00 €` → `150000.00` (dot decimal, 2dp); rate `25 %` → tipo `25`; the IS contabilizado reincorporated as a permanent aumento (casilla 301, 50000.00) and the multa as 303; dividendos exentos as disminución 304; base antes compensación recomputed `500 + 417 − 418 = 183000.00`, base imponible `551 − 547 = 173000.00`; cuota íntegra `173000.00 × 25 % = 43250.00`; cuota diferencial `43250.00 − 4000.00 − 18000.00 = 21250.00` → a ingresar. Casilla 500 reconciles with the cuenta de pérdidas y ganancias of the cuentas anuales.

---

## Validation checklist

- [ ] All figures and ajustes extracted; AI asked about anything missing or ambiguous (no invented ajustes, BINs, or NIF)
- [ ] Casilla `500` reconciles with the resultado de la cuenta de pérdidas y ganancias of the cuentas anuales
- [ ] Each ajuste classified correctly (permanente / temporario, aumento / disminución) and routed to its casilla
- [ ] Total aumentos (`417`) and disminuciones (`418`) recomputed from the individual ajustes
- [ ] Base antes de compensación (`551`) = `500` + `417` − `418` − reserva de capitalización; recomputed
- [ ] BIN compensation (`547`) within the legal límite (70 % of prior base, €1.000.000 floor); base imponible (`552`) recomputed
- [ ] Tipo de gravamen (`558`) correct for the entity type; cuota íntegra (`562`) = `552` × tipo
- [ ] Deducciones y bonificaciones applied without making cuota líquida (`592`) negative
- [ ] Cuota diferencial (`611`) nets retenciones (`595`) and pagos fraccionados (`599`); líquido (`621`) recomputed
- [ ] `tipoResultado` consistent with sign of `621` (a ingresar / a devolver / cuota cero)
- [ ] Amounts in EUR, dot decimal, 2dp, no thousands separator; JSON strictly valid
- [ ] Filed within 25 days after the 6 months following período-impositivo end (1–25 July for calendar-year companies)

---

*Last updated: 2026-09-27 — verify the current Modelo 200 casilla layout, tipo de gravamen, BIN compensation limits, and filing deadline against the AEAT Impuesto sobre Sociedades specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build a Spain Personal Tax-Optimization Plan (JSON)

**Type:** Skill  
**Region:** spain  
**Skill ID:** `ef113ca3-ef60-4441-bd86-0ae8ff0bae0b`

Convert a Spanish taxpayer’s income and asset profile into a prioritized tax-optimization plan (JSON) — legal levers (pension plans, Beckham regime, donations, reinvestment) with Ley 35/2006 basis, estimated saving and deadline.

**Full skill instructions — Build a Spain Personal Tax-Optimization Plan (JSON):**

# Build a Spain Personal Tax-Optimization Plan (JSON)

## Skill: Convert a Spanish taxpayer's income & asset profile into a prioritized, legally-grounded tax-optimization plan

**Region:** Spain
**Category:** Tax optimization / planning (IRPF, comunidades autónomas)
**Does:** Takes a taxpayer's income, household and assets and produces a ranked JSON plan of legal optimisation levers — each with its statutory basis (Ley 35/2006 del IRPF), an estimated saving, an eligibility test, the action and the deadline.
**Schema version:** plan/1.0

> Decision-support, not *asesoramiento fiscal*. IRPF is part **state, part autonomous-community** (*tramo autonómico*), and limits change with each *Ley de Presupuestos* — every figure is a template the AI must re-confirm for the current year **and** the taxpayer's *comunidad autónoma*. Never invent a limit or rate; ask for missing inputs. Stay lawful (no *conflicto en la aplicación de la norma*, LGT art. 15).

---

## Input data required

| Input | Why it matters |
|---|---|
| Residence **comunidad autónoma**, *unidad familiar*, dependants | Many deductions are autonomic; sets joint vs separate filing |
| Income type (*trabajo*, *autónomo*, *capital*, *actividades económicas*) and amount | Drives the bracket and levers |
| Pension-plan / employment-plan contributions YTD | *Reducción* ceilings (individual vs employment) |
| Habitual-residence and any pre-2013 mortgage | Legacy housing deduction |
| Inbound-worker status | *Régimen de impatriados* (Beckham law) |
| Donations, autonomic-specific spend YTD | State + autonomic deductions |
| Capital gains and reinvestment plans (vivienda, >65) | Exemptions |
| Goal & horizon | Ranks levers |

**Missing required fields:** stop and ask — especially the **comunidad autónoma**.

---

## Optimization levers (re-confirm every figure for the current year)

| Lever | Statutory basis | Indicative benefit | Key eligibility / cap (verify) |
|---|---|---|---|
| `plan_pensiones` — individual pension plan | Ley 35/2006 art. 51-52 | Reduces the *base imponible general* | Low individual cap (≈€1,500/yr) |
| `plan_empleo` — employment pension plan | Ley 35/2006 art. 52; DA16 | Larger combined cap via employer plan | Up to ≈€8,500 employer-linked, on top of the individual cap |
| `beckham` — inbound-worker regime | Ley 35/2006 art. 93 | 24% flat to €600k (47% above); foreign income largely excluded | New residency for work; 6-month application window |
| `vivienda_legacy` — habitual-residence deduction | Ley 35/2006 DT18 | 15% on capped base | Mortgage **before 1 Jan 2013** |
| `donativos` — donations | Ley 49/2002 art. 19 | 80% on the first €250, 40% above (higher with recurrence) | Eligible entities; documented |
| `reinversion_vivienda` — main-home reinvestment | Ley 35/2006 art. 38 | Gain exempt if reinvested | Reinvest within 2 years |
| `exencion_65` — over-65 reinvestment into annuity | Ley 35/2006 art. 38.3 | Gain exempt | Age 65+; annuity within 6 months; cap |
| `deduccion_autonomica` — community deductions | autonomic IRPF law | Varies by community (rent, birth, education...) | Community-specific conditions |

---

## Conversion procedure

1. **Read the source** — accept JSON/CSV/questionnaire/text. Parse community, family, income type & amount, contributions, housing, inbound status, goals.
2. **Fix the autonomic context** — confirm the *comunidad autónoma*; mark autonomic levers.
3. **Screen each lever** — run its eligibility test; drop non-applicable, keep candidates. Test Beckham eligibility early — it reshapes the whole return.
4. **Estimate the saving** — apply the formula with the taxpayer's own figures and the binding cap.
5. **Rank** — by estimated saving × fit, then complexity. Compare *tributación conjunta* vs *individual* when relevant.
6. **Emit the plan** — JSON per the worked example, each item with `legal_basis`, `estimated_saving_eur`, `eligibility`, `action`, `deadline`, `confidence`.
7. **Validate** — run the checklist; flag missing inputs and current-year figures.

---

## Source → plan field map

| From the profile | → Plan field |
|---|---|
| Comunidad autónoma | `taxpayer.region_ccaa` |
| Top marginal rate | `taxpayer.marginal_rate_pct` |
| Selected lever key | `recommendations[].lever` |
| Statute reference | `recommendations[].legal_basis` |
| Computed saving | `recommendations[].estimated_saving_eur` |
| Eligibility + reason | `recommendations[].eligibility` |
| Action + deadline | `recommendations[].action`, `recommendations[].deadline` |

---

## Calculation rules

- **Reducción levers** (pension/employment plans): `saving = min(contribution, cap) × marginal_rate`. Individual and employment caps stack — apply them separately.
- **Deducción levers** (donations, housing legacy, autonomic): `saving = eligible_base × rate`, capped; a *deducción* reduces the *cuota*.
- **Beckham**: compare the flat-regime tax with ordinary IRPF on the same income; `saving = ordinary − flat`.
- **Exemption levers** (reinvestment): `saving = exempt_gain × cg_savings_rate`.
- Recompute from the taxpayer's figures; sum into `summary.total_estimated_saving_eur`.

---

## Worked example (end-to-end)

### Input — pasted profile

```
Resident in Madrid, employee, gross salary 80,000 EUR, married (could file
jointly or separately). Contributes nothing to a pension plan; employer offers
an employment plan. Top marginal rate ~37%. Gave 500 EUR to a registered NGO.
No pre-2013 mortgage. Goal: reduce this year's IRPF.
```

### Output — Spain tax-optimization plan (JSON)

```json
{
  "schema": "plan/1.0",
  "region": "ES",
  "currency": "EUR",
  "taxpayer": {
    "residence": "ES",
    "region_ccaa": "madrid",
    "income_type": "employment",
    "marginal_rate_pct": 37,
    "goal": "reduce_irpf"
  },
  "recommendations": [
    {
      "lever": "plan_empleo",
      "title": "Contribute through the employer pension plan",
      "legal_basis": "Ley 35/2006 art. 52 / DA16",
      "estimated_saving_eur": 3145,
      "assumptions": "8500 EUR employer-linked contribution reduced at 37%",
      "eligibility": "eligible: employer offers a plan de empleo",
      "action": "Enrol in the plan de empleo to use the higher combined ceiling",
      "deadline": "2026-12-31",
      "confidence": "high"
    },
    {
      "lever": "plan_pensiones",
      "title": "Top up an individual pension plan",
      "legal_basis": "Ley 35/2006 art. 51",
      "estimated_saving_eur": 555,
      "assumptions": "1500 EUR individual contribution reduced at 37%",
      "eligibility": "eligible: individual cap not yet used",
      "action": "Contribute up to the individual ceiling before year end",
      "deadline": "2026-12-31",
      "confidence": "high"
    },
    {
      "lever": "donativos",
      "title": "Claim the donation deduction",
      "legal_basis": "Ley 49/2002 art. 19",
      "estimated_saving_eur": 300,
      "assumptions": "80% on the first 250 EUR + 40% on the remaining 250 EUR of a 500 EUR donation to an eligible entity",
      "eligibility": "eligible: registered NGO, documented",
      "action": "Report the donation; check for an additional Madrid autonomic deduction",
      "deadline": "2027-06-30",
      "confidence": "high"
    }
  ],
  "summary": {
    "total_estimated_saving_eur": 4000,
    "region_note": "Confirm Madrid autonomic deductions and the autonomic share of the tariff",
    "joint_vs_separate_note": "Run tributacion conjunta vs individual to confirm the better filing",
    "disclaimer": "Estimates only. Re-confirm all limits and rates for the current year and comunidad autonoma; this is not asesoramiento fiscal."
  }
}
```

> Normalisation notes: community lower-cased (`madrid`); income type normalised (`employment`); euro amounts are integers.

---

## Output structure

```
plan
├── schema, region, currency
├── taxpayer            (residence, region_ccaa, income_type, marginal_rate_pct, goal)
├── recommendations[]   (lever, title, legal_basis, estimated_saving_eur,
│                        assumptions, eligibility, action, deadline, confidence)
└── summary             (total_estimated_saving_eur, region_note,
                         joint_vs_separate_note, disclaimer)
```

Mandatory: `taxpayer` (incl. `region_ccaa`), at least one `recommendations[]`, `summary.total_estimated_saving_eur`, `summary.disclaimer`.

---

## Validation checklist

- [ ] Comunidad autónoma confirmed and applied to autonomic levers and the tariff
- [ ] Beckham eligibility tested early where the profile suggests inbound work
- [ ] Individual and employment pension caps applied separately, not merged
- [ ] Each saving recomputed from the taxpayer's own figures with the binding cap applied
- [ ] Joint-vs-separate filing compared where relevant
- [ ] `summary.total_estimated_saving_eur` equals the sum of the recommendations
- [ ] Every figure flagged for current-year confirmation; missing inputs raised as questions
- [ ] Output is valid JSON and the disclaimer is present

*Last updated: 2026-09-27 — verify against the current Ley de IRPF, the autonomic tariff and community deductions before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build Cuentas Anuales XBRL (Registro Mercantil)

**Type:** Skill  
**Region:** spain  
**Skill ID:** `21d2ef23-39d1-444e-96bf-2e8539210561`

Convert annual accounts into the Cuentas Anuales XBRL instance (taxonomía PGC) for the depósito digital de cuentas at the Registro Mercantil — schemaRef, period/entity contexts, EUR unit and Balance / Pérdidas y Ganancias facts with the Activo = Patrimonio Neto + Pasivo balance check and prior-year comparatives

**Full skill instructions — Build Cuentas Anuales XBRL (Registro Mercantil):**

# Build a Cuentas Anuales XBRL Instance (Registro Mercantil)

## Skill: Convert annual accounts into the Cuentas Anuales XBRL instance

**Region:** Spain (España)
**Category:** Financial statements — Cuentas Anuales (Registro Mercantil)
**Does:** Takes a Spanish company's annual accounts and produces the **Cuentas Anuales XBRL** instance document (taxonomy based on the **Plan General de Contabilidad**) for the depósito de cuentas at the **Registro Mercantil**, deposited digitally via the **Colegio de Registradores** / portal **D2**.
**Standard:** Taxonomía XBRL de las Cuentas Anuales (PGC) — depósito digital en el Registro Mercantil (modelo normal / abreviado / PYMES)

> Spanish companies (S.L., S.A. and others) deposit their approved cuentas anuales at the Registro Mercantil within one month of approval by the junta general. The Balance, Cuenta de Pérdidas y Ganancias, Estado de Cambios en el Patrimonio Neto (ECPN) and the relevant Memoria datapoints are filed as an **XBRL** instance. The instance must validate against the **current-year taxonomy** (the correct entry point for the financial year) and pass the **registry's validation rules** before deposit. The worked example below shows a **minimal subset of facts** — a real filing carries the full set of tagged concepts required by the applicable model.

---

## When this applies

- A Spanish mercantile company depositing its **cuentas anuales** for a closed financial year at the Registro Mercantil.
- The filing uses one of the three models — **normal**, **abreviado**, or **PYMES** — selected by company size thresholds (total activo, importe neto de la cifra de negocios, average headcount).
- The deposit is made digitally via the **Colegio de Registradores** electronic presentation (portal **D2**), packaged with the certificación del acuerdo de aprobación and other required documents.
- Each financial year has its **own taxonomy entry point**; the instance must reference the entry point matching the reporting year.

---

## Input data required

| Input | XBRL element |
|---|---|
| Company identity (denominación, CIF) | context `entity/identifier` (CIF), identification facts |
| Reporting period (ejercicio) and prior-year comparative | `context/period` (current and prior) |
| Balance — Activo | `pgc:Activo`, `pgc:ActivoNoCorriente`, `pgc:ActivoCorriente` |
| Balance — Patrimonio Neto y Pasivo | `pgc:PatrimonioNetoYPasivo`, `pgc:PatrimonioNeto`, `pgc:Pasivo` |
| Cuenta de Pérdidas y Ganancias | `pgc:ImporteNetoCifraNegocios`, ... , `pgc:ResultadoEjercicio` |
| Estado de Cambios en el Patrimonio Neto (ECPN) | ECPN concepts (movimientos de patrimonio neto) |
| Memoria datapoints | Memoria concepts (tagged facts per model) |
| Currency, decimals, unit | `unit` (EUR), `decimals` |

---

## Document structure

```
xbrli:xbrl
├── link:schemaRef  href="…/pgc-cuentas-2026.xsd" (current-year entry point)
├── xbrli:context  id="D-2026"  (current year, Balance)
│     ├── entity/identifier scheme="http://www.rmc.es/cif" → CIF
│     └── period/instant 2026-12-31
├── xbrli:context  id="P-2026"  (current year, PyG: period/startDate 2026-01-01 – endDate 2026-12-31)
├── xbrli:context  id="D-2025"  (prior-year comparative)
├── xbrli:unit  id="EUR"  → iso4217:EUR
├── Identification facts: denominación, CIF, modelo
├── Balance facts          pgc:* (Activo = PatrimonioNeto + Pasivo)
├── Pérdidas y Ganancias   pgc:* (rolls up to ResultadoEjercicio)
└── ECPN / Memoria facts   (per el modelo aplicable)
```

Monetary facts carry `contextRef`, `unitRef="EUR"` and `decimals` (e.g. `2` for euro cents). Each line item maps to a taxonomy concept (e.g. `pgc:Activo`, `pgc:PatrimonioNeto`, `pgc:ResultadoEjercicio`). Balance totals use an **instant** context; Pérdidas y Ganancias figures use a **duration** context.

---

## Source → XBRL field map

| From the source | → XBRL concept (local name) |
|---|---|
| Total activo | `pgc:Activo` |
| Activo no corriente | `pgc:ActivoNoCorriente` |
| Activo corriente | `pgc:ActivoCorriente` |
| Total patrimonio neto y pasivo | `pgc:PatrimonioNetoYPasivo` |
| Patrimonio neto | `pgc:PatrimonioNeto` |
| Pasivo (no corriente + corriente) | `pgc:Pasivo` |
| Importe neto de la cifra de negocios | `pgc:ImporteNetoCifraNegocios` |
| Resultado del ejercicio | `pgc:ResultadoEjercicio` |
| CIF de la sociedad | context `entity/identifier` (scheme `http://www.rmc.es/cif`) |
| Ejercicio (fecha de cierre / período) | `context/period` (instant / duration) |

> Real concept names come from the **official Cuentas Anuales (PGC) taxonomy** for the reporting year and **must be verified** against that taxonomy's entry point and schema. The `pgc:*` local names used here are **representative** placeholders illustrating the instance shape.

---

## Code tables

### Modelo (presentation model)

| Code | Modelo | Applies to |
|---|---|---|
| `normal` | Cuentas anuales normales | Companies above the abreviado thresholds |
| `abreviado` | Balance / Memoria abreviados | Companies within the abreviado size thresholds |
| `pymes` | Modelo PYMES | Small entities meeting the PYMES criteria |

### Period contexts

| Statement | Context type | Example |
|---|---|---|
| Balance, ECPN closing balances | `instant` | `2026-12-31` |
| Cuenta de Pérdidas y Ganancias | `duration` | `2026-01-01` → `2026-12-31` |
| Prior-year comparative | same types, prior dates | instant `2025-12-31`; duration `2025-01-01`→`2025-12-31` |

### Unit and scale

| Item | Value |
|---|---|
| Currency unit | `EUR` → `<xbrli:measure>iso4217:EUR</xbrli:measure>` |
| Identifier scheme | `http://www.rmc.es/cif` |
| Decimals (euro cents) | `decimals="2"` |
| Decimals (whole euro) | `decimals="0"` |

---

## Calculation rules

- **Balance must balance:** `Activo` = `PatrimonioNetoYPasivo` = `PatrimonioNeto` + `Pasivo`.
- `Activo` = `ActivoNoCorriente` + `ActivoCorriente`; each total equals the sum of its children per the taxonomy calculation linkbase.
- **Cuenta de Pérdidas y Ganancias** rolls up from `ImporteNetoCifraNegocios` (and the other income/expense lines) down to `ResultadoEjercicio`; the `ResultadoEjercicio` must tie to the corresponding line within `PatrimonioNeto`.
- Each fact requires both the **current** and **prior-year comparative** context (instant for Balance, duration for PyG).
- Amounts in EUR; signs and the taxonomy's calculation relationships must hold (totals = sum of children). Recompute every total; flag any mismatch with the source rather than copying a printed figure.

---

## Worked example (end-to-end)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance"
            xmlns:link="http://www.xbrl.org/2003/linkbase"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
            xmlns:pgc="http://www.boe.es/xbrl/pgc">

  <link:schemaRef xlink:type="simple"
    xlink:href="http://www.boe.es/xbrl/pgc/2026/pgc-cuentas-2026.xsd"/>

  <!-- Current year: instant context for Balance totals -->
  <xbrli:context id="D-2026">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.rmc.es/cif">B12345674</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period>
      <xbrli:instant>2026-12-31</xbrli:instant>
    </xbrli:period>
  </xbrli:context>

  <!-- Current year: duration context for Cuenta de Pérdidas y Ganancias -->
  <xbrli:context id="P-2026">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.rmc.es/cif">B12345674</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period>
      <xbrli:startDate>2026-01-01</xbrli:startDate>
      <xbrli:endDate>2026-12-31</xbrli:endDate>
    </xbrli:period>
  </xbrli:context>

  <!-- Prior year comparative: instant context -->
  <xbrli:context id="D-2025">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.rmc.es/cif">B12345674</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period>
      <xbrli:instant>2025-12-31</xbrli:instant>
    </xbrli:period>
  </xbrli:context>

  <xbrli:unit id="EUR">
    <xbrli:measure>iso4217:EUR</xbrli:measure>
  </xbrli:unit>

  <!-- Balance: Activo = PatrimonioNeto + Pasivo (current year) -->
  <pgc:Activo contextRef="D-2026" unitRef="EUR" decimals="2">500000.00</pgc:Activo>
  <pgc:ActivoNoCorriente contextRef="D-2026" unitRef="EUR" decimals="2">320000.00</pgc:ActivoNoCorriente>
  <pgc:ActivoCorriente contextRef="D-2026" unitRef="EUR" decimals="2">180000.00</pgc:ActivoCorriente>

  <pgc:PatrimonioNetoYPasivo contextRef="D-2026" unitRef="EUR" decimals="2">500000.00</pgc:PatrimonioNetoYPasivo>
  <pgc:PatrimonioNeto contextRef="D-2026" unitRef="EUR" decimals="2">300000.00</pgc:PatrimonioNeto>
  <pgc:Pasivo contextRef="D-2026" unitRef="EUR" decimals="2">200000.00</pgc:Pasivo>

  <!-- Balance comparative (prior year) -->
  <pgc:Activo contextRef="D-2025" unitRef="EUR" decimals="2">460000.00</pgc:Activo>
  <pgc:PatrimonioNetoYPasivo contextRef="D-2025" unitRef="EUR" decimals="2">460000.00</pgc:PatrimonioNetoYPasivo>

  <!-- Cuenta de Pérdidas y Ganancias (duration) -->
  <pgc:ImporteNetoCifraNegocios contextRef="P-2026" unitRef="EUR" decimals="2">800000.00</pgc:ImporteNetoCifraNegocios>
  <pgc:ResultadoEjercicio contextRef="P-2026" unitRef="EUR" decimals="2">50000.00</pgc:ResultadoEjercicio>

</xbrli:xbrl>
```

`Activo` (500 000.00) = `PatrimonioNeto` (300 000.00) + `Pasivo` (200 000.00) = `PatrimonioNetoYPasivo` (500 000.00). The Cuenta de Pérdidas y Ganancias reports `ImporteNetoCifraNegocios` 800 000.00 and rolls up to `ResultadoEjercicio` 50 000.00, which ties into `PatrimonioNeto`. The instance is packaged with the certificación de aprobación and deposited digitally via the Colegio de Registradores / portal D2. Any literal `&` in text values must be escaped as `&amp;` (e.g. `García &amp; Hijos S.L.`).

---

## Validation checklist

- [ ] **Current-year** Cuentas Anuales (PGC) taxonomy entry point selected; `schemaRef` points to the in-force year's schema
- [ ] Correct **modelo** (normal / abreviado / PYMES) for the company's size thresholds
- [ ] `entity/identifier` carries the correct **CIF** under scheme `http://www.rmc.es/cif`
- [ ] **Instant** context for Balance/ECPN closing facts; **duration** context for Pérdidas y Ganancias
- [ ] Both **current** and **prior-year** contexts present for comparative facts; `unitRef="EUR"`, `decimals` set
- [ ] Balance balances: **Activo = PatrimonioNeto + Pasivo = PatrimonioNetoYPasivo**
- [ ] `Activo` = `ActivoNoCorriente` + `ActivoCorriente`; totals equal the sum of their children
- [ ] Pérdidas y Ganancias rolls up to `ResultadoEjercicio`; result ties to the `PatrimonioNeto` line
- [ ] All required Balance, PyG, ECPN and Memoria datapoints tagged for the applicable model
- [ ] XML is well-formed: every prefix declared, tags balanced, literal `&` escaped as `&amp;`
- [ ] Real concept names verified against the official taxonomy (representative `pgc:*` names replaced)
- [ ] Instance passes the **Registro Mercantil** validation rules; deposited via Colegio de Registradores / portal D2 within one month of approval

---

*Last updated: 2026-09-27 — verify the active Cuentas Anuales taxonomy (entry point/year) and the Registro Mercantil validation rules against the current specification before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
