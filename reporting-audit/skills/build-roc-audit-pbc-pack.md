# Build a ROC Statutory-Audit PBC & Lead-Schedule Pack (Portugal)

## Skill: Convert a trial balance and engagement scope into a ROC statutory-audit support pack

**Region:** Portugal
**Category:** Audit & Assurance — ROC statutory audit support (ISA / OROC)
**Does:** Takes the period-end trial balance and engagement scope for a Portuguese statutory audit (Certificação Legal das Contas by a ROC / SROC) and produces a combined **PBC request list + lead-schedule pack** (CSV + JSON) — supporting-document requests mapped to financial-statement captions and assertions, with current/prior balances, year-on-year movements and a materiality focus flag.
**Schema version:** Generic statutory-audit working-paper schema (ISA as adopted in Portugal / OROC; aligns with the Certificação Legal das Contas). Not a regulator-filed format.

> The AI assembles the request list and lead schedules a ROC uses to plan the statutory audit; it does not issue the Certificação Legal das Contas or conclude on any balance. Scope, materiality and the grouping map are confirmed by the ROC. Items are in Portuguese FS-caption terms where useful.

---

## When this applies

- A Portuguese statutory audit (legal certification of accounts) at planning, where the ROC requests support from the entity and groups the TB to the IES/SNC captions.
- Output is one pack: a PBC request list plus lead schedules tying to the financial statements.
- Excluded: the audit opinion / Certificação Legal das Contas, substantive testing, and the SAF-T (PT) tax files (see the SAF-T skills).

---

## Build procedure

1. **Read the source.** Accept the engagement scope (entity NIF, period-end, framework SNC/IFRS, materiality) and the current + prior trial balance (CSV/JSON). Optionally a grouping map. Parse all accounts.
2. **Group & request.** Map each account to an SNC/IFRS FS caption; for each material caption derive the standard PBC items (reconciliations, listings, agreements, confirmations) and standing items (atas/minutes, related parties, going concern, subsequent events). If period-end or framework is missing, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`; NIF → 9 digits; amounts → dot decimal, 2 decimals (debit positive). Stable ids `AREA-NN`.
4. **Compute.** Per caption: current total, prior total, movement, movement %; flag `> performance materiality` or `|movement %| ≥ 25%` as focus.
5. **Reconcile.** Σ caption totals = TB net; surface any out-of-balance. Every material account maps to ≥1 PBC item.
6. **Emit & validate.** Produce CSV + JSON per *Document structure*; run the *Validation checklist*.

---

## Source → pack field map

| From the source | → Target field |
|---|---|
| Entity NIF / name | `meta.nif`, `meta.entity` |
| Period-end / framework | `meta.periodEnd`, `meta.framework` |
| Performance materiality | `meta.performanceMateriality` |
| TB account / description | `schedules[].lines[].account`, `description` |
| Current / prior balance | `schedules[].lines[].current`, `prior` |
| FS caption | `schedules[].caption` |
| Caption subtotal / movement | `schedules[].current`, `prior`, `movement`, `movementPct` |
| Focus flag | `schedules[].flag` |
| PBC request item | `pbc[].request`, `pbc[].fsArea`, `pbc[].assertions` |
| Owner / due date / status | `pbc[].owner`, `dueDate`, `status` |

---

## Document structure

```
ROCAuditPack
├── meta (entity, nif, periodEnd, framework, performanceMateriality, fieldworkStart)
├── schedules[]  (one per FS caption — lead schedule)
│   ├── caption / current / prior / movement / movementPct / flag
│   └── lines[] (account, description, current, prior)
├── pbc[]  (request list)
│   ├── itemId / fsArea / caption / request / assertions[] / format / owner / dueDate / status
└── summary (totalCurrent, totalPrior, inBalance, focusCount, pbcCount)
```

---

## Code tables

### FS caption codes (`fsArea`) — SNC oriented

| Code | Caption |
|---|---|
| `CAIXA` | Caixa e depósitos bancários (cash & bank) |
| `CLI` | Clientes (trade receivables) |
| `INV` | Inventários (inventory) |
| `AFT` | Ativos fixos tangíveis / intangíveis |
| `FORN` | Fornecedores (trade payables) |
| `FIN` | Financiamentos obtidos (borrowings) |
| `CP` | Capital próprio (equity) |
| `REND` | Rendimentos / vendas (revenue) |
| `GASTOS` | Gastos com pessoal (payroll) |
| `IMP` | Impostos (taxes — IRC/IVA) |
| `GERAL` | Entity-level / standing items |

### Assertion codes (`assertions`)

| Code | Assertion |
|---|---|
| `E` | Existência / ocorrência |
| `C` | Plenitude (completeness) |
| `DO` | Direitos e obrigações |
| `VA` | Valorização / exatidão |
| `AD` | Apresentação e divulgação |
| `CT` | Cut-off |

---

## Calculation rules

- **Caption subtotal** = Σ grouped account balances (signed); **movement** = current − prior; **movement %** = movement ÷ |prior|, 1 dp, blank when prior = 0.
- **Focus flag** = `Focus` if |caption current| > performance materiality OR |movement %| ≥ 25%.
- **Coverage:** every account ≥ performance materiality maps to ≥1 PBC item; uncovered accounts listed as a gap.
- **Tie-out:** `totalCurrent` = Σ caption current = TB net; `inBalance` true when the full TB nets to zero. Recompute everything.

---

## Worked example (end-to-end)

### Input — scope + trial balance (extract)

```
Entidade: Exemplo Comercio Lda | NIF 501234560 | Fim de exercício: 2025-12-31
Referencial: SNC | Materialidade de execução: 30.000 | Início trabalho de campo: 2026-03-09
Balancete (extrato):
  21 Clientes ............. 612.300 (PY 470.000)
  32 Mercadorias .......... 305.000 (PY 298.000)
  71 Vendas ............. 4.180.000 (PY 3.900.000)
