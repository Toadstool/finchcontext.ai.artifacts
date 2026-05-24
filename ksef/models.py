"""Data models for KSeF invoices (FA_VAT schema, version FA(2) 1-0E)."""

from __future__ import annotations

import uuid
from dataclasses import dataclass, field
from datetime import date, datetime
from decimal import Decimal
from enum import Enum
from typing import Optional


class VatRate(str, Enum):
    """Polish VAT rates as used in KSeF P_12 field."""

    RATE_23 = "23"
    RATE_8 = "8"
    RATE_5 = "5"
    RATE_0 = "0"
    EXEMPT = "zw"       # zwolniony (exempt)
    NOT_APPLICABLE = "np"  # nie podlega (outside scope)
    REVERSE_CHARGE = "oo"  # odwrotne obciążenie (reverse charge)


class InvoiceType(str, Enum):
    VAT = "VAT"
    KOREKTA = "KOR"     # corrective invoice
    ZALICZKOWA = "ZAL"  # advance invoice
    ROZ = "ROZ"         # settlement invoice


class PaymentMethod(str, Enum):
    TRANSFER = "6"      # przelew
    CASH = "1"          # gotówka
    CARD = "3"          # karta płatnicza
    COMPENSATION = "5"  # kompensata


@dataclass
class Address:
    country_code: str = "PL"
    street: str = ""
    building_number: str = ""
    apartment_number: str = ""
    city: str = ""
    postal_code: str = ""

    @property
    def line1(self) -> str:
        parts = [self.street, self.building_number]
        if self.apartment_number:
            parts.append(f"/{self.apartment_number}")
        return " ".join(filter(None, parts))

    @property
    def line2(self) -> str:
        return f"{self.postal_code} {self.city}".strip()


@dataclass
class Party:
    """Seller (Podmiot1) or buyer (Podmiot2)."""

    nip: str
    name: str
    address: Address = field(default_factory=Address)
    email: Optional[str] = None
    phone: Optional[str] = None


@dataclass
class InvoiceItem:
    """Single line item in an invoice (FaWiersz)."""

    name: str                          # P_7
    quantity: Decimal                  # P_8B
    unit: str                          # P_8A  (e.g. "szt", "godz", "kg")
    unit_price_net: Decimal            # P_9A
    vat_rate: VatRate = VatRate.RATE_23
    gtu_code: Optional[str] = None     # GTU_01 .. GTU_13
    pkwiu: Optional[str] = None        # PKWiU classification
    row_id: int = 0

    @property
    def net_value(self) -> Decimal:
        return (self.quantity * self.unit_price_net).quantize(Decimal("0.01"))

    @property
    def vat_amount(self) -> Decimal:
        if self.vat_rate in (VatRate.EXEMPT, VatRate.NOT_APPLICABLE, VatRate.REVERSE_CHARGE):
            return Decimal("0.00")
        rate = Decimal(self.vat_rate.value) / 100
        return (self.net_value * rate).quantize(Decimal("0.01"))

    @property
    def gross_value(self) -> Decimal:
        return (self.net_value + self.vat_amount).quantize(Decimal("0.01"))


@dataclass
class Invoice:
    """Complete KSeF invoice document."""

    invoice_number: str
    issue_date: date
    seller: Party
    buyer: Party
    items: list[InvoiceItem] = field(default_factory=list)

    invoice_type: InvoiceType = InvoiceType.VAT
    currency: str = "PLN"
    payment_method: PaymentMethod = PaymentMethod.TRANSFER
    payment_due_date: Optional[date] = None
    sale_date: Optional[date] = None
    notes: Optional[str] = None
    system_info: str = "KSeF Skills v1.0"

    # auto-generated
    document_id: str = field(default_factory=lambda: str(uuid.uuid4()).upper())
    created_at: datetime = field(default_factory=datetime.utcnow)

    def add_item(
        self,
        name: str,
        quantity: float | Decimal,
        unit: str,
        unit_price_net: float | Decimal,
        vat_rate: VatRate = VatRate.RATE_23,
        gtu_code: Optional[str] = None,
        pkwiu: Optional[str] = None,
    ) -> InvoiceItem:
        item = InvoiceItem(
            name=name,
            quantity=Decimal(str(quantity)),
            unit=unit,
            unit_price_net=Decimal(str(unit_price_net)),
            vat_rate=vat_rate,
            gtu_code=gtu_code,
            pkwiu=pkwiu,
            row_id=len(self.items) + 1,
        )
        self.items.append(item)
        return item

    @property
    def totals_by_vat_rate(self) -> dict[VatRate, dict[str, Decimal]]:
        """Aggregate net and VAT totals grouped by VAT rate."""
        result: dict[VatRate, dict[str, Decimal]] = {}
        for item in self.items:
            bucket = result.setdefault(
                item.vat_rate,
                {"net": Decimal("0.00"), "vat": Decimal("0.00")},
            )
            bucket["net"] += item.net_value
            bucket["vat"] += item.vat_amount
        return result

    @property
    def total_net(self) -> Decimal:
        return sum((i.net_value for i in self.items), Decimal("0.00"))

    @property
    def total_vat(self) -> Decimal:
        return sum((i.vat_amount for i in self.items), Decimal("0.00"))

    @property
    def total_gross(self) -> Decimal:
        return (self.total_net + self.total_vat).quantize(Decimal("0.01"))
