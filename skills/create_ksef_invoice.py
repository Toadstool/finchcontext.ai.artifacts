#!/usr/bin/env python3
"""
Skill: Create a KSeF XML invoice from a JSON description or interactively.

Usage (from JSON file):
    python skills/create_ksef_invoice.py --input invoice.json [--out output.xml]

Usage (AI-assisted – describe the invoice in plain language):
    python skills/create_ksef_invoice.py --prompt "Invoice for 10 hours of consulting..." [--out output.xml]

Usage (minimal positional example for scripting):
    python skills/create_ksef_invoice.py \\
        --seller-nip 1234567890 --seller-name "Acme Sp. z o.o." \\
        --buyer-nip  0987654321 --buyer-name "Client Sp. z o.o." \\
        --number FV/001/2024 --date 2024-01-15 \\
        --item "Software development,40,godz,250,23"

JSON invoice schema (--input):
{
  "invoice_number": "FV/001/2024",
  "issue_date": "2024-01-15",
  "sale_date": null,
  "payment_due_date": "2024-01-29",
  "currency": "PLN",
  "payment_method": "transfer",
  "invoice_type": "VAT",
  "notes": null,
  "seller": {
    "nip": "1234567890",
    "name": "Seller Name Sp. z o.o.",
    "address": { "street": "ul. Testowa", "building_number": "1",
                  "city": "Warszawa", "postal_code": "00-001" }
  },
  "buyer": {
    "nip": "0987654321",
    "name": "Buyer Name Sp. z o.o.",
    "address": { "street": "ul. Przykładowa", "building_number": "5",
                  "city": "Kraków", "postal_code": "30-001" }
  },
  "items": [
    { "name": "Software development", "quantity": 40, "unit": "godz",
      "unit_price_net": 250.00, "vat_rate": "23" }
  ]
}
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import date
from decimal import Decimal
from pathlib import Path
from typing import Any, Optional

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from ksef.models import (
    Address,
    Invoice,
    InvoiceItem,
    InvoiceType,
    Party,
    PaymentMethod,
    VatRate,
)
from ksef.xml_generator import generate_ksef_xml

_PAYMENT_MAP = {
    "transfer": PaymentMethod.TRANSFER,
    "przelew": PaymentMethod.TRANSFER,
    "cash": PaymentMethod.CASH,
    "gotówka": PaymentMethod.CASH,
    "card": PaymentMethod.CARD,
    "karta": PaymentMethod.CARD,
    "compensation": PaymentMethod.COMPENSATION,
}

_TYPE_MAP = {
    "VAT": InvoiceType.VAT,
    "KOR": InvoiceType.KOREKTA,
    "ZAL": InvoiceType.ZALICZKOWA,
    "ROZ": InvoiceType.ROZ,
}


# ── JSON → models ──────────────────────────────────────────────────────────────

def _build_address(d: dict[str, Any]) -> Address:
    return Address(
        country_code=d.get("country_code", "PL"),
        street=d.get("street", ""),
        building_number=d.get("building_number", ""),
        apartment_number=d.get("apartment_number", ""),
        city=d.get("city", ""),
        postal_code=d.get("postal_code", ""),
    )


def _build_party(d: dict[str, Any]) -> Party:
    import re
    nip = re.sub(r"\D", "", str(d.get("nip", "")))
    return Party(
        nip=nip,
        name=d.get("name", ""),
        address=_build_address(d.get("address", {})),
    )


def _build_item(d: dict[str, Any], idx: int) -> InvoiceItem:
    vat_str = str(d.get("vat_rate", "23"))
    try:
        vat_rate = VatRate(vat_str)
    except ValueError:
        vat_rate = VatRate.RATE_23
    return InvoiceItem(
        name=d.get("name", ""),
        quantity=Decimal(str(d.get("quantity", 1))),
        unit=d.get("unit", "szt"),
        unit_price_net=Decimal(str(d.get("unit_price_net", 0))),
        vat_rate=vat_rate,
        gtu_code=d.get("gtu_code") or None,
        pkwiu=d.get("pkwiu") or None,
        row_id=idx,
    )


def invoice_from_dict(data: dict[str, Any]) -> Invoice:
    issue_date = date.fromisoformat(data["issue_date"]) if data.get("issue_date") else date.today()
    payment_method = _PAYMENT_MAP.get(
        str(data.get("payment_method", "transfer")).lower(),
        PaymentMethod.TRANSFER,
    )
    invoice_type = _TYPE_MAP.get(str(data.get("invoice_type", "VAT")), InvoiceType.VAT)

    invoice = Invoice(
        invoice_number=str(data.get("invoice_number", "UNKNOWN")),
        issue_date=issue_date,
        sale_date=date.fromisoformat(data["sale_date"]) if data.get("sale_date") else None,
        payment_due_date=date.fromisoformat(data["payment_due_date"]) if data.get("payment_due_date") else None,
        currency=str(data.get("currency", "PLN")),
        payment_method=payment_method,
        invoice_type=invoice_type,
        seller=_build_party(data.get("seller", {})),
        buyer=_build_party(data.get("buyer", {})),
        notes=data.get("notes") or None,
    )

    for idx, item_data in enumerate(data.get("items", []), start=1):
        invoice.items.append(_build_item(item_data, idx))

    return invoice


# ── AI-assisted creation ────────────────────────────────────────────────────────

_AI_SYSTEM = (
    "You are an expert in Polish invoicing and the KSeF e-invoice system. "
    "When given a natural-language description of an invoice, return ONLY a "
    "valid JSON object matching the schema described below. No markdown fences, "
    "no explanations — just the raw JSON.\n\n"
    "Schema:\n"
    + json.dumps(
        {
            "invoice_number": "FV/001/2024",
            "issue_date": "YYYY-MM-DD",
            "sale_date": "YYYY-MM-DD or null",
            "payment_due_date": "YYYY-MM-DD or null",
            "currency": "PLN",
            "payment_method": "transfer",
            "invoice_type": "VAT",
            "notes": "null or string",
            "seller": {
                "nip": "digits only",
                "name": "string",
                "address": {
                    "street": "",
                    "building_number": "",
                    "apartment_number": "",
                    "city": "",
                    "postal_code": "",
                },
            },
            "buyer": {
                "nip": "digits only",
                "name": "string",
                "address": {
                    "street": "",
                    "building_number": "",
                    "apartment_number": "",
                    "city": "",
                    "postal_code": "",
                },
            },
            "items": [
                {
                    "name": "string",
                    "quantity": 1,
                    "unit": "szt",
                    "unit_price_net": 0.0,
                    "vat_rate": "23",
                    "pkwiu": "null",
                    "gtu_code": "null",
                }
            ],
        },
        indent=2,
    )
)


def invoice_from_prompt(
    prompt: str,
    api_key: Optional[str] = None,
    model: str = "claude-opus-4-7",
) -> Invoice:
    """Use Claude to turn a natural-language description into an Invoice."""
    import re
    try:
        import anthropic
    except ImportError as exc:
        raise ImportError("anthropic package required: pip install anthropic") from exc

    client = anthropic.Anthropic(api_key=api_key or os.environ["ANTHROPIC_API_KEY"])
    message = client.messages.create(
        model=model,
        max_tokens=4096,
        system=_AI_SYSTEM,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = message.content[0].text
    cleaned = re.sub(r"^```(?:json)?\s*", "", raw.strip(), flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned.strip())
    data = json.loads(cleaned)
    return invoice_from_dict(data)


# ── CLI ─────────────────────────────────────────────────────────────────────────

def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Create a KSeF XML invoice from a JSON file, a natural-language prompt, or CLI flags.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--input", "-i", metavar="JSON_FILE", help="Path to invoice JSON file.")
    source.add_argument("--prompt", "-p", metavar="TEXT", help="Natural-language invoice description (AI-assisted).")

    # Minimal flag-based input (overrides JSON/prompt for quick scripting)
    parser.add_argument("--number", metavar="STR", help="Invoice number, e.g. FV/001/2024")
    parser.add_argument("--date", metavar="YYYY-MM-DD", help="Issue date")
    parser.add_argument("--seller-nip", metavar="NIP")
    parser.add_argument("--seller-name", metavar="NAME")
    parser.add_argument("--buyer-nip", metavar="NIP")
    parser.add_argument("--buyer-name", metavar="NAME")
    parser.add_argument(
        "--item",
        metavar="NAME,QTY,UNIT,PRICE,VAT",
        action="append",
        dest="items",
        help="Add a line item. Repeat for multiple items.",
    )
    parser.add_argument("--out", "-o", metavar="FILE", help="Output XML file (default: stdout).")
    parser.add_argument("--model", default="claude-opus-4-7", metavar="MODEL")
    parser.add_argument("--api-key", metavar="KEY")
    return parser.parse_args()


def _invoice_from_flags(args: argparse.Namespace) -> Invoice:
    invoice = Invoice(
        invoice_number=args.number or "FV/001/2024",
        issue_date=date.fromisoformat(args.date) if args.date else date.today(),
        seller=Party(
            nip=args.seller_nip or "0000000000",
            name=args.seller_name or "Seller",
            address=Address(),
        ),
        buyer=Party(
            nip=args.buyer_nip or "0000000000",
            name=args.buyer_name or "Buyer",
            address=Address(),
        ),
    )
    for idx, raw in enumerate(args.items or [], start=1):
        parts = [p.strip() for p in raw.split(",")]
        if len(parts) < 4:
            print(f"Warning: skipping malformed --item: {raw}", file=sys.stderr)
            continue
        name, qty, unit, price = parts[0], parts[1], parts[2], parts[3]
        vat_str = parts[4] if len(parts) > 4 else "23"
        try:
            vat = VatRate(vat_str)
        except ValueError:
            vat = VatRate.RATE_23
        invoice.items.append(
            InvoiceItem(
                name=name,
                quantity=Decimal(qty),
                unit=unit,
                unit_price_net=Decimal(price),
                vat_rate=vat,
                row_id=idx,
            )
        )
    return invoice


def main() -> int:
    args = parse_args()

    # Determine invoice source
    if args.input:
        data = json.loads(Path(args.input).read_text(encoding="utf-8"))
        invoice = invoice_from_dict(data)
        print(f"Loaded invoice {invoice.invoice_number} from {args.input}", file=sys.stderr)

    elif args.prompt:
        print("Generating invoice via AI …", file=sys.stderr)
        try:
            invoice = invoice_from_prompt(args.prompt, api_key=args.api_key, model=args.model)
        except Exception as exc:
            print(f"AI generation failed: {exc}", file=sys.stderr)
            return 1
        print(f"Generated invoice {invoice.invoice_number}", file=sys.stderr)

    elif args.seller_nip or args.number:
        invoice = _invoice_from_flags(args)
        print(f"Built invoice {invoice.invoice_number} from flags", file=sys.stderr)

    else:
        print("Error: provide --input, --prompt, or flag-based invoice data.", file=sys.stderr)
        return 1

    print(
        f"Invoice summary: {len(invoice.items)} item(s), "
        f"net {invoice.total_net} + VAT {invoice.total_vat} "
        f"= gross {invoice.total_gross} {invoice.currency}",
        file=sys.stderr,
    )

    xml_content = generate_ksef_xml(invoice)

    if args.out:
        Path(args.out).write_text(xml_content, encoding="utf-8")
        print(f"KSeF XML written to {args.out}", file=sys.stderr)
    else:
        print(xml_content)

    return 0


if __name__ == "__main__":
    sys.exit(main())
