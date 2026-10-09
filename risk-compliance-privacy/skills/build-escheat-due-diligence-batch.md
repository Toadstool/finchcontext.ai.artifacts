# Build Escheat Due-Diligence Letters & Dormancy Aging

## Skill: Convert dormant-property records into a due-diligence mailing batch and dormancy aging schedule

**Region:** United States
**Category:** Unclaimed Property (Escheat) — Owner Due Diligence
**Does:** Takes the same dormant-account / outstanding-check population used for NAUPA II reporting and produces the **pre-report compliance artifacts**: a dormancy **aging schedule** (each property's last-activity date, dormancy trigger, reportable year and letter deadline) and the **due-diligence letter batch** (mail-merge dataset + letter text) that state law requires before property is remitted.
**Standard:** State unclaimed-property statutes (RUUPA-pattern); NAUPA II property & dormancy codes

> The AI computes and drafts; mailing and any certified-mail election are yours. Most states require a due-diligence letter **60–120 days before the report** for properties above a threshold (commonly $50). Dormancy periods, thresholds and windows **vary by state and property type** — the aging schedule must carry the specific state rule applied to every line, and the user must confirm the rule table against each state's current statute. Response handling matters: an owner response **removes the property from the report**.

---

## When this applies

- The annual escheat cycle, 60–120 days before the state report is due (fall cycle for most states, spring for insurers in some).
- Directly upstream of the **NAUPA II report skill**: the aging schedule's still-unclaimed lines become that report; totals must reconcile.
- Not for the state filing itself — that is `build-naupa2-unclaimed-property.md`.

---

## Build procedure

1. **Read the source.** Accept the holder's property extract (CSV/JSON): owner name/last known address, property type, last activity/issue date, amount, and state (owner's last-known address drives jurisdiction under the priority rules).
2. **Assign each property its rule** — from the state + NAUPA property type, look up dormancy period, due-diligence threshold and mailing window. If the user hasn't confirmed a state's parameters, ask — do not default.
3. **Compute the aging** — dormancy start (last activity), dormancy end (start + period), reportable year, report deadline, and the letter window (deadline − statutory lead time).
4. **Select the mailing population** — dormant properties at/above the state threshold with a deliverable last-known address; below-threshold and bad-address lines skip straight to the report (flagged as such).
5. **Build the letter batch** — a mail-merge dataset plus the letter text: holder identity, property description and amount, the action and **response deadline**, and the warning that unclaimed property transfers to the state.
6. **Track responses** — the dataset carries a `status` the user updates (responded → removed from report; returned-mail → report; no response → report).
7. **Reconcile** — mailing count + skipped count = population; the no-response + skipped amounts must equal the NAUPA II report totals.

---

## Source → output field map

| From the source | → aging / letter field |
|---|---|
| Owner name + last-known address | `owner`, `address`, `addressDeliverable` |
| Property type | NAUPA code (`CK`, `MS`, `AC`…) → `propertyType` |
| Last activity / issue date | `dormancyStart` |
| Amount | `amount` |
| Owner state | `state` → rule lookup |
| — computed — | `dormancyEnd`, `reportableYear`, `reportDeadline`, `letterDeadline`, `letterRequired` |

---

## Worked example (end-to-end)

### Input — holder extract (CSV)

```csv
owner,address,state,property_type,last_activity,amount
Jane Q Public,12 Oak St Springfield IL 62704,IL,CK,2023-04-15,410.00
John A Doe,unknown,IL,CK,2023-08-02,35.00
Acme LLC,77 Pine Rd Chicago IL 60601,IL,AC,2022-11-30,1250.00
```

### Output — dormancy aging + mailing batch

