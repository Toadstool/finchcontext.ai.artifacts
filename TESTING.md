# Testing the FinchContext skills library

This repo is a **content library**: ~258 markdown skill-documents (across 24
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
  description, ≥1 tag, and a `file` that exists; UUIDs are globally unique;
  `manifest.region` matches the folder; each file is referenced exactly once;
  no orphan `.md` files beyond a documented backlog. Plus **hygiene**: no
  unexpected manifest keys, kebab-case `category/name.md` paths, tags that are
  lowercase / trimmed / de-duplicated, and region-unique skill names.
- **`content.test.mjs`** — each skill starts with an H1, has a `## Skill:`
  restatement (the build extracts HowTo steps from headings), a fenced code
  block, a worked-example section, a validation checklist, and a `Last updated`
  footer. The template is enforced for **every** skill — `SECTION_EXCEPTIONS`
  (in `tests/lib/skills.mjs`) is currently empty; add an entry only with a
  reviewed justification, never to silence a fixable gap.
- **`build.test.mjs`** — the site is built up front by `tests/lib/global-setup.mjs`
  (Vitest `globalSetup` runs `build.mjs` once, before any test), and this file
  asserts against that `dist/`: it emits
  `index.html`, `sitemap.xml`, `llms.txt`, `skill.css`, an HTML page + sitemap
  entry for every skill, and copies each region's raw `skills.json` + `.md`
  (the web app fetches them at runtime). The **index** links every skill, has a
  section per region, and shows a humanized region name (never the raw folder
  slug — a missing `REGION_NAMES` entry fails). **Every page** carries
  canonical/title/description meta with the canonical **and** `og:url` pointing
  at the page's own correct URL, the `description`/`keywords`/`og:title` meta
  matching the manifest description, tags and name, the copy-to-clipboard source
  that **round-trips to the original markdown byte-for-byte and is escaped so a
  `</script>` in a skill can't break out of the tag**, and a valid schema.org
  JSON-LD graph (`TechArticle` + `HowTo` with ordered steps + `FAQPage` with its
  three questions, all node `@id`s anchored to the page's canonical). `sitemap.xml`
  is a well-formed `urlset` (XML declaration, balanced `<url>`s, the skills index
  plus one `loc`/`lastmod`/`priority` per skill); `llms.txt` has the intro
  blockquote, the three nav links, one section per region and one bullet per
  skill; and an inline **snapshot** locks the JSON-LD graph shape against
  template regressions.

Run: `npm test` (or `npm run test:watch`).

### Triage backlog surfaced by Layer 1

These are real findings the suite tracks so they can't grow silently:

- **Orphan `.md` files** (on disk but in no `skills.json`, so never built or
  published) are tracked against the `KNOWN_ORPHANS` backlog in
  `tests/lib/skills.mjs`. The test fails if a *new* orphan appears **or** a
  listed one is resolved, forcing the list to stay accurate. The 16 orphans
  originally surfaced have all been registered in their region manifests and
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
pytest's parametrization sweeps one assertion across all 258 examples at once.

Location: `tests/examples/`. Helper `_extract.py` pulls fenced code blocks from
each skill and distinguishes the **complete worked-example artifact** from
illustrative *fragments* (a bare `<cac:…>` snippet) and annotated *JSONC*
(`{ ... // comment }`), which are not meant to be standalone-valid.

Two strictness tiers:

1. **Universal (already on):** every complete JSON example parses as JSON;
   every complete XML example is well-formed. *This already caught a real bug —
   an Italian XBRL example using `xlink:` without declaring `xmlns:xlink`.*
2. **Schema-backed (opt-in, grows per format):** validate the example against
   the official schema. Add coverage by dropping a schema under
   `tests/examples/schemas/<region>/` and registering it in `SCHEMA_MAP` (JSON)
   or `XSD_MAP` (XML). Wired today:

   Coverage is grown in **batches of 10 skills**. Every validator is
   negative-tested to confirm it rejects malformed input, and only formats with
   a machine-checkable worked example are wired — prose outputs (reports,
   notices, protocols) stay at the universal tier, and XML stays at well-formed
   until an XSD is vendored.

   - **HMRC MTD VAT** — `SCHEMA_MAP` → `schemas/uk/mtd-vat-return.schema.json`.
   - **Batch 1 — 10 US skills** across four self-contained validators (no
     licensed XSDs):
     - *JSON Schema* (`SCHEMA_MAP`, `schemas/us/`): OFAC SDN screening, the
       e-discovery production-QC report, the PII/PHI detection record, and the
       review-coding protocol.
     - *JSONC* (`JSONC_SCHEMA_MAP`): the redaction instruction set — its worked
       example is annotated with `//` field comments, so comments are stripped
       (string-aware, via `strip_jsonc`) before schema validation.
     - *Structured text* (`test_structured_examples.py`, `SPECS`): IRIS 1099 CSV
       (header + equal-width rows + required key columns), SSA EFW2 and state
       ICESA fixed-width files (record-type codes in canonical order), LEDES
       1998B e-billing (format id + 24-field pipe rows terminated by `[]`), and
       the ASC X12 837 claim (ISA/GS/ST↔SE/GE/IEA envelope balance — SE/GE/IEA
       counts and control numbers reconcile).
   - **Batch 2 — 10 non-US structured skills** (essentially the remaining
     machine-validatable structured payloads in the library):
     - *JSON Schema* (`schemas/au`, `schemas/in`, `schemas/uk`): Australia STP
       Phase 2 pay event; India GST e-invoice IRN, GSTR-1, GSTR-3B and e-way
       bill (each enforcing the 15-char GSTIN pattern); HMRC MTD ITSA quarterly
       update.
     - *Structured text*: India ESIC return CSV; Brazil SPED EFD ICMS/IPI and
       EFD-Contribuições (pipe-framed `|REG|…|` registros opening with `0000`);
       Mexico DIOT batch (equal-width pipe rows keyed by a 2-digit TipoTercero).
   - **Batch 3 — 10 XML filings via XSD** (`XSD_MAP`, `schemas/<region>/*.xsd`):
     Argentina AFIP FECAESolicitar, Brazil NF-e (`nfeProc`), Canada T4/T4A
     submission, EU CBAM quarterly report, Hungary NAV Online Invoice, Italy
     LIPE liquidazioni-IVA, Korea NTS e-Tax invoice, Mexico Contabilidad
     Electrónica catálogo, and Poland JPK_V7M and KSeF FA(2). The official
     multi-file XSDs are licensed and/or on hosts outside the network allowlist,
     and the worked examples are intentionally abbreviated — so each is a
     **focused conformance XSD** that pins the target namespace, root element,
     and required immediate children (deep content is `xs:anyType`), validated
     with `lxml`. The XSD map is keyed by expected root local-name so it selects
     the right block in skills that embed several XML samples. (Untagged XML
     examples are also picked up here, adding validation the well-formed tier —
     which only scans ```xml-tagged blocks — was missing.)
   - **Batch 4 — 10 e-invoicing XML filings via XSD**: the UBL `Invoice-2`
     family — Australia A-NZ Peppol, EU EN16931 Peppol BIS, Japan JP PINT,
     Saudi ZATCA Fatoorah, Slovakia EN16931 UBL, Turkey e-Fatura (UBL-TR) and
     e-Arşiv, and UAE PINT-AE — all share one schema set under
     `schemas/_ubl/`: `ubl-cbc.xsd` and `ubl-cac.xsd` declare the referenced
     `cbc:`/`cac:` elements as `xs:anyType`, and `ubl-invoice.xsd` pins the
     `Invoice-2` root, requires the mandatory EN16931 elements, and lists the
     rest in UBL's canonical order as optional. Plus two national (non-UBL)
     invoice schemas: Czech ISDOC (`schemas/czech/isdoc.xsd`) and Italy
     FatturaPA v1.2 (`schemas/italy/fatturapa.xsd`, whose root is qualified but
     children are unqualified, matching the official `elementFormDefault`).
   - **Batch 5 — 10 e-invoicing / tax-exchange XML filings via XSD**: the
     UN/CEFACT **CII** family (France Factur-X and Germany XRechnung-CII share
     `schemas/_cii/cii-invoice.xsd` — same `CrossIndustryInvoice` root); the
     **CFDI 4.0 Comprobante** family (Mexico e-invoice, nómina and carta porte
     share `schemas/_cfdi/cfdi-comprobante.xsd`) plus CFDI Retenciones 2.0
     (`schemas/mexico/cfdi-retenciones.xsd`); Italy cross-border TD/SDI (reuses
     `schemas/italy/fatturapa.xsd`); and the OECD/EU exchange formats DAC7/DPI,
     DAC6/MDR and CbC/DAC4 (`schemas/european-union/{dac7-dpi,dac6,cbcr-dac4}.xsd`).
   - **Batch 6 — 5 remaining XML filings via XSD** (completes XML coverage):
     three Brazil single-namespace event filings — NFS-e Padrão Nacional DPS,
     eSocial evtRemun (S-1200), EFD-Reinf R-2010 evtServTom
     (`schemas/brazil/*.xsd`) — and two XBRL 2.1 instances, Italy bilancio and
     Turkey e-Defter (XBRL-GL), sharing `schemas/_xbrl/xbrl-instance.xsd`, which
     pins the `xbrli:xbrl` root namespace and recognises `xbrli:context`/`unit`
     while treating schemaRefs and facts as lax wildcards. **EU ESEF is
     deliberately excluded**: it is iXBRL (inline XBRL in XHTML) and its worked
     example is an abbreviated fragment that isn't well-formed XML, so there is
     nothing to validate against an XSD.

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