Contacto: Diretora Financeira = M. Sousa
```

### After extraction + normalization (intermediate)

```json
{
  "nif": "501234560", "periodEnd": "2025-12-31", "framework": "SNC", "performanceMateriality": 30000,
  "captions": [
    { "fsArea": "CLI", "current": 612300.00, "prior": 470000.00 },
    { "fsArea": "INV", "current": 305000.00, "prior": 298000.00 },
    { "fsArea": "REND", "current": 4180000.00, "prior": 3900000.00 }
  ]
}
```

### Output — ROC audit pack (JSON)

```json
{
  "meta": { "entity": "Exemplo Comercio Lda", "nif": "501234560", "periodEnd": "2025-12-31",
            "framework": "SNC", "performanceMateriality": 30000, "fieldworkStart": "2026-03-09" },
  "schedules": [
    { "caption": "Clientes", "current": 612300.00, "prior": 470000.00,
      "movement": 142300.00, "movementPct": 30.3, "flag": "Focus",
      "lines": [ { "account": "21", "description": "Clientes", "current": 612300.00, "prior": 470000.00 } ] },
    { "caption": "Inventários", "current": 305000.00, "prior": 298000.00,
      "movement": 7000.00, "movementPct": 2.3, "flag": "Focus",
      "lines": [ { "account": "32", "description": "Mercadorias", "current": 305000.00, "prior": 298000.00 } ] },
    { "caption": "Vendas", "current": 4180000.00, "prior": 3900000.00,
      "movement": 280000.00, "movementPct": 7.2, "flag": "Focus",
      "lines": [ { "account": "71", "description": "Vendas", "current": 4180000.00, "prior": 3900000.00 } ] }
  ],
  "pbc": [
    { "itemId": "CLI-01", "fsArea": "CLI", "caption": "Clientes",
      "request": "Balancete de clientes (antiguidade de saldos) reconciliado ao razão", "assertions": ["E","VA","CT"],
      "format": "Excel", "owner": "M. Sousa", "dueDate": "2026-03-02", "status": "Requested" },
    { "itemId": "CLI-02", "fsArea": "CLI", "caption": "Clientes",
      "request": "Lista de clientes para pedidos de confirmação externa", "assertions": ["E","DO"],
      "format": "Excel", "owner": "M. Sousa", "dueDate": "2026-02-23", "status": "Requested" },
    { "itemId": "INV-01", "fsArea": "INV", "caption": "Inventários",
      "request": "Instruções e folhas de contagem física de inventário", "assertions": ["E","C","VA"],
      "format": "PDF", "owner": "M. Sousa", "dueDate": "2026-02-23", "status": "Requested" },
    { "itemId": "REND-01", "fsArea": "REND", "caption": "Vendas",
      "request": "Vendas por mês com detalhe de corte de operações no fecho", "assertions": ["C","CT","VA"],
      "format": "Excel", "owner": "M. Sousa", "dueDate": "2026-03-02", "status": "Requested" },
    { "itemId": "GERAL-01", "fsArea": "GERAL", "caption": "Governação",
      "request": "Atas da assembleia geral e da gerência do período e até à data", "assertions": ["AD"],
      "format": "PDF", "owner": "M. Sousa", "dueDate": "2026-03-02", "status": "Requested" }
  ],
  "summary": { "totalCurrent": 5097300.00, "totalPrior": 4668000.00, "inBalance": false, "focusCount": 3, "pbcCount": 5 }
}
```

Normalisations shown: NIF 9 digits; amounts `612.300` → `612300.00`; Clientes movement `612300 − 470000 = 142300.00`, movement % `30.3%` → `Focus`; each material caption maps to ≥1 PBC item; confirmation list (`CLI-02`) and inventory count (`INV-01`) given earlier due dates (critical path); governance standing item added under `GERAL`. (`inBalance:false` because only a P&L/asset extract is shown, not the full TB.)

---

## Validation checklist

- [ ] Scope fields extracted (entity, NIF, period-end, framework SNC/IFRS, materiality); AI asked if any missing
- [ ] Every account ≥ performance materiality maps to ≥1 PBC item (gaps flagged, not dropped)
- [ ] Lead-schedule caption subtotals = Σ grouped accounts; movement and movement % recomputed
- [ ] Focus flag set on captions over materiality or with ≥25% movement
- [ ] PBC items have area, assertions, owner and due date; confirmations/inventory count on the critical path
- [ ] Standing items present (atas, related parties, going concern, subsequent events)
- [ ] NIF 9 digits; dates `YYYY-MM-DD`; amounts 2dp; CSV and JSON agree; summary counts recomputed

---

*Last updated: 2026-09-27 — verify the engagement framework (SNC/IFRS), the OROC/ISA requirements and the firm's PBC template; assertion sets and caption mapping are the ROC's to confirm.*
