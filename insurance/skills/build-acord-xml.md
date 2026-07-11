# Build an ACORD P&C Data Message (XML)

## Skill: Convert policy or claim data into an ACORD P&C/Surety XML message

**Region:** United States (ACORD is a global standard; this skill targets US P&C usage)
**Category:** Insurance — ACORD data exchange (P&C / Surety)
**Does:** Takes policy, quote, or first-notice-of-loss (claim) data and produces an **ACORD XML** message — the standard envelope (`ACORD` → `*SvcRq`) carriers, agencies, MGAs and systems use to exchange P&C insurance transactions.
**Standard:** ACORD Property & Casualty / Surety XML Standards (e.g. AL3 → XML lineage; ACORD PCS messages) — versioned

> ACORD defines the **data exchange** language for insurance. A message is wrapped in an `ACORD` root with a `SignonRq` (authentication/audit) and one service request such as `ClaimsNotificationAddRq` (first notice of loss), `PolicyAddRq`, or `*PolicyQuoteInqRq`. Parties, locations, coverages and amounts follow ACORD's typed aggregates and **code lists**. ACORD standards are **versioned and licensed** — confirm the version and message type your trading partner expects, and validate against the partner's ACORD schema before sending.

---

## When this applies

- Carrier ↔ agency/broker ↔ MGA exchange of P&C transactions: new business, quotes, policy changes, claims (FNOL), and reinsurance.
- System-to-system integration where the counterparty consumes ACORD XML (not the paper ACORD *forms*, which are a separate ACORD product).

---

## Input data required

| Group | Fields |
|---|---|
| Sign-on | sender/receiver client IDs, timestamp, transaction GUID |
| Producer / insured | agency code, named insured, addresses, contact, tax/legal IDs |
| Policy | policy number, LOB (`CommlAuto`, `HomeLine`, `WorkCompLine`…), effective/expiration dates, status |
| Loss (FNOL) | loss date/time, loss location, cause-of-loss code, description, reporter |
| Coverage / amounts | coverage codes, limits, deductibles, premium, claim reserves/payments |

If a required identifier (policy number, named insured, loss date) is missing, **ask** — do not invent it.

---

## Conversion procedure

1. **Read the source** — claim/policy record as CSV, JSON or pasted text.
2. **Pick the message** — e.g. `ClaimsNotificationAddRq` for FNOL, `PolicyAddRq` for new business.
3. **Build the sign-on** — `SignonRq` with `SignonPswd`/client IDs, `ClientDt`, and a unique transaction GUID for idempotency/audit.
4. **Populate parties and risk** — `InsuredOrPrincipal`, `Producer`, `Addr`, `Location`, and the LOB aggregate (`ClaimsOccurrence`, coverages).
5. **Map codes** — line of business, cause of loss, address type, party role from ACORD code lists.
6. **Emit** the `ACORD` XML and **validate** against the partner's schema.

---

## Source → ACORD field map (FNOL, representative)

| From the source | → ACORD element |
|---|---|
| Sender system ID | `ACORD/SignonRq/SignonPswd/CustId/SPName` |
| Transaction GUID | `*SvcRq/RqUID` |
| Policy number | `ClaimsNotificationAddRq/.../PolicyNumber` |
| Named insured | `InsuredOrPrincipal/GeneralPartyInfo/NameInfo/CommlName/CommercialName` |
| Loss date/time | `ClaimsOccurrence/LossDt` / `LossTime` |
| Cause of loss | `ClaimsOccurrence/LossCause/.../OtherOrPriorName` (+ `com.*` code) |
| Loss location | `ClaimsOccurrence/Location/Addr` |

---

## Structure (ACORD message)

```
ACORD
├── SignonRq            (auth: SignonPswd/CustId, ClientDt, ClientApp)
└── InsuranceSvcRq
    ├── RqUID           (unique request id)
    └── ClaimsNotificationAddRq      (or PolicyAddRq / HomePolicyQuoteInqRq …)
        ├── Producer / InsuredOrPrincipal
        ├── ClaimsOccurrence         (LossDt, LossCause, Location, Remarks)
        └── <LOB>LineBusiness        (coverages, limits, deductibles)
```

---

## Code tables (illustrative — confirm the partner's ACORD code lists)

### Line of business (`LOBCd`)

| Code | LOB |
|---|---|
| `AUTOB` | Commercial Auto |
| `HOME` | Homeowners |
| `WORK` | Workers Compensation |
| `CGL` | Commercial General Liability |

