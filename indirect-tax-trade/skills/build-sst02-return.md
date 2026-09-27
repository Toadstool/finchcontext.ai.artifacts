# Build the SST-02 Sales & Service Tax Return

## Skill: Convert sales ledgers into the Malaysian SST-02 return dataset (MySST)

**Region:** Malaysia
**Category:** Indirect Tax — SST (Sales Tax 2018 / Service Tax 2018), RMCD MySST portal, form SST-02
**Does:** Takes the taxable period's sales/service ledgers and produces the **SST-02** return dataset — taxable value and tax by rate for sales tax and by service group for service tax, exemptions, credit notes and the payable total — ready to file in the MySST portal.
**Schema version:** SST-02 (MySST portal return; service-tax groups and rates per the current RMCD orders)

> SST is **not a VAT**: there is no input-tax credit. Sales tax (5%/10%) is charged once by registered manufacturers/importers; service tax (6%/8% by group) by registered service providers — and the **rate depends on the service group**, several of which changed rate in recent budgets. The return covers a **2-month taxable period** and is due (with payment) by the **last day of the month following** the period's end. Verify current rates, group scopes and thresholds against the RMCD orders before filing; the MyInvois e-invoices for the period (see `einvoicing/skills/build-myinvois-einvoice.md`) are the natural reconciliation source.

---

## Conversion procedure

1. **Read the source.** Accept sales ledgers/e-invoice exports (CSV/JSON) with per-line: date, customer, taxable service/goods description, tariff/service group, value, SST rate, tax charged, exemption reference if any.
2. **Extract registrant data:** SST registration number, name, taxable period (e.g. `05-06/2026`), and whether registered for sales tax, service tax, or both (separate parts of the form).
3. **Classify each line:** sales tax → tariff/HS-based rate (5%/10%/exempt); service tax → group (A–I) and its rate (6%/8%); imported taxable services (reverse-charge style self-accounting) go in their own boxes.
4. **Normalize:** amounts 2-decimal MYR; dates within the period; credit notes as reductions in the period issued, with the original reference.
5. **Compute:** taxable value and tax per rate/group; deduct credit-note tax; add imported-taxable-service tax; total payable. Recompute everything from lines — flag differences with pre-summed reports.
6. **Reconcile** to MyInvois: Σ e-invoice SST per rate ≈ return tax per rate; explain gaps (exempt customers, out-of-scope).
7. **Emit the dataset** per *Document structure*; file and pay in MySST by the deadline; note the penalty ladder for late payment.

---

## Source → SST-02 field map

| From the source | → SST-02 area |
|---|---|
| SST registration number / period | Header |
| Sales value @10% / @5% | Part B1 (sales tax) value columns |
| Sales tax charged | Part B1 tax columns (computed) |
| Exempted sales (schedule/person) | Exemption items + certificate refs |
| Taxable services value by group | Part B2 (service tax) rows |
| Service tax charged (6%/8%) | Part B2 tax columns (computed) |
| Imported taxable services | Self-accounting boxes |
| Credit notes issued | Deduction boxes (with originals) |
| Total tax payable | Summary (computed) |

---

## Worked example (end-to-end)

### Input — period ledger summary (pasted; period May–June 2026)

```
Registrant: Menara Tech Sdn Bhd, SST No. W10-1808-32000123, service tax only.
Group G (IT services, 8%): invoices net RM 480,000.00
Group I (maintenance, 8%): net RM 60,000.00
Credit note CN-114 against April invoice (Group G): net RM 10,000.00
Imported taxable service (software licence from SG): RM 25,000.00
```

### After extraction + normalization (intermediate)

```json
{
  "registrant": {"sstNo": "W10-1808-32000123", "name": "Menara Tech Sdn Bhd"},
  "period": "2026-05/2026-06",
  "serviceTax": [
    {"group": "G", "rate": 8.0, "value": 480000.00, "tax": 38400.00},
    {"group": "I", "rate": 8.0, "value": 60000.00, "tax": 4800.00}
  ],
  "creditNotes": [{"ref": "CN-114", "group": "G", "value": 10000.00, "tax": 800.00}],
  "importedServices": {"value": 25000.00, "rate": 8.0, "tax": 2000.00},
  "totals": {"taxCharged": 43200.00, "creditNoteTax": 800.00,
             "importedTax": 2000.00, "payable": 44400.00}
}
```

### Output — SST-02 dataset

```
SST-02 — Taxable period 05/2026–06/2026
Registrant: W10-1808-32000123 MENARA TECH SDN BHD

Part B2 — Service tax
  Group G (IT services)    value 480,000.00   rate 8%   tax 38,400.00
  Group I (maintenance)    value  60,000.00   rate 8%   tax  4,800.00
Deductions
  Credit notes (Group G)   value  10,000.00             tax    800.00
Imported taxable services  value  25,000.00   rate 8%   tax  2,000.00

Total payable = 38,400.00 + 4,800.00 − 800.00 + 2,000.00 = RM 44,400.00
```

Recomputation shown: every tax cell = value × rate; the credit note reduces the period's tax with its original invoice reference retained; the imported service is **self-accounted** by the recipient even though no local invoice exists.

---

## Document structure

```
SST-02
├── Header      (registration no., period, return type)
├── Part B1     sales tax by rate (registered manufacturers/importers)
├── Part B2     service tax by group (A–I) and rate
├── Exemptions  (schedule items, exempt persons, certificates)
├── Deductions  (credit notes, bad-debt relief where claimed)
├── Imported taxable services (self-accounted)
└── Summary     (total payable; payment reference)
```

---

## Code tables

### Service tax groups (headline; scopes per the current order)

| Group | Scope | Rate |
|---|---|---|
| `A` | Accommodation | 8% |
| `B` | Food & beverage | 6% |
| `C` | Night clubs / wellness | 8% |
| `G` | Professionals & IT | 8% (6% for some sub-items) |
| `H` | Credit cards | RM per card |
| `I` | Other services (incl. maintenance, logistics) | 8% |

### Sales tax rates: `10%` default taxable goods · `5%` reduced list · exempt per schedules

---

## Calculation rules

- **Tax per row** = taxable value × rate; group rates from the current order (several moved 6% → 8% in 2024 — never assume).
- **Payable** = Σ tax − credit-note tax + imported-taxable-service tax (± bad-debt adjustments where claimed with evidence).
- Service tax point: generally payment received / 12-month rule — confirm which basis the registrant uses and keep the period consistent.
- Reconcile per-group values to MyInvois e-invoice totals; investigate residues.

---

## Validation checklist

- [ ] Registration scope (sales vs service tax) matches the parts filled
- [ ] Every line classified to a tariff rate or service group from the current orders
- [ ] Tax recomputed per row; credit notes carry original references; imported services self-accounted
- [ ] Totals reconcile to MyInvois for the period; gaps explained
- [ ] 2-month period boundaries respected; return filed and paid by the last day of the following month

---

*Last updated: 2026-07-04 — verify service-tax group scopes/rates, sales-tax schedules, and thresholds against the current RMCD orders and MySST guidance.*
