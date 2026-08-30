# Build a Bank Fee Analysis from a Billing Statement

## Skill: Convert a camt.086 or paper bank billing statement into a per-service fee dataset with recomputed charges and a variance claim

**Region:** Global (ISO 20022 `camt.086` BSB, AFP Service Codes, paper analysis statements)
**Category:** Treasury — bank relationship and fee management
**Does:** Takes a bank's billing statement — an ISO 20022 **`camt.086`** Bank Services Billing statement, a US-style account analysis statement, or a PDF fee schedule with volumes — plus the **contracted price list**, and produces a **bank fee analysis**: every charged service normalized to a service code, its volume × unit price recomputed from first principles, the variance against the contracted price, the effect of any earnings-credit offset, and a claim schedule for whatever was overcharged.
**Schema version:** `bank-fee-analysis v1`

> The AI recomputes the bank's arithmetic against the prices **you** supply. It has no knowledge of your negotiated rate card and will not assume one — a fee with no contracted price is reported as *uncontracted*, not as compliant. Nothing here disputes a charge on your behalf; the claim schedule is the evidence pack a treasury team sends to its relationship manager.

---

## When this applies

- **Monthly fee review** — the control that pays for itself; billing errors in the 2–5% range are routine and rarely self-correct.
- **Annual bank tender or RFP** — normalized per-service unit costs are what make two banks comparable.
- **After a pricing renegotiation** — proving the new rate card was actually applied.
- **Multi-bank groups** — one dataset across banks that each bill in their own format.

---

## Analysis procedure

