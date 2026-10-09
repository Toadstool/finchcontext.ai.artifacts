# Build a Journal-Entry Testing Plan (AU-C 240 / ISA 240)

## Skill: Convert a general-ledger journal export into a risk-scored journal-entry testing selection

**Region:** United States
**Category:** Audit & Assurance — journal-entry testing (AU-C 240 fraud procedures)
**Does:** Takes a period general-ledger journal export and produces a **journal-entry testing plan** (CSV + JSON) — every journal scored against the standard fraud-risk characteristics (manual, period-end, round amount, unusual account combinations, unusual user/time, seldom-used accounts), with a transparent score, the entries selected for testing, and the rationale for each selection.
**Schema version:** Generic JE-testing schema (AU-C 240.32 / ISA 240 aligned); scoring weights are configurable.

> The AI scores and selects journal entries for testing; it does not conclude that any entry is fraudulent. Scoring criteria and thresholds must be confirmed by the engagement team. The AI recomputes every score and shows which characteristics triggered.

---

## When this applies

- Audit fieldwork performing the required tests of journal entries for management override of controls (AU-C 240 / ISA 240).
- Output is one testing plan: the scored population, the selection (threshold + targeted criteria), and a rationale per selected entry.
- Excluded: the substantive examination of the selected entries and the conclusion.

---

## Build procedure

1. **Read the source.** Accept a journal export (CSV/JSON: entry id, date, posting period, user, post time, source, account(s), debit, credit, description). Parse all lines and group lines into entries by `entryId`.
2. **Extract characteristics.** Per entry derive: `manual` (source = manual vs. sub-ledger), `periodEnd` (posted in the last N days of the period or after), `roundAmount` (amount ends in `000`), `afterHours` (post time outside business hours / weekend), `seldomAccount` (account used in fewer than k entries), `unusualPair` (debit/credit account combination not seen in routine entries), `backdated` (post date later than effective date). If a needed column is missing, **stop and ask**.
3. **Normalize.** Dates → `YYYY-MM-DD`; times → 24h `HH:MM`; amounts → 2 decimals; users as strings.
4. **Score.** `score` = Σ (weight × triggered characteristic). Use the default weights (code tables) unless the team overrides them.
5. **Select.** Select entries with `score ≥ threshold`, plus any mandatory targeted criteria the team specifies (e.g. all entries to revenue posted after period-end). Record the triggered characteristics as the rationale.
6. **Emit & validate.** Produce CSV + JSON per *Document structure*; run the *Validation checklist*.

---

## Source → JE plan field map

| From the source | → Target field |
|---|---|
| Entity / period | `meta.entity`, `meta.periodStart`, `meta.periodEnd` |
| Scoring parameters (team-confirmed) | `meta.threshold`, `meta.weights`, `meta.businessHours` |
| Journal entry id | `entries[].entryId` |
| Effective / post date | `entries[].effectiveDate`, `entries[].postDate` |
| User / post time | `entries[].user`, `entries[].postTime` |
| Source (manual/auto) | `entries[].source` |
| Accounts touched | `entries[].accounts` |
| Debit / credit amount | `entries[].amount` |
| Memo / description | `entries[].description` |
| Triggered characteristics | `entries[].flags[]` |
| Risk score | `entries[].score` |
| Selected for testing | `entries[].selected` |
| Population / selected count / flag counts | `summary.population`, `summary.selectedCount`, `summary.byFlag` |

---

## Document structure

```
JETestingPlan
├── meta (entity, periodStart, periodEnd, threshold, weights, businessHours)
├── entries[]  (1..n)
│   ├── entryId / effectiveDate / postDate / user / postTime / source
│   ├── accounts[] / amount / description
│   ├── flags[]        (subset of the characteristic codes)
│   ├── score
│   └── selected       (true | false)
└── summary (population, selectedCount, byFlag{...})
```

---

## Code tables

### Fraud-risk characteristics and default weights

| Code | Characteristic | Default weight |
|---|---|---|
| `MANUAL` | Manual entry (not from a sub-ledger) | `2` |
| `PERIODEND` | Posted in last 3 days of period or after close | `2` |
| `ROUND` | Amount ends in `000` | `1` |
| `AFTERHOURS` | Posted outside business hours / weekend | `2` |
| `SELDOM` | Touches a seldom-used account (< k entries) | `2` |
| `UNUSUALPAIR` | Unusual debit/credit account combination | `3` |
| `BACKDATED` | Post date after effective date | `3` |

Default `threshold = 5`; default `k = 5`; default business hours `08:00`–`18:00`, Mon–Fri.

---

## Calculation rules

- **Entry amount** = Σ debit lines of the entry (= Σ credit lines; flag if debits ≠ credits — an unbalanced entry is itself suspicious).
- **Score** = Σ weights of triggered flags. Recompute from the flags — never accept a precomputed score.
- **Selection:** `selected = (score ≥ threshold)` OR entry meets a mandatory targeted criterion. Targeted selections are marked even if below threshold.
- **`byFlag` summary** = count of entries triggering each characteristic. Recompute.

