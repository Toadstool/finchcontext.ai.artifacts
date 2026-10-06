# Testing the FinchContext skills library

This repo is a **content library**: 513 markdown skill-documents (across 40
regions) that turn ordinary source data into the exact regulatory file format a
tax authority / e-invoicing system requires (JSON, UBL/PINT XML, goAML XML,
iXBRL/ESEF, X12 EDI, CSV, PDF/A …), plus a Node build (`build.mjs`) that renders
them into a static SEO site.

Because a "skill" is simultaneously **a document, a published web page, and an
LLM prompt**, testing splits into three independent layers, each with the
framework that fits it best.

| Layer | What it proves | Framework | Cost | Runs |
|---|---|---|---|---|
| 1. Structural | The repo is internally consistent and builds | **Vitest** | ~1s, deterministic | every push (CI) |
| 2. Examples | Each worked example is a *valid* filing | **pytest** + format validators | ~1s, deterministic | every push (CI) |
| 3. Evals | A model *running* the skill produces a valid filing | **promptfoo** | API calls, non-deterministic | manual / scheduled |

---

## Layer 1 — Structural integrity (Vitest)

**Why Vitest:** the project is already Node 20 + ESM + npm (`marked`), so Vitest
drops in with no friction, adds snapshot testing for the generated
HTML/`llms.txt`/`sitemap.xml`, watch mode, and clean CI output. (The built-in
`node:test` runner would also work if you want zero new dependencies, at the
cost of snapshots and DX.)

Location: `tests/structural/*.test.mjs`, shared loader in `tests/lib/skills.mjs`.

- **`manifest.test.mjs`** — every skill has a well-formed UUID, name,
  description, ≥1 tag, a `region`, and a `file` that exists; UUIDs are globally
  unique; `manifest.category` matches the folder (and the `file` prefix); each
  file is referenced exactly once; no orphan `.md` files beyond a documented
  backlog. Plus **hygiene**: no unexpected manifest keys, kebab-case
  `category/name.md` paths, tags that are lowercase / trimmed / de-duplicated,
  and region-unique skill names.
- **`content.test.mjs`** — each skill starts with an H1, has a `## Skill:`
  restatement (the build extracts HowTo steps from headings), a fenced code
  block, a worked-example section, a validation checklist, and a `Last updated`
  footer. It also rejects setext headings: a line of text directly above a
  `---` rule renders as an H2, so it needs a blank line before the rule. The
  template is enforced for **every** skill — `SECTION_EXCEPTIONS`
  (in `tests/lib/skills.mjs`) is currently empty; add an entry only with a
  reviewed justification, never to silence a fixable gap.
