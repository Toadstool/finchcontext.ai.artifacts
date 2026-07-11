"""Layer 2 — structured-text worked examples (CSV / fixed-width / pipe / X12).

The JSON/XML suites cover formats with off-the-shelf schema languages. The big
US filing formats are structured *text* — IRIS CSV, SSA EFW2 and ICESA
fixed-width record files, LEDES 1998B pipe-delimited e-billing, and ASC X12 EDI
envelopes — for which the meaningful, self-contained Layer 2 check is structural:
delimiter/field-count consistency, canonical record-type ordering, and X12
envelope balance (segment counts and control-number round-trips).

These validators are deterministic and need no vendored/licensed schema. Each is
registered against a skill rel-path; add a format + spec here to grow coverage.
"""
from __future__ import annotations

import csv
import io
import re

import pytest

from _extract import all_skills

_SKILLS = {s.rel_path: s for s in all_skills()}


# --- per-format validators ---------------------------------------------------

def _validate_iris_csv(skill, spec):
    """IRIS CSV: a header row plus equal-width data rows, with the IRIS issuer/
    recipient key columns present."""
    block = skill.select_block(lang="csv")
    rows = list(csv.reader(io.StringIO(block.strip("\n"))))
    assert len(rows) >= 2, "expected a header and at least one data row"
    header = rows[0]
    for col in spec["required_columns"]:
        assert col in header, f"IRIS header missing required column {col!r}"
    width = len(header)
    for i, row in enumerate(rows[1:], start=1):
        assert len(row) == width, (
            f"data row {i} has {len(row)} fields, header has {width}"
        )


def _validate_record_sequence(skill, spec):
    """Fixed-width record files (EFW2, ICESA): the leading record-type code of
    each record line must appear in the format's canonical order (a worked
    example may omit optional records, so we require a subsequence, allowing
    repeats of the same code)."""
    block = skill.select_block(contains=spec["marker"])
    order = spec["order"]
    rank = {code: i for i, code in enumerate(order)}
    seen = []
    for line in block.splitlines():
        token = line.split(maxsplit=1)[0] if line.split() else ""
        if token in rank:
            seen.append(token)
    assert seen, "no recognizable record-type codes found"
    last = -1
    for code in seen:
        assert rank[code] >= last, (
            f"record {code!r} out of canonical order {order} (sequence: {seen})"
        )
        last = rank[code]


def _validate_ledes_1998b(skill, spec):
    """LEDES 1998B: first line is the format id, then a 24-field pipe header and
    24-field data rows, every line terminated by ``[]``."""
    block = skill.select_block(first_line="LEDES1998B[]")
    lines = [ln for ln in block.splitlines() if ln.strip()]
    assert lines[0].strip() == "LEDES1998B[]"
    header = lines[1].split("|")
    assert len(header) == 24, f"LEDES header has {len(header)} fields, expected 24"
    for i, line in enumerate(lines[1:], start=1):
        assert line.rstrip().endswith("[]"), f"LEDES line {i} not terminated by []"
        fields = line.split("|")
        assert len(fields) == 24, (
            f"LEDES line {i} has {len(fields)} fields, expected 24"
        )


def _check_csv_consistent(block):
    """A CSV block must have a header plus data rows, all with the header's
    field count (so an unquoted comma in a value can't slip through)."""
    rows = list(csv.reader(io.StringIO(block.strip("\n"))))
    assert len(rows) >= 2, "expected a header and at least one data row"
    width = len(rows[0])
    for i, row in enumerate(rows[1:], start=1):
        assert len(row) == width, (
            f"data row {i} has {len(row)} fields, header has {width}"
        )


def _x12_segments(block):
    """Split an annotated X12 block into segments: each line's payload ends at
    the ``~`` terminator, anything after it is a doc comment."""
    return [
        line.split("~", 1)[0].split("*")
        for line in block.splitlines()
        if "~" in line
    ]


def _validate_x12(skill, spec):
    """ASC X12 interchange: ISA/GS/ST openers each paired with IEA/GE/SE, and the
    SE/GE/IEA control counts and control numbers reconcile against the envelope."""
    block = skill.select_block(contains="ISA*")
    segs = _x12_segments(block)
    by_id = {}
    for s in segs:
        by_id.setdefault(s[0], []).append(s)
    for seg_id in ("ISA", "GS", "ST", "SE", "GE", "IEA"):
        assert seg_id in by_id, f"missing {seg_id} segment"

    isa, ge, iea = by_id["ISA"][0], by_id["GE"][0], by_id["IEA"][0]
    st, se, gs = by_id["ST"][0], by_id["SE"][0], by_id["GS"][0]

    # ST..SE inclusive segment count must equal SE01.
    ids = [s[0] for s in segs]
    st_i, se_i = ids.index("ST"), ids.index("SE")
    assert int(se[1]) == se_i - st_i + 1, (
        f"SE count {se[1]} != {se_i - st_i + 1} segments from ST to SE"
    )
    assert se[2] == st[2], f"SE control {se[2]} != ST control {st[2]}"
    assert int(ge[1]) == ids.count("ST"), "GE transaction-set count mismatch"
    assert ge[2] == gs[6], f"GE group control {ge[2]} != GS control {gs[6]}"
    assert int(iea[1]) == ids.count("GS"), "IEA functional-group count mismatch"
    assert iea[2] == isa[13], f"IEA control {iea[2]} != ISA control {isa[13]}"


