# Build Premium Payment EDI (X12 820)

## Skill: Convert a group premium remittance into an X12 820 payment order

**Region:** United States
**Category:** Healthcare EDI — Payroll Deducted / Group Premium Payment (X12 820)
**Does:** Takes an employer/sponsor's monthly premium remittance detail (plan, billing period, member-level premium lines, payment method) and produces the **ASC X12 820** payment order / remittance advice — BPR payment, TRN trace, and member-level RMR remittance lines that **sum exactly to the payment** — for transmission to the carrier alongside (or inside) the funds movement.
**Standard:** ASC X12N 820 (005010X218 — Payroll Deducted and Other Group Premium Payment for Insurance Products)

> The AI builds the transaction; funds move by ACH/check per your treasury process, and the 820 must **reference the same trace number** so the carrier can auto-apply the cash. The invariant that matters: Σ member/adjustment RMR amounts = BPR02 payment amount, to the cent — carriers suspend files that don't balance. Member identifiers must match the enrollment (834) records or lines post to suspense.

---

## When this applies

- Monthly group premium remittance from an employer, TPA or exchange to a carrier — the payment leg that pairs with the 834 enrollment leg.
- Also usable for the consolidated 820 an exchange sends a carrier (per-member premium including subsidy splits).
- Not for claim payment remittance (835 skill) or vendor ACH (NACHA skill — the 820 often rides inside its CTX addenda).

---

## Conversion procedure

1. **Read the source.** Accept the premium register (CSV/JSON): group/policy number, coverage period, per-member rows (subscriber ID, name, premium amount, any retro adjustment), total payment, payment method/date, and the ACH trace if known.
2. **Build the BPR** — total premium amount (recomputed from the lines), payment method (ACH CCP/CTX, check), effective payment date.
3. **Build the TRN** — the reassociation trace number that ties this 820 to the funds transfer.
4. **Identify payer/payee** — premium payer (employer/sponsor) N1*PR-equivalent (`PE`/`PR` loops per the guide: N1*PE = payee/carrier, N1*PR = payer), with identifiers (EIN, payer-assigned group number).
5. **Build member remittance lines** — one ENT/NM1/RMR set per subscriber: subscriber ID (matching the 834), premium amount for the period; retro adjustments as separate RMR lines with the adjustment reason and signed amounts.
6. **Balance** — Σ RMR = BPR02; if the register total differs, stop and reconcile before emitting.
7. **Wrap the envelopes** — ST/SE, GS/GE, ISA/IEA with correct counts and control numbers.
8. **Validate** with the checklist.

---

## Source → 820 field map

| From the source | → 820 segment/element |
|---|---|
| Total payment amount | `BPR02` (recomputed) |
| Payment method / date | `BPR04` (ACH/CHK), `BPR16` |
| Trace number | `TRN02` |
| Employer / sponsor | `N1*PR` loop (payer) |
| Carrier | `N1*PE` loop (payee) + group/policy `REF` |
| Coverage period | `DTM*582` (period) |
| Subscriber ID | `ENT`/`NM1*IL` + `REF*0F` |
| Member premium | `RMR*IK*<invoice/member ref>**<amount>` |
| Retro adjustment | separate `RMR` (+ `ADX` reason) |

---

## Worked example (end-to-end)

### Input — premium register (CSV)

```csv
subscriber_id,name,period,premium,adjustment,reason
EHP0011223,PUBLIC JANE,2026-07,512.40,0,
EHP0044556,DOE JOHN,2026-07,512.40,0,
EHP0077889,PARK RILEY,2026-07,389.75,-389.75,termed 2026-06-30 retro
```

### After extraction + normalization (intermediate)

