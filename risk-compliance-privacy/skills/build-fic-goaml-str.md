# Build a FIC Suspicious Transaction Report (goAML XML)

## Skill: Convert a suspicious-activity case into a South African FIC goAML STR/SAR XML

**Region:** South Africa
**Category:** AML — FIC suspicious & unusual transaction reporting (goAML)
**Does:** Takes a flagged case and produces a **Financial Intelligence Centre (FIC)** report as **goAML XML** — a Suspicious Transaction/Activity Report (**STR/SAR**) or related regulatory report — for submission through the FIC's **goAML** registration and reporting portal under the FIC Act.
**Standard:** Financial Intelligence Centre Act 38 of 2001 (FIC Act) · FIC goAML schema (UNODC goAML) · FIC registration & reporting guidance

> Accountable and reporting institutions must file **STRs/SARs** (and other reports such as CTR/CTRA cash-threshold reports) to the **FIC** via **goAML**. The XML follows the UNODC **goAML** schema: a `report` envelope with the **reporting entity** (`rentity_id`), the **reporting person**, one or more `transaction` blocks (with `t_from`/`t_to` parties and accounts) or activity, the **indicators**, and the **reason** narrative. The FIC's accepted schema version and code lists are **versioned** — confirm the **current FIC goAML schema, report codes and indicator lists** before generating.

---

## When this applies

- Accountable/reporting institutions registered with the FIC (banks, attorneys, estate agents, dealers, etc.).
- Suspicious or unusual transactions/activity (STR/SAR), and threshold/cash reports where applicable.
- Submission within the statutory period after the suspicion is formed.

---

## Input data required

| Group | Fields |
|---|---|
| Report | reporting entity id (`rentity_id`), report code (STR/SAR/…), submission date, FIC reference (if a correction) |
| Reporting person | name, role, contact at the institution |
| Transaction(s) | transaction number, date, amount (local ZAR), `t_from` / `t_to` parties & accounts, funds type/channel |
| Subject(s) | person/entity details: name, DOB/registration, ID/passport, address, nationality |
| Indicators | the suspicion indicator code(s) |
| Reason | free-text narrative explaining the grounds for suspicion |

If a required element (rentity_id, transaction amount, a subject identifier) is missing, **ask** — do not fabricate identifiers or amounts.

---

## Conversion procedure

1. **Read the source** — case file / transaction list (CSV/JSON/pasted).
2. **Choose the report code** — STR/SAR vs another report type.
3. **Model the transaction(s)** — `t_from`/`t_to` with party and account sub-objects; amounts in ZAR.
4. **Add subjects & indicators** — persons/entities and the suspicion indicator code(s).
5. **Write the reason** — a clear narrative of the grounds for suspicion.
6. **Emit the goAML XML** and **validate** against the FIC schema before portal upload.

---

## Source → goAML field map (representative)

| From the source | → goAML element |
|---|---|
| Reporting entity id | `report/rentity_id` |
| Report code | `report/report_code` |
| Submission date | `report/submission_date` |
| Transaction number | `transaction/transactionnumber` |
| Transaction date | `transaction/date_transaction` |
| Amount (ZAR) | `transaction/amount_local` |
| Originator party/account | `transaction/t_from` |
| Beneficiary party/account | `transaction/t_to` |
| Suspicion indicator | `report/.../indicators` |
| Narrative | `report/reason` |

---

## Structure (goAML XML)

```
report
├── rentity_id / rentity_branch / submission_code / report_code / submission_date
├── reporting_person      (the institution's reporting officer)
├── transaction (1..n)
│   ├── transactionnumber / date_transaction / amount_local
│   ├── t_from / t_from_my_client   (party + account)
│   └── t_to   / t_to_my_client     (party + account)
├── indicators
└── reason                (narrative)
```

---

## Code tables (illustrative — confirm the FIC code lists)

### Report codes

| Code | Meaning |
|---|---|
| `STR` | Suspicious Transaction Report |
| `SAR` | Suspicious Activity Report |
| `CTR` | Cash Threshold Report |

### Funds type (illustrative)

| Code | Meaning |
|---|---|
| `K` | Cash |
| `L` | Electronic transfer |

---

## Calculation rules

- **`amount_local`** in ZAR with two decimals; the sum of transaction amounts is the reported value.
- Each transaction has a consistent `t_from`/`t_to` (party + account); "my client" variants where the institution's own customer is involved.
- Dates ISO `YYYY-MM-DD`; identifiers carried verbatim.

---

## Worked example (STR — end-to-end)

### Input — case

```
Reporting entity 7001 (Example Bank), officer Thabo Mokoena (Compliance Officer); report submitted 2026-02-10 09:00.
Transaction TX-55120 on 2026-02-09 14:22 at Johannesburg, ZAR 245,000.00:
  from: account 62012345678 (client J. Dlamini) → to: account MU000999888 at Foreign Bank, country MU, electronic transfer
Subject: Jabu Dlamini, DOB 1985-03-12, ID 8503125012083, nationality ZA.
Indicator: rapid pass-through inconsistent with profile. Reason: layering of unexplained funds.
```

### Output — goAML XML (extract)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<report xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <rentity_id>7001</rentity_id>
  <submission_code>E</submission_code>
  <report_code>STR</report_code>
  <submission_date>2026-02-10T09:00:00</submission_date>
  <reporting_person>
    <first_name>Thabo</first_name>
    <last_name>Mokoena</last_name>
    <title>Compliance Officer</title>
  </reporting_person>
  <transaction>
    <transactionnumber>TX-55120</transactionnumber>
    <transaction_location>Johannesburg</transaction_location>
    <date_transaction>2026-02-09T14:22:00</date_transaction>
    <transmode_code>L</transmode_code>
    <amount_local>245000.00</amount_local>
    <t_from_my_client>
      <from_funds_code>L</from_funds_code>
      <from_account>
        <institution_name>Example Bank</institution_name>
        <account>62012345678</account>
        <signatory>
          <t_person>
            <first_name>Jabu</first_name>
            <last_name>Dlamini</last_name>
            <birthdate>1985-03-12</birthdate>
            <ssn>8503125012083</ssn>
            <nationality1>ZA</nationality1>
          </t_person>
        </signatory>
      </from_account>
    </t_from_my_client>
    <t_to>
      <to_funds_code>L</to_funds_code>
      <to_account>
        <institution_name>Foreign Bank</institution_name>
        <account>MU000999888</account>
        <country>MU</country>
      </to_account>
    </t_to>
  </transaction>
  <reason>Rapid pass-through of unexplained funds inconsistent with the client's profile; suspected layering.</reason>
</report>
```

Normalisation shown: `amount_local` in ZAR with two decimals; the customer side modelled as `t_from_my_client` (the bank's own client) and the foreign side as `t_to` with `country=MU`; ID carried in `ssn`; report code `STR`.

---

## Validation checklist

- [ ] **Current FIC goAML schema**, report codes and indicator lists used
- [ ] `rentity_id` and reporting person present; report code correct (STR/SAR/CTR)
- [ ] Each transaction has consistent `t_from`/`t_to` parties and accounts; **amounts in ZAR**
- [ ] Subject identifiers (ID/passport, DOB, nationality) present
- [ ] Indicator code(s) set; **reason narrative** explains the grounds for suspicion
- [ ] XML well-formed and **validates against the FIC goAML schema** before portal upload

---

*Last updated: 2026-09-27 — the FIC goAML schema version, report codes and indicator lists are updated by the Financial Intelligence Centre; confirm the current schema, codes and reporting obligations against FIC guidance before submitting.*
