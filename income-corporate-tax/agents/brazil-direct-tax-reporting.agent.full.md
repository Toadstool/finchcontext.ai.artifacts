# Agent: Brazil Corporate Tax & Statutory Reporting Agent

Complex, multi-step Corporate Tax & Statutory Reporting process for Brazil: the annual close — corporate/income-tax returns and withholding, plus statutory financial statements, disclosures and statistics filings. Orchestrates 3 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Brazil  
**Process:** Corporate Tax & Statutory Reporting  
**Skill steps:** 3  
**Agent ID:** `7d8d9fe6-7b18-5ac6-a5a7-791308ec3e09`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Brazil Corporate Tax & Statutory Reporting cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build DCTFWeb Declaration (eSocial + EFD-Reinf → DARF); Build the SPED ECF (IRPJ/CSLL Annual Return); Build the SPED ECD (Escrituração Contábil Digital).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build DCTFWeb Declaration (eSocial + EFD-Reinf → DARF)

**Type:** Skill  
**Region:** brazil  
**Skill ID:** `96394665-07f0-4ead-a08a-fde3c52ab43e`

Convert débitos consolidated from eSocial (S-1299) and EFD-Reinf (R-2099 / R-4099) — reconciled with créditos, compensações and suspensões — into the DCTFWeb declaration for the período and generate the DARF for payment, processed via e-CAC / Portal DCTFWeb (SERPRO)

**Full skill instructions — Build DCTFWeb Declaration (eSocial + EFD-Reinf → DARF):**

# Build DCTFWeb Declaration (consolidating eSocial + EFD-Reinf → DARF)

## Skill: Convert consolidated debits into the DCTFWeb declaration and generate the DARF

**Region:** Brazil (Brasil)
**Category:** Tax — DCTFWeb (Declaração de Débitos e Créditos Tributários Federais Previdenciários e de Outras Entidades e Fundos)
**Does:** Takes the **débitos** consolidated from **eSocial** (S-1299 fechamento) and **EFD-Reinf** (R-2099 / R-4099 fechamento), reconciles them with **créditos/compensações/suspensões**, produces the **DCTFWeb** declaration for the período, and **gera o DARF** (or o DARF Numerado / documento de arrecadação) for payment.
**Standard:** DCTFWeb — sistema no Centro Virtual de Atendimento (e-CAC) / Portal DCTFWeb, processado pelo SERPRO; IN RFB vigente

> The DCTFWeb is built **automatically** from the events already transmitted to eSocial and EFD-Reinf for the período — you do not re-type the bases; you confirm/edit débitos, link créditos and **transmit** the declaração, which then **emite o DARF**. It is the confissão de dívida das contribuições previdenciárias e das retenções. Confirm the active categoria (Geral, Aferição, Reclamatória, etc.), the período de apuração and the IN vigente before use.

---

## When this applies

- Substitui a GFIP/SEFIP for the contribuições previdenciárias and the retenções/contribuições to terceiros: it consolidates **INSS (segurado + patronal)**, **RAT/FAP**, **contribuições a terceiros** and the **retenções** apuradas no eSocial e na EFD-Reinf.
- Periodicidade **mensal** (categoria Geral); há categorias específicas (13º salário/Anual, Aferição de obra, Reclamatória trabalhista, PF).
- Filed in the **Portal DCTFWeb** within the e-CAC, with login gov.br / certificado ICP-Brasil.

---

## Input data required

| Group | Source / fields |
|---|---|
| Identificação | CNPJ, período de apuração (`PA` AAAA-MM), categoria da declaração |
| Débitos previdenciários | de **eSocial S-1299**: INSS segurado, cota patronal, RAT/FAP, terceiros (por código de receita) |
| Débitos de retenções | de **EFD-Reinf R-2099/R-4099**: retenção 11% (R-2010), IR/CSLL/PIS/COFINS (R-4020) |
| Créditos / abatimentos | retenções a deduzir, salário-família/maternidade, pagamentos, parcelamentos, suspensões (processos) |
| Vinculações | compensação (PER/DCOMP), suspensão por decisão judicial, pagamento |
| Saldo a pagar | valor consolidado por código de receita → **DARF** |

