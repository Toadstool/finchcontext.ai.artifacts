# Missing Skills — Coverage Gap Research

Research into regional business / regulatory-compliance skills that this repository
**does not yet cover** but that businesses operating in each region plausibly need.

Scope of review: **all European countries, the United States, and Japan.**

The repository's existing skills cluster around two themes:

1. **E-invoicing & digital tax reporting** (Poland KSeF, Czech, Slovakia) — by far the dominant theme.
2. **Government transparency / public records** (US FOIA).

This gap analysis is therefore weighted toward those themes, since they define what a
"skill" looks like here. Where a region has a distinctive non-invoicing obligation worth
a skill, it is noted under *Other candidate skills*.

> **Caveat:** E-invoicing and tax-reporting mandates change frequently and are subject to
> repeated legislative delay. Every timeline below should be re-verified against the official
> tax-authority source before any skill is authored or relied upon. Dates reflect research as
> of **2026-05**.

---

## Currently covered (for reference)

| Region | Skill | Theme |
|---|---|---|
| Poland | KSeF integration guide | E-invoicing |
| Czech Republic | B2B e-invoicing guide | E-invoicing |
| Slovakia | B2B e-invoicing guide | E-invoicing |
| United States | FOIA request guide | Transparency / public records |

**Observation:** three of four skills are e-invoicing, all in Central Europe. The biggest gaps
are (a) the large EU economies with imminent or already-live mandates, and (b) Japan, which
has a live system and no coverage at all.

---

## Priority gap analysis

Tiers reflect urgency: how soon a business in that region faces a hard obligation, and how
large the affected population is.

### Tier 1 — Live or 2026 mandate, large impact (author first)

| Region | System / format | Status & key dates | Why it's a gap |
|---|---|---|---|
| **Italy** | SdI clearance platform; FatturaPA XML | **Live since 2019** — oldest, broadest B2B clearance mandate in the EU; all domestic invoices route through SdI | Largest uncovered live mandate in Europe |
| **Germany** | XRechnung / ZUGFeRD 2.x; PEPPOL BIS | **Receiving mandatory since Jan 2025.** Issuing: >€800k turnover from **Jan 2027**, all businesses from **Jan 2028** | Largest EU economy; phased deadlines now |
| **France** | Factur-X / UBL 2.1 / CII; PPF portal + accredited PDP platforms | Large & mid-size **send + all receive from Sept 2026**; SMEs/micro **send from Sept 2027**. Plus e-reporting | Major economy, imminent, complex PDP model |
| **Spain** | Verifactu (billing software) + Crea y Crece B2B mandate | Verifactu obligations from **Jan/Jul 2027**; B2B e-invoicing large firms **~Jul 2027**, SMEs **~2028**. 4-day status reporting | Two overlapping regimes; high complexity |
| **Belgium** | Structured EN 16931 via **PEPPOL** (BIS 3.0) | **Mandatory B2B from 1 Jan 2026** (3-month tolerance, conditional). E-reporting planned 2028 | Just went live; PDF no longer valid |
| **Romania** | RO e-Factura; SAF-T (D406) | **B2B mandatory since Jan 2024**, B2C extended through 2025 | Live, broad, also SAF-T reporting |
| **Hungary** | RTIR real-time invoice reporting; NAV Online Számla | **Live** — all B2B/B2C reported in real time since 2021 | Distinct real-time-reporting model, live |
| **Greece** | myDATA platform; e-invoicing via certified providers | Mandatory B2B via myDATA phased in **early 2026** | Going live now |
| **Croatia** | Fiskalizacija 2.0 | **B2B + B2G mandatory from 1 Jan 2026**; non-VAT entities from 2027 | Just went live |
| **Portugal** | SAF-T (PT) monthly; ATCUD + QR codes; CIUS-PT; QES | B2G structured invoicing **from Jan 2026**; PDF without QES invalid **from 2027** | Distinctive SAF-T + QR + QES stack |
| **Japan** | Qualified Invoice System (JCT); **PEPPOL JP PINT** | Qualified Invoice System **live since Oct 2023**; input-credit transition tightens Oct 2026; e-bookkeeping (EBPA) enforcement rising | **No Asian coverage at all**; live system |

### Tier 2 — B2G live / B2B announced or PEPPOL-voluntary (author next)

| Region | System / format | Status |
|---|---|---|
| **Netherlands** | PEPPOL; Simplerinvoicing | B2G mandatory; B2B voluntary, ViDA-driven mandate expected |
| **Denmark** | NemHandel / OIOUBL; PEPPOL | B2G live; new bookkeeping act pushes digital invoicing to SMEs |
| **Sweden** | PEPPOL BIS; Svefaktura legacy | B2G mandatory; B2B mandate under government study |
| **Finland** | Finvoice / PEPPOL; EN 16931 | B2G mandatory; buyer can demand structured e-invoice (since 2020) |
| **Norway** (non-EU) | EHF / PEPPOL | B2G mandatory; SAF-T reporting; strong PEPPOL adoption |
| **Ireland** | PEPPOL (B2G) | B2G live; Revenue consulting on VAT modernisation / B2B mandate |
| **Luxembourg** | PEPPOL (B2G mandatory by size) | B2G phased mandate complete; B2B future |
| **Slovenia** | e-SLOG; PEPPOL | B2G mandatory; B2B mandate proposed |
| **Estonia / Latvia / Lithuania** | PEPPOL; EN 16931 | Latvia B2G + B2B mandate from 2026; Estonia buyer-demand right; Baltic SAF-T variants |
| **Austria** | ebInterface; PEPPOL (USP portal) | B2G mandatory; no B2B mandate yet |
| **Serbia** (non-EU) | SEF (Sistem e-Faktura) | **B2B + B2G live since 2023** — notable live non-EU mandate |

