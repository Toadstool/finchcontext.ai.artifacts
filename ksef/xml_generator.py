"""Generate KSeF-compliant XML (FA(2) schema, version 1-0E)."""

from __future__ import annotations

import xml.etree.ElementTree as ET
from decimal import Decimal
from typing import Optional

from .models import Invoice, InvoiceItem, VatRate

_KSEF_NS = "http://crd.gov.pl/wzor/2023/06/29/12648/"
_ETD_NS = "http://crd.gov.pl/xml/schematy/dziedzinowe/mf/2022/01/05/eD/DefinicjeTypy/"
_XSI_NS = "http://www.w3.org/2001/XMLSchema-instance"

# KSeF VAT rate code → P_13/P_14 field suffix
_VAT_FIELD_MAP = {
    VatRate.RATE_23: "1",
    VatRate.RATE_8: "2",
    VatRate.RATE_5: "3",
    VatRate.RATE_0: "4",
    VatRate.EXEMPT: "6",
    VatRate.NOT_APPLICABLE: "7",
    VatRate.REVERSE_CHARGE: "5",
}


def _sub(parent: ET.Element, tag: str, text: Optional[str] = None) -> ET.Element:
    el = ET.SubElement(parent, tag)
    if text is not None:
        el.text = text
    return el


def _fmt_date(d) -> str:
    return d.strftime("%Y-%m-%d")


def _fmt_decimal(value: Decimal) -> str:
    return f"{value:.2f}"


def generate_ksef_xml(invoice: Invoice, pretty: bool = True) -> str:
    """Return a KSeF FA(2) XML string for the given Invoice."""

    ET.register_namespace("", _KSEF_NS)
    ET.register_namespace("etd", _ETD_NS)
    ET.register_namespace("xsi", _XSI_NS)

    root = ET.Element(
        f"{{{_KSEF_NS}}}Faktura",
        attrib={
            f"{{{_XSI_NS}}}schemaLocation": (
                f"{_KSEF_NS} "
                "https://www.podatki.gov.pl/media/10881/fa_2-1-0e.xsd"
            )
        },
    )

    # ── Nagłówek ──────────────────────────────────────────────────────────────
    naglowek = _sub(root, f"{{{_KSEF_NS}}}Naglowek")
    kod = _sub(naglowek, f"{{{_KSEF_NS}}}KodFormularza", "FA")
    kod.set("kodSystemowy", "FA (2)")
    kod.set("wersjaSchemy", "1-0E")
    _sub(naglowek, f"{{{_KSEF_NS}}}WariantFormularza", "2")
    _sub(
        naglowek,
        f"{{{_KSEF_NS}}}DataWytworzeniaFa",
        invoice.created_at.strftime("%Y-%m-%dT%H:%M:%S"),
    )
    _sub(naglowek, f"{{{_KSEF_NS}}}SystemInfo", invoice.system_info)

    # ── Podmiot1 (Seller) ─────────────────────────────────────────────────────
    _build_party(root, "Podmiot1", invoice.seller, role="Sprzedawca")

    # ── Podmiot2 (Buyer) ──────────────────────────────────────────────────────
    _build_party(root, "Podmiot2", invoice.buyer, role="Nabywca")

    # ── Fa (Invoice body) ─────────────────────────────────────────────────────
    fa = _sub(root, f"{{{_KSEF_NS}}}Fa")
    _sub(fa, f"{{{_KSEF_NS}}}KodWaluty", invoice.currency)
    _sub(fa, f"{{{_KSEF_NS}}}P_1", _fmt_date(invoice.issue_date))
    if invoice.sale_date and invoice.sale_date != invoice.issue_date:
        _sub(fa, f"{{{_KSEF_NS}}}P_1M", _fmt_date(invoice.sale_date))
    _sub(fa, f"{{{_KSEF_NS}}}P_2", invoice.invoice_number)
    _sub(fa, f"{{{_KSEF_NS}}}RodzajFaktury", invoice.invoice_type.value)

    # Line items
    for idx, item in enumerate(invoice.items, start=1):
        _build_line_item(fa, item, idx)

    # VAT summary rows (P_13_x net, P_14_x vat per rate)
    totals = invoice.totals_by_vat_rate
    for rate, amounts in totals.items():
        suffix = _VAT_FIELD_MAP.get(rate, "1")
        _sub(fa, f"{{{_KSEF_NS}}}P_13_{suffix}", _fmt_decimal(amounts["net"]))
        if amounts["vat"] > 0:
            _sub(fa, f"{{{_KSEF_NS}}}P_14_{suffix}", _fmt_decimal(amounts["vat"]))

    # Grand totals
    _sub(fa, f"{{{_KSEF_NS}}}P_15", _fmt_decimal(invoice.total_gross))

    # Adnotacje (mandatory flags set to "2" = does not apply)
    adnotacje = _sub(fa, f"{{{_KSEF_NS}}}Adnotacje")
    for flag in ("P_16", "P_17", "P_18", "P_18A", "P_19", "P_22", "P_23", "P_PMarzy"):
        _sub(adnotacje, f"{{{_KSEF_NS}}}{flag}", "2")

    # Payment
    if invoice.payment_method or invoice.payment_due_date:
        platnosc = _sub(fa, f"{{{_KSEF_NS}}}Platnosc")
        if invoice.payment_method:
            _sub(platnosc, f"{{{_KSEF_NS}}}FormaPlatnosci", invoice.payment_method.value)
        if invoice.payment_due_date:
            _sub(platnosc, f"{{{_KSEF_NS}}}TerminPlatnosci", _fmt_date(invoice.payment_due_date))

    if invoice.notes:
        _sub(fa, f"{{{_KSEF_NS}}}Uwagi", invoice.notes)

    if pretty:
        _indent(root)

    tree = ET.ElementTree(root)
    ET.indent(tree, space="  ")

    import io
    buf = io.BytesIO()
    tree.write(buf, encoding="UTF-8", xml_declaration=True)
    return buf.getvalue().decode("utf-8")