---

## Process / structure

```
DCTFWeb (período PA = AAAA-MM, categoria = Geral)
├── Débitos (carregados automaticamente)
│   ├── eSocial S-1299  → INSS segurado, patronal, RAT×FAP, terceiros
│   └── EFD-Reinf R-2099/R-4099 → retenção 11%, IR/CSLL/PIS/COFINS
├── Créditos / vinculações
│   ├── Retenções (a deduzir do INSS patronal)
│   ├── Salário-família / salário-maternidade
│   ├── Compensação (PER/DCOMP), pagamento, suspensão (processo judicial)
│   └── Parcelamento
└── Saldo a pagar por código de receita
    └── Emissão do DARF (código de receita, PA, vencimento, valor principal + multa + juros)
```

Once transmitted, the DCTFWeb returns the **recibo de transmissão** and permite **emitir o DARF**.

---

## Calculation rules

- **Saldo a pagar (por código de receita)** = total de débitos do PA − retenções e abatimentos vinculados − compensações/suspensões válidas.
- **Retenções da EFD-Reinf (11%)** sofridas como prestador podem ser **deduzidas** da contribuição patronal devida (when applicable).
- **Vencimento** das contribuições previdenciárias: dia **20** do mês seguinte ao PA (antecipa para o dia útil anterior se não útil); the DARF incorpora **multa e juros (SELIC)** se em atraso.
- A DCTFWeb é **declaração e confissão de dívida**: divergências entre o que está nos eventos (eSocial/EFD-Reinf) e a DCTFWeb bloqueiam a transmissão até o reenvio/fechamento dos eventos.
- Categorias específicas (Aferição, 13º, Reclamatória) têm PA e regras próprias.

---

## Worked example (categoria Geral, outline)

```
DCTFWeb — CNPJ 12.345.678/0001-95 — PA 2026-05 — Categoria: Geral

Débitos (de eSocial S-1299):
  INSS segurados (desconto)............ R$  4.500,00
  Contribuição patronal (20%).......... R$ 10.000,00
  RAT (×FAP)........................... R$  1.000,00
  Terceiros (Sistema S / outras)....... R$  3.250,00
Débitos (de EFD-Reinf R-2099):
  Retenção 11% (serviços prestados).... R$  1.100,00 (a recolher pelo tomador)

Vinculações / créditos:
  (-) Retenções 11% sofridas a deduzir. R$  1.100,00
  (-) Salário-família.................. R$    150,00

Saldo a pagar (por código de receita) → DARF
  Vencimento: 19/06/2026 (dia 20 cai em sábado; antecipado para o dia útil anterior)
  Valor principal...................... R$ 18.600,00
```

Transmitida no Portal DCTFWeb (e-CAC / SERPRO); o sistema gera o **DARF** correspondente para pagamento.

---

## Validation checklist

- [ ] Período de apuração (`PA`) e **categoria** (Geral / 13º / Aferição / Reclamatória) corretos
- [ ] **eSocial S-1299** e **EFD-Reinf R-2099/R-4099** do PA já **transmitidos e fechados** — os débitos carregaram automaticamente na DCTFWeb
- [ ] Débitos por **código de receita** conferem com os eventos (INSS segurado/patronal, RAT×FAP, terceiros, retenções)
- [ ] Retenções sofridas, salário-família/maternidade, compensações (PER/DCOMP) e suspensões vinculadas corretamente
- [ ] Saldo a pagar = débitos − abatimentos vinculados; sem divergências que bloqueiem a transmissão
- [ ] Declaração **transmitida** (recibo) dentro do prazo; **DARF** emitido com código de receita, vencimento (dia 20) e multa/juros se em atraso
- [ ] Acesso via e-CAC com gov.br / **certificado ICP-Brasil**

---

*Last updated: 2026-09-27 — confirm the active layout version, field codes, and SEFAZ/Receita Federal requirements against the current specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build the SPED ECF (IRPJ/CSLL Annual Return)

**Type:** Skill  
**Region:** brazil  
**Skill ID:** `cd4efbf1-740c-481f-a3ed-98698ccf8437`