---

## Worked example (end-to-end)

### Input — journal export (extract)

```
Entity: Meridian Manufacturing Inc | Period: 2025-01-01 .. 2025-12-31 | Business hours 08:00-18:00 Mon-Fri
EntryID, EffDate,    PostDate,   User,    PostTime, Source, Dr Acct, Cr Acct, Amount,    Memo
JE-5567, 2025-12-31, 2025-12-31, jdoe,    19:42,    Manual, 4000,    1200,    250000.00, "Year-end revenue accrual"
JE-5568, 2025-12-15, 2025-12-15, payroll, 02:10,    Auto,   6100,    2100,     48213.55, "Payroll run"
JE-5570, 2025-12-31, 2026-01-04, controller, 21:05, Manual, 1500,    7900,    100000.00, "Reclass to suspense 7900"
```

### After extraction + normalization (intermediate)

```json
{
  "threshold": 5, "weights": { "MANUAL": 2, "PERIODEND": 2, "ROUND": 1, "AFTERHOURS": 2, "SELDOM": 2, "UNUSUALPAIR": 3, "BACKDATED": 3 },
  "entries": [
    { "entryId": "JE-5567", "source": "Manual", "postTime": "19:42", "amount": 250000.00, "accounts": ["4000","1200"] },
    { "entryId": "JE-5568", "source": "Auto", "postTime": "02:10", "amount": 48213.55, "accounts": ["6100","2100"] },
    { "entryId": "JE-5570", "source": "Manual", "postTime": "21:05", "amount": 100000.00, "accounts": ["1500","7900"], "postAfterEffective": true }
  ]
}
```

### Output — JE testing plan (JSON)

```json
{
  "meta": { "entity": "Meridian Manufacturing Inc", "periodStart": "2025-01-01", "periodEnd": "2025-12-31",
            "threshold": 5, "weights": { "MANUAL": 2, "PERIODEND": 2, "ROUND": 1, "AFTERHOURS": 2, "SELDOM": 2, "UNUSUALPAIR": 3, "BACKDATED": 3 },
            "businessHours": "08:00-18:00 Mon-Fri" },
  "entries": [
    { "entryId": "JE-5567", "effectiveDate": "2025-12-31", "postDate": "2025-12-31", "user": "jdoe",
      "postTime": "19:42", "source": "Manual", "accounts": ["4000","1200"], "amount": 250000.00,
      "description": "Year-end revenue accrual",
      "flags": ["MANUAL","PERIODEND","ROUND","AFTERHOURS"], "score": 7, "selected": true },
    { "entryId": "JE-5568", "effectiveDate": "2025-12-15", "postDate": "2025-12-15", "user": "payroll",
      "postTime": "02:10", "source": "Auto", "accounts": ["6100","2100"], "amount": 48213.55,
      "description": "Payroll run",
      "flags": ["AFTERHOURS"], "score": 2, "selected": false },
    { "entryId": "JE-5570", "effectiveDate": "2025-12-31", "postDate": "2026-01-04", "user": "controller",
      "postTime": "21:05", "source": "Manual", "accounts": ["1500","7900"], "amount": 100000.00,
      "description": "Reclass to suspense 7900",
      "flags": ["MANUAL","PERIODEND","ROUND","AFTERHOURS","BACKDATED","SELDOM"], "score": 12, "selected": true }
  ],
  "summary": { "population": 3, "selectedCount": 2,
               "byFlag": { "MANUAL": 2, "PERIODEND": 2, "ROUND": 2, "AFTERHOURS": 3, "SELDOM": 1, "BACKDATED": 1, "UNUSUALPAIR": 0 } }
}
```

Normalisations shown: times kept 24h; amounts 2dp. `JE-5567` flags MANUAL(2)+PERIODEND(2)+ROUND(1)+AFTERHOURS(2) = score 7 ≥ 5 → selected. `JE-5568` only AFTERHOURS(2) (sub-ledger payroll auto-run) = 2 → not selected. `JE-5570` posted `2026-01-04` after effective `2025-12-31` (BACKDATED), to seldom-used suspense 7900 (SELDOM), manual, period-end, round, after hours = score 12 → selected. `byFlag` counts recomputed across the population.

---

## Validation checklist

- [ ] All required columns present (id, dates, user, time, source, accounts, amount); AI asked if any missing
- [ ] Lines grouped into entries; each entry balances (debits = credits) or the imbalance is flagged
- [ ] Characteristics derived from the data (not assumed); weights = defaults unless team override recorded
- [ ] Score = Σ triggered weights, recomputed; selection = score ≥ threshold OR mandatory targeted criterion
- [ ] Targeted selections marked even when below threshold
- [ ] `byFlag` and `selectedCount` recomputed; dates `YYYY-MM-DD`, times `HH:MM`, amounts 2dp
- [ ] CSV and JSON agree; rationale (flags) shown for every selected entry

---

*Last updated: 2026-06-23 — verify the engagement's JE risk criteria, scoring weights and threshold, and the GL system's date/time/user fields before use.*