1. **Read the sources.** Accept a `camt.086` XML billing statement, a US account analysis statement (PDF/CSV), or any fee table with service, volume and charge columns. Also take the **contracted price list** (service, unit price, currency, effective dates, minimums, tiers) and, where relevant, the **earnings credit** parameters (balance, rate, reserve requirement).
2. **Extract the billing header.** Bank, account, billing period, statement currency and, where present, the settlement method (direct debit, hard charge, or offset by earnings credit).
3. **Extract each service line.** Service identifier and description as billed, volume, unit price as billed, total charge as billed, tax, and the price-type (`fixed`, `tiered`, `minimum`, `waived`).
4. **Normalize to a service code.** Map the bank's own label to the **AFP Service Code** where one is supplied on the statement or derivable from the contract; otherwise keep the bank's label and mark the line `unmapped`. Do not guess an AFP code from a description — a wrong code silently corrupts a benchmarking exercise.
5. **Recompute every charge.** `expectedCharge = volume × contractedUnitPrice`, applying tiers in the contract's own order and any minimum. Compare with the billed charge and compute the variance in amount and in percent.
6. **Classify each variance.** `priceVariance` (unit price differs), `volumeVariance` (volume differs from your own count, where you supply one), `uncontracted` (service not on the price list), `waivedNotApplied` (a service the contract waives but the bank billed), `duplicate` (the same service billed twice in a period), `arithmetic` (the bank's own volume × price does not equal its total), or `agrees`.
7. **Apply the earnings-credit offset** where the account works that way: `earningsCredit = averageCollectedBalance × (1 − reserveRequirement) × ecrRate × days ÷ 365`. Compare with the credit the bank applied, and report the net settlement — a correct fee schedule with a wrong earnings credit costs exactly as much as an overcharge.
8. **Build the claim schedule.** Every line whose variance favours the bank, with the evidence: statement line, contracted price, recomputed expectation, difference, and the period. Total the claim per bank and per service.
9. **Emit.** The `bank-fee-analysis v1` JSON per the worked example, with a per-service unit-cost table suitable for benchmarking.

---

## Source → analysis field map

| From the source | → Output field |
|---|---|
| `camt.086` `BllgStmt/Acct/Id` | `header.account` |
| `camt.086` `BllgStmt/BllgPrd` | `header.periodStart`, `.periodEnd` |
| `camt.086` `Svc/Id` / `Svc/BkSvc/Id` | `lines[].bankServiceId` |
| `camt.086` `Svc/BkSvc/CmonCd` (AFP code) | `lines[].afpCode` |
| `camt.086` `Svc/Vol` | `lines[].volume` |
| `camt.086` `Svc/Pric/Rate` | `lines[].billedUnitPrice` |
| `camt.086` `Svc/SvcChrgAmt` | `lines[].billedCharge` |
| `camt.086` `Svc/TaxDsgnt` / tax blocks | `lines[].tax` |
| `camt.086` `CompstnMtd` / balance blocks | `earningsCredit.*` |
| Contracted price list | `lines[].contractedUnitPrice`, `.priceSource` |
| Your own transaction counts (optional) | `lines[].ownVolume` |

---

## Output structure

```
bank-fee-analysis v1
├── header        (bank, account, period, currency, settlement method)
├── lines[]       (per service: billed vs recomputed, variance, classification)
├── earningsCredit (balance, rate, computed credit vs applied credit)
├── claim[]       (lines favouring the bank, with evidence and amounts)
├── unitCosts[]   (per-service unit cost for benchmarking)
├── totals        (billed, expected, variance, claim, net settlement)
└── checks        (arithmetic and completeness invariants)
```

---

## Code tables

### Variance classification

| Code | Meaning | Claimable? |
|---|---|---|
| `agrees` | Billed charge equals the recomputed expectation | No |
| `priceVariance` | Unit price billed ≠ contracted unit price | Yes, if it favours the bank |
| `volumeVariance` | Billed volume ≠ your own count | Yes, with your evidence |
| `uncontracted` | Service is not on the price list | Review — negotiate or challenge |
| `waivedNotApplied` | Contract waives the service; the bank billed it | Yes |
| `duplicate` | Same service billed twice in the period | Yes |
| `arithmetic` | Bank's own volume × unit price ≠ its stated total | Yes |
| `favoursCustomer` | Billed less than contracted | No — report, do not claim |

### Price type

| Code | Meaning |
|---|---|
| `fixed` | One unit price for all volume |
| `tiered` | Price bands by volume; apply the contract's tier order |
| `minimum` | A monthly minimum applies if volume × price falls below it |
| `waived` | Contractually free |

### Settlement method

| Code | Meaning |
|---|---|
| `hardCharge` | Fees debited directly to the account |
| `earningsCreditOffset` | Fees offset by credit earned on balances; only the excess is debited |
| `invoiced` | Billed separately, paid by transfer |

---

## Calculation rules

- **Expected charge** = `volume × contractedUnitPrice`, rounded to 2 decimals *after* multiplication. For tiered prices, apply each band's volume at its own price and sum the bands.
- **Minimum test**: if the contract carries a monthly minimum and `expectedCharge < minimum`, the expectation is the minimum; state that the minimum applied.
- **Variance** = `billedCharge − expectedCharge`. Positive favours the bank. **Variance percent** = `variance ÷ expectedCharge`, reported only when the expectation is non-zero.
- **Bank arithmetic check**: `billedVolume × billedUnitPrice` must equal `billedCharge`. A failure here is a bank error regardless of the price list, and is claimable on its own.
- **Earnings credit** = `averageCollectedBalance × (1 − reserveRequirement) × ecrRate × daysInPeriod ÷ 365`. Compare with the applied credit; the difference is part of the claim.
- **Net settlement** = `Σ billedCharge + tax − appliedEarningsCredit`.
- **Claim total** = Σ positive variances that are classified claimable, per service and per bank. Lines classified `favoursCustomer` are reported but never netted against the claim — you do not owe the bank its own error.
- Every total is recomputed from the line rows; the statement's own total is compared with it and any difference reported as its own finding.

---

## Worked example (end-to-end)

### Input — a camt.086 billing statement extract and the contracted price list

```
BILLING STATEMENT — Deutsche Bank — account DE89...3000 — Aug 2026 — EUR
settlement: earningsCreditOffset
service                          AFP     volume   unit price   charge
Account maintenance              010000        1     250.00     250.00
SEPA credit transfer, file       250000     1842       0.085     156.57
SEPA direct debit, collected     251000      615       0.120      73.80
camt.053 statement, electronic   400000       31       1.500      46.50
Wire transfer, outgoing dom.     150000        4      12.000      48.00
Wire transfer, outgoing dom.     150000        4      12.000      48.00
Cheque deposit, per item         100000       12       0.400       4.80
statement total (per bank):                                      627.67
average collected balance 380 000.00 | ECR applied 0.0055 | credit applied 14.20

CONTRACTED PRICE LIST (effective 2026-01-01)
010000 account maintenance      250.00 / month
250000 SEPA credit transfer       0.075 / item
251000 SEPA direct debit          0.120 / item
400000 camt.053 statement          waived
150000 wire outgoing domestic    12.000 / item
100000 cheque deposit             0.400 / item
reserve requirement 0.00 | contractual ECR 0.0075 | period days 31
```

### After recomputation (intermediate)

| Service | Billed | Expected | Variance | Class |
|---|---|---|---|---|
| Account maintenance | 250.00 | 250.00 | 0.00 | agrees |
| SEPA credit transfer | 156.57 | 138.15 | +18.42 | priceVariance |
| SEPA direct debit | 73.80 | 73.80 | 0.00 | agrees |
| camt.053 statement | 46.50 | 0.00 | +46.50 | waivedNotApplied |
| Wire outgoing (1st) | 48.00 | 48.00 | 0.00 | agrees |
| Wire outgoing (2nd) | 48.00 | 0.00 | +48.00 | duplicate |
| Cheque deposit | 4.80 | 4.80 | 0.00 | agrees |

Fee claim: `18.42 + 46.50 + 48.00` = `112.92`. Earnings credit expected `380 000.00 × 1.00 × 0.0075 × 31 ÷ 365` = `242.05`, against `14.20` applied — a `227.85` shortfall that dwarfs the fee errors, and would have gone unnoticed in a fee-only review.

### Output — `bank-fee-analysis v1`

```json
{
  "schema": "bank-fee-analysis v1",
  "header": {
    "bank": "Deutsche Bank",
    "account": "DE89370400440532013000",
    "periodStart": "2026-08-01",
    "periodEnd": "2026-08-31",
    "daysInPeriod": 31,
    "currency": "EUR",
    "settlementMethod": "earningsCreditOffset",
    "priceListEffectiveFrom": "2026-01-01"
  },
  "lines": [
    { "lineId": "L1", "afpCode": "010000", "bankServiceId": "Account maintenance", "priceType": "fixed", "volume": 1, "billedUnitPrice": 250.000, "billedCharge": 250.00, "contractedUnitPrice": 250.000, "expectedCharge": 250.00, "variance": 0.00, "variancePercent": 0.0000, "classification": "agrees", "claimable": false },
    { "lineId": "L2", "afpCode": "250000", "bankServiceId": "SEPA credit transfer, file", "priceType": "fixed", "volume": 1842, "billedUnitPrice": 0.085, "billedCharge": 156.57, "contractedUnitPrice": 0.075, "expectedCharge": 138.15, "variance": 18.42, "variancePercent": 0.1333, "classification": "priceVariance", "claimable": true, "detail": "Billed at 0.085; the rate card effective 2026-01-01 says 0.075." },
    { "lineId": "L3", "afpCode": "251000", "bankServiceId": "SEPA direct debit, collected", "priceType": "fixed", "volume": 615, "billedUnitPrice": 0.120, "billedCharge": 73.80, "contractedUnitPrice": 0.120, "expectedCharge": 73.80, "variance": 0.00, "variancePercent": 0.0000, "classification": "agrees", "claimable": false },
    { "lineId": "L4", "afpCode": "400000", "bankServiceId": "camt.053 statement, electronic", "priceType": "waived", "volume": 31, "billedUnitPrice": 1.500, "billedCharge": 46.50, "contractedUnitPrice": 0.000, "expectedCharge": 0.00, "variance": 46.50, "variancePercent": null, "classification": "waivedNotApplied", "claimable": true, "detail": "Electronic statements are contractually free; 31 statements were billed at 1.50." },
    { "lineId": "L5", "afpCode": "150000", "bankServiceId": "Wire transfer, outgoing domestic", "priceType": "fixed", "volume": 4, "billedUnitPrice": 12.000, "billedCharge": 48.00, "contractedUnitPrice": 12.000, "expectedCharge": 48.00, "variance": 0.00, "variancePercent": 0.0000, "classification": "agrees", "claimable": false },
    { "lineId": "L6", "afpCode": "150000", "bankServiceId": "Wire transfer, outgoing domestic", "priceType": "fixed", "volume": 4, "billedUnitPrice": 12.000, "billedCharge": 48.00, "contractedUnitPrice": 12.000, "expectedCharge": 0.00, "variance": 48.00, "variancePercent": null, "classification": "duplicate", "claimable": true, "detail": "Identical service, volume and price to L5 in the same period; only four outgoing domestic wires were instructed." },
    { "lineId": "L7", "afpCode": "100000", "bankServiceId": "Cheque deposit, per item", "priceType": "fixed", "volume": 12, "billedUnitPrice": 0.400, "billedCharge": 4.80, "contractedUnitPrice": 0.400, "expectedCharge": 4.80, "variance": 0.00, "variancePercent": 0.0000, "classification": "agrees", "claimable": false }
  ],
  "earningsCredit": {
    "averageCollectedBalance": 380000.00,
    "reserveRequirement": 0.0000,
    "contractedEcrRate": 0.0075,
    "appliedEcrRate": 0.0055,
    "daysInPeriod": 31,
    "expectedCredit": 242.05,
    "appliedCredit": 14.20,
    "shortfall": 227.85,
    "detail": "Credit computed as 380 000.00 x (1 - 0.0000) x 0.0075 x 31 / 365. The bank applied 0.0055, below the contracted rate."
  },
  "claim": [
    { "lineId": "L2", "service": "SEPA credit transfer", "amount": 18.42, "basis": "priceVariance", "evidence": "Statement line billed at 0.085/item vs contracted 0.075/item on 1 842 items." },
    { "lineId": "L4", "service": "camt.053 statement", "amount": 46.50, "basis": "waivedNotApplied", "evidence": "Rate card marks electronic statements waived; 31 items billed at 1.50." },
    { "lineId": "L6", "service": "Wire transfer, outgoing domestic", "amount": 48.00, "basis": "duplicate", "evidence": "Two identical 4-item wire lines in one period; payment records show four outgoing domestic wires." },
    { "lineId": "ECR", "service": "Earnings credit", "amount": 227.85, "basis": "rateVariance", "evidence": "ECR applied 0.0055 against a contracted 0.0075 on an average collected balance of 380 000.00 over 31 days." }
  ],
  "unitCosts": [
    { "afpCode": "250000", "service": "SEPA credit transfer", "volume": 1842, "billedCharge": 156.57, "unitCost": 0.0850 },
    { "afpCode": "251000", "service": "SEPA direct debit", "volume": 615, "billedCharge": 73.80, "unitCost": 0.1200 },
    { "afpCode": "150000", "service": "Wire outgoing domestic", "volume": 8, "billedCharge": 96.00, "unitCost": 12.0000 }
  ],
  "totals": {
    "billedTotal": 627.67,
    "statementStatedTotal": 627.67,
    "statementTotalAgrees": true,
    "expectedTotal": 514.75,
    "totalVariance": 112.92,
    "feeClaim": 112.92,
    "earningsCreditClaim": 227.85,
    "totalClaim": 340.77,
    "appliedEarningsCredit": 14.20,
    "netSettlement": 613.47
  },
  "checks": {
    "everyLineHasAContractedPriceOrIsFlagged": true,
    "bankArithmeticCheckedPerLine": true,
    "expectedTotalRecomputedFromLines": true,
    "statementTotalComparedNotCopied": true,
    "favoursCustomerLinesNotNettedAgainstClaim": true,
    "earningsCreditRecomputed": true
  }
}
```

Transformations shown explicitly: `1 842 × 0.075` → `138.15`, against a billed `156.57`, so variance `18.42` and `18.42 ÷ 138.15` → `13.33%`; expected total `250.00 + 138.15 + 73.80 + 0.00 + 48.00 + 0.00 + 4.80` → `514.75`; `627.67 − 514.75` → `112.92`; earnings credit `380 000.00 × 0.0075 × 31 ÷ 365` → `242.05`; net settlement `627.67 − 14.20` → `613.47`.

---

## Validation checklist

- [ ] Billing period, account, currency and settlement method extracted from the statement, not assumed
- [ ] Every billed line has either a contracted price or an explicit `uncontracted` flag
- [ ] AFP codes taken from the statement or the contract — never inferred from a description
- [ ] The bank's own `volume × unit price = charge` checked per line
- [ ] Tiered prices applied band by band; monthly minimums stated where they bind
- [ ] Expected total recomputed from the lines and compared with the statement's stated total
- [ ] Duplicate service lines within a period detected
- [ ] Earnings credit recomputed from balance, reserve requirement, rate and days
- [ ] Lines that favour the customer reported but never netted against the claim
- [ ] Claim schedule carries the evidence for each amount, in a form a relationship manager can check

---

*Last updated: 2026-08-30 — AFP Service Codes and camt.086 versions are revised periodically, and rate cards expire; confirm the effective price list and the current `camt.086` variant with your bank before submitting a claim built from this analysis.*