Convert the ECD accounting result and e-Lalur adjustments into the SPED ECF file — lucro real chain, 30% loss trava, IRPJ/CSLL recomputed and reconciled to DARF estimates

**Full skill instructions — Build the SPED ECF (IRPJ/CSLL Annual Return):**

# Build the SPED ECF (Escrituração Contábil Fiscal)

## Skill: Convert accounting results and tax adjustments into the SPED ECF text file (IRPJ/CSLL)

**Region:** Brazil (Brasil)
**Category:** Tax — SPED ECF (Escrituração Contábil Fiscal), Receita Federal, IRPJ & CSLL annual computation
**Does:** Takes the year's accounting result (recovered from the ECD), the e-Lalur/e-Lacs adjustment schedule, and payment data, and produces the **ECF** pipe-delimited text file — the annual IRPJ/CSLL computation (blocks 0, C/E, L, M, N, Y, 9) — for validation and transmission through the SPED PVA.
**Schema version:** ECF record layout (leiaute republished yearly; version declared in record 0000)

> The ECF replaced the DIPJ: it is the corporate income tax return of every Brazilian legal entity. Its backbone is a chain the PVA enforces — **ECD accounting result → e-Lalur additions/exclusions (M300) → lucro real (N) → IRPJ/CSLL due → estimates already paid** — so every downstream figure is recomputed from the one above, never keyed independently. Build and file the **ECD first** (see `reporting-audit/skills/build-sped-ecd.md`); the ECF recovers it. Deadline: **last working day of July** of the following year (confirm the current calendar).

---

## When this applies

- All legal entities: **lucro real** (blocks L/M/N as below), **lucro presumido** (block P instead of L/M/N), and imunes/isentas (blocks U/X markers) — annually per CNPJ.
- The adjustments in block M are the fiscal memory: temporary additions/exclusions must carry their e-Lalur Part B control accounts across years.

---

## Conversion procedure

1. **Read the source.** Accept: the transmitted ECD (or its trial balance), an adjustments schedule (CSV/JSON: description, addition/exclusion, temporary/permanent, amount, Part B account), estimate payments (DARF data), and prior-year tax-loss balances.
2. **Extract entity data (block 0):** CNPJ, razão social, period, **forma de tributação** (`lucro real` anual/trimestral, presumido…), and the ECD recovery hash/reference where the PVA expects it.
3. **Recover the accounting result:** lucro líquido antes do IRPJ/CSLL from the ECD's DRE (block L in the ECF mirrors the recovered balance sheet and DRE — L100/L300).
4. **Build block M (e-Lalur / e-Lacs):**
   - `M300` (IRPJ) / `M350` (CSLL) — one row per adjustment: code from the current adjustments table, description, amount, addition or exclusion, and the Part B account for temporary items;
   - `M010`/`M410` — Part B account openings and movements (loss carryforwards, temporary differences).
5. **Compute the tax (block N):** lucro real = accounting result + additions − exclusions − compensações (≤ 30% of the positive base per the trava); IRPJ = 15% + 10% surcharge over R$ 240.000/year; CSLL = 9% (general rate). Then net the estimates paid (N620/N630 area) to reach saldo a pagar/a restituir.
6. **Normalize:** dates `DDMMYYYY`; amounts `1234,56`; adjustment codes from the current table; DARF codes for the payments.
7. **Emit the file** per *Document structure*; recount block 9; validate in the PVA; sign and transmit.

---

## Source → ECF record map

| From the source | → ECF record |
|---|---|
| Entity, period, tributação | `0000` / `0010` / `0020` |
| Recovered ECD reference | `C040` area (recovery) |
| Referential balance sheet | `L100` |
| Referential DRE | `L300` |
| IRPJ adjustments (additions/exclusions) | `M300` (+ `M305` Part B link) |
| CSLL adjustments | `M350` (+ `M355`) |
| Part B accounts (losses, temporary differences) | `M010` / movements `M410` |
| Lucro real computation | `N500`/`N600` area |
| IRPJ due / estimates / balance | `N620` / `N630` |
| CSLL due / balance | `N660` / `N670` area |
| Economic/qualifying information | `Y` records (Y520 payments abroad, Y600 partners, Y672…) |
| Counts / end | `9900` / `9999` |

