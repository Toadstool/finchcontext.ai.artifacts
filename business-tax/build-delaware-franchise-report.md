# Build the Delaware Annual Franchise Report Dataset

## Skill: Convert corporate records into the Delaware annual report + franchise tax computation

**Region:** United States
**Category:** Business Tax — Delaware Annual Franchise Report (Division of Corporations)
**Does:** Takes a Delaware corporation's stock and balance-sheet data and produces the **annual franchise report dataset** — officer/director block, issued shares and gross assets, and the franchise tax computed under **both** methods (authorized shares vs assumed par value capital) with the **lower** result selected — ready to key into the Division of Corporations e-filing.
**Standard:** Delaware Division of Corporations annual report / franchise tax rules (8 Del. C. §503)

> The AI computes and prepares; filing and payment are on corp.delaware.gov (no public API). Due **March 1** for corporations (LLCs pay a flat tax June 1 with no report). The whole game is the dual computation: Delaware bills at the **authorized-shares method** by default, which for a startup with 10M authorized shares is ~$85k — while the **assumed-par-value method** usually collapses it to $400–$800. Both methods must be computed from source data, never trusted from the state's invoice.

---

## When this applies

- Every corporation incorporated in Delaware (operating anywhere) — the annual report + franchise tax.
- Recomputing/right-sizing a Delaware invoice before paying; quarterly estimated payments when the prior-year tax exceeded $5,000.
- Not for the Delaware corporate income tax (Form 1100), LLC/LP flat taxes, or foreign-qualification annual reports in other states.

---

## Build procedure

1. **Read the source.** Accept the cap-table/charter data (authorized shares by class with par values, issued shares) and the balance sheet (total gross assets — Form 1120 Schedule L, line 15 figure — for the fiscal year ending in the report year), plus the officer/director roster and registered-agent details. Ask for anything missing; **issued shares and gross assets are mandatory** for the assumed-par method.
2. **Compute Method 1 — authorized shares**: tiered charge on total authorized shares regardless of par ($175 minimum at ≤5,000 shares; $250 for 5,001–10,000; +$85 per additional 10,000-share block or part; cap $200,000).
3. **Compute Method 2 — assumed par value capital**: assumed par = gross assets ÷ total **issued** shares (carry to 6 decimals, never below any actual par); assumed par value capital = assumed par × total **authorized** shares (+ actual-par capital for above-assumed-par classes per the rule); tax = $400 per $1,000,000 (or part) of assumed par value capital; minimum $400, same $200,000 cap.
4. **Select the lower** method and state both figures.
5. **Add the annual-report data** — principal place of business, one officer, all directors, registered agent — and the $50 report filing fee.
6. **Check estimated-payment duty** — prior-year tax > $5,000 ⇒ 40/20/20/20 quarterly schedule.
7. **Emit the dataset** and run the checklist.

---

## Source → report field map

| From the source | → report field |
|---|---|
| Authorized shares by class + par | `stock.authorized[]` |
| Issued/outstanding shares | `stock.issued` |
| Total gross assets (Sch. L basis) | `assets.grossAssets` + `assets.fiscalYearEnd` |
| Officer + directors | `annualReport.officer`, `directors[]` |
| Principal place of business | `annualReport.principalPlace` |
| Registered agent | `annualReport.registeredAgent` |
| — computed — | `tax.method1`, `tax.method2`, `tax.due`, `fees.report` |

---

## Worked example (end-to-end)

### Input — cap table + balance sheet (pasted)

```
Example Robotics Inc, DE file no. 7654321. Authorized: 10,000,000 common
@ $0.0001 par. Issued: 8,200,000. Total gross assets at FYE 2025-12-31: $6,400,000.
CEO Alex Rivera (officer), directors: Rivera, Okafor, Patel.
Principal place: 1 Innovation Dr, Austin TX. Registered agent: Example Agents LLC, Wilmington.
```

### Output — franchise report dataset

