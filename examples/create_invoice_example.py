#!/usr/bin/env python3
"""
Example: programmatically build a KSeF invoice and write it to a file.

Run from the repo root:
    python examples/create_invoice_example.py
"""

import sys
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from ksef import Invoice, Party, Address, VatRate, generate_ksef_xml
from ksef.models import PaymentMethod

seller = Party(
    nip="1234567890",
    name="Acme Software Sp. z o.o.",
    address=Address(
        street="ul. Programistyczna",
        building_number="42",
        city="Warszawa",
        postal_code="00-001",
    ),
)

buyer = Party(
    nip="0987654321",
    name="Client Corp Sp. z o.o.",
    address=Address(
        street="ul. Biznesowa",
        building_number="7",
        apartment_number="3",
        city="Kraków",
        postal_code="30-001",
    ),
)

today = date.today()

invoice = Invoice(
    invoice_number="FV/042/2024",
    issue_date=today,
    payment_due_date=today + timedelta(days=14),
    seller=seller,
    buyer=buyer,
    payment_method=PaymentMethod.TRANSFER,
    notes="Thank you for your business.",
)

invoice.add_item(
    name="Software development services",
    quantity=80,
    unit="godz",
    unit_price_net=250.00,
    vat_rate=VatRate.RATE_23,
)

invoice.add_item(
    name="Infrastructure / cloud hosting",
    quantity=1,
    unit="usługa",
    unit_price_net=500.00,
    vat_rate=VatRate.RATE_23,
)

invoice.add_item(
    name="Open-source software licences",
    quantity=3,
    unit="szt",
    unit_price_net=199.00,
    vat_rate=VatRate.RATE_0,
)

xml = generate_ksef_xml(invoice)
out = Path("examples/output_invoice.xml")
out.write_text(xml, encoding="utf-8")

print(f"Invoice: {invoice.invoice_number}")
print(f"Net:     {invoice.total_net} PLN")
print(f"VAT:     {invoice.total_vat} PLN")
print(f"Gross:   {invoice.total_gross} PLN")
print(f"Written: {out}")
