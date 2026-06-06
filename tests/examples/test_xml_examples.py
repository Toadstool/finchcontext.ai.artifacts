"""Layer 2 — XML worked examples.

Baseline (universal): every ```xml block in every skill must be well-formed XML.
This already catches unescaped ampersands, mismatched tags, bad encodings, etc.

Next strictness level (per format): validate against the official XSD, then the
Schematron business rules. XSDs are large and licensed per scheme, so they are
NOT vendored here. To enable XSD validation for a format:

  1. Drop the schema under tests/examples/schemas/<region>/<name>.xsd
  2. Register it in XSD_MAP keyed by skill rel-path
  3. (Schematron) compile the .sch to XSLT with saxonche and run it over the
     example — see TESTING.md for the 3-stage Peppol/UBL recipe.
"""
from __future__ import annotations

from pathlib import Path

import pytest
from lxml import etree

from _extract import all_skills

HERE = Path(__file__).resolve().parent
SCHEMAS = HERE / "schemas"

# Map skill rel-path -> XSD path. Empty until schemas are vendored; the
# parametrized test below is simply skipped while empty.
XSD_MAP: dict[str, Path] = {
    # "european-union/einvoicing/build-en16931-peppol-bis-invoice-xml.md":
    #     SCHEMAS / "eu" / "UBL-Invoice-2.1.xsd",
}

# Skills whose complete XML worked example we validate (fragments excluded).
_xml_skills = [s for s in all_skills() if s.complete_xml()]


@pytest.mark.parametrize("skill", _xml_skills, ids=lambda s: s.rel_path)
def test_xml_examples_well_formed(skill):
    for i, block in enumerate(skill.complete_xml()):
        try:
            etree.fromstring(block.encode("utf-8"))
        except etree.XMLSyntaxError as e:
            pytest.fail(f"{skill.rel_path} xml example #{i} is not well-formed: {e}")


@pytest.mark.parametrize(
    "skill",
    [s for s in _xml_skills if s.rel_path in XSD_MAP],
    ids=lambda s: s.rel_path,
)
def test_xml_example_matches_xsd(skill):
    xsd = etree.XMLSchema(etree.parse(str(XSD_MAP[skill.rel_path])))
    doc = etree.fromstring(skill.complete_xml()[0].encode("utf-8"))
    xsd.assertValid(doc)
