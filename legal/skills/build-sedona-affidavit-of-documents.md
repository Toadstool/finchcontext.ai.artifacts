# Build a Sedona Canada Affidavit of Documents Schedule

## Skill: Convert a reviewed document set into an Affidavit of Documents schedule (Sedona Canada)

**Region:** Canada
**Category:** Legal — e-discovery (Affidavit of Documents / Sedona Canada)
**Does:** Takes a reviewed document set and produces the **Schedules to an Affidavit of Documents** — Schedule A (producible / no privilege), Schedule B (relevant but privileged, with the ground), and Schedule C (formerly in the party's possession) — aligned to the **Sedona Canada Principles** and the discovery rules of the governing jurisdiction.
**Standard:** Sedona Canada Principles (Addressing Electronic Discovery) · provincial Rules of Civil Procedure (e.g. Ontario Rule 30 / Form 30A) · Federal Courts Rules

> A party giving documentary discovery in Canada serves an **Affidavit of Documents** listing relevant documents in numbered **schedules**: **Schedule A** (documents it does not object to producing), **Schedule B** (documents over which **privilege** is claimed, with the basis stated), and **Schedule C** (documents it once had but no longer has, with what became of them). The **Sedona Canada Principles** guide proportionate, defensible identification and listing of **electronically stored information**. Exact form and numbering vary by jurisdiction (Ontario Form 30A, Federal Courts, etc.) — confirm the **governing rule and form** before generating.

---

## When this applies

- A party preparing documentary discovery in a Canadian civil proceeding.
- ESI and paper documents reviewed for relevance and privilege, organised into Schedules A/B/C.
- The schedule feeds the sworn Affidavit of Documents and the document brief/production.

---

## Input data required

| Group | Fields |
|---|---|
| Document | document number, date, type, author/recipients, description |
| Relevance | relevant (yes/no) and basis; issues tags as used in the matter |
| Privilege | for Schedule B: privilege type (solicitor-client, litigation, settlement), brief basis |
| Disposition | for Schedule C: what happened to the document and when, current holder |
| Production | Bates/production reference where producible |

If relevance or a privilege ground is ambiguous, **ask** — privilege must be asserted on a stated basis, not guessed.

---

## Conversion procedure

1. **Read the source** — the reviewed document inventory with relevance and privilege coding (CSV/JSON/pasted).
2. **Triage into schedules** — A (producible), B (privileged), C (no longer in possession).
3. **State the privilege basis** — for every Schedule B entry, the ground (and enough description to assess the claim without waiving it).
4. **Normalise** — dates `YYYY-MM-DD`; consistent document numbering; quote fields containing commas.
5. **Emit the schedule** — a table per schedule (or one combined table with a `SCHEDULE` column).
6. **Validate** — every relevant document appears in exactly one schedule; Schedule B grounds present.

---

## Source → schedule field map

| From the source | → Schedule column |
|---|---|
| Document number | `DOC_NO` |
| Document date | `DOC_DATE` |
| Type | `DOC_TYPE` |
| Description | `DESCRIPTION` |
| Schedule (A/B/C) | `SCHEDULE` |
| Privilege ground (B) | `PRIVILEGE_BASIS` |
| Disposition (C) | `DISPOSITION` |
| Production reference (A) | `PRODUCTION_REF` |

---

## Document structure

```
Affidavit of Documents
├── Schedule A  (documents producible — no privilege)
├── Schedule B  (relevant documents withheld — privilege claimed, ground stated)
└── Schedule C  (documents formerly in possession — disposition stated)
```

---

## Code tables (illustrative — confirm the governing rule)

### Privilege grounds (Schedule B)

| Value | Meaning |
|---|---|
| `Solicitor-Client` | Legal advice privilege |
| `Litigation` | Litigation (work-product) privilege |
| `Settlement` | Settlement / without-prejudice privilege |
| `Common-Interest` | Common-interest privilege |

---

## Calculation rules

- Every **relevant** document appears in **exactly one** schedule (A, B, or C).
- Each **Schedule B** entry states a **privilege ground** and a description sufficient to assess the claim without disclosing the privileged content.
- Each **Schedule C** entry states the **disposition** (what happened and when).
- Dates `YYYY-MM-DD`; document numbers unique; fields with commas quoted.

---

## Worked example (combined schedule — end-to-end)

### Input — reviewed inventory

```
DOC-0001  2025-11-02  Email   relevant, not privileged  "Purchase order, revised"  → produce, Bates BELL000123
DOC-0014  2025-11-09  Memo    relevant, privileged      "Internal memo re: claim assessment" — solicitor-client legal advice re: claim
DOC-0027  2025-08-01  Contract  "Executed supply contract" — was held, lost in office move 2026-01, no copy retained
```

### Output — Affidavit of Documents schedule (CSV)

```csv
SCHEDULE,DOC_NO,DOC_DATE,DOC_TYPE,DESCRIPTION,PRIVILEGE_BASIS,DISPOSITION,PRODUCTION_REF
A,DOC-0001,2025-11-02,Email,"Purchase order, revised",,,BELL000123
B,DOC-0014,2025-11-09,Memo,"Internal memo re: claim assessment",Solicitor-Client,,
C,DOC-0027,2025-08-01,Contract,"Executed supply contract","","Lost during office relocation Jan 2026; no copy retained",
```

Normalisation shown: each document placed in exactly one schedule; the Schedule B entry states the **Solicitor-Client** ground with a non-waiving description; the Schedule C entry states the disposition; the `DESCRIPTION` "Purchase order, revised" is quoted because it contains a comma; dates `YYYY-MM-DD`; every row has the same column count.

---

## Validation checklist

- [ ] **Governing rule and form** confirmed (e.g. Ontario Form 30A / Federal Courts)
- [ ] Header row present; **every row has the same column count**; comma-bearing fields quoted
- [ ] Every relevant document appears in **exactly one** schedule (A/B/C); document numbers unique
- [ ] Each **Schedule B** entry states a **privilege ground** and a non-waiving description
- [ ] Each **Schedule C** entry states the **disposition**
- [ ] Schedule A producible documents carry a production/Bates reference
- [ ] Identification and listing are proportionate and defensible per **Sedona Canada**

---

*Last updated: 2026-06-20 — the Affidavit of Documents form and schedule requirements vary by Canadian jurisdiction and the Sedona Canada Principles are periodically updated; confirm the governing Rules of Civil Procedure, the applicable form and the current Sedona Canada guidance before swearing/serving.*
