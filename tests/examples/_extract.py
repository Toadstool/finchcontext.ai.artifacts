"""Helpers for the Layer 2 example-validation suite.

Each skill embeds its worked example as a fenced code block (```json, ```xml,
...). These helpers discover skills from the region manifests and pull the
fenced blocks out so the per-format validators can check them against the real
schemas.
"""
from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

_FENCE = re.compile(r"^```([A-Za-z0-9_+-]*)\s*\n(.*?)^```", re.DOTALL | re.MULTILINE)

# Namespace prefix in an element tag, e.g. ``<cac:Party>`` -> ``cac``.
_NS_PREFIX = re.compile(r"</?([A-Za-z_][\w.-]*):")


@dataclass(frozen=True)
class Skill:
    region: str
    uuid: str
    name: str
    rel_path: str          # e.g. "uk/indirect-tax-trade/build-mtd-vat-return-json.md"
    abs_path: Path

    @property
    def text(self) -> str:
        return self.abs_path.read_text(encoding="utf-8")

    def blocks(self, lang: str | None = None) -> list[str]:
        """Fenced code blocks, optionally filtered by language tag."""
        out = []
        for tag, body in _FENCE.findall(self.text):
            if lang is None or tag.lower() == lang.lower():
                out.append(body)
        return out

    def complete_xml(self) -> list[str]:
        """XML blocks that are complete documents, not illustrative fragments.

        Skills show bare element snippets (e.g. ``<cac:PartyTaxScheme>``) for
        teaching; those use namespace prefixes they never declare and are not
        standalone well-formed. A block is complete if it starts with an XML
        declaration, declares its namespaces (``xmlns``), or uses no namespace
        prefixes at all (a plain-element worked example like the CRA T5 slip).
        """
        out = []
        for b in self.blocks("xml"):
            if b.lstrip().startswith("<?xml") or "xmlns" in b:
                out.append(b)
            elif not set(_NS_PREFIX.findall(b)) - {"xml"}:
                out.append(b)
        # Inline XBRL reports (ESEF, EDGAR, CSRD…) are XHTML, fenced as ```html.
        # Once a block declares its namespaces it is a complete document and
        # must be well-formed XML too; bare ``<ix:nonFraction>`` snippets and
        # plain HTML stay out.
        for lang in ("html", "xhtml"):
            out.extend(b for b in self.blocks(lang) if "xmlns" in b)
        return out

    def complete_json(self) -> list[str]:
        """JSON blocks with no JS-style annotation comments.

        Some skills annotate a sample with ``// ...`` to explain a field; that
        is illustrative JSONC, not the literal payload. The copy-paste worked
        example is plain JSON, which is what we validate.
        """
        return [b for b in self.blocks("json") if not _has_js_comment(b)]

    def select_block(
        self,
        *,
        lang: str | None = None,
        contains: str | None = None,
        first_line: str | None = None,
    ) -> str:
        """Return the single worked-example block matching the given filters.

        Structured worked examples (EDI/fixed-width/delimited) live in plain
        ``` fences alongside a legend block that describes the layout. The
        filters pin down the real payload: ``contains`` matches a marker
        substring; ``first_line`` matches the block's first non-blank line
        exactly (e.g. ``LEDES1998B[]``). Exactly one block must match.
        """
        hits = []
        for body in self.blocks(lang):
            if contains is not None and contains not in body:
                continue
            if first_line is not None:
                lines = [ln for ln in body.splitlines() if ln.strip()]
                if not lines or lines[0].strip() != first_line:
                    continue
            hits.append(body)
        if len(hits) != 1:
            raise AssertionError(
                f"{self.rel_path}: expected exactly 1 block matching "
                f"(lang={lang!r}, contains={contains!r}, first_line={first_line!r}), "
                f"got {len(hits)}"
            )
        return hits[0]


_LINE_COMMENT = re.compile(r"(^|\s)//.*$", re.MULTILINE)
_BLOCK_COMMENT = re.compile(r"/\*.*?\*/", re.DOTALL)


def _has_js_comment(s: str) -> bool:
    return bool(_LINE_COMMENT.search(s) or _BLOCK_COMMENT.search(s))


def strip_jsonc(s: str) -> str:
    """Strip ``//`` line and ``/* */`` block comments from a JSONC sample.

    String-aware: a ``//`` or ``/*`` inside a double-quoted string (respecting
    backslash escapes) is preserved, so regex literals and URLs survive. The
    result is plain JSON suitable for ``json.loads``.
    """
    out = []
    i, n = 0, len(s)
    in_str = False
    while i < n:
        c = s[i]
        if in_str:
            out.append(c)
            if c == "\\" and i + 1 < n:
                out.append(s[i + 1])
                i += 2
                continue
            if c == '"':
                in_str = False
            i += 1
            continue
        if c == '"':
            in_str = True
            out.append(c)
            i += 1
            continue
        if c == "/" and i + 1 < n and s[i + 1] == "/":
            while i < n and s[i] != "\n":
                i += 1
            continue
        if c == "/" and i + 1 < n and s[i + 1] == "*":
            i += 2
            while i + 1 < n and not (s[i] == "*" and s[i + 1] == "/"):
                i += 1
            i += 2
            continue
        out.append(c)
        i += 1
    return "".join(out)


def all_skills() -> list[Skill]:
    skills: list[Skill] = []
    # The library is category-first: each <category>/skills.json lists skills
    # that carry their own `region` field, with `file` the root-relative
    # "<category>/skills/<skill>.md". rel_path keeps the historical
    # "<region>/<category>/<skill>.md" shape (schema maps are keyed by it), so
    # the intermediate "skills/" path segment is dropped when composing it.
    for manifest in sorted(ROOT.glob("*/skills.json")):
        data = json.loads(manifest.read_text(encoding="utf-8"))
        for s in data["skills"]:
            parts = s["file"].split("/")          # ["<category>", "skills", "<skill>.md"]
            hist = f"{parts[0]}/{parts[-1]}"       # "<category>/<skill>.md"
            skills.append(
                Skill(
                    region=s["region"],
                    uuid=s["uuid"],
                    name=s["name"],
                    rel_path=f"{s['region']}/{hist}",
                    abs_path=ROOT / s["file"],
                )
            )
    return skills


def skills_with_block(lang: str) -> list[Skill]:
    return [s for s in all_skills() if s.blocks(lang)]