---

## Worked example (end-to-end)

### Input — year-end summary (pasted)

```
EXEMPLO COMERCIO LTDA, CNPJ 12.345.678/0001-95 — lucro real anual, 2025
Lucro líquido antes IRPJ/CSLL (ECD/DRE): R$ 1.200.000,00
Adições:  multas não dedutíveis 40.000,00 (permanente)
          provisão garantias 60.000,00 (temporária, conta B PROV-GAR)
Exclusões: equivalência patrimonial 90.000,00 (permanente)
Prejuízo fiscal acumulado (Parte B): 500.000,00
Estimativas IRPJ pagas no ano: 210.000,00 · CSLL pagas: 80.000,00
```

### After extraction + normalization (intermediate)

```json
{
  "entity": {"cnpj": "12345678000195", "name": "EXEMPLO COMERCIO LTDA",
             "regime": "LUCRO_REAL_ANUAL", "year": 2025},
  "accountingResult": 1200000.00,
  "adjustmentsIRPJ": [
    {"type": "ADDITION", "desc": "Multas nao dedutiveis", "amount": 40000.00, "kind": "PERMANENT"},
    {"type": "ADDITION", "desc": "Provisao garantias", "amount": 60000.00, "kind": "TEMPORARY", "partB": "PROV-GAR"},
    {"type": "EXCLUSION", "desc": "Equivalencia patrimonial", "amount": 90000.00, "kind": "PERMANENT"}
  ],
  "lossCarryforward": {"opening": 500000.00, "used": 363000.00, "closing": 137000.00},
  "computation": {
    "baseBeforeLosses": 1210000.00,
    "lossCap30pct": 363000.00,
    "lucroReal": 847000.00,
    "irpj15": 127050.00,
    "irpjSurcharge10": 60700.00,
    "irpjDue": 187750.00,
    "irpjEstimatesPaid": 210000.00,
    "irpjBalance": -22250.00,
    "csllBase": 847000.00,
    "csll9": 76230.00,
    "csllEstimatesPaid": 80000.00,
    "csllBalance": -3770.00
  }
}
```

### Output — ECF file (extract)

```
|0000|LECF|0001|EXEMPLO COMERCIO LTDA|12345678000195|...|01012025|31122025|N|N|0|
|0010|...|LUCRO REAL|A|...|
|L100|1|1.01|ATIVO CIRCULANTE|...|
|L300|3.11|LUCRO LIQUIDO ANTES IRPJ/CSLL|1200000,00|C|
|M300|A|Multas nao dedutiveis|40000,00|A|||
|M300|A|Provisao garantias|60000,00|A|PROV-GAR||
|M300|E|Equivalencia patrimonial|90000,00|E|||
|M410|PREJ-FISCAL|363000,00|D|utilizacao prejuizo fiscal|
|N620|LUCRO REAL|847000,00|
|N630|IRPJ 15%|127050,00|ADICIONAL 10%|60700,00|DEVIDO|187750,00|ESTIMATIVAS|210000,00|SALDO|-22250,00|
|N670|CSLL 9%|76230,00|ESTIMATIVAS|80000,00|SALDO|-3770,00|
|Y600|...socios...|
|9900|M300|3|
|9999|18|
```

Every computed figure traces upward: base before losses = 1.200.000 + 100.000 − 90.000 = **1.210.000,00**; loss offset capped at 30% (= 363.000,00, leaving 137.000,00 in Part B); lucro real 847.000,00; IRPJ 15% + adicional 10% × (847.000 − 240.000) = 187.750,00; estimates exceed it, so the year closes with **saldo negativo** (credit) of 22.250,00. The record shapes above are schematic — exact field lists per record come from the current leiaute; the PVA re-derives and checks this chain.

---

## Document structure

