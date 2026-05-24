"""KSeF (Krajowy System e-Faktur) - Polish National e-Invoice System toolkit."""

from .models import (
    Invoice,
    InvoiceItem,
    Party,
    Address,
    VatRate,
    PaymentMethod,
)
from .xml_generator import generate_ksef_xml

def extract_invoice_from_pdf(pdf_path, api_key=None, model="claude-opus-4-7"):
    """Lazy-import wrapper so the package loads without optional dependencies."""
    from .pdf_extractor import extract_invoice_from_pdf as _fn
    return _fn(pdf_path=pdf_path, api_key=api_key, model=model)

__all__ = [
    "Invoice",
    "InvoiceItem",
    "Party",
    "Address",
    "VatRate",
    "PaymentMethod",
    "generate_ksef_xml",
    "extract_invoice_from_pdf",
]
