"""AI-powered extraction of invoice data from a PDF file using Claude."""

from __future__ import annotations

import json
import os
import re
from datetime import date
from decimal import Decimal
from pathlib import Path
from typing import Any, Optional

from .models import Address, Invoice, InvoiceItem, InvoiceType, Party, PaymentMethod, VatRate


_EXTRACTION_PROMPT = """\
You are an expert at reading invoices. Analyse the following invoice text extracted from a PDF
and return a single JSON object matching exactly this schema (no extra keys, no markdown fences):

{
  "invoice_number": "string",
  "issue_date": "YYYY-MM-DD",
  "sale_date": "YYYY-MM-DD or null",
  "payment_due_date": "YYYY-MM-DD or null",
  "currency": "PLN",
  "payment_method": "transfer | cash | card | compensation",
  "invoice_type": "VAT | KOR | ZAL | ROZ",
  "notes": "string or null",
  "seller": {
    "nip": "string (digits only, no dashes)",
    "name": "string",
    "address": {
      "country_code": "PL",
      "street": "string",
      "building_number": "string",
      "apartment_number": "string or empty",
      "city": "string",
      "postal_code": "XX-XXX"
    }
  },
  "buyer": {
    "nip": "string (digits only, no dashes)",
    "name": "string",
    "address": {
      "country_code": "PL",
      "street": "string",
      "building_number": "string",
      "apartment_number": "string or empty",
      "city": "string",
      "postal_code": "XX-XXX"
    }
  },
  "items": [
    {
      "name": "string",
      "quantity": number,
      "unit": "szt | godz | kg | m | m2 | m3 | l | usługa | ...",
      "unit_price_net": number,
      "vat_rate": "23 | 8 | 5 | 0 | zw | np | oo",
      "pkwiu": "string or null",
      "gtu_code": "GTU_01..GTU_13 or null"
    }
  ]
}

Rules:
- NIP numbers must contain only digits (strip spaces and dashes).
- Dates must be ISO-8601 (YYYY-MM-DD).
- Numeric values must be numbers (not strings).
- If a field cannot be determined from the text, use null for optional fields
  or the most reasonable default.
- For Polish invoices the default currency is PLN and default VAT rate is 23.

Invoice text:
\"\"\"
{invoice_text}
\"\"\"
"""

_PAYMENT_METHOD_MAP = {
    "transfer": PaymentMethod.TRANSFER,
    "przelew": PaymentMethod.TRANSFER,
    "cash": PaymentMethod.CASH,
    "gotówka": PaymentMethod.CASH,
    "card": PaymentMethod.CARD,
    "karta": PaymentMethod.CARD,
    "compensation": PaymentMethod.COMPENSATION,
    "kompensata": PaymentMethod.COMPENSATION,
}

_INVOICE_TYPE_MAP = {
    "VAT": InvoiceType.VAT,
    "KOR": InvoiceType.KOREKTA,
    "ZAL": InvoiceType.ZALICZKOWA,
    "ROZ": InvoiceType.ROZ,
}


def _parse_date(val: Optional[str]) -> Optional[date]:
    if not val:
        return None
    try:
        return date.fromisoformat(val)
    except ValueError:
        return None


def _build_address(data: dict[str, Any]) -> Address:
    return Address(
        country_code=data.get("country_code", "PL"),
        street=data.get("street", ""),
        building_number=data.get("building_number", ""),
        apartment_number=data.get("apartment_number", ""),
        city=data.get("city", ""),
        postal_code=data.get("postal_code", ""),
    )


def _build_party(data: dict[str, Any]) -> Party:
    nip = re.sub(r"\D", "", str(data.get("nip", "")))
    return Party(
        nip=nip,
        name=data.get("name", ""),
        address=_build_address(data.get("address", {})),
    )


def _build_item(data: dict[str, Any], idx: int) -> InvoiceItem:
    vat_str = str(data.get("vat_rate", "23"))
    try:
        vat_rate = VatRate(vat_str)
    except ValueError:
        vat_rate = VatRate.RATE_23

    return InvoiceItem(
        name=data.get("name", ""),
        quantity=Decimal(str(data.get("quantity", 1))),
        unit=data.get("unit", "szt"),
        unit_price_net=Decimal(str(data.get("unit_price_net", 0))),
        vat_rate=vat_rate,
        gtu_code=data.get("gtu_code") or None,
        pkwiu=data.get("pkwiu") or None,
        row_id=idx,
    )


def _parse_llm_response(raw: str) -> dict[str, Any]:
    """Strip markdown fences if present and parse JSON."""
    cleaned = re.sub(r"^```(?:json)?\s*", "", raw.strip(), flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned.strip())
    return json.loads(cleaned)


def extract_invoice_from_pdf(
    pdf_path: str | Path,
    api_key: Optional[str] = None,
    model: str = "claude-opus-4-7",
) -> Invoice:
    """
    Extract structured invoice data from a PDF and return an Invoice object.

    Requires the ``pdfplumber`` package for PDF text extraction and the
    ``anthropic`` package for AI-powered field recognition.

    Args:
        pdf_path: Path to the source PDF file.
        api_key:  Anthropic API key. Falls back to ANTHROPIC_API_KEY env var.
        model:    Claude model ID to use for extraction.

    Returns:
        A fully populated Invoice ready to be passed to generate_ksef_xml().
    """
    try:
        import pdfplumber
    except ImportError as exc:
        raise ImportError(
            "pdfplumber is required for PDF extraction: pip install pdfplumber"
        ) from exc

    pdf_path = Path(pdf_path)
    if not pdf_path.exists():
        raise FileNotFoundError(f"PDF not found: {pdf_path}")

    # ── Extract text from PDF ─────────────────────────────────────────────────
    pages_text: list[str] = []
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text(x_tolerance=3, y_tolerance=3) or ""
            pages_text.append(text)
    invoice_text = "\n\n".join(pages_text)

    if not invoice_text.strip():
        raise ValueError(f"Could not extract any text from {pdf_path}")

    # ── Call Claude to extract structured data ────────────────────────────────
    client = anthropic.Anthropic(api_key=api_key or os.environ["ANTHROPIC_API_KEY"])

    message = client.messages.create(
        model=model,
        max_tokens=4096,
        system=(
            "You are a precise data-extraction assistant specialised in Polish invoices "
            "and the KSeF e-invoice system. Always respond with valid JSON only."
        ),
        messages=[
            {
                "role": "user",
                "content": _EXTRACTION_PROMPT.format(invoice_text=invoice_text),
            }
        ],
    )

    raw_response = message.content[0].text
    data = _parse_llm_response(raw_response)

    # ── Map JSON → domain models ──────────────────────────────────────────────
    issue_date = _parse_date(data.get("issue_date")) or date.today()
    payment_method_raw = str(data.get("payment_method", "transfer")).lower()
    payment_method = _PAYMENT_METHOD_MAP.get(payment_method_raw, PaymentMethod.TRANSFER)
    invoice_type = _INVOICE_TYPE_MAP.get(str(data.get("invoice_type", "VAT")), InvoiceType.VAT)

    invoice = Invoice(
        invoice_number=str(data.get("invoice_number", "UNKNOWN")),
        issue_date=issue_date,
        sale_date=_parse_date(data.get("sale_date")),
        payment_due_date=_parse_date(data.get("payment_due_date")),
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
