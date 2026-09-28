"""Layer 2 — structured-text worked examples (CSV / fixed-width / pipe / X12).

The JSON/XML suites cover formats with off-the-shelf schema languages. The big
US filing formats are structured *text* — IRIS CSV, SSA EFW2 and ICESA
fixed-width record files, NACHA ACH files, LEDES 1998B pipe-delimited e-billing,
and ASC X12 EDI envelopes — for which the meaningful, self-contained Layer 2
check is structural: delimiter/field-count consistency, canonical record-type
ordering, X12 envelope balance (segment counts and control-number round-trips),
and the NACHA control arithmetic (entry hash, counts, totals, blocking, routing
check digits).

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


def _aba_routing_ok(routing):
    """ABA routing-number check: 3·(d1+d4+d7) + 7·(d2+d5+d8) + (d3+d6+d9) ≡ 0 (mod 10)."""
    d = [int(c) for c in routing]
    return (3 * (d[0] + d[3] + d[6]) + 7 * (d[1] + d[4] + d[7]) + d[2] + d[5] + d[8]) % 10 == 0


def _validate_nacha(skill, spec):
    """NACHA ACH file: 94-character records in 1 → (5 → 6/7… → 8)… → 9 order,
    padded with all-9 filler to a multiple of 10 records; every control field
    (entry/addenda counts, entry hash, debit/credit totals, batch and block
    counts) recomputed from the entries; every routing number passes the ABA
    check digit; trace numbers start with the batch's ODFI prefix."""
    block = skill.select_block(contains=spec["marker"])
    lines = [ln for ln in block.split("\n") if ln]
    for i, ln in enumerate(lines, start=1):
        assert len(ln) == 94, f"record {i} is {len(ln)} characters, expected 94"
    assert len(lines) % 10 == 0, f"{len(lines)} records is not a multiple of the blocking factor 10"
    data = [ln for ln in lines if ln != "9" * 94]
    assert lines[len(data):] == ["9" * 94] * (len(lines) - len(data)), "filler must trail the file"
    assert data[0][0] == "1" and data[-1][0] == "9", "file must open with 1 and close with 9"
    assert data[0][34:40] == "094101", "file header must declare record size 094, blocking 10, format 1"
    assert _aba_routing_ok(data[0][4:13]), f"immediate destination {data[0][4:13]} fails the ABA check"

    debit_codes, credit_codes = {"27", "37"}, {"22", "32"}
    batches = file_entries = file_hash = file_debit = file_credit = 0
    batch = None
    for ln in data[1:-1]:
        kind = ln[0]
        if kind == "5":
            assert batch is None, "batch header before the previous batch closed"
            batch = {"header": ln, "entries": 0, "hash": 0, "debit": 0, "credit": 0}
        elif kind in "67":
            assert batch is not None, f"record type {kind} outside a batch"
            batch["entries"] += 1
            if kind == "6":
                rdfi = ln[3:12]
                assert _aba_routing_ok(rdfi), f"RDFI routing {rdfi} fails the ABA check"
                amount = int(ln[29:39])
                if ln[1:3] in debit_codes:
                    batch["debit"] += amount
                elif ln[1:3] in credit_codes:
                    batch["credit"] += amount
                batch["hash"] += int(ln[3:11])
                assert ln[79:87] == batch["header"][79:87], "trace number must start with the ODFI prefix"
        elif kind == "8":
            assert batch is not None, "batch control without a batch header"
            assert ln[1:4] == batch["header"][1:4], "service class differs from the batch header"
            assert int(ln[4:10]) == batch["entries"], f"batch entry/addenda count {ln[4:10]} != {batch['entries']}"
            assert ln[10:20] == str(batch["hash"] % 10**10).zfill(10), f"batch entry hash {ln[10:20]} != recomputed"
            assert int(ln[20:32]) == batch["debit"], f"batch debit total {ln[20:32]} != {batch['debit']}"
            assert int(ln[32:44]) == batch["credit"], f"batch credit total {ln[32:44]} != {batch['credit']}"
            assert ln[87:94] == batch["header"][87:94], "batch number differs from the batch header"
            batches += 1
            file_entries += batch["entries"]
            file_hash += batch["hash"]
            file_debit += batch["debit"]
            file_credit += batch["credit"]
            batch = None
        else:
            raise AssertionError(f"unexpected record type {kind!r} inside the file")
    assert batch is None, "last batch has no batch control"

    ctl = data[-1]
    assert int(ctl[1:7]) == batches, f"file batch count {ctl[1:7]} != {batches}"
    assert int(ctl[7:13]) == len(lines) // 10, f"block count {ctl[7:13]} != {len(lines) // 10}"
    assert int(ctl[13:21]) == file_entries, f"file entry/addenda count {ctl[13:21]} != {file_entries}"
    assert ctl[21:31] == str(file_hash % 10**10).zfill(10), f"file entry hash {ctl[21:31]} != recomputed"
    assert int(ctl[31:43]) == file_debit, f"file debit total {ctl[31:43]} != {file_debit}"
    assert int(ctl[43:55]) == file_credit, f"file credit total {ctl[43:55]} != {file_credit}"


_VALIDATORS = {
    "iris_csv": _validate_iris_csv,
    "record_sequence": _validate_record_sequence,
    "ledes_1998b": _validate_ledes_1998b,
    "x12": _validate_x12,
    "x12_transaction_set": _validate_x12_transaction_set,
    "nacha": _validate_nacha,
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
    "us/industry-solutions/build-820-premium-payment-edi.md": (
        "x12_transaction_set", {"marker": "ST*820*"},
    ),
    "us/industry-solutions/parse-999-277ca-acknowledgment.md": (
        "x12_transaction_set", {"marker": "ST*277*"},
    ),
    "us/payments-banking/build-nacha-ach-file.md": ("nacha", {"marker": "101 0"}),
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
    # NACHA: well-formed except the RDFI routing 021000025 fails the ABA check
    # digit (the correct check digit for 02100002 is 1)
    "nacha": (
        "\n".join(
            [
                "1" + "01" + " 091000019" + "1234567890" + "260613" + "1225" + "A" + "094"
                + "10" + "1" + "First Bank".ljust(23) + "ACME PAYROLL INC".ljust(23) + " " * 8,
                "5" + "220" + "ACME PAYROLL INC" + " " * 20 + "1234567890" + "PPD"
                + "PAYROLL".ljust(10) + " " * 6 + "260615" + " " * 3 + "1" + "09100001"
                + "0000001",
                "6" + "22" + "02100002" + "5" + "1234567890".ljust(17) + "0000125000"
                + " " * 15 + "JOHN DOE".ljust(22) + "  " + "0" + "09100001" + "0000001",
                "8" + "220" + "000001" + "0002100002" + "0" * 12 + "000000125000"
                + "1234567890" + " " * 25 + "09100001" + "0000001",
                "9" + "000001" + "000001" + "00000001" + "0002100002" + "0" * 12
                + "000000125000" + " " * 39,
            ]
            + ["9" * 94] * 5
        ),
        {"marker": "101 0"},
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
