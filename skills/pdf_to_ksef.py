#!/usr/bin/env python3
"""
Skill: PDF → KSeF XML converter.

Usage:
    python skills/pdf_to_ksef.py invoice.pdf [--out output.xml] [--model MODEL]

The skill uses Claude to extract invoice fields from the PDF text, then
generates a valid KSeF FA(2) XML document ready to be submitted to the
Polish National e-Invoice System (Krajowy System e-Faktur).

Environment:
    ANTHROPIC_API_KEY  Anthropic API key (required)
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

# Allow running from the repo root without installation
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from ksef import extract_invoice_from_pdf, generate_ksef_xml


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Convert a PDF invoice to KSeF XML format using AI extraction.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    parser.add_argument("pdf", help="Path to the source PDF invoice file.")
    parser.add_argument(
        "--out",
        "-o",
        metavar="FILE",
        help="Write KSeF XML to FILE instead of stdout.",
    )
    parser.add_argument(
        "--model",
        default="claude-opus-4-7",
        metavar="MODEL",
        help="Claude model to use for data extraction (default: claude-opus-4-7).",
    )
    parser.add_argument(
        "--api-key",
        metavar="KEY",
        help="Anthropic API key (overrides ANTHROPIC_API_KEY env var).",
    )
    parser.add_argument(
        "--pretty",
        action="store_true",
        default=True,
        help="Pretty-print the XML output (default: on).",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()

    pdf_path = Path(args.pdf)
    if not pdf_path.exists():
        print(f"Error: file not found: {pdf_path}", file=sys.stderr)
        return 1

    print(f"Extracting invoice data from {pdf_path} …", file=sys.stderr)
    try:
        invoice = extract_invoice_from_pdf(
            pdf_path=pdf_path,
            api_key=args.api_key,
            model=args.model,
        )
    except ImportError as exc:
        print(f"Missing dependency: {exc}", file=sys.stderr)
        print("Install with: pip install pdfplumber anthropic", file=sys.stderr)
        return 1
    except Exception as exc:
        print(f"Extraction failed: {exc}", file=sys.stderr)
        return 1

    print(
        f"Extracted invoice {invoice.invoice_number} "
        f"({len(invoice.items)} line item(s), "
        f"total gross {invoice.total_gross} {invoice.currency})",
        file=sys.stderr,
    )

    xml_content = generate_ksef_xml(invoice, pretty=args.pretty)

    if args.out:
        out_path = Path(args.out)
        out_path.write_text(xml_content, encoding="utf-8")
        print(f"KSeF XML written to {out_path}", file=sys.stderr)
    else:
        print(xml_content)

    return 0


if __name__ == "__main__":
    sys.exit(main())
