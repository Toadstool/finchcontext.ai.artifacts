# Build an ESI Collection Manifest & Chain-of-Custody Log

## Skill: Convert collection records into a hash-verified ESI collection manifest and chain-of-custody log

**Region:** United States (the workflow is jurisdiction-neutral)
**Category:** Legal — E-Discovery (Collection)
**Does:** Takes the raw records of a data collection (per-item source, custodian, method, dates, hashes, volumes, and any exceptions) and produces a structured **collection manifest** plus a **chain-of-custody log** — the defensibility record that proves what was collected, from where, by whom, how, and that nothing changed in transit.
**Standard:** EDRM (Collection) · NIST SHA-256/MD5 hash verification · FRCP 26(g) certification support

> The AI does **not** decide what should have been collected — it organises the collection records supplied and verifies their internal consistency. Hash values, volumes and dates must come from the collection tool's output or the collector; the AI must never invent a hash, a byte count, or a transfer event. If a required value is missing, ask.

---

## When this applies

- After (or during) a preservation-driven collection, when each custodian/source has been acquired and the matter needs a defensible record before processing.
- Preparing the FRCP 26(g) certification, a collection declaration, or a vendor hand-off where the receiving party will re-verify hashes.

---

## Input data required

| Group | Fields |
|---|---|
| Matter | matter name/id, collecting party, collection window |
| Collection items | per item: custodian, source (mailbox, file share, chat, mobile, cloud), collection method/tool, collected-by, collection date, item/doc count, size (GB), acquisition hash (SHA-256 and/or MD5) |
| Custody events | per transfer: from, to, date/time, medium (SFTP, encrypted drive), verification hash |
| Exceptions | per exception: item, type (inaccessible, corrupt, encrypted, missing), disposition |

If a hash, count, or transfer record is missing or ambiguous, **ask** — do not assume verification passed.

---

## Conversion procedure

1. **Read the source** — collection-tool exports (CSV/JSON), vendor transfer logs, or pasted collection notes.
2. **Extract items** — one manifest row per custodian × source acquisition; carry method, dates, counts, sizes and hashes exactly as recorded.
3. **Normalize** — dates to ISO `YYYY-MM-DD` (times to `YYYY-MM-DDTHH:MM` with timezone), sizes to GB with 2 decimals, hash algorithm labelled per value.
4. **Build the custody chain** — order every transfer event chronologically per item; each hand-off must name the releasing and receiving party and the verification hash at receipt.
5. **Verify** — compare acquisition hash vs. every downstream verification hash for the same item; totals (items, docs, GB) must sum across custodians and match any stated grand total. Flag every mismatch — never silently accept.
6. **Emit the manifest + log** using the worked example as the template, exceptions listed with dispositions.
7. **Validate** against the checklist below.

---

## Source → manifest field map

| From the source | → Manifest / log field |
|---|---|
| Matter name, collecting party, collection window | `matter.name`, `matter.collectedBy`, `matter.window` |
| Item reference (`COL-001`, `COL-002`, … one per manifest row) | `items[].id` (repeated in `custodyLog[].item`) |
| Custodian name | `items[].custodian` |
| Data source + type | `items[].source`, `items[].sourceType` |
| Tool / method | `items[].method` |
| Collector | `items[].collectedBy` |
| Collection date | `items[].collectedOn` |
| Item & doc counts | `items[].itemCount`; `items[].docCount` only when the tool reports documents separately from items (omitted in the worked example) |
| Volume | `items[].sizeGB` |
| Acquisition hash | `items[].hash.value`, `items[].hash.algorithm` |
| Transfer events | `custodyLog[]` (item, from, to, at, medium, verifiedHash, match) |
| Exceptions | `exceptions[]` (custodian, source, type, disposition) |

---

## Code tables

### Source types

| Code | Meaning |
|---|---|
| `mailbox` | Email mailbox (Exchange/M365/Gmail) |
| `fileshare` | Network file share / home drive |
| `chat` | Chat/collaboration (Teams, Slack) |
| `mobile` | Mobile device image or targeted extraction |
| `cloud` | Cloud storage (OneDrive, Drive, Box) |
| `endpoint` | Laptop/desktop forensic or targeted image |

### Exception types

| Code | Meaning |
|---|---|
| `inaccessible` | Source could not be reached in the window |
| `corrupt` | Item unreadable after acquisition |
| `encrypted` | Password/encryption unresolved |
| `missing` | Expected source not found for custodian |

---

## Calculation rules

