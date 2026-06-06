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

from _extract import all_skills

HERE = Path(__file__).resolve().parent
SCHEMAS = HERE / "schemas"

# Map a skill rel-path -> JSON Schema file validating its worked example.
SCHEMA_MAP = {
    "uk/mtd/build-mtd-vat-return-json.md": SCHEMAS / "uk" / "mtd-vat-return.schema.json",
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


@pytest.mark.parametrize(
    "skill",
    [s for s in _json_skills if s.rel_path in SCHEMA_MAP],
    ids=lambda s: s.rel_path,
)
def test_json_example_matches_schema(skill):
    schema_path = SCHEMA_MAP[skill.rel_path]
    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    validator = Draft202012Validator(schema)
    block = skill.complete_json()[0]
    instance = json.loads(block)
    errors = sorted(validator.iter_errors(instance), key=lambda e: list(e.path))
    assert not errors, "\n".join(
        f"  - {'/'.join(map(str, e.path)) or '<root>'}: {e.message}" for e in errors
    )