```json
{
  "ruleTable": { "IL": { "CK": { "dormancyYears": 3, "threshold": 50, "reportDeadline": "2026-11-01", "letterWindowDays": [60, 120] }, "AC": { "dormancyYears": 3, "threshold": 50, "reportDeadline": "2026-11-01", "letterWindowDays": [60, 120] } }, "confirmedByUser": true },
  "aging": [
    { "owner": "Jane Q Public", "propertyType": "CK", "amount": 410.00, "dormancyStart": "2023-04-15", "dormancyEnd": "2026-04-15", "reportableYear": 2026, "letterDeadline": "2026-09-02", "letterRequired": true, "status": "letter_pending" },
    { "owner": "John A Doe", "propertyType": "CK", "amount": 35.00, "dormancyStart": "2023-08-02", "dormancyEnd": "2026-08-02", "reportableYear": 2026, "letterRequired": false, "skipReason": "below_threshold_and_no_address", "status": "report_direct" },
    { "owner": "Acme LLC", "propertyType": "AC", "amount": 1250.00, "dormancyStart": "2022-11-30", "dormancyEnd": "2025-11-30", "reportableYear": 2026, "letterDeadline": "2026-09-02", "letterRequired": true, "status": "letter_pending" }
  ],
  "reconciliation": { "population": 3, "letters": 2, "skipped": 1, "letterAmount": 1660.00, "skippedAmount": 35.00, "expectedReportAmountIfNoResponses": 1695.00 }
}
```

### Output — due-diligence letter (template, merged for line 1)

```
[Holder letterhead — Example Retail Group LLC]

2026-08-20

Jane Q Public
12 Oak St
Springfield, IL 62704

RE: Unclaimed property notice — uncashed check, $410.00

Our records show a check issued to you on 2023-04-15 for $410.00
remains uncashed. Under the Illinois Revised Uniform Unclaimed Property Act,
we must transfer this property to the Illinois State Treasurer as unclaimed
property unless you contact us by 2026-10-02.

To claim these funds, [respond via the enclosed form / portal / phone].
If we do not hear from you by the date above, the funds will be reported and
remitted to the state, and you will need to claim them from the Illinois
State Treasurer's unclaimed-property program.

[Contact block / signature]
```

*Normalisation notes:* dormancy end = last activity + 3 years per the confirmed IL rule; letters go only to the two lines ≥ $50 **with** deliverable addresses; the $35 no-address line is flagged `report_direct`; the reconciliation block's `expectedReportAmountIfNoResponses` (1,660.00 + 35.00 = 1,695.00) is the figure the NAUPA II report must equal if nobody responds.

---

## Dataset structure

```
Due-diligence batch
├── Rule table (per state × property type: dormancy, threshold, window) — user-confirmed
├── Aging schedule[] (dormancy math + letter/report routing per property)
├── Letter batch (mail-merge dataset + letter template)
└── Reconciliation (population = letters + skipped; amounts tie to the NAUPA II report)
```

---

## Code tables

### Common NAUPA property types and typical dormancy (verify per state)

| Code | Property | Typical dormancy |
|---|---|---|
| `CK` (CK01…) | Uncashed vendor checks (payroll checks are `MS01`) | 3–5 years |
| `AC` (AC01…) | Bank deposit accounts | 3–5 years |
| `MS` (MS01…) | Wages/payroll (`MS01`), misc. outstanding credits, AR credit balances | 3 years (payroll often 1) |
| `SC` (SC01…) | Securities / dividends | 3 years |
| `IN` (IN01…) | Insurance proceeds | 3 years (5 in some states) |

### Line status

| Status | Effect on the state report |
|---|---|
| `letter_pending` / `letter_sent` | Awaiting window close |
| `responded` | **Removed** from the report (property reunited) |
| `returned_undeliverable` | Reported |
| `no_response` | Reported |
| `report_direct` | Reported without a letter (below threshold / no address) |

---

## Calculation rules

- **Dormancy end** = last-activity date + the state's dormancy period for that property type.
- **Reportable** when dormancy ends before the state's cut-off for the report year.
- **Letter window**: send no earlier/later than the state's statutory window before the report deadline (commonly 60–120 days); the letter's **response deadline** must leave the owner a realistic response period and still precede the report.
- **Reconciliation invariant**: letters + skipped = population; (no-response + returned + report-direct) amounts = the NAUPA II `SUMINFO` totals.

---

## Validation checklist

- [ ] State × property-type rule table confirmed by the user against current statutes — nothing defaulted
- [ ] Dormancy end, reportable year and letter deadline recomputed per line
- [ ] Mailing population = at/above threshold with deliverable address; every skip carries a reason
- [ ] Letter states the property, amount, response deadline and consequence, on holder letterhead
- [ ] Response statuses update the routing; responded lines removed from the report
- [ ] Reconciliation ties: population, letter and skip counts/amounts sum; expected report total matches the NAUPA II skill's SUMINFO

*Last updated: 2026-09-27 — dormancy periods, thresholds and letter windows are state law and change; verify each state's current unclaimed-property statute (and the NAUPA property-code list) before mailing.*