def _validate_x12_transaction_set(skill, spec):
    """A bare X12 transaction set (ST..SE, no interchange envelope): SE01 is
    the inclusive ST-to-SE segment count and SE02 echoes the ST02 control
    number. Used for worked examples that show one transaction set rather
    than a full ISA/IEA interchange."""
    block = skill.select_block(contains=spec["marker"])
    segs = _x12_segments(block)
    ids = [s[0] for s in segs]
    for seg_id in ("ST", "SE"):
        assert seg_id in ids, f"missing {seg_id} segment"
    st_i, se_i = ids.index("ST"), ids.index("SE")
    st, se = segs[st_i], segs[se_i]
    assert int(se[1]) == se_i - st_i + 1, (
        f"SE count {se[1]} != {se_i - st_i + 1} segments from ST to SE"
    )
    assert se[2] == st[2], f"SE control {se[2]} != ST control {st[2]}"


_VALIDATORS = {
    "iris_csv": _validate_iris_csv,
    "record_sequence": _validate_record_sequence,
    "ledes_1998b": _validate_ledes_1998b,
    "x12": _validate_x12,
    "x12_transaction_set": _validate_x12_transaction_set,
}


# --- registry: skill rel-path -> (format, spec) ------------------------------

SPECS = {
    "us/income-corporate-tax/build-1099-iris-csv.md": (
        "iris_csv",
        {"required_columns": ["IssuerTIN", "RecipientTIN", "RecipientName"]},
    ),
    "us/payroll/build-w2-efw2.md": (
        "record_sequence",
        {"marker": "EmployerEIN", "order": ["RA", "RE", "RW", "RO", "RS", "RT", "RU", "RF"]},
    ),
    "us/payroll/build-suta-sui-wage-icesa.md": (
        "record_sequence",
        {"marker": "StateAcct", "order": ["A", "B", "E", "S", "T", "F"]},
    ),
    "us/legal/build-ledes-1998b-invoice.md": ("ledes_1998b", {}),
    "us/industry-solutions/build-837-claim-edi.md": ("x12", {}),
    "us/industry-solutions/build-834-enrollment-edi.md": (
        "x12_transaction_set", {"marker": "ST*834*"},
    ),
    "us/industry-solutions/build-270-271-eligibility-edi.md": (
        "x12_transaction_set", {"marker": "ST*270*"},
    ),
}


@pytest.mark.parametrize("rel_path", sorted(SPECS), ids=lambda p: p)
def test_structured_example(rel_path):
    skill = _SKILLS.get(rel_path)
    assert skill is not None, f"{rel_path} not found in any region manifest"
    fmt, spec = SPECS[rel_path]
    _VALIDATORS[fmt](skill, spec)


# --- universal: every ```csv block is consistent ------------------------------

_csv_skills = [s for s in _SKILLS.values() if s.blocks("csv")]


@pytest.mark.parametrize("skill", _csv_skills, ids=lambda s: s.rel_path)
def test_csv_examples_consistent(skill):
    for i, block in enumerate(skill.blocks("csv")):
        try:
            _check_csv_consistent(block)
        except AssertionError as e:
            pytest.fail(f"{skill.rel_path} csv example #{i}: {e}")


# --- negative tests: each validator rejects malformed input -------------------

class _StubSkill:
    """Minimal stand-in so a validator can be fed a synthetic bad block."""
    rel_path = "<synthetic>"

    def __init__(self, block):
        self._block = block

    def blocks(self, lang=None):
        return [self._block]

    def select_block(self, **_filters):
        return self._block


_BAD_INPUTS = {
    # IRIS: data row narrower than the header
    "iris_csv": (
        "IssuerTIN,RecipientTIN,RecipientName\n12-3456789,987-65-4321\n",
        {"required_columns": ["IssuerTIN", "RecipientTIN", "RecipientName"]},
    ),
    # EFW2: RW employee record before its RE employer record
    "record_sequence": (
        "RA EmployerEIN...\nRW ...\nRE ...\nRF ...\n",
        {"marker": "EmployerEIN", "order": ["RA", "RE", "RW", "RO", "RS", "RT", "RU", "RF"]},
    ),
    # LEDES: data row with a missing field (23 instead of 24)
    "ledes_1998b": (
        "LEDES1998B[]\n" + "|".join(f"F{i}" for i in range(24)) + "[]\n"
        + "|".join("x" for _ in range(23)) + "[]\n",
        {},
    ),
    # X12: SE segment count doesn't match ST..SE span
    "x12": (
        "ISA*00* *00* *ZZ*A*ZZ*B*250531*1200*^*00501*000000001*0*P*:~\n"
        "GS*HC*A*B*20250531*1200*1*X*005010X222A1~\n"
        "ST*837*0001*005010X222A1~\nBHT*0019*00*R*20250531*1200*CH~\n"
        "SE*99*0001~\nGE*1*1~\nIEA*1*000000001~\n",
        {},
    ),
    # Transaction set: SE control number doesn't echo ST
    "x12_transaction_set": (
        "ST*834*0001*005010X220A1~\nBGN*00*R*20250531*1200****2~\nSE*3*0002~\n",
        {"marker": "ST*834*"},
    ),
}


@pytest.mark.parametrize("fmt", sorted(_BAD_INPUTS), ids=lambda f: f)
def test_validator_rejects_malformed(fmt):
    block, spec = _BAD_INPUTS[fmt]
    with pytest.raises(AssertionError):
        _VALIDATORS[fmt](_StubSkill(block), spec)


def test_csv_check_rejects_inconsistent_row():
    with pytest.raises(AssertionError):
        _check_csv_consistent("a,b,c\n1,2,3\nDoe, Jane,VP,x\n")
