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


@dataclass(frozen=True)
class Skill:
    region: str
    uuid: str
    name: str
    rel_path: str          # e.g. "uk/mtd/build-mtd-vat-return-json.md"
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
        teaching; those have undeclared prefixes and are not standalone
        well-formed. The real worked example either starts with an XML
        declaration or declares its namespaces (``xmlns``).
        """
        return [
            b for b in self.blocks("xml")
            if b.lstrip().startswith("<?xml") or "xmlns" in b
        ]

    def complete_json(self) -> list[str]:
        """JSON blocks with no JS-style annotation comments.

        Some skills annotate a sample with ``// ...`` to explain a field; that
        is illustrative JSONC, not the literal payload. The copy-paste worked
        example is plain JSON, which is what we validate.
        """
        return [b for b in self.blocks("json") if not _has_js_comment(b)]


_LINE_COMMENT = re.compile(r"(^|\s)//.*$", re.MULTILINE)
_BLOCK_COMMENT = re.compile(r"/\*.*?\*/", re.DOTALL)


def _has_js_comment(s: str) -> bool:
    return bool(_LINE_COMMENT.search(s) or _BLOCK_COMMENT.search(s))


def all_skills() -> list[Skill]:
    skills: list[Skill] = []
    for manifest in sorted(ROOT.glob("*/skills.json")):
        data = json.loads(manifest.read_text(encoding="utf-8"))
        region_dir = manifest.parent
        for s in data["skills"]:
            skills.append(
                Skill(
                    region=data["region"],
                    uuid=s["uuid"],
                    name=s["name"],
                    rel_path=f"{region_dir.name}/{s['file']}",
                    abs_path=region_dir / s["file"],
                )
            )
    return skills


def skills_with_block(lang: str) -> list[Skill]:
    return [s for s in all_skills() if s.blocks(lang)]
