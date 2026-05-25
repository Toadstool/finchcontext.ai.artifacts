# Japan Qualified Invoice System Guide
## Skill: Qualified Invoice System (インボイス制度) for Japanese Businesses

---

## Skill Overview

**Name:** Japan Qualified Invoice System Guide
**Region:** Japan (日本)
**Category:** Qualified Invoice
**Applies to:** Businesses making taxable supplies subject to Japanese Consumption Tax (JCT / 消費税)

---

## What This Skill Covers

Japan's Qualified Invoice System (適格請求書等保存方式, commonly インボイス制度) governs how Japanese Consumption Tax (JCT) input credits are claimed. To let customers claim input tax credit, a seller must be a registered qualified invoice issuer and issue invoices that meet specific content rules. This skill covers registration, mandatory fields, the input credit transition, and digital invoicing.

---

## Current Legal Status

| Item | Status |
|---|---|
| System in force | Since 1 October 2023 |
| Who can issue qualified invoices | Only registered qualified invoice issuers (適格請求書発行事業者) |
| Effect on buyers | Input JCT credit generally requires a qualified invoice from a registered issuer |
| Transitional relief | Time-limited partial credit for purchases from non-registered (e.g. tax-exempt) suppliers, tapering down over the transition period |

---

## Registration as a Qualified Invoice Issuer

1. **Assess your status** — only JCT taxable enterprises can register; tax-exempt small businesses must first elect to become taxable.
2. **Apply to the National Tax Agency (NTA)** — submit the registration application (e-Tax or paper).
3. **Receive a registration number** — issued in the form `T` followed by a 13-digit number (T + corporate/individual number).
4. **Publish on invoices** — the registration number must appear on every qualified invoice you issue.
5. **Verify counterparties** — confirm a supplier's registration number via the NTA's public lookup site.

---

## Mandatory Fields on a Qualified Invoice

A 適格請求書 must contain:

| # | Field |
|---|---|
| 1 | Name of the qualified invoice issuer and their registration number (T + 13 digits) |
| 2 | Transaction date |
| 3 | Description of the goods or services (noting items eligible for the reduced 8% rate) |
| 4 | Amount by tax rate — taxable base totalled separately for the 10% and 8% rates |
| 5 | Consumption tax amount by rate |
| 6 | Name of the recipient (the customer) |

A simplified qualified invoice (適格簡易請求書) is permitted for certain retail-type businesses (e.g. retail, restaurants, taxis) and may omit the recipient's name.

---

## Multiple Tax Rates

JCT applies at two rates, so invoices must separate them:

| Rate | Applies to |
|---|---|
| 10% | Standard rate — most goods and services |
| 8% | Reduced rate — food and beverages (excluding alcohol and eating-out) and subscription newspapers |

Totals and tax amounts must be shown per rate.

---

## Digital Invoicing — JP PINT / Peppol

Japan has adopted the Peppol network with the **JP PINT** specification as the standard for structured digital invoices:

1. JP PINT is the Japanese localisation of Peppol International (PINT) billing.
2. Sending/receiving requires connection through a Peppol Access Point (or compatible service).
3. Digital Agency (デジタル庁) is the Japanese Peppol Authority overseeing the standard.
4. Structured e-invoices still must carry all qualified-invoice mandatory fields, including the registration number.

---

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|---|---|---|
| Customer cannot claim input credit | Invoice issued by a non-registered seller | Register as a qualified invoice issuer and show the T-number |
| Registration number not recognised | Typo or unregistered counterparty | Verify on the NTA qualified-issuer lookup site |
| Tax amounts queried | Rates not separated by 10% / 8% | Show taxable base and tax amount per rate |
| Tax-exempt supplier losing customers | Buyers cannot fully credit input tax | Evaluate electing taxable status to register |
| JP PINT delivery fails | Counterparty not on Peppol | Confirm the recipient's Peppol participant ID; use an agreed fallback |

---

## Compliance Checklist

- [ ] Registration status decided (taxable election made if previously tax-exempt)
- [ ] Registered with the NTA and T + 13-digit number obtained
- [ ] Registration number printed on all qualified invoices
- [ ] Invoice template includes all six mandatory fields
- [ ] Taxable base and tax shown separately for 10% and 8% rates
- [ ] Supplier registration numbers verified via NTA lookup before claiming credit
- [ ] Qualified invoices retained for the statutory period (generally 7 years)
- [ ] JP PINT / Peppol connection evaluated for structured e-invoicing

---

## Resources

- National Tax Agency (国税庁, NTA): nta.go.jp
- Qualified invoice issuer public lookup: invoice-kohyo.nta.go.jp
- Digital Agency (Japan Peppol Authority): digital.go.jp
- JP PINT specification: published by the Digital Agency / OpenPeppol

---

*Last updated: 2026-05-25 — transitional credit percentages and dates change over the phase-in period; confirm current NTA guidance before relying on this document*
