"""Layer 2 — coverage ledger.

Every skill must either have a worked example that some Layer 2 validator
touches, or be explicitly registered in ``prose_only_examples.txt`` (its
example is a prose outline / teaching fragment with nothing machine-checkable).
Mirrors the KNOWN_ORPHANS pattern from Layer 1: the ledger must match reality
exactly, so coverage gaps can't grow — and coverage gains can't regress —
silently.

"Covered" means at least one of:
  - a complete JSON worked example (parse-checked by test_json_examples)
  - a complete XML worked example (well-formedness-checked by test_xml_examples)
  - a ```csv worked example (consistency-checked by test_structured_examples)
  - an entry in SCHEMA_MAP / JSONC_SCHEMA_MAP (JSON-Schema validation)
  - an entry in SPECS (structured-text / X12 validation)
"""
from __future__ import annotations

from pathlib import Path

from _extract import all_skills
from test_json_examples import JSONC_SCHEMA_MAP, SCHEMA_MAP
from test_structured_examples import SPECS

LEDGER = Path(__file__).resolve().parent / "prose_only_examples.txt"


def _is_covered(skill) -> bool:
    return bool(
        skill.complete_json()
        or skill.complete_xml()
        or skill.blocks("csv")
        or skill.rel_path in SCHEMA_MAP
        or skill.rel_path in JSONC_SCHEMA_MAP
        or skill.rel_path in SPECS
    )


def _ledger() -> set[str]:
    lines = LEDGER.read_text(encoding="utf-8").splitlines()
    return {ln.strip() for ln in lines if ln.strip() and not ln.startswith("#")}


def test_coverage_ledger_matches_reality():
    uncovered = {s.rel_path for s in all_skills() if not _is_covered(s)}
    ledger = _ledger()

    new_gaps = sorted(uncovered - ledger)
    resolved = sorted(ledger - uncovered)

    msg = []
    if new_gaps:
        msg.append(
            "Skills with no Layer 2 coverage that are not in the ledger — give "
            "them a validatable worked example or register them in "
            "prose_only_examples.txt with a reviewed justification:\n  "
            + "\n  ".join(new_gaps)
        )
    if resolved:
        msg.append(
            "Skills in prose_only_examples.txt now have a validated example — "
            "remove them from the ledger to lock in the coverage:\n  "
            + "\n  ".join(resolved)
        )
    assert not msg, "\n\n".join(msg)


def test_ledger_entries_are_real_skills():
    known = {s.rel_path for s in all_skills()}
    stale = sorted(_ledger() - known)
    assert not stale, (
        "prose_only_examples.txt lists files that are no longer registered "
        "skills:\n  " + "\n  ".join(stale)
    )
