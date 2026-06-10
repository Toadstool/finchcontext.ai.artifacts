"""Layer 2 — XML worked examples.

Baseline (universal): every ```xml block in every skill must be well-formed XML.
This already catches unescaped ampersands, mismatched tags, bad encodings, etc.

Next strictness level (per format): validate against the official XSD, then the
Schematron business rules. XSDs are large and licensed per scheme, so they are
NOT vendored here. To enable XSD validation for a format:

  1. Drop the schema under tests/examples/schemas/<region>/<name>.xsd
  2. Register it in XSD_MAP keyed by skill rel-path
  3. (Schematron) compile the .sch to XSLT with saxonche and run it over the
     example — see TESTING.md for the 3-stage Peppol/UBL recipe.
"""
from __future__ import annotations

from pathlib import Path

import pytest
from lxml import etree

from _extract import all_skills

HERE = Path(__file__).resolve().parent
SCHEMAS = HERE / "schemas"

# Map skill rel-path -> (XSD path, expected root local-name). These are focused
# conformance schemas (target namespace + root + required immediate children;
# deep content is xs:anyType) — see schemas/<region>/*.xsd. The official
# multi-file XSDs are licensed and/or on hosts outside the network allowlist,
# and the worked examples are intentionally abbreviated, so a focused XSD is the
# self-contained way to get genuine XSD validation that the example can satisfy.
# Root local-name disambiguates skills whose markdown has several XML blocks.
XSD_MAP: dict[str, tuple[Path, str]] = {
    "argentina/einvoicing/build-factura-electronica-cae.md":
        (SCHEMAS / "argentina" / "factura-electronica-cae.xsd", "FECAESolicitar"),
    "european-union/customs/build-cbam-quarterly-report-xml.md":
        (SCHEMAS / "european-union" / "cbam-quarterly-report.xsd", "QReport"),
    "italy/vat/build-lipe-comunicazione-liquidazioni-iva-xml.md":
        (SCHEMAS / "italy" / "lipe-comunicazione.xsd", "Comunicazione"),
    "korea/einvoicing/build-etax-invoice-xml.md":
        (SCHEMAS / "korea" / "etax-invoice.xsd", "TaxInvoice"),
    "mexico/accounting/build-contabilidad-electronica-xml.md":
        (SCHEMAS / "mexico" / "contabilidad-catalogo.xsd", "Catalogo"),
    "hungary/online-szamla/build-nav-online-invoice-xml.md":
        (SCHEMAS / "hungary" / "nav-online-invoice.xsd", "InvoiceData"),
    "poland/jpk/build-jpk-v7m-xml.md":
        (SCHEMAS / "poland" / "jpk-v7m.xsd", "JPK"),
    "poland/ksef/generate-ksef-fa2-xml.md":
        (SCHEMAS / "poland" / "ksef-fa2.xsd", "Faktura"),
    "canada/payroll/build-t4-t4a-xml.md":
        (SCHEMAS / "canada" / "t4-submission.xsd", "Submission"),
    "brazil/einvoicing/generate-nfe-xml.md":
        (SCHEMAS / "brazil" / "nfe-proc.xsd", "nfeProc"),
    # UBL Invoice-2 family — one shared focused schema (schemas/_ubl/) covers
    # Peppol BIS, EN16931, PINT, ZATCA and UBL-TR, which all share the cbc:/cac:
    # namespaces and UBL's canonical element order.
    "australia/einvoicing/build-peppol-a-nz-einvoice.md":
        (SCHEMAS / "_ubl" / "ubl-invoice.xsd", "Invoice"),
    "european-union/einvoicing/build-en16931-peppol-bis-invoice-xml.md":
        (SCHEMAS / "_ubl" / "ubl-invoice.xsd", "Invoice"),
    "japan/qualified-invoice/generate-jp-pint-invoice-xml.md":
        (SCHEMAS / "_ubl" / "ubl-invoice.xsd", "Invoice"),
    "saudi-arabia/einvoicing/build-zatca-fatoorah-xml.md":
        (SCHEMAS / "_ubl" / "ubl-invoice.xsd", "Invoice"),
    "slovakia/einvoicing/generate-en16931-ubl-xml.md":
        (SCHEMAS / "_ubl" / "ubl-invoice.xsd", "Invoice"),
    "turkey/einvoicing/build-e-fatura-ubl-tr-xml.md":
        (SCHEMAS / "_ubl" / "ubl-invoice.xsd", "Invoice"),
    "turkey/einvoicing/build-e-arsiv-fatura-xml.md":
        (SCHEMAS / "_ubl" / "ubl-invoice.xsd", "Invoice"),
    "uae/einvoicing/generate-pint-ae-invoice-xml.md":
        (SCHEMAS / "_ubl" / "ubl-invoice.xsd", "Invoice"),
    # National (non-UBL) e-invoice schemas.
    "czech/einvoicing/generate-isdoc-xml.md":
        (SCHEMAS / "czech" / "isdoc.xsd", "Invoice"),
    "italy/einvoicing/generate-fatturapa-xml.md":
        (SCHEMAS / "italy" / "fatturapa.xsd", "FatturaElettronica"),
    "italy/einvoicing/generate-cross-border-td-sdi-xml.md":
        (SCHEMAS / "italy" / "fatturapa.xsd", "FatturaElettronica"),
    # UN/CEFACT CII family — Factur-X (FR) and XRechnung-CII (DE) share a root.
    "france/einvoicing/generate-facturx-xml.md":
        (SCHEMAS / "_cii" / "cii-invoice.xsd", "CrossIndustryInvoice"),
    "germany/einvoicing/generate-xrechnung-xml.md":
        (SCHEMAS / "_cii" / "cii-invoice.xsd", "CrossIndustryInvoice"),
    # CFDI 4.0 Comprobante family (Mexico SAT) — e-invoice, nomina, carta porte.
    "mexico/einvoicing/generate-cfdi-40-xml.md":
        (SCHEMAS / "_cfdi" / "cfdi-comprobante.xsd", "Comprobante"),
    "mexico/payroll/generate-cfdi-nomina-xml.md":
        (SCHEMAS / "_cfdi" / "cfdi-comprobante.xsd", "Comprobante"),
    "mexico/logistics/generate-cfdi-carta-porte-xml.md":
        (SCHEMAS / "_cfdi" / "cfdi-comprobante.xsd", "Comprobante"),
    "mexico/einvoicing/generate-cfdi-retenciones-xml.md":
        (SCHEMAS / "mexico" / "cfdi-retenciones.xsd", "Retenciones"),
    # OECD/EU tax exchange schemas.
    "european-union/tax/build-dac7-dpi-platform-operator-xml.md":
        (SCHEMAS / "european-union" / "dac7-dpi.xsd", "DPI_OECD"),
    "european-union/tax/build-dac6-mdr-cross-border-arrangement-xml.md":
        (SCHEMAS / "european-union" / "dac6.xsd", "DAC6_Arrangement"),
    "european-union/tax/build-cbcr-dac4-xml.md":
        (SCHEMAS / "european-union" / "cbcr-dac4.xsd", "CBC_OECD"),
    # Brazil SPED/government event filings (single namespace each).
    "brazil/einvoicing/generate-nfse-padrao-nacional-xml.md":
        (SCHEMAS / "brazil" / "nfse-dps.xsd", "DPS"),
    "brazil/payroll/build-esocial-event-xml.md":
        (SCHEMAS / "brazil" / "esocial-evtremun.xsd", "eSocial"),
    "brazil/payroll/build-efd-reinf-r2010-xml.md":
        (SCHEMAS / "brazil" / "reinf-evtservtom.xsd", "Reinf"),
    # XBRL 2.1 instances — Italy bilancio and Turkey e-Defter (XBRL-GL) share
    # one focused instance schema. (EU ESEF is iXBRL — an abbreviated XHTML
    # fragment that isn't well-formed XML — so it has no XSD entry.)
    "italy/financial-statements/build-bilancio-xbrl.md":
        (SCHEMAS / "_xbrl" / "xbrl-instance.xsd", "xbrl"),
    "turkey/accounting/build-e-defter-gib.md":
        (SCHEMAS / "_xbrl" / "xbrl-instance.xsd", "xbrl"),
}

# Skills whose complete XML worked example we validate (fragments excluded).
_xml_skills = [s for s in all_skills() if s.complete_xml()]


@pytest.mark.parametrize("skill", _xml_skills, ids=lambda s: s.rel_path)
def test_xml_examples_well_formed(skill):
    for i, block in enumerate(skill.complete_xml()):
        try:
            etree.fromstring(block.encode("utf-8"))
        except etree.XMLSyntaxError as e:
            pytest.fail(f"{skill.rel_path} xml example #{i} is not well-formed: {e}")


@pytest.mark.parametrize(
    "rel_path",
    sorted(XSD_MAP),
    ids=lambda p: p,
)
def test_xml_example_matches_xsd(rel_path):
    skill = next(s for s in all_skills() if s.rel_path == rel_path)
    xsd_path, root = XSD_MAP[rel_path]
    docs = [raw for rl, raw in skill.xml_documents() if rl == root]
    assert docs, f"{rel_path}: no XML document with root {root!r} found"
    xsd = etree.XMLSchema(etree.parse(str(xsd_path)))
    xsd.assertValid(etree.fromstring(docs[0].encode("utf-8")))
