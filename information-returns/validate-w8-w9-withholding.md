# Validate W-9 / W-8 Series Forms & Determine Withholding

## Skill: Convert a payee tax form into a validated withholding determination record

**Region:** United States
**Category:** Information Returns & Withholding — Payee Documentation (W-9 / W-8BEN / W-8BEN-E / W-8IMY / W-8ECI)
**Does:** Takes a payee's W-9 or W-8-series form (extracted text or field data) plus the payment type and produces a **structured validation record** — completeness and consistency checks, chapter 3/4 status, treaty-claim evaluation, the resulting **withholding rate**, and the routing decision (**1099 vs 1042-S reporting**) — the intake step for the whole information-returns cycle.
**Standard:** IRS Forms W-9 / W-8 series and instructions; IRC chapters 3, 4 (FATCA), 24 (backup withholding)

> The AI validates and computes the documentation-driven outcome; it does not give tax advice, and an ambiguous treaty claim goes to a withholding-tax specialist, not to a guess. Rules of thumb the record must encode: an invalid or expired form means **presumption rules** (30% NRA withholding or 24% backup withholding, by context); W-8 forms expire the **third full calendar year** after signature; a US mailing address on a W-8 or a PO-box-only address is a **curable red flag** that blocks treaty benefits until cured.

---

## When this applies

- Vendor/payee onboarding, before the first reportable payment.
- Re-validation at expiry, on a change in circumstances, or in a documentation remediation project.
- Feeds the 1099-IRIS, TIN-matching and 1042-S skills: this record decides which of them applies.

---

## Validation procedure

