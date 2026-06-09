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

def _validate_csv(skill, spec):
    """Delimited CSV: a header row plus equal-width data rows, with the required
    key columns present (e.g. IRIS issuer/recipient, ESIC IP fields)."""
    block = skill.select_block(lang="csv")
    rows = list(csv.reader(io.StringIO(block.strip("\n"))))
    assert len(rows) >= 2, "expected a header and at least one data row"
    header = rows[0]
    for col in spec.get("required_columns", []):
        assert col in header, f"CSV header missing required column {col!r}"
    width = len(header)
    for i, row in enumerate(rows[1:], start=1):
        assert len(row) == width, (
            f"data row {i} has {len(row)} fields, header has {width}"
        )


def _validate_sped(skill, spec):
    """Brazil SPED (EFD ICMS/IPI, EFD-Contribuições): a pipe-framed registro
    file. Every record line is ``|REG|...|`` with a 4-char block/register code;
    the file opens with the ``0000`` opening record."""
    block = skill.select_block(contains=spec["marker"])
    lines = [ln.rstrip() for ln in block.splitlines() if ln.strip()]
    codes = []
    for i, ln in enumerate(lines, start=1):
        assert ln.startswith("|") and ln.endswith("|"), (
            f"SPED line {i} is not pipe-framed: {ln[:40]!r}"
        )
        reg = ln.split("|")[1]
        assert re.fullmatch(r"[0-9A-Z]{4}", reg), (
            f"SPED line {i} has a bad register code {reg!r}"
        )
        codes.append(reg)
    assert codes[0] == "0000", f"SPED file must open with 0000, got {codes[0]!r}"


def _validate_diot(skill, spec):
    """Mexico DIOT batch: pipe-delimited third-party rows of equal width, each
    opening with a 2-digit TipoTercero code."""
    block = skill.select_block(contains=spec["marker"])
    lines = [ln.rstrip() for ln in block.splitlines() if ln.strip()]
    widths = set()
    for i, ln in enumerate(lines, start=1):
        fields = ln.split("|")
        assert re.fullmatch(r"\d{2}", fields[0]), (
            f"DIOT line {i} TipoTercero {fields[0]!r} is not a 2-digit code"
        )
        assert len(fields) >= spec.get("min_fields", 17), (
            f"DIOT line {i} has {len(fields)} fields, expected >= {spec.get('min_fields', 17)}"
        )
        widths.add(len(fields))
    assert len(widths) == 1, f"DIOT rows are ragged: field counts {sorted(widths)}"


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


def _validate_x12(skill, spec):
    """ASC X12 interchange: ISA/GS/ST openers each paired with IEA/GE/SE, and the
    SE/GE/IEA control counts and control numbers reconcile against the envelope."""
    block = skill.select_block(contains="ISA*")
    segs = []
    for line in block.splitlines():
        if "~" in line:                       # strip doc comment after terminator
            segs.append(line.split("~", 1)[0].split("*"))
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


_VALIDATORS = {
    "csv": _validate_csv,
    "record_sequence": _validate_record_sequence,
    "ledes_1998b": _validate_ledes_1998b,
    "x12": _validate_x12,
    "sped": _validate_sped,
    "diot": _validate_diot,
}


# --- registry: skill rel-path -> (format, spec) ------------------------------

SPECS = {
    # Batch 1 (US)
    "us/information-returns/build-1099-iris-csv.md": (
        "csv",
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
    "us/legal-ediscovery/build-ledes-1998b-invoice.md": ("ledes_1998b", {}),
    "us/healthcare-edi/build-837-claim-edi.md": ("x12", {}),
    # Batch 2 (non-US structured)
    "india/payroll/build-esic-return-csv.md": (
        "csv",
        {"required_columns": ["IPNumber", "IPName", "TotalMonthlyWages"]},
    ),
    "brazil/sped/build-sped-efd-icms-ipi.md": ("sped", {"marker": "12345678000195"}),
    "brazil/sped/build-sped-efd-contribuicoes.md": ("sped", {"marker": "12345678000195"}),
    "mexico/vat/build-diot-batch.md": ("diot", {"marker": "PROVEEDOR NACIONAL"}),
}


@pytest.mark.parametrize("rel_path", sorted(SPECS), ids=lambda p: p)
def test_structured_example(rel_path):
    skill = _SKILLS.get(rel_path)
    assert skill is not None, f"{rel_path} not found in any region manifest"
    fmt, spec = SPECS[rel_path]
    _VALIDATORS[fmt](skill, spec)