### Tier 3 — Voluntary / B2G-only / minimal current mandate

Bulgaria, Cyprus, Malta, Iceland, Liechtenstein, Switzerland (no general mandate; B2G via
specific channels), and EU-candidate / non-EU states (Ukraine, Moldova, North Macedonia,
Albania, Montenegro, Bosnia & Herzegovina, Kosovo), plus micro-states (Andorra, Monaco,
San Marino). Lower urgency, but useful for completeness once Tier 1–2 exist.

---

## United Kingdom (non-EU, separate treatment)

No general e-invoicing mandate, but a major adjacent obligation is uncovered:

- **Making Tax Digital (MTD) for VAT / Income Tax** — digital record-keeping and API-based
  filing; MTD for Income Tax Self Assessment phasing in from 2026. Strong candidate skill.
- **PEPPOL in the NHS** — mandatory for NHS suppliers; a niche but real skill.
- A 2025 government consultation on e-invoicing adoption means a future B2B framework is plausible.

---

## United States — other candidate skills

The US has **no national e-invoicing mandate**, so the gaps here are different in kind:

- **Sales-tax economic nexus (post-*Wayfair*)** — multi-state registration, thresholds,
  marketplace-facilitator rules, Streamlined Sales Tax. High-value skill for any business
  selling across states.
- **1099 / information-return filing** (1099-NEC, 1099-K) and IRS e-file (IRIS) thresholds.
- **Beneficial Ownership Information (BOI) reporting** under the Corporate Transparency Act —
  status has been volatile (injunctions, scope changes); a skill would need careful
  verification but addresses a real compliance question.
- **State public-records laws** — a natural sibling to the existing federal FOIA skill
  (e.g., California PRA, New York FOIL, Texas PIA). The current skill is federal-only.

---

## Japan — other candidate skills

Beyond the Tier-1 Qualified Invoice / JP PINT skill:

- **Electronic Books Preservation Act (電子帳簿保存法, EBPA)** — mandatory electronic
  retention of electronically-received transaction records; NTA enforcement increasing in 2026.
- **My Number / corporate number** identifiers in invoicing and tax filing.
- **eLTAX / e-Tax** electronic filing for national and local taxes.

---

## Recommended authoring order

1. **Japan — Qualified Invoice System + JP PINT** (live, zero Asian coverage, clear demand).
2. **Italy — SdI / FatturaPA** (largest uncovered live EU mandate).
3. **Germany — XRechnung / ZUGFeRD** (largest EU economy; 2027/2028 deadlines approaching).
4. **France — Factur-X / PPF / PDP** (imminent Sept 2026; complex enough to warrant a guide).
5. **Belgium & Croatia — PEPPOL B2B** (both went live Jan 2026; can share a PEPPOL pattern).
6. **Spain — Verifactu + Crea y Crece**, **Romania — RO e-Factura + SAF-T**,
   **Hungary — RTIR**, **Greece — myDATA**, **Portugal — SAF-T/ATCUD/QES** (round out Tier 1).
7. **US — sales-tax nexus** and **state public-records** (broaden beyond federal FOIA).
8. Tier 2 PEPPOL/B2G countries and the UK MTD skill.

Each new skill should follow the existing template (Overview → Legal status → Formats →
Platform/network access → Requirements → Common issues → Compliance checklist → Resources)
and be registered in `index.md`.

---

## Sources

E-invoicing / tax timelines above were checked against the following (2026-05):

- [France 2026–2027 e-invoicing & e-reporting mandate (Avalara)](https://www.avalara.com/blog/en/europe/2025/09/france-e-invoicing-e-reporting-mandate-2026-2027.html)
- [eInvoicing in France — European Commission](https://ec.europa.eu/digital-building-blocks/sites/spaces/DIGITAL/pages/467108885/eInvoicing+in+France)
- [eInvoicing in Germany — European Commission](https://ec.europa.eu/digital-building-blocks/sites/spaces/DIGITAL/pages/467108886/eInvoicing+in+Germany)
- [Germany e-invoicing explained — ecosio](https://ecosio.com/en/blog/germany-e-invoicing-explained/)
- [Belgium: e-invoicing Jan 2026 / e-reporting 2028 — EDICOM](https://edicomgroup.com/blog/belgium-will-make-b2b-electronic-invoice-mandatory)
- [eInvoicing in Belgium — European Commission](https://ec.europa.eu/digital-building-blocks/sites/spaces/DIGITAL/pages/467108877/eInvoicing+in+Belgium)
- [Spain to mandate B2B e-invoicing by late 2026 — Taxually](https://www.taxually.com/blog/spain-to-introduce-mandatory-b2b-e-invoicing-by-second-half-of-2026)
- [Veri*Factu delay to 2027 — The Invoicing Hub](https://www.theinvoicinghub.com/verifactu-faces-another-delay-now-pushed-to-2027/)
- [JP PINT — Japan Digital Agency](https://www.digital.go.jp/en/policies/electronic_invoice)
- [Qualified Invoice System in Japan — Pagero](https://www.pagero.com/compliance/solutions/qualified-invoice-system-japan)
- [eInvoicing Country Factsheets — European Commission](https://ec.europa.eu/digital-building-blocks/sites/spaces/DIGITAL/pages/467108874/eInvoicing+Country+Factsheets+for+each+Member+State+and+other+countries)
- [2026: The year mandatory e-invoicing sweeps across Europe — VATupdate](https://www.vatupdate.com/2025/11/03/2026-the-year-mandatory-e-invoicing-sweeps-across-europe/)

---

*Last updated: 2026-05-25 — timelines are subject to legislative change; verify against the
relevant tax authority before authoring or acting on any skill.*