1. **Read the source.** Accept the form's fields (extracted PDF text, JSON, or keyed values) and the payment context (income type, source, gross amount). Identify which form was provided.
2. **Check form completeness** — required lines per form type (name, entity type, TIN/FTIN, certifications, signature + date); W-8BEN-E additionally needs a chapter 4 (FATCA) status box and, for treaty claims, the limitation-on-benefits (LOB) box.
3. **Check consistency** — name vs TIN type, country of residence vs treaty claimed, US indicia (US address, US phone) vs foreign status; flag every contradiction with its cure.
4. **Evaluate the claim** — W-9: US person → no NRA withholding, backup withholding only if no TIN / B-notice; W-8: is the income **US-source and FDAP**? Does the treaty article claimed cover the income type? Is the LOB certified? Is a US TIN (or FTIN) present where the treaty rate requires one?
5. **Determine the rate** — statutory 30% NRA; reduced treaty rate when the claim validates; 0% for foreign-source or ECI (W-8ECI with US TIN); 24% backup withholding for a US payee with missing/incorrect TIN.
6. **Route the reporting** — W-9 payees → 1099 family (and TIN matching); W-8 payees receiving US-source FDAP → **1042-S** with the right income and exemption codes.
7. **Set the expiry** — signature date → December 31 three full years later (W-9s don't expire absent change).
8. **Emit the record** and the checklist.

---

## Source → validation-record field map

| From the source | → record field |
|---|---|
| Form type | `form` |
| Payee name / entity type | `payee.name`, `payee.entityType` |
| TIN / FTIN | `payee.tin`, `payee.ftin` |
| Country of tax residence | `payee.country` |
| Treaty article + rate claimed | `treatyClaim.article`, `claimedRate` |
| LOB box (W-8BEN-E) | `treatyClaim.lob` |
| Chapter 4 status box | `fatca.status` |
| Signature date | `signed`, `expires` |
| Payment context | `payment.incomeType`, `source`, `amount` |
| — computed — | `checks[]`, `withholding.rate`, `reporting.route` |

---

## Worked example (end-to-end)

### Input — W-8BEN-E extract + payment context

```
Form W-8BEN-E: Beispiel Software GmbH, corporation, Germany.
Chapter 4 status: Active NFFE. FTIN DE123456789 (no US TIN).
Part III treaty claim: Germany treaty, royalties article 12, 0% rate,
LOB box checked: company with an item of income meeting the derivative benefits test... [box: publicly traded corporation].
Signed 2024-09-12 by CFO.
Payment: software license royalties, US-source, $80,000/year.
```

### Output — validation & withholding determination record

```json
{
  "form": "W-8BEN-E",
  "payee": { "name": "Beispiel Software GmbH", "entityType": "corporation", "country": "DE", "tin": null, "ftin": "DE123456789" },
  "fatca": { "status": "active_nffe", "withholdable30pct": false },
  "payment": { "incomeType": "royalties", "sourceUS": true, "fdap": true, "amount": 80000 },
  "treatyClaim": { "treaty": "US-Germany", "article": "12", "claimedRate": 0, "lob": "publicly_traded_corporation" },
  "checks": [
    { "check": "required_lines_complete", "result": "pass" },
    { "check": "signature_within_validity", "result": "pass", "detail": "signed 2024-09-12; valid through 2027-12-31" },
    { "check": "us_indicia", "result": "pass", "detail": "no US address or phone" },
    { "check": "ftin_present_for_treaty_claim", "result": "pass" },
    { "check": "income_type_matches_article", "result": "pass", "detail": "royalties -> Art. 12" },
    { "check": "lob_certified", "result": "pass" }
  ],
  "withholding": { "statutoryRate": 30, "appliedRate": 0, "basis": "valid treaty claim, Art. 12 royalties, LOB certified" },
  "reporting": { "route": "1042-S", "incomeCode": "12", "exemptionCode": "04", "chapter": 3 },
  "expires": "2027-12-31",
  "escalations": []
}
```

*Normalisation notes:* validity = signature year 2024 + three full calendar years → **2027-12-31**; income code `12` (other royalties) and exemption code `04` (treaty) drive the downstream **1042-S** skill; had the FTIN been missing, `appliedRate` would revert to **30** and an escalation would list the cure.

---

## Record structure

```
Validation record
├── Form + payee identity (TIN/FTIN, entity type, country)
├── FATCA (chapter 4) status
├── Payment context (income type, source, FDAP)
├── Treaty claim (article, rate, LOB)
├── checks[] (pass/fail + cure per failure)
├── Withholding determination (statutory vs applied + basis)
├── Reporting route (1099 family / 1042-S + codes)
└── Expiry + escalations
```

---

## Code tables

### Form selector

| Payee | Form |
|---|---|
| US person (individual or entity) | `W-9` |
| Foreign individual | `W-8BEN` |
| Foreign entity (beneficial owner) | `W-8BEN-E` |
| Foreign intermediary / flow-through | `W-8IMY` (+ withholding statement) |
| Foreign person, income effectively connected | `W-8ECI` (US TIN mandatory) |

### Default rates when documentation fails

| Situation | Rate |
|---|---|
| Foreign payee, US-source FDAP, no valid W-8 | `30%` NRA (presumption rules) |
| US payee, missing/incorrect TIN | `24%` backup withholding |
| Valid treaty claim | Treaty rate (0–15% typical) |
| W-8ECI valid with US TIN | `0%` (payee reports on a US return) |

---

## Calculation rules

- **Expiry** = 2027-12-31 for a form signed any day in 2024 (signature year + 3 full years); a change in circumstances invalidates earlier.
- **Treaty rate applies only if**: form valid + income type matches the article + residence country has the treaty + LOB certified (entities) + TIN/FTIN requirement met.
- **FATCA first**: a chapter 4 withholdable payment to a non-participating FFI takes 30% regardless of treaty; document the chapter applied (3 vs 4).
- Withholding on gross; no netting.

---

## Validation checklist

- [ ] Correct form for the payee type; all required lines and signature present
- [ ] TIN/FTIN format valid; W-9 TINs queued for the bulk TIN-matching skill
- [ ] US indicia contradictions surfaced with cures, treaty benefits withheld until cured
- [ ] Income type ↔ treaty article ↔ LOB chain verified for every reduced rate
- [ ] Applied rate + chapter + 1042-S income/exemption codes (or 1099 route) stated
- [ ] Expiry date computed; re-solicitation calendar entry suggested
- [ ] Ambiguous claims escalated — never resolved by assumption

*Last updated: 2026-07-04 — verify current form revisions, treaty rates/LOB provisions (IRS Tax Treaty Tables) and 1042-S code lists against the current instructions before relying on a determination.*
