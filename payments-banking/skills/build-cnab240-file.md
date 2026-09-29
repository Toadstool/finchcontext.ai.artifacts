# Build a CNAB 240 Payment / Collection File

## Skill: Convert a payment or boleto-collection batch into a FEBRABAN CNAB 240 file

**Region:** Brazil
**Category:** Finance — CNAB 240 bank file (FEBRABAN)
**Does:** Takes a batch of payments (or boleto collections) and produces a **CNAB 240** remittance file in the **240-position** record layout standardised by **FEBRABAN**, for upload to a Brazilian bank to execute credits (TED/PIX/boleto payments, salaries) or register collections.
**Standard:** FEBRABAN CNAB 240 layout (Layout Padrão) · bank-specific CNAB 240 manuals · segment codes (A/B/J/O/P/Q…)

> **CNAB 240** is the FEBRABAN-standard bank exchange file: every record is **240 positions**, organised as a **file header (0)**, one or more **batches** each with a **batch header (1)** and **batch trailer (5)** wrapping **detail segments (3)**, and a **file trailer (9)**. The detail **segments** depend on the service: **A/B** for credit payments, **J** for boleto payment, **O** for utilities, **P/Q/R** for collection (cobrança) registration. Each bank publishes its own CNAB 240 manual on top of the standard — confirm the **bank, layout version and service/segment set** before generating.

---

## When this applies

- Companies sending payments (fornecedores, salários, tributos, PIX) or registering boleto collections via a Brazilian bank.
- File addressed by bank/agência/conta and the company's convênio; amounts in centavos.
- Each service (pagamento vs cobrança) uses its own segment combination.

---

## Input data required

| Group | Fields |
|---|---|
| File header (0) | bank code, company (CNPJ/CPF), company name, bank name, generation date/time, file sequence |
| Batch header (1) | service/operation type, payment form, agência/conta/convênio, address |
| Detail segments (3) | per item: favorecido bank/agência/conta, name, CPF/CNPJ, amount, due/payment date, document, PIX key (Segment B) |
| Batch trailer (5) | record count, sum of amounts |
| File trailer (9) | total batches and records |

If a required field (favorecido account, amount, CNPJ) is missing, **ask** — do not invent payee or account data.

---

## Conversion procedure

1. **Read the source** — payment/collection list (CSV/JSON/pasted).
2. **Choose the service & segments** — e.g. Segment A (+ B) for TED/credit; J for boleto; P/Q for collection registration.
3. **Build the records** — file header (0), batch header (1), detail segments (3), batch trailer (5), file trailer (9).
4. **Normalise** — amounts in centavos right-justified zero-filled; dates `DDMMAAAA`; CNPJ/CPF digits only; each record padded to **240 positions**.
5. **Compute trailers** — batch record count and amount sum; file batch/record counts.
6. **Validate** — record widths, sequential numbering, and trailer reconciliation.

---

## Source → CNAB 240 field map (Segment A credit, representative)

| From the source | → CNAB field |
|---|---|
| Bank code | file header positions 1–3 |
| Company CNPJ | file header / batch header |
| Favorecido bank/agência/conta | Segment A |
| Favorecido name | Segment A |
| Payment amount (centavos) | Segment A value field |
| Payment date (DDMMAAAA) | Segment A |
| Favorecido CPF/CNPJ, PIX key | Segment B |

---

## Document structure (fixed-width, 240 positions/record)

```
CNAB 240 file
├── 0  File header (Header de Arquivo)
├── Batch (Lote)
│   ├── 1  Batch header (Header de Lote)
│   ├── 3  Detail segments (A, B, J, O, P, Q …)
│   └── 5  Batch trailer (Trailer de Lote)
└── 9  File trailer (Trailer de Arquivo)
```

---

## Code tables (illustrative — confirm against the bank manual)

### Common segments

| Segment | Use |
|---|---|
| `A` | Credit payment (TED/DOC/crédito em conta/PIX) |
| `B` | Complementary data (payer/payee address, PIX key) |
| `J` | Boleto payment |
| `O` | Utility/concessionária payment |
| `P` / `Q` / `R` | Collection (cobrança) registration |

---

## Calculation rules

- **Amounts in centavos:** R$ 1.250,00 → `125000`, right-justified zero-filled.
- **Batch trailer** sum = Σ segment amounts in the batch; record count = number of records in the batch (incl. headers/trailer per the layout).
- **File trailer** = number of batches and total records.
- Sequential record numbering within the batch; each record exactly **240 positions**.

---

## Worked example (Segment A credit — end-to-end)

### Input — payment batch

```
Banco 341 (Itaú), empresa ACME LTDA CNPJ 12.345.678/0001-90, agência 1234 conta 567890 convênio 998877
geração 15022026. Pagamento a fornecedores:
  1) Fornecedor Alfa ME, CNPJ 98.765.432/0001-10, banco 001 ag 4321 cc 112233, R$ 1.250,00, pagto 16022026
  2) Beta Serviços, CNPJ 11.222.333/0001-44, banco 237 ag 5566 cc 778899, R$ 3.499,90, pagto 16022026
```

### Output — CNAB 240 file (illustrative; each line is a 240-position record)

```
34100000         2123456780001900000099887700000123400005678900    ACME LTDA                     BANCO ITAU                    1150220261...
34100011C2001045 2123456780001900000099887700000123400005678900    ACME LTDA                     ...
3410001300001A000001 00142100043210011223300 FORNECEDOR ALFA ME            16022026BRL000000000125000 ...
3410001300002A000237 00155660077889900 BETA SERVICOS                       16022026BRL000000000349990 ...
34100015         000004000000000474990000000000000 ...
34199999         000001000006 ...
```

Normalisation shown: R$ 1.250,00 → `000000000125000` and R$ 3.499,90 → `000000000349990` centavos; batch trailer amount `000000000474990` = 125000 + 349990; CNPJ digits-only; dates `DDMMAAAA` (`16022026`); each record padded to 240 positions; the file trailer reports 1 batch and 6 records.

---

## Validation checklist

- [ ] Correct **bank, CNAB 240 layout version and service/segment set** confirmed
- [ ] Records present and ordered: file header `0`, batch header `1`, segments `3`, batch trailer `5`, file trailer `9`
- [ ] Every record is exactly **240 positions**; sequential numbering within the batch
- [ ] Amounts in **centavos** right-justified zero-filled; dates `DDMMAAAA`; CNPJ/CPF digits only
- [ ] **Batch and file trailers reconcile** (record counts and amount sums)
- [ ] PIX/Segment B data present where the service requires it

---

*Last updated: 2026-09-27 — the FEBRABAN CNAB 240 standard is extended by each bank's own manual and updated over time; confirm the bank, layout version, service codes and segment positions against the bank's CNAB 240 manual before use.*