### Common cause-of-loss (P&C)

| Code | Meaning |
|---|---|
| `Collision` | Auto collision |
| `Fire` | Fire |
| `Water` | Water damage |
| `Theft` | Theft / burglary |

---

## Calculation rules

- **`RqUID`** must be a unique GUID per request; reuse only for idempotent retransmission of the *same* transaction.
- Dates in **`YYYY-MM-DD`**, times in **`hh:mm:ss`**; currency amounts carry an `Amt` with an ISO currency where the schema requires.
- Coverage limit/deductible aggregates must be internally consistent with the LOB selected.

---

## Worked example (FNOL — end-to-end)

### Input — first notice of loss

```
Sender ACME-CMS → Carrier. Policy CAP0099887, named insured "Riverside Logistics LLC".
Loss 2026-02-14 08:30, commercial auto collision at 100 Dock St, Cleveland, OH 44113.
Reported by driver J. Pak. Estimated reserve $25,000.
```

### Output — ACORD XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<ACORD xmlns="http://www.ACORD.org/standards/PC_Surety/ACORD1/xml/">
  <SignonRq>
    <SignonPswd>
      <CustId><SPName>com.acme</SPName><CustLoginId>ACME-CMS</CustLoginId></CustId>
    </SignonPswd>
    <ClientDt>2026-02-14T08:35:00</ClientDt>
    <CustLangPref>en-US</CustLangPref>
    <ClientApp><Org>Acme Claims</Org><Name>CMS</Name><Version>4.1</Version></ClientApp>
  </SignonRq>
  <InsuranceSvcRq>
    <RqUID>7c9e6679-7425-40de-944b-e07fc1f90ae7</RqUID>
    <ClaimsNotificationAddRq>
      <RqUID>7c9e6679-7425-40de-944b-e07fc1f90ae7</RqUID>
      <TransactionRequestDt>2026-02-14</TransactionRequestDt>
      <InsuredOrPrincipal>
        <GeneralPartyInfo>
          <NameInfo><CommlName><CommercialName>Riverside Logistics LLC</CommercialName></CommlName></NameInfo>
        </GeneralPartyInfo>
        <InsuredOrPrincipalInfo><InsuredOrPrincipalRoleCd>Insured</InsuredOrPrincipalRoleCd></InsuredOrPrincipalInfo>
      </InsuredOrPrincipal>
      <ClaimsOccurrence>
        <PolicyNumber>CAP0099887</PolicyNumber>
        <LOBCd>AUTOB</LOBCd>
        <LossDt>2026-02-14</LossDt>
        <LossTime>08:30:00</LossTime>
        <LossCause><OtherOrPriorName>Collision</OtherOrPriorName></LossCause>
        <Location>
          <Addr>
            <Addr1>100 Dock St</Addr1><City>Cleveland</City>
            <StateProvCd>OH</StateProvCd><PostalCode>44113</PostalCode>
          </Addr>
        </Location>
        <Remarks>Driver J. Pak reported rear-end collision; vehicle drivable.</Remarks>
        <ClaimsPayment>
          <ReserveAmt><Amt>25000</Amt></ReserveAmt>
        </ClaimsPayment>
      </ClaimsOccurrence>
    </ClaimsNotificationAddRq>
  </InsuranceSvcRq>
</ACORD>
```

Normalisation shown: loss date split into `LossDt` (`2026-02-14`) and `LossTime` (`08:30:00`); LOB mapped to `AUTOB`; the same `RqUID` GUID appears at both the service and message level for traceability; reserve carried as a numeric `Amt`.

---

## Validation checklist

- [ ] Correct **ACORD version** and **message type** for the trading partner
- [ ] `SignonRq` present with sender/receiver identification and timestamp
- [ ] Unique **`RqUID`** GUID; reused only for idempotent retransmission
- [ ] Required parties (insured/principal, producer) and policy number present
- [ ] LOB, cause-of-loss, address and role **codes** drawn from ACORD code lists
- [ ] Dates `YYYY-MM-DD`, times `hh:mm:ss`; amounts numeric with currency where required
- [ ] Message well-formed and **validates against the partner's ACORD schema**

---

*Last updated: 2026-06-20 — ACORD P&C/Surety XML standards are versioned and licensed; confirm the message type, version, namespace and code lists required by your trading partner, and validate against their published ACORD schema before sending.*