- **Hash match** = acquisition hash equals every later verification hash for the same item (same algorithm). Any mismatch is a blocking flag.
- **Totals**: `totals.items = Σ items[].itemCount`, `totals.docs = Σ items[].docCount` (only when `docCount` is reported), `totals.sizeGB = Σ items[].sizeGB` (2 decimals). Recompute; never copy a printed grand total.
- **Flags**: `totals.hashMismatches` = number of `custodyLog[]` events with `match: false`; `totals.openExceptions` = number of `exceptions[]` not yet resolved.
- **Chain completeness**: every item must have an unbroken, chronologically ordered custody chain from acquisition to current holder — a gap (receiving party of one event ≠ releasing party of the next) is a flag.

---

## Worked example (end-to-end)

### Input — collection tool export + transfer log

```
Matter "Project Atlas" — collected by D. Reyes (LitTech Inc.), window 2026-03-02..2026-03-06
  A.Chen  | M365 mailbox   | Purview export | 2026-03-03 | 48,210 items | 22.40 GB | SHA-256 9f2c…a1
  A.Chen  | OneDrive       | Purview export | 2026-03-03 | 12,050 items |  9.10 GB | SHA-256 4b77…c3
  R.Patel | Teams chat     | Purview export | 2026-03-04 | 30,400 items |  3.75 GB | SHA-256 e01d…88
Transfers: all three → encrypted SFTP to VendorX 2026-03-06T17:30-05:00, VendorX verified same hashes on receipt.
Exception: R.Patel legacy laptop — encrypted, password pending (disposition: escalated to IT, re-collect).
```

### Output — collection manifest + chain-of-custody log (JSON)

```json
{
  "matter": { "name": "Project Atlas", "collectedBy": "D. Reyes (LitTech Inc.)", "window": "2026-03-02..2026-03-06" },
  "items": [
    { "id": "COL-001", "custodian": "A.Chen", "source": "M365 mailbox", "sourceType": "mailbox",
      "method": "Purview export", "collectedBy": "D. Reyes", "collectedOn": "2026-03-03",
      "itemCount": 48210, "sizeGB": 22.40, "hash": { "algorithm": "SHA-256", "value": "9f2c…a1" } },
    { "id": "COL-002", "custodian": "A.Chen", "source": "OneDrive", "sourceType": "cloud",
      "method": "Purview export", "collectedBy": "D. Reyes", "collectedOn": "2026-03-03",
      "itemCount": 12050, "sizeGB": 9.10, "hash": { "algorithm": "SHA-256", "value": "4b77…c3" } },
    { "id": "COL-003", "custodian": "R.Patel", "source": "Teams chat", "sourceType": "chat",
      "method": "Purview export", "collectedBy": "D. Reyes", "collectedOn": "2026-03-04",
      "itemCount": 30400, "sizeGB": 3.75, "hash": { "algorithm": "SHA-256", "value": "e01d…88" } }
  ],
  "custodyLog": [
    { "item": "COL-001", "from": "D. Reyes (LitTech Inc.)", "to": "VendorX", "at": "2026-03-06T17:30-05:00",
      "medium": "encrypted SFTP", "verifiedHash": "9f2c…a1", "match": true },
    { "item": "COL-002", "from": "D. Reyes (LitTech Inc.)", "to": "VendorX", "at": "2026-03-06T17:30-05:00",
      "medium": "encrypted SFTP", "verifiedHash": "4b77…c3", "match": true },
    { "item": "COL-003", "from": "D. Reyes (LitTech Inc.)", "to": "VendorX", "at": "2026-03-06T17:30-05:00",
      "medium": "encrypted SFTP", "verifiedHash": "e01d…88", "match": true }
  ],
  "exceptions": [
    { "custodian": "R.Patel", "source": "legacy laptop", "type": "encrypted",
      "disposition": "escalated to IT for credentials; re-collection scheduled" }
  ],
  "totals": { "items": 90660, "sizeGB": 35.25, "hashMismatches": 0, "openExceptions": 1 }
}
```

Checks shown: totals 48,210 + 12,050 + 30,400 = 90,660 items; 22.40 + 9.10 + 3.75 = 35.25 GB; all three verification hashes equal their acquisition hashes (`match: true`); one open exception carried forward, not dropped.

---

## Validation checklist

- [ ] Every collected custodian × source appears exactly once as a manifest item
- [ ] Every hash, count, size and date copied from records — nothing invented; missing values asked about
- [ ] Dates/times ISO-normalised with timezone; sizes in GB (2 decimals); hash algorithm labelled
- [ ] Custody chain per item is chronological and unbroken; each hand-off names both parties
- [ ] Acquisition vs. verification hashes compared for every item; any mismatch flagged as blocking
- [ ] Totals recomputed from the items and reconciled to any stated grand total
- [ ] Every exception listed with type and disposition — open exceptions never silently dropped
- [ ] Output is valid JSON matching the worked example's structure

---

*Last updated: 2026-09-27 — collection tooling and hash conventions vary by vendor; confirm the tool's export fields and the receiving party's verification procedure, and align the manifest with the matter's FRCP 26(f) ESI protocol before certifying.*