def _build_party(root: ET.Element, tag: str, party, role: str) -> None:
    from .models import Party
    node = _sub(root, f"{{{_KSEF_NS}}}{tag}")
    dane = _sub(node, f"{{{_KSEF_NS}}}DaneIdentyfikacyjne")
    _sub(dane, f"{{{_KSEF_NS}}}NIP", party.nip)
    _sub(dane, f"{{{_KSEF_NS}}}Nazwa", party.name)

    adres = _sub(node, f"{{{_KSEF_NS}}}Adres")
    _sub(adres, f"{{{_KSEF_NS}}}KodKraju", party.address.country_code)
    if party.address.line1:
        _sub(adres, f"{{{_KSEF_NS}}}AdresL1", party.address.line1)
    if party.address.line2:
        _sub(adres, f"{{{_KSEF_NS}}}AdresL2", party.address.line2)

    _sub(node, f"{{{_KSEF_NS}}}Rola", role)


def _build_line_item(fa: ET.Element, item: InvoiceItem, idx: int) -> None:
    row = _sub(fa, f"{{{_KSEF_NS}}}FaWiersz")
    _sub(row, f"{{{_KSEF_NS}}}NrWierszaFa", str(idx))
    _sub(row, f"{{{_KSEF_NS}}}UU_ID", str(item.row_id or idx))
    if item.pkwiu:
        _sub(row, f"{{{_KSEF_NS}}}P_6A", item.pkwiu)
    _sub(row, f"{{{_KSEF_NS}}}P_7", item.name)
    if item.gtu_code:
        _sub(row, f"{{{_KSEF_NS}}}P_7_Gtu", item.gtu_code)
    _sub(row, f"{{{_KSEF_NS}}}P_8A", item.unit)
    _sub(row, f"{{{_KSEF_NS}}}P_8B", _fmt_decimal(item.quantity))
    _sub(row, f"{{{_KSEF_NS}}}P_9A", _fmt_decimal(item.unit_price_net))
    _sub(row, f"{{{_KSEF_NS}}}P_11", _fmt_decimal(item.net_value))
    _sub(row, f"{{{_KSEF_NS}}}P_12", item.vat_rate.value)


def _indent(elem: ET.Element, level: int = 0) -> None:
    """Add pretty-print indentation (fallback for Python < 3.9)."""
    pad = "\n" + "  " * level
    if len(elem):
        elem.text = pad + "  "
        for child in elem:
            _indent(child, level + 1)
        child.tail = pad  # type: ignore[assignment]
        elem.tail = pad
    else:
        elem.tail = pad