```json
{
  "group": "GRP-4471",
  "period": "2026-07",
  "payer": { "name": "Example Retail Group LLC", "ein": "123456789" },
  "payee": { "name": "Example Health Plan", "id": "EHP01" },
  "payment": { "method": "ACH_CCP", "date": "2026-07-01", "trace": "ERG20260701PREM" },
  "lines": [
    { "subscriberId": "EHP0011223", "amount": 512.40 },
    { "subscriberId": "EHP0044556", "amount": 512.40 },
    { "subscriberId": "EHP0077889", "amount": 389.75 },
    { "subscriberId": "EHP0077889", "amount": -389.75, "adjustment": "retro termination 2026-06-30" }
  ],
  "totalPayment": 1024.80,
  "balanced": true
}
```

### Output — X12 820 (payload segments)

```
ST*820*0001*005010X218~
BPR*C*1024.8*C*ACH*CCP*01*122099999*DA*1122334455*1123456789**01*021000089*DA*998877665*20260701~
TRN*1*ERG20260701PREM*1123456789~
DTM*582****RD8*20260701-20260731~
N1*PE*EXAMPLE HEALTH PLAN*FI*EHP01~
N1*PR*EXAMPLE RETAIL GROUP LLC*FI*123456789~
ENT*1*2J*EI*EHP0011223~
NM1*IL*1*PUBLIC*JANE~
RMR*IK*GRP-4471**512.4~
ENT*2*2J*EI*EHP0044556~
NM1*IL*1*DOE*JOHN~
RMR*IK*GRP-4471**512.4~
ENT*3*2J*EI*EHP0077889~
NM1*IL*1*PARK*RILEY~
RMR*IK*GRP-4471**389.75~
RMR*IK*GRP-4471-ADJ**-389.75~
ADX*-389.75*52~
SE*17*0001~
```

*Normalisation notes:* BPR02 = 512.40 + 512.40 + 389.75 − 389.75 = **1,024.80 (recomputed)**; the retro-termed member carries a premium line **and** a negative adjustment line with `ADX` reason `52`; TRN02 matches the ACH trace so the carrier can reassociate cash; SE01 = 17 segments counted ST through SE inclusive.

---

## Message structure

```
ISA/GS envelopes
└── ST*820 (005010X218)
    ├── BPR (payment: amount, method, banks, date)
    ├── TRN (reassociation trace)
    ├── DTM*582 (coverage period)
    ├── N1*PE (carrier) / N1*PR (payer)
    └── ENT loop per subscriber
        ├── NM1*IL + REF*0F (member identity)
        └── RMR (premium) [+ RMR/ADX adjustments]
    SE (segment count) — GE/IEA close with matching control numbers
```

---

## Code tables

### BPR payment method (selection)

| BPR04/05 | Meaning |
|---|---|
| `ACH*CCP` | ACH corporate credit + payment order |
| `ACH*CTX` | ACH with the 820 in the addenda |
| `CHK` | Check (820 sent separately) |

### ADX adjustment reasons (selection)

| Code | Meaning |
|---|---|
| `52` | Credit for previous overpayment / retro termination |
| `53` | Remittance for prior underpayment |
| `H1` | Information adjustment |

---

## Calculation rules

- **Balance invariant**: Σ RMR (signed) = BPR02, to the cent. Never force-balance with a plug line; reconcile the register instead.
- Retro changes are **separate signed lines** with ADX reasons — never netted into the current premium.
- Control numbers: ST02 = SE02; SE01 counts ST..SE inclusive; GE/IEA counts and numbers echo GS/ISA.
- Subscriber IDs must equal the 834 enrollment identifiers for auto-posting.

---

## Validation checklist

- [ ] BPR02 recomputed from the member lines; file balances to the cent
- [ ] TRN trace equals the funds-transfer trace (reassociation works)
- [ ] Coverage period DTM present; group/policy references on every RMR
- [ ] Retro adjustments as signed lines with ADX reasons, not netted
- [ ] Subscriber IDs match the 834 enrollment records
- [ ] Envelope counts/control numbers balanced (SE/GE/IEA)
- [ ] Validated against the payer's 820 companion guide before transmission

*Last updated: 2026-07-04 — verify the 005010X218 implementation guide and the carrier's companion guide (identifier qualifiers, adjustment codes) before transmitting.*