- **`build.test.mjs`** — the site is built up front by `tests/lib/global-setup.mjs`
  (Vitest `globalSetup` runs `build.mjs` once, before any test), and this file
  asserts against that `dist/`: it emits
  `index.html`, `sitemap.xml`, `llms.txt`, `skill.css`, an HTML page + sitemap
  entry for every skill, and copies each category's raw `skills.json` + `.md`
  (the web app fetches them at runtime). It also injects the region→category 301
  redirects into `.htaccess`. The **index** links every category page, and each
  category page lists its skills. **Every page** carries
  canonical/title/description meta with the canonical **and** `og:url` pointing
  at the page's own correct URL, the `description`/`keywords`/`og:title` meta
  matching the manifest description, tags and name, the copy-to-clipboard source
  that **round-trips to the original markdown byte-for-byte and is escaped so a
  `</script>` in a skill can't break out of the tag**, and a valid schema.org
  JSON-LD graph (`TechArticle` + `HowTo` with ordered steps + `FAQPage` with its
  three questions, all node `@id`s anchored to the page's canonical). `sitemap.xml`
  is a well-formed `urlset` (XML declaration, balanced `<url>`s, the skills index
  plus one `loc`/`lastmod`/`priority` per category, skill and agent); `llms.txt`
  has the intro blockquote, the three nav links, one section per category and one
  bullet per skill and agent; and an inline **snapshot** locks the JSON-LD graph
  shape against template regressions.

Run: `npm test` (or `npm run test:watch`).

### Triage backlog surfaced by Layer 1

These are real findings the suite tracks so they can't grow silently:

- **Orphan `.md` files** (on disk but in no `skills.json`, so never built or
  published) are tracked against the `KNOWN_ORPHANS` backlog in
  `tests/lib/skills.mjs`. The test fails if a *new* orphan appears **or** a
  listed one is resolved, forcing the list to stay accurate. The 16 orphans
  originally surfaced have all been registered in their category manifests and
  published, so the backlog is now **empty**.
- **Content-template exceptions are cleared.** Previously three skills were
  exempted from `content.test.mjs` checks; all have been brought into line so
  `SECTION_EXCEPTIONS` is empty and no content test is skipped:
  - `us/foia/foia-request-guide.md` — gained a "Worked Example" section with a
    complete request-letter code block, and its checklist now reads "Compliance
    and Validation Checklist".
  - `poland/ksef/generate-ksef-fa2-xml.md` — its example heading was renamed to
    "Worked example (end-to-end)".
  - `poland/jpk/build-jpk-v7m-xml.md` — gained the standard `Last updated`
    footer.

---

## Layer 2 — Worked-example validation (pytest)

**Why pytest:** the validation tooling for these filing formats is
overwhelmingly Python — `xmlschema`/`lxml` (XSD), `saxonche` (Schematron via
XSLT 3.0), Arelle (iXBRL/ESEF), `jsonschema` — and CI already runs Python.
pytest's parametrization sweeps one assertion across all 513 examples at once.

Location: `tests/examples/`. Helper `_extract.py` pulls fenced code blocks from
each skill and distinguishes the **complete worked-example artifact** from
illustrative *fragments* (a bare `<cac:…>` snippet — i.e. an XML block using
namespace prefixes it never declares) and annotated *JSONC*
(`{ ... // comment }`), which are not meant to be standalone-valid. An XML
block with no prefixes at all (the CRA T5 slip, UniEmens, EU OSS, EDRM) counts
as complete even without an `<?xml` declaration or `xmlns`.

Two strictness tiers:

1. **Universal (already on):** every complete JSON example parses as JSON;
   every complete XML example is well-formed, including inline-XBRL (XHTML)
   reports fenced as ```` ```html ```` once they declare their namespaces; every
   ```` ```csv ```` example parses with a header and consistently-wide data rows. *These already caught
   real bugs — an Italian XBRL example using `xlink:` without declaring
   `xmlns:xlink`, and an e-discovery custodian-map CSV whose unquoted
   `Doe, Jane` split every data row one field wide of the header. Covering
   ```` ```html ```` blocks found two more ESEF reports using `link:`/`xlink:`
   (and `iso4217:`, `ixt:`) without declaring them.*
2. **Schema-backed (opt-in, grows per format):** validate the example against
   the official schema. Add coverage by dropping a schema under
   `tests/examples/schemas/<region>/` and registering it in `SCHEMA_MAP` (JSON)
   or `XSD_MAP` (XML). Wired today:

   - **HMRC MTD VAT** — `SCHEMA_MAP` → `schemas/uk/mtd-vat-return.schema.json`.
   - **15 US skills** across self-contained validators (no licensed XSDs):
     - *JSON Schema* (`SCHEMA_MAP`, `schemas/us/`): OFAC SDN screening, the
       e-discovery production-QC report, the PII/PHI detection record, and the
       review-coding protocol.
     - *JSONC* (`JSONC_SCHEMA_MAP`): the redaction instruction set — its worked
       example is annotated with `//` field comments, so comments are stripped
       (string-aware, via `strip_jsonc`) before schema validation.
     - *Structured text* (`test_structured_examples.py`, `SPECS`): IRIS 1099 CSV
       (header + equal-width rows + required key columns), SSA EFW2 and state
       ICESA fixed-width files (record-type codes in canonical order), LEDES
       1998B e-billing (format id + 24-field pipe rows terminated by `[]`),
       the ASC X12 837 claim (ISA/GS/ST↔SE/GE/IEA envelope balance — SE/GE/IEA
       counts and control numbers reconcile), and the X12 834 enrollment and
       270 eligibility, 820 premium-payment and 277CA claim-acknowledgment
       transaction sets (ST↔SE inclusive segment count and control-number
       echo — *this caught the 834, 820 and 277CA examples' `SE` counts being
       wrong*), and the NACHA ACH file (94-character records in 1/5/6/8/9
       order with all-9 blocking filler, entry/addenda counts, entry hash,
       debit/credit totals, batch and block counts recomputed from the
       entries, and every routing number passing the ABA check digit — *this
       caught an example whose records were 83–93 characters wide and whose
       RDFI routing number failed its own check digit*). Each validator is
       negative-tested to confirm it rejects malformed input.

### Coverage ledger

`test_coverage.py` asserts that **every one of the 513 skills** is either
touched by a Layer 2 validator (304 today) or explicitly registered in
`tests/examples/prose_only_examples.txt` (209 today) — skills whose worked
example is a prose outline or teaching fragment with nothing machine-checkable
(e.g. the Czech DPHDP3 skill shows a line-by-line summary, not literal XML).
Like Layer 1's `KNOWN_ORPHANS`, the ledger must match reality exactly: a new
skill with no validatable example fails the suite until it is either given a
concrete fenced example or registered with a reviewed justification, and a
ledger entry that gains coverage must be removed to lock the coverage in.

### Roadmap for Layer 2 schema coverage

Highest-value formats to vendor schemas for next:

- **Peppol / EN-16931 / PINT** invoices — UBL 2.1 XSD, then the EN-16931 and
  Peppol-BIS Schematron (the standard 3-stage check: well-formed → XSD →
  Schematron). Compile `.sch` to XSLT with `saxonche`. Or call the `phive`
  engine / ecosio validator.
- **iXBRL / ESEF / Italian Bilancio XBRL** — validate with **Arelle** against
  the relevant taxonomy.
- **HMRC MTD ITSA**, **goAML STR/SAR**, **NAV online invoice (Hungary)** —
  XSD/JSON-Schema as published.
- **X12 EDI (837/835/834/270-271)** — an X12 structural validator.

Run: `pip install -r tests/examples/requirements-test.txt && npm run test:examples`.

---

## Layer 3 — LLM behavioural evals (promptfoo)

**Why promptfoo:** it's the de-facto "pytest for LLMs" — declarative YAML,
native Anthropic/Claude (and OpenAI) support, assertion types including
`is-json` with JSON-Schema and arbitrary `javascript`/`python` checks, plus
clean CI integration. Crucially it lets us **reuse the Layer 2 schemas** as
output assertions, so "the example is valid" and "the model's output is valid"
share one source of truth.

Location: `tests/evals/`.

- `build-prompt.mjs` frames a skill markdown file as the system instruction and
  appends caller source data.
- `promptfooconfig.yaml` ships one worked eval (UK MTD VAT) asserting the model
  output is JSON matching the MTD VAT schema **and** satisfies the box-arithmetic
  invariants (`Box3 = Box1+Box2`, `Box5 = |Box3−Box4|`) that a schema can't
  express.

These are **not** run on every push — they cost API calls and are
non-deterministic. Run them manually or on a schedule:

```
export ANTHROPIC_API_KEY=...
npm run test:evals
```

Grow coverage by adding a `tests:` row per skill (vary `skillPath` + `input`)
and reusing the matching schema as the assertion.

---

## Quick start

```bash
# Layer 1 (fast, no secrets)
npm install
npm test

# Layer 2 (fast, no secrets)
pip install -r tests/examples/requirements-test.txt
npm run test:examples

# Layer 3 (needs ANTHROPIC_API_KEY)
npm run test:evals
```

CI (`.github/workflows/cicd.yaml`) runs Layers 1 and 2 on every push/PR and
gates deploy on both; Layer 3 is left to manual/scheduled runs.
