# Parse a CRS Status Message (CRS-STM)

## Skill: Convert an OECD CRS Status Message XML into a validation-error triage report

**Region:** Global (OECD)
**Category:** Tax — AEOI / CRS Status Message XML Schema (CRS-STM), reporting-FI operations
**Does:** Reads the **CRS Status Message** a tax authority (or the CTS route) returns after a CRS submission, extracts the file- and record-level validation results, resolves each error back to the original report's `DocRefId`s, and produces a triage report with the corrections to make — the operational read-back loop for `build-crs-oecd-xml.md`.
**Schema version:** OECD CRS Status Message XML Schema (CRS-STM v2.x; error-code catalogue per the current user guide)

> The status message is how you learn whether the CRS report was **accepted, partially accepted, or rejected**: file-level errors (decryption, schema, duplicate MessageRefId) kill the whole transmission; record-level errors name individual `DocRefId`s that must be **corrected with `OECD2`/`OECD3` records referencing them** — never by resending the whole file as new data. Error-code catalogues are versioned; map unknown codes against the current CRS Status Message user guide rather than guessing.

---

## When this applies

- Reporting financial institutions / their service providers after any CRS submission — domestic portal or CTS-relayed — when a `CRSStatusMessage` XML lands back.
- Same triage pattern applies to jurisdictions that return the equivalent national status formats; map fields by meaning.

---

## Parsing procedure

