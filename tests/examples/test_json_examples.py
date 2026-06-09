"""Layer 2 — JSON worked examples.

Two levels of strictness:
  1. EVERY ```json block in EVERY skill must be parseable JSON (cheap, universal).
  2. Where we have an official JSON Schema (schemas/<region>/<name>.schema.json
     keyed by skill rel-path), the example is validated against it.

Add schemas under tests/examples/schemas/ and register them in SCHEMA_MAP to
grow coverage one filing format at a time.
"""
from __future__ import annotations

import json
from pathlib import Path

import pytest
from jsonschema import Draft202012Validator

from _extract import all_skills, strip_jsonc

HERE = Path(__file__).resolve().parent
SCHEMAS = HERE / "schemas"

# Map a skill rel-path -> JSON Schema file validating its (plain-JSON) worked
# example. Grow this one filing format at a time.
SCHEMA_MAP = {
    "uk/mtd/build-mtd-vat-return-json.md": SCHEMAS / "uk" / "mtd-vat-return.schema.json",
    "us/sanctions/screen-ofac-sdn.md": SCHEMAS / "us" / "ofac-sdn-screening.schema.json",
    "us/legal-ediscovery/build-production-qc-report.md":
        SCHEMAS / "us" / "production-qc-report.schema.json",
    "us/legal-ediscovery/detect-pii-phi-in-document.md":
        SCHEMAS / "us" / "pii-phi-detection.schema.json",
    "us/legal-ediscovery/generate-review-coding-protocol.md":
        SCHEMAS / "us" / "review-coding-protocol.schema.json",
    "australia/payroll/build-stp-pay-event.md":
        SCHEMAS / "au" / "stp-pay-event.schema.json",
    "india/einvoicing/generate-gst-einvoice-irn-json.md":
        SCHEMAS / "in" / "gst-einvoice-irn.schema.json",
    "india/gst/build-gstr1-json.md": SCHEMAS / "in" / "gstr1.schema.json",
    "india/gst/build-gstr3b-json.md": SCHEMAS / "in" / "gstr3b.schema.json",
    "india/eway/build-eway-bill-json.md": SCHEMAS / "in" / "eway-bill.schema.json",
    "uk/mtd/build-mtd-itsa-quarterly-update-json.md":
        SCHEMAS / "uk" / "mtd-itsa-quarterly-update.schema.json",
}

# Map a skill rel-path -> JSON Schema for a worked example written as *annotated*
# JSONC (``//`` field comments). Comments are stripped before validation. These
# are deliberately separate from SCHEMA_MAP, whose blocks must be literal JSON.
JSONC_SCHEMA_MAP = {
    "us/legal-ediscovery/build-redaction-instruction-set.md":
        SCHEMAS / "us" / "redaction-instruction.schema.json",
}

# Skills whose complete (non-annotated) JSON worked example we validate.
_json_skills = [s for s in all_skills() if s.complete_json()]


@pytest.mark.parametrize("skill", _json_skills, ids=lambda s: s.rel_path)
def test_json_examples_parse(skill):
    for i, block in enumerate(skill.complete_json()):
        try:
            json.loads(block)
        except json.JSONDecodeError as e:
            pytest.fail(f"{skill.rel_path} json example #{i} is not valid JSON: {e}")


def _assert_valid(schema_path: Path, instance) -> None:
    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    validator = Draft202012Validator(schema)
    errors = sorted(validator.iter_errors(instance), key=lambda e: list(e.path))
    assert not errors, "\n".join(
        f"  - {'/'.join(map(str, e.path)) or '<root>'}: {e.message}" for e in errors
    )


@pytest.mark.parametrize(
    "skill",
    [s for s in _json_skills if s.rel_path in SCHEMA_MAP],
    ids=lambda s: s.rel_path,
)
def test_json_example_matches_schema(skill):
    instance = json.loads(skill.complete_json()[0])
    _assert_valid(SCHEMA_MAP[skill.rel_path], instance)


@pytest.mark.parametrize(
    "skill",
    [s for s in all_skills() if s.rel_path in JSONC_SCHEMA_MAP],
    ids=lambda s: s.rel_path,
)
def test_jsonc_example_matches_schema(skill):
    instance = json.loads(strip_jsonc(skill.blocks("json")[0]))
    _assert_valid(JSONC_SCHEMA_MAP[skill.rel_path], instance)