```
ECF (.txt, |field|…| records)
├── Block 0   entity + regime
├── Block C   recovered ECD info
├── Block E   e-Lalur/e-Lacs opening balances (recovered)
├── Block L   referential balance sheet (L100) + DRE (L300)   [lucro real]
├── Block M   e-Lalur Part A (M300/M350) + Part B (M010/M410)
├── Block N   IRPJ/CSLL computation (N500–N670)
├── Block P   lucro presumido computation                      [if presumido]
├── Block Y   general economic information
└── Block 9   counts + 9999
```

---

## Code tables

### Regime (0010): lucro real anual (estimativas) · real trimestral · presumido · arbitrado
### Adjustment kinds (M300/M350): `A` adição · `E` exclusão; permanent vs temporary (temporary requires a Part B account)
### Rates: IRPJ 15% + **10% adicional** over R$ 240.000/year (R$ 20.000/month); CSLL 9% (15% financial institutions)
### DARF codes to reconcile: `2362` IRPJ estimativa · `2484` CSLL estimativa · `2430`/`6773` saldo anual (verify current table)

---

## Calculation rules

- **Base before losses** = accounting result + Σ additions − Σ exclusions.
- **Loss offset** ≤ 30% of the positive base; Part B loss account: closing = opening − used (never negative).
- **Lucro real** = base − loss offset. **IRPJ** = 15% × base + 10% × max(0, base − 240.000). **CSLL** = 9% × its base (compute the CSLL base with its own M350 chain — it can differ from IRPJ's).
- **Balance** = tax due − estimates paid − withholdings; negative = saldo negativo credit for next year (per-tax, never netted across IRPJ/CSLL).
- Temporary adjustments must move a Part B account; permanent ones must not.

---

## Validation checklist

- [ ] ECD filed first and recovered; L300 accounting result equals the ECD DRE
- [ ] Every adjustment coded from the current table; temporary ↔ Part B movements consistent
- [ ] 30% trava applied; Part B loss roll-forward holds
- [ ] IRPJ/CSLL recomputed from the chain (no keyed-in totals); adicional threshold pro-rated for short periods
- [ ] Estimates reconciled to DARF payments by code and period
- [ ] Block 9 counts recomputed; file passes the PVA; signed and transmitted by the July deadline

---

*Last updated: 2026-07-04 — verify the current ECF leiaute, adjustment-code table, DARF codes, and deadline against the Manual de Orientação and PVA in force.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build the SPED ECD (Escrituração Contábil Digital)

**Type:** Skill  
**Region:** brazil  
**Skill ID:** `91c27c54-66ef-475c-8e44-e52ad6188ac0`

Convert the chart of accounts, balances and journal into the SPED ECD pipe-delimited file (blocks 0, I, J, 9) — entries balanced, balances rolled forward, statements tied out for the PVA

**Full skill instructions — Build the SPED ECD (Escrituração Contábil Digital):**

# Build the SPED ECD (Escrituração Contábil Digital)

## Skill: Convert trial-balance and journal data into the SPED ECD text file

**Region:** Brazil (Brasil)
**Category:** Accounting — SPED ECD (Escrituração Contábil Digital), Receita Federal, Programa Validador e Assinador (PVA)
**Does:** Takes the year's chart of accounts, periodic balances and journal entries (ERP/CSV exports) and produces the **ECD** pipe-delimited text file — blocks 0, I, J and 9 — that the company signs and transmits through the SPED PVA, replacing the paper Livro Diário/Razão.
**Schema version:** ECD record layout (leiaute republished yearly in the Manual de Orientação; layout version is declared in record `I010`)

> The ECD is the **legal accounting book**: block I carries the chart of accounts, monthly balances, and every journal entry; block J the year-end statements. The PVA enforces hard referential rules — every account used in a journal line must exist in I050, debits must equal credits per entry, and I150/I155 balances must roll forward — so this skill recomputes all of them before emitting. Deadline: **last working day of May** of the following year (confirm the current calendar); the file is signed with the company's e-CNPJ certificate in the PVA.

---

## When this applies

- Legal entities under **lucro real** (mandatory), most under lucro presumido that distribute exempt profits above the presumption, and others per the current Instrução Normativa — filed **annually** per CNPJ.
- The ECD is the source book the **ECF recovers** (see `income-corporate-tax/skills/build-sped-ecf.md`): file the ECD first; the ECF's opening balances must match it.

---

## Conversion procedure

1. **Read the source.** Accept trial balances (CSV: account, date, opening/closing balances, D/C), a journal export (CSV/JSON: entry number, date, lines with account/amount/D-C/history), and the chart of accounts with its referential mapping (plano de contas referencial).
2. **Extract entity data (block 0 and `I010`):** razão social, **CNPJ** (14 digits), NIRE, UF, período (01/01–31/12 or the shorter activity period), layout version, and the bookkeeping type (`G` livro diário completo is the normal case).
3. **Build block I:**
   - `I050` — one record per account (code, level, type synthetic/analytic, parent, name), plus `I051` mapping each analytic account to the plano referencial;
   - `I150`/`I155` — per period (monthly) the opening balance, total debits, total credits, closing balance per account;
   - `I200`/`I250` — one `I200` per journal entry (number, date, value, type) with its `I250` lines (account, value, D/C, history).
4. **Build block J:** `J100` balance sheet and `J150` income statement rows from the closing balances, plus `J930` signatories (accountant with CRC number, and the legal representative).
5. **Normalize:** dates `DDMMYYYY`; amounts with comma decimals and no thousands separator (`1234,56`); D/C indicators; account codes exactly as in I050.
6. **Recompute the invariants** (see *Calculation rules*) — balance roll-forward, entry balance, statement tie-out — and flag any source inconsistency instead of forcing it.
7. **Emit the file** — one record per line, fields pipe-delimited and wrapped in pipes — then count records per type into block 9 (`9900` counts, `9999` total).
8. **Validate** in the PVA (it re-runs these rules), sign, and transmit.

---

## Source → ECD record map

| From the source | → ECD record |
|---|---|
| Entity, CNPJ, period | `0000` |
| Layout version, bookkeeping type | `I010` |
| Company registry data | `0007`/`0020` (as applicable) |
| Chart of accounts | `I050` (+ `I051` referencial mapping) |
| Cost centres | `I100` |
| Monthly balance header / per-account balances | `I150` / `I155` |
| Journal entry header | `I200` (nº, date, total value, type `N`/`E`/`X`) |
| Journal entry lines | `I250` (account, value, `D`/`C`, participant, history) |
| Balance sheet | `J100` |
| Income statement (DRE) | `J150` |
| Accountant + signatories | `J900`/`J930` |
| Record counts / file end | `9900` / `9999` |

---

## Worked example (end-to-end)

### Input — ERP journal extract (CSV, one entry)

```csv
entry,date,account,name,dc,amount,history
1043,2025-03-10,1.01.01.01,Caixa,D,15000.00,Recebimento fatura 231
1043,2025-03-10,1.01.02.01,Clientes,C,15000.00,Recebimento fatura 231
```

Plus the chart of accounts and the March balances for the two accounts.

### After extraction + normalization (intermediate)

```json
{
  "entity": {"cnpj": "12345678000195", "name": "EXEMPLO COMERCIO LTDA",
             "uf": "SP", "period": {"from": "2025-01-01", "to": "2025-12-31"}},
  "accounts": [
    {"code": "1.01.01.01", "name": "Caixa", "type": "A", "level": 2, "nature": "01"},
    {"code": "1.01.02.01", "name": "Clientes", "type": "A", "level": 2, "nature": "01"}
  ],
  "balancesMarch": [
    {"account": "1.01.01.01", "open": 52000.00, "openDC": "D", "debits": 15000.00,
     "credits": 0.00, "close": 67000.00, "closeDC": "D"},
    {"account": "1.01.02.01", "open": 40000.00, "openDC": "D", "debits": 0.00,
     "credits": 15000.00, "close": 25000.00, "closeDC": "D"}
  ],
  "entries": [{
    "number": "1043", "date": "2025-03-10", "value": 15000.00, "type": "N",
    "lines": [
      {"account": "1.01.01.01", "dc": "D", "amount": 15000.00, "history": "Recebimento fatura 231"},
      {"account": "1.01.02.01", "dc": "C", "amount": 15000.00, "history": "Recebimento fatura 231"}
    ]
  }]
}
```

### Output — ECD file (extract)

```
|0000|LECD|01012025|31122025|EXEMPLO COMERCIO LTDA|12345678000195|SP|35300000000|3550308|||G|||0|0|
|I001|0|
|I010|G|9.00|
|I050|01012025|01|S|1|1.01||ATIVO CIRCULANTE|
|I050|01012025|01|A|2|1.01.01.01|1.01|CAIXA|
|I050|01012025|01|A|2|1.01.02.01|1.01|CLIENTES|
|I150|01032025|31032025|
|I155|1.01.01.01||52000,00|D|15000,00|0,00|67000,00|D|
|I155|1.01.02.01||40000,00|D|0,00|15000,00|25000,00|D|
|I200|1043|10032025|15000,00|N|
|I250|1.01.01.01||15000,00|D|||Recebimento fatura 231||
|I250|1.01.02.01||15000,00|C|||Recebimento fatura 231||
|I990|12|
|J001|0|
|J100|1|1|A|1.01|ATIVO CIRCULANTE|92000,00|D|92000,00|D|
|J150|1|1|R|3.01|RECEITA LIQUIDA|350000,00|C|350000,00|C|
|J900|TERMO DE ENCERRAMENTO|...|
|J990|5|
|9001|0|
|9900|0000|1|
|9900|I155|2|
|9900|I200|1|
|9900|I250|2|
|9999|24|
```

Normalisations shown: `2025-03-10` → `10032025`; `15000.00` → `15000,00`; the entry balances (D 15000,00 = C 15000,00); Caixa rolls forward `52000,00 D + 15000,00 D − 0,00 = 67000,00 D`. Field-by-field widths/optionality come from the current leiaute — the PVA is the authority.

---

## Document structure

```
ECD (.txt, one record per line, |field|field|…|)
├── Block 0   0000 opening, entity identification
├── Block I   accounting book
│   ├── I050/I051  chart of accounts + referencial mapping
│   ├── I100       cost centres
│   ├── I150/I155  periodic balances (monthly)
│   ├── I200/I250  journal entries + lines
│   └── I990       block close (record count)
├── Block J   statements (J100 balanço, J150 DRE, J900 termo, J930 signatories)
├── Block K   consolidation (groups only)
└── Block 9   9900 counts per record type, 9999 file total
```

---

## Code tables

### Bookkeeping type (I010): `G` diário geral · `R` diário resumido + auxiliares · `A` auxiliar
### Account type (I050): `S` sintética · `A` analítica; nature codes `01` ativo, `02` passivo, `03` PL, `04` resultado, `05`/`09` compensação/outras
### Entry type (I200): `N` normal · `E` encerramento · `X` extemporâneo

---

## Calculation rules

- **Entry balance:** per I200, Σ I250 debits = Σ I250 credits = the I200 value.
- **Roll-forward:** per account and period, closing = opening ± (debits − credits) respecting the D/C nature; December closing = next January opening.
- **Statement tie-out:** J100/J150 amounts recomputed from December I155 closings; ativo total = passivo + PL.
- **Block 9:** 9900 counts = actual record counts; 9999 = total lines including itself.
- Every I250/I155 account exists in I050 as analytic; every analytic maps in I051.

---

## Validation checklist

- [ ] CNPJ 14-digit; period matches the fiscal year; layout version current
- [ ] Chart complete; analytic/synthetic levels consistent; I051 referencial mapping present
- [ ] Every journal entry balances; histories present; dates inside the period
- [ ] I155 roll-forward holds for every account and month; year-end closings feed J100/J150 exactly
- [ ] Block 9 counts recomputed after final assembly
- [ ] File passes the PVA validation, signed with e-CNPJ, transmitted by the May deadline
- [ ] Kept consistent with the ECF that will recover this ECD

---

*Last updated: 2026-09-27 — verify the current ECD leiaute version, record fields, and deadline against the Manual de Orientação and the PVA in force.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Corporate Tax & Statutory Reporting filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
