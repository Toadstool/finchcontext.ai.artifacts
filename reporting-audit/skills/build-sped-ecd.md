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
