# Build a Federal Court Discovery Load File (Default Document Protocol)

## Skill: Convert a reviewed document set into a Federal Court of Australia discovery load file

**Region:** Australia
**Category:** Legal — e-discovery (Federal Court Default Document Management Protocol)
**Does:** Takes a processed/reviewed document set and produces a **discovery load file** (a delimited metadata file, plus image/native references) conforming to the **Federal Court of Australia Default Document Management Protocol**, for exchange between parties and loading into review platforms.
**Standard:** Federal Court of Australia Central Practice Note (CPN-1) · Technology and the Court Practice Note (GPN-TECH) · Default Document Management Protocol (DDMP) fields

> The Federal Court's **Default Document Management Protocol** specifies the metadata fields parties exchange when giving discovery electronically — a per-document record with a **Document ID** (control number), parent/attachment relationships, dates, author/recipients, and references to extracted text and any native/image files. The exact field list is set by the **protocol agreed in the matter (or the court's default)** — confirm the **agreed DDMP field set, the Document ID scheme and the delimiter** before generating.

---

## When this applies

- Parties giving discovery in Federal Court proceedings (and courts adopting a similar protocol).
- Exchange of a metadata load file plus a text folder and (where applicable) native/image folders.
- Document IDs follow the agreed scheme (e.g. `PARTY.BOX.FOLDER.NNNN`).

---

## Input data required

| Group | Fields |
|---|---|
| Identification | Document ID, parent Document ID (for attachments), attachment range, family ID |
| Document metadata | document date, document type, title/subject, author, recipients (to/cc/bcc) |
| File metadata | source/custodian, file name, file extension, number of pages, hash |
| References | path to extracted text, native path, first/last image (Bates-equivalent) |
| Discovery status | privilege/confidentiality designation as agreed |

If a required field (Document ID, document date) is missing or a family relationship is ambiguous, **ask** — do not fabricate IDs or break families.

---

## Conversion procedure

1. **Read the source** — the processed metadata export from the review platform (CSV/JSON/pasted).
2. **Apply the agreed field set** — map to the DDMP columns agreed in the matter.
3. **Build families** — set parent Document ID and attachment ranges so emails and attachments stay together.
4. **Normalise** — dates `YYYY-MM-DD`; multi-value fields (recipients) with the agreed sub-delimiter; quote any field containing the delimiter.
5. **Emit the delimited load file** — header row + one row per document, with text/native/image references.
6. **Validate** — column count consistency, family integrity, unique Document IDs.

---

## Source → DDMP field map (representative)

| From the source | → DDMP column |
|---|---|
| Control number | `DOCUMENT_ID` |
| Parent control number | `PARENT_DOCUMENT_ID` |
| Family / group id | `ATTACHMENT_RANGE` |
| Sent/created date | `DOCUMENT_DATE` |
| Email/document type | `DOCUMENT_TYPE` |
| Author / from | `AUTHOR` |
| To / Cc / Bcc | `RECIPIENT` / `COPYEE` / `BCC` |
| Subject / title | `SUBJECT` |
| Custodian | `CUSTODIAN` |
| Number of pages | `PAGES` |
| Extracted text path | `TEXT_PATH` |
| Native file path | `NATIVE_PATH` |

---

## Document structure

```
discovery exchange
├── loadfile.csv     (header row + one row per document)
├── TEXT/            (extracted text per Document ID)
├── NATIVES/         (native files where produced)
└── IMAGES/          (images/PDF where produced)
```

---

## Code tables (illustrative — confirm the agreed protocol)

### Document types

| Value | Meaning |
|---|---|
| `Email` | Email message |
| `Attachment` | Email attachment |
| `Document` | Loose electronic document |
| `Hardcopy` | Scanned paper |

---

## Calculation rules

- **Document IDs** unique and sequential within the agreed scheme; attachments reference the parent's ID.
- **Family integrity:** every attachment has a parent; the attachment range spans the family's first→last Document ID.
- Dates `YYYY-MM-DD`; multi-value fields use the agreed sub-delimiter (e.g. `;`); fields containing the delimiter or commas are quoted.

---

## Worked example (email family — end-to-end)

### Input — reviewed metadata

```
Doc ABC.001.001.0001  Email  2026-01-15  From: jane@acme.com  To: bob@beta.com, sam@beta.com
   Subject "Settlement, draft terms"  Custodian: Jane Doe  2 pages
Doc ABC.001.001.0002  Attachment (of 0001)  2026-01-14  Title "Draft terms v3.docx"  Author: jane@acme.com
   Custodian: Jane Doe  3 pages
```

### Output — DDMP load file (CSV)

```csv
DOCUMENT_ID,PARENT_DOCUMENT_ID,ATTACHMENT_RANGE,DOCUMENT_DATE,DOCUMENT_TYPE,AUTHOR,RECIPIENT,SUBJECT,CUSTODIAN,PAGES,TEXT_PATH,NATIVE_PATH
ABC.001.001.0001,,ABC.001.001.0001-ABC.001.001.0002,2026-01-15,Email,jane@acme.com,"bob@beta.com; sam@beta.com","Settlement, draft terms",Jane Doe,2,TEXT/ABC.001.001.0001.txt,NATIVES/ABC.001.001.0001.msg
ABC.001.001.0002,ABC.001.001.0001,ABC.001.001.0001-ABC.001.001.0002,2026-01-14,Attachment,jane@acme.com,,"Draft terms v3.docx",Jane Doe,3,TEXT/ABC.001.001.0002.txt,NATIVES/ABC.001.001.0002.docx
```

Normalisation shown: the multi-recipient `RECIPIENT` field uses `;` as the sub-delimiter and is quoted; the `SUBJECT` "Settlement, draft terms" is quoted because it contains a comma; the attachment carries the parent's Document ID, and both rows share the same `ATTACHMENT_RANGE` (family first→last); dates `YYYY-MM-DD`.

---

## Validation checklist

- [ ] **Agreed DDMP field set, Document ID scheme and delimiter** confirmed for the matter
- [ ] Header row present; **every row has the same number of columns**; fields with delimiters/commas quoted
- [ ] **Document IDs unique**; attachments reference a valid parent; family/attachment ranges consistent
- [ ] Dates `YYYY-MM-DD`; multi-value fields use the agreed sub-delimiter
- [ ] Text/native/image references resolve to the exchanged folders
- [ ] Privilege/confidentiality designations applied as agreed

---

*Last updated: 2026-06-20 — the Default Document Management Protocol field set is set by the protocol agreed in each matter (or the court's default) and the Federal Court practice notes are updated periodically; confirm the agreed fields, Document ID scheme and delimiter, and the current GPN-TECH/CPN-1, before exchanging.*