```json
{
  "entity": { "name": "Example Robotics Inc", "fileNumber": "7654321", "reportYear": 2025, "due": "2026-03-01" },
  "stock": { "authorized": [{ "class": "Common", "shares": 10000000, "par": 0.0001 }], "issued": 8200000 },
  "assets": { "grossAssets": 6400000, "fiscalYearEnd": "2025-12-31" },
  "tax": {
    "method1_authorizedShares": {
      "blocksOver10000": 999,
      "computation": "250 + 999 x 85",
      "tax": 85165
    },
    "method2_assumedParValue": {
      "assumedPar": 0.780487,
      "assumedParValueCapital": 7804870,
      "millionsOrPart": 8,
      "computation": "8 x 400",
      "tax": 3200
    },
    "methodSelected": "assumed_par_value",
    "taxDue": 3200
  },
  "fees": { "annualReport": 50, "totalDue": 3250 },
  "estimatedPayments": { "required": false, "rule": "prior-year tax <= 5000" },
  "annualReport": {
    "principalPlace": "1 Innovation Dr, Austin, TX",
    "officer": "Alex Rivera, CEO",
    "directors": ["Alex Rivera", "Sam Okafor", "Priya Patel"],
    "registeredAgent": "Example Agents LLC, Wilmington DE"
  }
}
```

*Normalisation notes:* Method 1: 10,000,000 authorized → (10,000,000 − 10,000) ÷ 10,000 = 999 blocks → 250 + 999 × 85 = **$85,165**; Method 2: assumed par = 6,400,000 ÷ 8,200,000 = **0.780487** (> actual par 0.0001 ✓); capital = 0.780487 × 10,000,000 = 7,804,870 → rounds **up** to 8 million-units → 8 × 400 = **$3,200**; lower method selected saves **$81,965**; total due = 3,200 + 50 report fee.

---

## Dataset structure

```
Franchise report
├── Entity (file number, report year, March 1 deadline)
├── Stock (authorized by class + par; issued)
├── Assets (gross assets, FYE)
├── Tax (method 1, method 2, lower selected)
├── Fees ($50 report) + estimated-payment schedule if triggered
└── Annual-report block (principal place, officer, directors, agent)
```

---

## Code tables

### Authorized-shares method tiers

| Authorized shares | Tax |
|---|---|
| ≤ 5,000 | $175 |
| 5,001 – 10,000 | $250 |
| each additional 10,000 (or part) | + $85 |
| maximum | $200,000 |

### Assumed-par-value method parameters

| Parameter | Value |
|---|---|
| Rate | $400 per $1,000,000 (or part) of assumed par value capital |
| Minimum | $400 |
| Maximum | $200,000 ($250,000 for identified large corporate filers) |

---

## Calculation rules

- **Assumed par** = gross assets ÷ issued shares, ≥ every class's actual par; classes with par **above** the assumed par contribute at actual par × authorized instead.
- **Round up**: million-units of assumed par value capital round **up** ("or part thereof"); so do 10,000-share blocks in method 1.
- **Multi-class**: run the assumed-par capital per the statute's class-by-class rule, then sum before applying the rate.
- **Zero issued shares** makes method 2 unavailable — method 1 applies; flag this on fresh incorporations.
- Prior-year tax > $5,000 ⇒ quarterly estimates (40% Jun 1, 20% Sep 1, 20% Dec 1, remainder Mar 1).

---

## Validation checklist

- [ ] Authorized (by class, with par) and issued share counts confirmed from the charter/cap table
- [ ] Gross assets taken from the Schedule L basis for the right fiscal year
- [ ] Both methods computed with roundings up; the lower selected and both shown
- [ ] Assumed par floored at actual par; multi-class rule applied where relevant
- [ ] Officer/director/principal-place block complete (report rejects without them)
- [ ] March 1 deadline, $50 fee, and any estimated-payment schedule stated
- [ ] Figures rechecked against the state's calculator before payment — never pay the default invoice unexamined

*Last updated: 2026-07-04 — verify current tier amounts, caps and the large-filer rules at corp.delaware.gov before filing; rates are statutory and change.*