1. **Read the XML.** Identify the envelope: `MessageSpec` (who is reporting the status, timestamps) and the `OriginalMessage` reference — the `MessageRefId` of **your** submission being adjudicated.
2. **Extract the overall status:** `ValidationResult/Status` — `Accepted`, `Rejected`, or partially accepted (accepted with record errors, per the schema's status enumeration).
3. **Extract file-level errors:** `ValidationErrors/FileError` — code + details. These apply to the entire transmission (schema failure, decryption, duplicate MessageRefId, wrong receiving country).
4. **Extract record-level errors:** `ValidationErrors/RecordError` — code, details, and the `DocRefIDInError` list pointing at specific account reports / reporting-FI records in the original file.
5. **Resolve each `DocRefIdInError`** against the submitted report: which account, which section (ReportingFI vs AccountReport), what the error code means.
6. **Classify the fix:** file-level → repair and resubmit the whole message (new MessageRefId); record-level → build correction records (`DocTypeIndic OECD2` amend / `OECD3` delete, `CorrDocRefId` = the erroring DocRefId) in a new message.
7. **Emit the triage report** (JSON below): status, error table, and the correction work-list; hand the corrections plan back into the CRS build skill.

---

## Source → triage field map

| From the status message | → Triage field |
|---|---|
| `MessageSpec/MessageRefId` | `statusMessageId` |
| Original submission reference | `originalMessageRefId` |
| Overall validation status | `status` |
| `FileError/Code` + `Details` | `fileErrors[]` |
| `RecordError/Code` + `Details` | `recordErrors[].code/details` |
| `RecordError/DocRefIDInError` | `recordErrors[].docRefId` |
| (resolved) account/section | `recordErrors[].resolvedTo` |
| (derived) fix type | `recordErrors[].action` (`OECD2` amend / `OECD3` delete / resubmit) |

---

## Worked example (end-to-end)

### Input — CRS status message (received XML)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<CrsStatusMessage xmlns="urn:oecd:ties:csm:v2">
  <MessageSpec>
    <TransmittingCountry>SG</TransmittingCountry>
    <ReceivingCountry>SG</ReceivingCountry>
    <MessageRefId>SGSTM2026-000442</MessageRefId>
    <Timestamp>2026-06-12T08:40:00</Timestamp>
  </MessageSpec>
  <OriginalMessage>
    <OriginalMessageRefId>SG2026SG-FI001-CRS-0007</OriginalMessageRefId>
  </OriginalMessage>
  <ValidationResult>
    <Status>Accepted with errors</Status>
  </ValidationResult>
  <ValidationErrors>
    <RecordError>
      <Code>60007</Code>
      <Details>TIN not in expected format for jurisdiction DE</Details>
      <DocRefIDInError>SG2026SG-FI001-CRS-0007-AR-00023</DocRefIDInError>
    </RecordError>
    <RecordError>
      <Code>60009</Code>
      <Details>Account balance negative but account not closed</Details>
      <DocRefIDInError>SG2026SG-FI001-CRS-0007-AR-00031</DocRefIDInError>
    </RecordError>
  </ValidationErrors>
</CrsStatusMessage>
```

### Output — triage report (JSON)

```json
{
  "statusMessageId": "SGSTM2026-000442",
  "originalMessageRefId": "SG2026SG-FI001-CRS-0007",
  "status": "ACCEPTED_WITH_ERRORS",
  "fileErrors": [],
  "recordErrors": [
    {
      "code": "60007",
      "details": "TIN not in expected format for jurisdiction DE",
      "docRefId": "SG2026SG-FI001-CRS-0007-AR-00023",
      "resolvedTo": {"section": "AccountReport", "account": "DE44500105175407324931",
                     "holder": "MUELLER, KLAUS"},
      "action": "OECD2",
      "fix": "Correct the DE TIN format (expected 11-digit IdNr); resend this AccountReport as OECD2 with CorrDocRefId = the erroring DocRefId"
    },
    {
      "code": "60009",
      "details": "Account balance negative but account not closed",
      "docRefId": "SG2026SG-FI001-CRS-0007-AR-00031",
      "resolvedTo": {"section": "AccountReport", "account": "SG12DBSS0000123456",
                     "holder": "TAN, MEI"},
      "action": "OECD2",
      "fix": "Balance must be >= 0 unless AccountClosed=true; set balance 0.00 or mark closed per the facts"
    }
  ],
  "resubmission": {
    "type": "correction-message",
    "newMessageRefId": "SG2026SG-FI001-CRS-0008",
    "records": 2,
    "note": "Only the two erroring AccountReports are resent, as OECD2 with CorrDocRefId; accepted records are NOT resent"
  }
}
```

The two erroring `DocRefId`s were resolved back to their accounts in the submitted file; the plan resends **only** those records as `OECD2` corrections in a new message — resending accepted records would create duplicates (itself a record error).

---

## Document structure (of the incoming message)

```
CrsStatusMessage
├── MessageSpec           (status-message id, countries, timestamp)
├── OriginalMessage       (your MessageRefId being adjudicated)
├── ValidationResult      (Accepted / Accepted with errors / Rejected)
└── ValidationErrors
    ├── FileError ...     (whole-transmission failures)
    └── RecordError ...   (code + details + DocRefIDInError list)
```

---

## Code tables

### Error families (map exact codes against the current CRS-STM user guide)

| Range / kind | Meaning | Fix path |
|---|---|---|
| File: decryption/threat | Transmission-security failure | Re-encrypt, resubmit whole file |
| File: schema validation | XML fails XSD | Fix generator, resubmit whole file |
| File: duplicate MessageRefId | Reused message id | New MessageRefId, resubmit |
| Record: `60xxx` id/format errors | TIN/date/country format issues | `OECD2` amend the record |
| Record: duplicate DocRefId | Reused record id | Amend with unique ids |
| Record: logic errors (balance/closed, missing holder) | Business-rule failures | `OECD2` amend (or `OECD3` delete if wrongly reported) |

### Correction semantics: `OECD2` amend (CorrDocRefId → the record being replaced) · `OECD3` delete · corrections go in a **new** message with a fresh MessageRefId

---

## Consistency rules

- Every `DocRefIDInError` must resolve to a record in the original submission — an unresolvable id means you're triaging against the wrong file; stop and confirm.
- File-level errors supersede record-level triage: a `Rejected` status means nothing was accepted, and the fix is resubmission of everything (new MessageRefId), not corrections.
- Correction records must repeat the **full corrected record**, not a delta, with `CorrDocRefId` chains never skipping a generation (always reference the latest accepted/erroring id).
- Track state per record: submitted → accepted / in-error → corrected; a record still in-error after a correction round is an escalation, not a loop.

---

## Validation checklist

- [ ] Original MessageRefId matches the submission being triaged
- [ ] Overall status read correctly (rejected ≠ accepted-with-errors — different fix paths)
- [ ] Every record error resolved to its account/section; unresolvable ids flagged
- [ ] Error codes mapped against the current CRS-STM catalogue (no guessed meanings)
- [ ] Correction plan uses OECD2/OECD3 with CorrDocRefId, new MessageRefId, and resends only erroring records
- [ ] Record-state ledger updated so the next status message can be triaged incrementally

---

*Last updated: 2026-07-04 — verify the CRS Status Message schema version and error-code catalogue against the current OECD AEOI technical documentation.*
