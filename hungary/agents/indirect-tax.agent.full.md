# Agent: Hungary Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Hungary: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Hungary  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 7  
**Agent ID:** `d1d4b9bf-f4ad-5005-b91d-efff05595b4a`


This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Hungary Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: EKÁER közúti áruforgalom-bejelentés XML létrehozása; Intrastat-jelentés létrehozása (KSH-ELEKTRA); NAV Online Számla invoiceData XML létrehozása (OSA 3.0); NAV áfabevallás (2565A) XML létrehozása; NAV belföldi összesítő (M-lap / 2565M) XML létrehozása; Összesítő nyilatkozat létrehozása (NAV A60 XML); NAV eÁFA gép-gép (M2M) áfabevallás XML létrehozása.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: EKÁER közúti áruforgalom-bejelentés XML létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `31fc63ae-1c5c-4245-847e-8e3e68f07105`

Alakítsa át a kockázatos termékek tervezett közúti szállítását EKÁER (Elektronikus Közúti Áruforgalom Ellenőrző Rendszer) bejelentés XML-jévé a NAV EKÁER rendszerébe — az adószám és az irány (Közösségen belüli beszerzés / értékesítés vagy első belföldi adóköteles értékesítés), a feladó és címzett, a fel- és lerakodási hely, a tételek VTSZ-kóddal, bruttó tömeggel és értékkel, a gépjármű rendszáma, valamint a 15 jegyű EKÁER szám kezelése, kidolgozott példával


**Full skill instructions — EKÁER közúti áruforgalom-bejelentés XML létrehozása:**

# Build Hungarian Road-Transport Notification (EKÁER XML)

## Skill: Convert a goods-movement record into an EKÁER notification

**Region:** Hungary (Magyarország)
**Category:** Tax — VAT
**Does:** Takes a planned or completed road transport of risky goods and assembles the **EKÁER** (Elektronikus Közúti Áruforgalom Ellenőrző Rendszer) electronic notification XML for electronic filing to NAV's EKÁER system — declaring the trader, the direction (intra-EU acquisition, intra-EU dispatch, or first domestic taxable sale), the goods (VTSZ code, gross weight, value), and the vehicle plate, and returning/handling the **EKÁER number**.
**Spec:** NAV — EKÁER electronic notification schema / interface (current version)

> EKÁER monitors road transport of certain (typically "risky") goods on public roads. A trade-participant notifies the consignment **before transport begins**, receives a 15-digit **EKÁER number** valid for a limited window, and that number must accompany the goods. Notifications cover intra-EU acquisition into Hungary, intra-EU dispatch from Hungary, and the first domestic taxable sale. Submission is via the EKÁER web surface or interface (often referenced alongside the ÁNYK/Ügyfélkapu ecosystem). Element names below follow the EKÁER notification form, not a verbatim XSD; the scope of risky goods, weight/value thresholds, and the schema version change, so confirm the current rules.

---

## When this applies

- A taxpayer transports **risky goods** (risky foodstuffs / other risky products per the current NAV decree) by road above the applicable weight/value threshold.
- The notification is made **before the transport starts**; the EKÁER number must be issued and carried, and the record is finalised/closed after arrival.
- Direction is one of: intra-EU **acquisition** (beszerzés) to a Hungarian unloading point, intra-EU **dispatch** (értékesítés) from a Hungarian loading point, or the **first domestic taxable sale**.

---

## Structure (EKÁER notification → XML)

```
header        trader adószám (11 digits), name, direction (acquisition / dispatch / domestic),
              EKÁER number (where modifying/closing an existing notification)
parties       consignor & consignee (name, address, country, VAT/EU VAT id)
route         loading address, unloading address, planned transport date
items         per line: VTSZ (HS/customs) code, description, gross weight (kg), net value (HUF/EUR)
vehicle       registration plate (rendszám)
```

---

## Data rules

- **Notify before transport**; the system returns the **EKÁER number** (15 digits) which must travel with the goods and be quoted on any modification or closure.
- **VTSZ code** (at least 4 digits, more for risky food) identifies the goods and determines whether the line is in scope.
- **Gross weight in kg** and value drive the threshold test; only consignments over the current threshold need notification.
- **Vehicle plate (rendszám)** can be updated up to the transport, but the number/identity rules must be respected; mismatches trigger checks and penalties.
- **Close/finalise** the notification with actual data; unused or expired EKÁER numbers should be handled per the rules. Amounts in **HUF**, whole forint.

---

## Worked example (outline)

```
header:  adószám=12345678-2-42, direction=intra-EU acquisition
parties: consignor DE VAT DE123456789; consignee HU 12345678-2-42
route:   loading Wien → unloading Budapest XI., planned 2026-06-10
item:    VTSZ 2204 (wine), gross 1,800 kg, value 4,200,000 HUF
vehicle: rendszám ABC-123
```

Submitted to EKÁER before transport; NAV returns the 15-digit EKÁER number to carry with the goods, then the notification is closed on arrival.

---

## Validation checklist

- [ ] **Current EKÁER schema/version** and in-scope **risky-goods / threshold** rules confirmed
- [ ] adószám (11 digits), direction, and parties (with EU VAT ids) correct
- [ ] VTSZ code, gross weight (kg), and value present per line
- [ ] Vehicle plate (rendszám) recorded; modifications keep the EKÁER number consistent
- [ ] Notification made **before transport**; EKÁER number issued and carried with goods
- [ ] Notification **closed/finalised** with actual data; expired numbers handled
- [ ] HUF whole-forint amounts

---

*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (nav.gov.hu) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Intrastat-jelentés létrehozása (KSH-ELEKTRA)

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `5b60adc1-069c-45c7-a02d-f51e4b636a7a`

Alakítsa át az EU-n belüli árumozgásokat magyar Intrastat-jelentéssé (beérkezés és kiszállítás) a KSH-ELEKTRA portálra, CSV vagy dataXML formátumban — fejléc az időszakkal és iránnyal, tételek CN8 árukóddal, partnertagállammal és származási országgal, ügylettípus-kóddal, nettó tömeggel és kiegészítő mértékegységgel, számla- és statisztikai értékkel (részletes adatkör), Incoterms és szállítási mód, javítások és nulljelentés, példával


**Full skill instructions — Intrastat-jelentés létrehozása (KSH-ELEKTRA):**

# Build Hungarian Intrastat Declaration (KSH-ELEKTRA)

## Skill: Convert intra-EU goods movements into a Hungarian Intrastat declaration

**Region:** Hungary (Magyarország)
**Category:** Government / statistics — Intrastat
**Does:** Takes records of intra-EU goods movements and assembles the **Intrastat** declaration (arrivals — beérkezés, and dispatches — kiszállítás) for submission to the Central Statistical Office (**KSH**) through the **KSH-ELEKTRA** portal, as CSV or dataXML.
**Spec:** KSH — Intrastat via KSH-ELEKTRA (CSV or dataXML per the OSAP data structure)

> Hungarian Intrastat is the EU **statistical** declaration of physical intra-EU goods movements, collected by KSH (not NAV) and filed through **KSH-ELEKTRA**. It is **monthly** for businesses over the annual **assimilation thresholds** (separate for arrivals and dispatches). Arrivals and dispatches are separate flows. Field structure follows the OSAP/KSH Intrastat questionnaire.

---

## When this applies

- A business whose intra-EU **arrivals** or **dispatches** exceed the relevant annual threshold reports monthly, by the KSH deadline (around the **15th** of the following month — confirm).
- Above a higher threshold, the **detailed** data set (incl. statistical value, delivery terms) is required; below it, the simplified set applies.

---

## Structure (Intrastat → KSH-ELEKTRA)

```
Header        reporting period (month/year), flow (arrival/dispatch), reporter (adószám), version
Line items (one per commodity/partner):
   CN8 commodity code (Combined Nomenclature, 8 digits)
   partner member state (consignment for arrivals / destination for dispatches)
   country of origin
   nature of transaction code
   net mass (kg) and/or supplementary quantity + unit
   invoice value (HUF)
   statistical value (HUF) — detailed set
   delivery terms (Incoterms), mode of transport, region — detailed set
Footer        item count, totals
```

---

## Data rules

- **CN8 code** mandatory; net mass in **kilograms**, plus **supplementary units** for goods measured by quantity.
- **Nature-of-transaction code** per the EU list; **partner country** = consignment (arrivals) / destination (dispatches); **country of origin** reported per current rules.
- **Invoice value in HUF**; **statistical value** (border value adjusted per Incoterms) required under the detailed data set.
- **Corrections** reference the original period; a **nil** report is filed when liable with no movements.
- Submitted via **KSH-ELEKTRA** as CSV or dataXML conforming to the OSAP structure; HUF whole-forint, whole-kg rounding.

---

## Worked example (arrival, one line — outline)

```
Header: period 2025-05, flow=arrival (beérkezés), reporter adószám=12345678-2-42
Line:
   CN8 = 85044090  (static converters)
   partner MS = AT (consignment)
   country of origin = CN
   nature of transaction = 11 (outright purchase)
   net mass = 800 kg
   invoice value = 6,400,000 HUF
   statistical value = 6,480,000 HUF
   Incoterms = CIP ; mode of transport = 3 (road)
Footer: 1 item
```

Emitted as CSV/dataXML and submitted via KSH-ELEKTRA; a separate file covers dispatches.

---

## Validation checklist

- [ ] Liability confirmed (intra-EU arrivals/dispatches over the current KSH **threshold**); simplified vs detailed set determined
- [ ] **Separate** arrival and dispatch reports; period and flow correct
- [ ] Each line: valid **CN8**, partner member state, nature-of-transaction code, net mass (kg) / supplementary units
- [ ] Invoice value (HUF); **statistical value** + Incoterms/transport/region under the detailed set
- [ ] Country of origin per current rules; corrections reference the original period; nil report if liable with no movements
- [ ] CSV/dataXML conforms to the OSAP/KSH structure; submitted via **KSH-ELEKTRA** by the deadline (~15th)

---

*Last updated: 2026-05-31 — Intrastat thresholds, the CN nomenclature, and the KSH data structure change yearly; confirm the current thresholds, CN8 codes, required fields, file format, and deadline against current KSH (ksh.hu) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: NAV Online Számla invoiceData XML létrehozása (OSA 3.0)

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `3a9f96a7-e727-4d24-b1a3-7cce46acebf3`

Alakítsa át a szokásos számlaadatokat a NAV Online Számla rendszerén keresztül a NAV-hoz beküldött NAV Online Invoice 3.0 invoiceData XML-lé — névterek, az adószám felbontása (taxpayerId/vatCode/countyCode), tétel- és összegzésleképezés, tizedes tört áfakulcsok, számítási szabályok és egy kidolgozott példa, amely készen áll a validálásra, base64-kódolásra és beküldésre


**Full skill instructions — NAV Online Számla invoiceData XML létrehozása (OSA 3.0):**

# Build NAV Online Számla invoiceData XML (OSA 3.0)

## Skill: Convert invoice data into the NAV Online Invoice `invoiceData` XML

**Region:** Hungary (Magyarország)
**Category:** Online Számla — NAV real-time invoice data reporting
**Does:** Takes ordinary invoice data and produces the `invoiceData` XML that is reported to NAV through the Online Számla system (base64-encoded inside a `manageInvoice` request).
**Schema version:** Online Invoice 3.0 (mandatory since 2025)

> The `invoiceData` XML is base64-encoded and placed in the `invoiceOperation/invoiceData` element of a `manageInvoice` request, which is signed with the technical user's request signature. This skill builds the `invoiceData` payload; it does not cover the technical-user auth/signature handshake. Validate against the official OSA 3.0 `invoiceData.xsd` before reporting.

---

## Input data required

| Input | Used for |
|---|---|
| Invoice number, issue date | `invoiceNumber`, `invoiceIssueDate` |
| Supplier Hungarian tax number (11 digits), name, address | `supplierInfo` |
| Customer VAT status, tax number (if domestic), name, address | `customerInfo` |
| Currency, exchange rate (if not HUF), payment method/date | `invoiceDetail` |
| Line items: description, quantity, unit, net unit price, VAT rate | `invoiceLines` |
| Net / VAT / gross totals per rate | `invoiceSummary` |

The Hungarian tax number splits into **taxpayerId** (8 digits) + **vatCode** (1 digit) + **countyCode** (2 digits).

---

## Namespaces

| Prefix | URI |
|---|---|
| default (`data`) | `http://schemas.nav.gov.hu/OSA/3.0/data` |
| `base` | `http://schemas.nav.gov.hu/OSA/3.0/base` |

Root element: `<InvoiceData xmlns="http://schemas.nav.gov.hu/OSA/3.0/data" xmlns:base="http://schemas.nav.gov.hu/OSA/3.0/base">`.

---

## Document structure to emit

```
InvoiceData
├── invoiceNumber
├── invoiceIssueDate
├── completenessIndicator        (false unless the XML itself is the e-invoice)
└── invoiceMain
    └── invoice
        ├── invoiceHead
        │   ├── supplierInfo      (supplierTaxNumber, supplierName, supplierAddress, bank account)
        │   ├── customerInfo      (customerVatStatus, customerVatData, customerName, customerAddress)
        │   └── invoiceDetail     (invoiceCategory, invoiceDeliveryDate, currencyCode, exchangeRate, paymentMethod, paymentDate, invoiceAppearance)
        ├── invoiceLines          (mergedItemIndicator + line[])
        └── invoiceSummary        (summaryNormal: summaryByVatRate[] + invoiceNetAmount + invoiceVatAmount; summaryGrossData)
```

### supplierInfo / customerInfo tax number

```xml
<supplierTaxNumber>
  <base:taxpayerId>12345678</base:taxpayerId>
  <base:vatCode>2</base:vatCode>
  <base:countyCode>42</base:countyCode>
</supplierTaxNumber>
```

`customerInfo/customerVatStatus` is one of `DOMESTIC`, `OTHER`, `PRIVATE_PERSON`. For a domestic VAT-registered buyer use `DOMESTIC` and supply `customerVatData/customerTaxNumber`.

### invoiceDetail key fields

| Element | Value |
|---|---|
| `invoiceCategory` | `NORMAL`, `SIMPLIFIED`, or `AGGREGATE` |
| `invoiceDeliveryDate` | fulfilment date |
| `currencyCode` | e.g. `HUF` |
| `exchangeRate` | required when currency ≠ HUF (HUF/unit) |
| `paymentMethod` | `TRANSFER`, `CASH`, `CARD`, `VOUCHER`, `OTHER` |
| `invoiceAppearance` | `PAPER`, `ELECTRONIC`, `EDI`, `UNKNOWN` |

### line (per item)

| Element | Meaning |
|---|---|
| `lineNumber` | 1-based |
| `lineDescription` | item text |
| `quantity` / `unitOfMeasure` | quantity + unit (`PIECE`, `HOUR`, `KILOGRAM`, `OWN` …) |
| `unitPrice` | net unit price |
| `lineAmountsNormal/lineNetAmountData/lineNetAmount` | line net (HUF) |
| `lineAmountsNormal/lineVatRate/vatPercentage` | rate as a fraction (0.27 = 27%) |
| `lineAmountsNormal/lineGrossAmountData/lineGrossAmountNormal` | line gross |

### invoiceSummary

`summaryNormal` contains one `summaryByVatRate` per rate (`vatRate/vatPercentage`, `vatRateNetData/vatRateNetAmount`, `vatRateVatData/vatRateVatAmount`), plus `invoiceNetAmount` and `invoiceVatAmount`. `summaryGrossData/invoiceGrossAmount` holds the gross total.

---

## Calculation rules

- VAT rates are expressed as **decimal fractions**: 27% → `0.27`, 18% → `0.18`, 5% → `0.05`, 0% → `0`.
- Line net = quantity × net unit price; line VAT = net × rate; line gross = net + VAT.
- `summaryByVatRate` per rate: net = Σ line nets at that rate; VAT = Σ line VAT at that rate.
- `invoiceNetAmount` = Σ rate nets; `invoiceVatAmount` = Σ rate VAT; `invoiceGrossAmount` = net + VAT.
- For foreign currency, also report the HUF-converted amounts where the schema requires (`*HUF` fields) using `exchangeRate`.
- Hungarian standard VAT rate is 27%.

---

## Worked example (single 27% line, HUF)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<InvoiceData xmlns="http://schemas.nav.gov.hu/OSA/3.0/data"
             xmlns:base="http://schemas.nav.gov.hu/OSA/3.0/base">
  <invoiceNumber>2024-001</invoiceNumber>
  <invoiceIssueDate>2024-01-15</invoiceIssueDate>
  <completenessIndicator>false</completenessIndicator>
  <invoiceMain>
    <invoice>
      <invoiceHead>
        <supplierInfo>
          <supplierTaxNumber>
            <base:taxpayerId>12345678</base:taxpayerId><base:vatCode>2</base:vatCode><base:countyCode>42</base:countyCode>
          </supplierTaxNumber>
          <supplierName>Acme Kft.</supplierName>
          <supplierAddress><base:simpleAddress>
            <base:countryCode>HU</base:countryCode><base:postalCode>1011</base:postalCode><base:city>Budapest</base:city><base:additionalAddressDetail>Fő utca 1.</base:additionalAddressDetail>
          </base:simpleAddress></supplierAddress>
        </supplierInfo>
        <customerInfo>
          <customerVatStatus>DOMESTIC</customerVatStatus>
          <customerVatData><customerTaxNumber>
            <base:taxpayerId>87654321</base:taxpayerId><base:vatCode>2</base:vatCode><base:countyCode>02</base:countyCode>
          </customerTaxNumber></customerVatData>
          <customerName>Ügyfél Zrt.</customerName>
          <customerAddress><base:simpleAddress>
            <base:countryCode>HU</base:countryCode><base:postalCode>7621</base:postalCode><base:city>Pécs</base:city><base:additionalAddressDetail>Király utca 7.</base:additionalAddressDetail>
          </base:simpleAddress></customerAddress>
        </customerInfo>
        <invoiceDetail>
          <invoiceCategory>NORMAL</invoiceCategory>
          <invoiceDeliveryDate>2024-01-15</invoiceDeliveryDate>
          <currencyCode>HUF</currencyCode>
          <paymentMethod>TRANSFER</paymentMethod>
          <paymentDate>2024-01-29</paymentDate>
          <invoiceAppearance>ELECTRONIC</invoiceAppearance>
        </invoiceDetail>
      </invoiceHead>
      <invoiceLines>
        <mergedItemIndicator>false</mergedItemIndicator>
        <line>
          <lineNumber>1</lineNumber>
          <lineDescription>Programozási szolgáltatás</lineDescription>
          <quantity>40</quantity><unitOfMeasure>HOUR</unitOfMeasure><unitPrice>25000</unitPrice>
          <lineAmountsNormal>
            <lineNetAmountData><lineNetAmount>1000000</lineNetAmount></lineNetAmountData>
            <lineVatRate><vatPercentage>0.27</vatPercentage></lineVatRate>
            <lineVatData><lineVatAmount>270000</lineVatAmount></lineVatData>
            <lineGrossAmountData><lineGrossAmountNormal>1270000</lineGrossAmountNormal></lineGrossAmountData>
          </lineAmountsNormal>
        </line>
      </invoiceLines>
      <invoiceSummary>
        <summaryNormal>
          <summaryByVatRate>
            <vatRate><vatPercentage>0.27</vatPercentage></vatRate>
            <vatRateNetData><vatRateNetAmount>1000000</vatRateNetAmount></vatRateNetData>
            <vatRateVatData><vatRateVatAmount>270000</vatRateVatAmount></vatRateVatData>
          </summaryByVatRate>
          <invoiceNetAmount>1000000</invoiceNetAmount>
          <invoiceVatAmount>270000</invoiceVatAmount>
        </summaryNormal>
        <summaryGrossData><invoiceGrossAmount>1270000</invoiceGrossAmount></summaryGrossData>
      </invoiceSummary>
    </invoice>
  </invoiceMain>
</InvoiceData>
```

---

## Validation checklist

- [ ] OSA 3.0 `data` and `base` namespaces set on the root
- [ ] Supplier (and domestic customer) tax number split into taxpayerId / vatCode / countyCode
- [ ] `customerVatStatus` correct (`DOMESTIC` / `OTHER` / `PRIVATE_PERSON`)
- [ ] VAT rates expressed as decimal fractions (0.27, not 27)
- [ ] `exchangeRate` present when currency ≠ HUF
- [ ] `summaryByVatRate` per rate reconciles with line amounts; net + VAT = gross
- [ ] Validated against the official OSA 3.0 `invoiceData.xsd`
- [ ] Base64-encoded into the `manageInvoice` request and signed before reporting to NAV

---

*Last updated: 2026-05-26 — verify element names, enums, and the schema version against the current NAV Online Számla 3.0 documentation (onlineszamla.nav.gov.hu) before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: NAV áfabevallás (2565A) XML létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `e88067a1-bab2-4ae7-98c4-d226956350e8`

Alakítsa át az időszak áfa-analitikáját a NAV 2565A áfabevallás XML-jévé (ÁNYK), illetve az eÁFA rendszerbe — adószám és időszak, fizetendő áfa kulcsonként (27% / 18% / 5%), levonható előzetes áfa, fordított adózás és Közösségen belüli ügyletek, elszámolás (befizetendő/visszaigényelhető), egyeztetés a 2565M melléklettel és az Online Számla adatokkal, kidolgozott példával


**Full skill instructions — NAV áfabevallás (2565A) XML létrehozása:**

# Build Hungarian VAT Return (NAV 2565A XML)

## Skill: Convert VAT ledger figures into a Hungarian VAT return

**Region:** Hungary (Magyarország)
**Category:** Tax — ÁFA (VAT)
**Does:** Takes a period's VAT ledger figures and maps them onto the Hungarian VAT return form **2565A** (the ÁNYK form whose number tracks the year, e.g. `2565` for 2025) for submission to NAV — transitioning to the **eÁFA** system by end-2026.
**System:** NAV ÁNYK (Abev) form **2565A** → eÁFA

> The form number is **year-coded** (`xy65A` where `xy` is the year, e.g. `2465` for 2024, `2565` for 2025); always use the **current year's** form and its ÁNYK template/schema. NAV is moving VAT reporting to the **eÁFA** platform (web + M2M), which can pre-populate from Online Számla data — confirm whether you file via ÁNYK 2565A or eÁFA for the period. Line numbers below follow the 2565A "fő lap" structure, not a verbatim schema.

---

## When this applies

- VAT-registered taxpayers file monthly, quarterly, or annually depending on their categorisation; the return is due by the **20th** of the month following the period (confirm per category).
- The 2565A "M" annex (`2565M`) carries the itemized domestic purchase/sales detail for larger transactions (the M-sheet); this skill covers the **fő lap** (main VAT return).

---

## Input data required

| Group | Fields |
|---|---|
| Taxpayer | tax number (adószám, 11 digits), name, period, frequency (monthly/quarterly/annual) |
| Output VAT | net sales and VAT by rate — **27%** standard, **18%** and **5%** reduced; reverse-charge supplies |
| Input VAT | deductible input VAT (purchases, imports, intra-EU acquisitions, domestic reverse charge) |
| Special | intra-EU acquisitions/supplies, import VAT, non-deductible portions, pro-rata |
| Settlement | carried-forward credit, payable/reclaimable balance |

---

## Structure (2565A main return)

```
Header        Adószám, period, frequency, return type (eredeti / önellenőrzés)
Output side   Net base + VAT per rate (27% / 18% / 5%); reverse-charge & special supplies
Input side    Deductible input VAT by category (domestic, import, intra-EU acquisition, reverse charge)
Settlement    Output VAT − deductible input VAT
              + carried-forward credit → payable (befizetendő) or reclaimable (visszaigényelhető)
```

---

## Calculation rules

- **Output VAT = Σ (net base × rate)** per applicable rate (27% / 18% / 5%); intra-EU acquisitions and domestic reverse-charge create **self-assessed output VAT** that is usually also deductible as input VAT.
- **Net position = total output VAT − total deductible input VAT**, adjusted by any **carried-forward credit**; a positive balance is payable, negative is reclaimable (subject to the reclaim thresholds/rules).
- **Reclaim is conditional** — minimum amount thresholds and the "paid-invoice" rule may apply before a credit can be refunded vs carried forward.
- The main return must be **consistent with the M-sheet** (`2565M`) detail and with Online Számla real-time invoice data (NAV cross-checks).
- Amounts in **HUF**, whole forint (no decimals).

---

## Worked example (monthly, outline)

```
Header: adószám=12345678-2-42, period=2025-05, frequency=monthly, type=eredeti
Output: net 10,000,000 × 27% = 2,700,000 HUF
Input:  deductible input VAT          1,800,000 HUF
Settlement: 2,700,000 − 1,800,000 =     900,000 HUF payable (befizetendő)
```

Emitted as the year's 2565A ÁNYK XML (or submitted via eÁFA) and filed to NAV.

---

## Validation checklist

- [ ] **Current-year** form (e.g. 2565A) / eÁFA channel used; ÁNYK template up to date
- [ ] Tax number (11-digit adószám), period, and frequency correct; return type (eredeti/önellenőrzés) set
- [ ] Output VAT per **current rates** (27% / 18% / 5%); reverse-charge & intra-EU self-assessment handled
- [ ] Deductible input VAT categorised correctly; non-deductible/pro-rata applied
- [ ] Net position = output − input ± carried-forward credit; payable/reclaimable correct
- [ ] Reclaim thresholds / paid-invoice rules considered before requesting a refund
- [ ] Main return **consistent with the M-sheet (2565M)** and Online Számla data
- [ ] HUF whole-forint amounts; deadline (typically 20th) met

---

*Last updated: 2026-05-31 — the VAT return form number changes yearly and NAV is migrating to eÁFA; confirm the current year's form/eÁFA channel, VAT rates, reclaim rules, and the deadline against current NAV (nav.gov.hu) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: NAV belföldi összesítő (M-lap / 2565M) XML létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `608c5ab5-82bd-40d5-8f8e-97d4896fe15d`

Alakítsa át a belföldi beszerzési számlákat — amelyeken előzetesen felszámított áfát von le — a 2565A áfabevalláshoz csatolt belföldi összesítő nyilatkozattá (M-lap / 2565M) az ÁNYK (→ eÁFA) beküldéshez — számlánként a partner adószáma, a számla sorszáma, az adóalap és az áthárított (levonható) adó, módosító számlák kezelése, egyeztetés a 2565A levonható áfa soraival és az Online Számla adataival, kidolgozott példával (értékhatár nélküli tételes adatszolgáltatás)


**Full skill instructions — NAV belföldi összesítő (M-lap / 2565M) XML létrehozása:**

# Build Domestic Recapitulative Annex (NAV 2565M / M-sheet XML)

## Skill: Convert itemized domestic purchases into the M-sheet annex of the VAT return

**Region:** Hungary (Magyarország)
**Category:** Tax — ÁFA (VAT)
**Does:** Takes a period's domestic purchase invoices on which input VAT is deducted and maps them onto the **M-sheet (belföldi összesítő nyilatkozat / 2565M)** annexed to the Hungarian VAT return, for ÁNYK (→ eÁFA) submission.
**Spec:** NAV **form 2565M** XML — the itemised domestic recapitulative annex to the **2565A** VAT return (see `build-nav-2565a-xml`)

> The M-sheet itemises the **supplier-side and purchaser-side** invoice data behind deducted input VAT so NAV can cross-match it against the supplier's output VAT and **Online Számla** real-time data. It is filed together with, and must reconcile to, the 2565A return.

---

## When this applies

- A taxable person deducting **input VAT** on domestic purchases lists, per supplier invoice, the data underlying that deduction (the former HUF 1,000,000 itemisation threshold has been removed — itemise all qualifying domestic invoices for the period).
- Modified/corrected invoices are reported on the corresponding **M-sheet correction blocks** keyed to the original invoice.

---

## Structure (2565M → XML)

```
Header   taxpayer adószám, period, link to the 2565A main return
M-detail (per purchase invoice, "M" lap):
   supplier adószám (first 8 digits / group ID)
   invoice number (számla sorszáma)
   VAT base (adóalap) and deductible VAT amount (áthárított adó)
   invoice issue / fulfilment / receipt date
   modification flag + original invoice reference (for corrections)
M-summary lines reconciling to the 2565A input-VAT (levonható) lines
```

---

## Mapping & rules

- **One detail line per domestic purchase invoice** with deducted VAT: supplier **adószám**, **invoice number**, **adóalap**, and **áthárított (levonható) adó**.
- **Reconciliation** — the sum of M-sheet deductible VAT must tie to the input-VAT (levonható adó) lines on the **2565A** return for the same period.
- **Online Számla consistency** — supplier adószám + invoice number + amounts should match the supplier's real-time invoice data; mismatches trigger NAV cross-check queries.
- **Corrections** — a modifying invoice is reported with the modification indicator and a reference to the **original invoice number**, mirroring how it was originally claimed.
- Amounts in **HUF**, rounded per the form's rules; invoice numbers transcribed exactly as issued.

---

## Worked example (outline)

```
Period 2026-01, taxpayer adószám=12345678-2-42
M-line: supplier adószám=87654321, invoice no=2026/A/0042,
        adóalap=400,000 HUF, áthárított adó (27%)=108,000 HUF, teljesítés 2026-01-20
… (one line per deductible domestic invoice) …
→ Σ deductible VAT on M-sheet = levonható adó line on 2565A for 2026-01
```

Emitted as the 2565M annex and filed with the 2565A via ÁNYK (→ eÁFA).

---

## Validation checklist

- [ ] Current **2565M** form/version used; structure consistent with the linked 2565A
- [ ] **One line per deductible domestic purchase invoice** (no itemisation threshold)
- [ ] Supplier **adószám** + **invoice number** transcribed exactly; dates present
- [ ] adóalap and **áthárított (levonható) adó** correct; HUF rounding applied
- [ ] M-sheet deductible-VAT total **reconciles to the 2565A** input-VAT lines
- [ ] Corrections reference the **original invoice**; consistent with **Online Számla** data
- [ ] Filed with the 2565A via ÁNYK (→ eÁFA) by the return deadline

---

*Last updated: 2026-06-02 — the M-sheet itemisation rules, form numbering (2565M) and the eÁFA transition change; confirm the current form version, itemisation rules, and deadlines against current NAV (nav.gov.hu) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Összesítő nyilatkozat létrehozása (NAV A60 XML)

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `0bfcc20b-2b9e-4567-9822-ee333e61f2f1`

Alakítsa át a Közösségen belüli termékértékesítés, -beszerzés és szolgáltatás adatait a magyar összesítő nyilatkozat (A60 nyomtatvány, EU áfa-összesítő) XML-lé (ÁNYK) a NAV-hoz történő benyújtáshoz — közösségi adószámok, ügyletkód, partnerenkénti összesítés, időszak, az áfabevallással való egyezőség, és egy kidolgozott példa


**Full skill instructions — Összesítő nyilatkozat létrehozása (NAV A60 XML):**

# Build Hungarian Recapitulative Statement (NAV A60 XML)

## Skill: Convert intra-EU transactions into a Hungarian recapitulative statement

**Region:** Hungary (Magyarország)
**Category:** Tax — ÁFA (összesítő nyilatkozat)
**Does:** Takes intra-Community supply/acquisition/service records and assembles the Hungarian recapitulative statement **form A60** (összesítő nyilatkozat / EU VAT recap) XML (ÁNYK) for submission to NAV.
**System:** NAV ÁNYK — form **A60** (year-coded, e.g. `25A60`)

> The A60 reports, per EU partner VAT number, intra-Community **supplies and acquisitions of goods**, **services**, and **triangular transactions**. Its filing frequency follows the taxpayer's VAT-return cycle (monthly or quarterly). The form number is **year-coded** (e.g. `25A60`) — use the current year's ÁNYK template. It must reconcile with the VAT return and EU VIES. Block references below follow the A60 structure.

---

## When this applies

- A taxpayer with intra-EU transactions files the A60 for the **same period as its VAT return** (monthly/quarterly), by the **20th** of the following period.
- A valid, VIES-active partner VAT number is required; an invalid number is the main rejection/inquiry trigger.

---

## Structure (A60 → XML)

```
Header        adószám, period, frequency, statement type (eredeti / helyesbítő / pótló)
Goods pages:
   intra-EU supplies (értékesítés): partner country + VAT number, net value (HUF)
   intra-EU acquisitions (beszerzés): partner country + VAT number, net value (HUF)
Services pages:
   services supplied / received under the general place-of-supply rule
Triangular:   middle-party triangular transactions flagged
```

---

## Data rules

- **One line per partner per category** with the **aggregated** net value for the period (not per invoice); a partner appearing in both supplies and acquisitions has separate lines.
- **Partner VAT number** must be **valid and active in VIES** (country prefix + number); the filer's own adószám identifies the declarant.
- **Net values in HUF**, whole forint; the totals must **reconcile with the VAT return (2565A)** intra-EU figures and, for services, the place-of-supply rules.
- **Triangular transactions** are marked with the specific indicator.
- **Corrections** use the helyesbítő/pótló statement type referencing the original.

---

## Worked example (outline)

```
Header: adószám=12345678-2-42, period 2025-05, monthly, type=eredeti
Supplies (goods):  AT  ATU12345678  4,000,000 HUF
Acquisitions:      DE  DE811234567  2,500,000 HUF
Services supplied: SK  SK2020999888    800,000 HUF
```

Emitted as the year's A60 ÁNYK XML and filed to NAV; totals reconcile with the period's VAT return.

---

## Validation checklist

- [ ] **Current-year** A60 form (e.g. 25A60) used; statement type (eredeti/helyesbítő/pótló) correct
- [ ] adószám, period, and frequency match the VAT-return cycle
- [ ] One line per partner **per category** (supply/acquisition/service), aggregated
- [ ] Partner VAT numbers **valid & active in VIES**; triangular transactions flagged
- [ ] HUF whole-forint net values; **reconcile with the 2565A** intra-EU figures
- [ ] Filed by the 20th-after-period deadline

---

*Last updated: 2026-05-31 — the A60 form number changes yearly; confirm the current form/schema, VIES requirements, place-of-supply rules, and the deadline against current NAV (nav.gov.hu) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: NAV eÁFA gép-gép (M2M) áfabevallás XML létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `cabcb800-5b49-45dc-8506-3375e0df190d`

Alakítsa át az időszak áfa-analitikáját az eÁFA gép-gép (M2M) interfészen a NAV-hoz beküldött áfabevallás XML-jévé — adószám és időszak, fizetendő áfa kulcsonként (27% / 18% / 5%), levonható előzetes áfa, fordított adózás és Közösségen belüli ügyletek, elszámolási egyenleg, a NAV által előtöltött tervezettel (Online Számla adatokból) való egyeztetés és felülírások, kidolgozott példával


**Full skill instructions — NAV eÁFA gép-gép (M2M) áfabevallás XML létrehozása:**

# Build Hungarian eÁFA M2M VAT Submission (NAV eÁFA M2M XML)

## Skill: Convert a VAT ledger into an eÁFA machine-to-machine VAT submission

**Region:** Hungary (Magyarország)
**Category:** Tax — VAT
**Does:** Takes a period's VAT ledger (output VAT, deductible input VAT, special transactions) and assembles the **eÁFA M2M** submission XML for electronic filing to NAV through the **eÁFA machine-to-machine (gép-gép) interface** — declaring the period, the rate-split tax base and tax, the deductible input side, and the settlement balance, optionally reconciled against NAV's pre-populated Online Számla data.
**Spec:** NAV — eÁFA M2M interface schema / public descriptors (current version)

> The eÁFA system is NAV's platform for VAT returns, offered as a web (eÁFA webes felület) channel and as a machine-to-machine (M2M) interface for software. The M2M channel lets accounting software pull NAV's pre-populated draft (built from Online Számla and other data), apply the taxpayer's adjustments, and push back the finalised return — replacing the ÁNYK 2565A workflow. Returns are monthly, quarterly, or annual per the taxpayer's category. Element names below follow the eÁFA return structure, not a verbatim XSD; the M2M descriptors are versioned, so confirm the current release.

---

## When this applies

- A VAT-registered taxpayer files via software rather than the eÁFA web surface, using token-based authentication tied to the **adószám** and a technical user.
- The period is monthly, quarterly, or annual; the return is due by the **20th** of the month following the period (confirm per category).
- You want to accept, modify, or reject NAV's pre-populated draft programmatically and submit the result, including self-revisions (önellenőrzés).

---

## Structure (eÁFA return → XML)

```
header        adószám (11 digits), period (YYYY-MM / quarter / year), return type (eredeti / önellenőrzés),
              software/technical-user identification, schema version
draft-ref     reference to NAV pre-populated draft (where pulled via M2M)
output        net base + VAT per rate (27% / 18% / 5%); reverse-charge & intra-EU self-assessed VAT
input         deductible input VAT by category (domestic, import, intra-EU acquisition, reverse charge)
settlement    output VAT − deductible input VAT ± carried-forward credit → payable / reclaimable
```

---

## Data rules

- **Authenticate at the adószám level** with a technical user/token; the submission must carry the correct schema/interface version, as M2M descriptors change between releases.
- **Output VAT = Σ (net base × rate)** at current rates (27% / 18% / 5%); intra-EU acquisitions and domestic reverse charge generate self-assessed output VAT usually also deducted as input VAT.
- **Reconcile to the pre-populated draft** — where you pull NAV's draft, every accepted/overridden line should be traceable; overrides must be justified by the ledger.
- **Net position = output − deductible input ± carried-forward credit**; positive is payable (befizetendő), negative is reclaimable (visszaigényelhető) subject to reclaim thresholds and the paid-invoice rule.
- Amounts in **HUF**, whole forint (no decimals).

---

## Worked example (outline)

```
header:   adószám=12345678-2-42, period=2026-03, type=eredeti, schemaVersion=<current>
output:   net 10,000,000 × 27% = 2,700,000 HUF
input:    deductible input VAT          1,800,000 HUF
settle:   2,700,000 − 1,800,000 =        900,000 HUF payable (befizetendő)
```

Pulled draft compared to ledger, overrides applied, then pushed back over the eÁFA M2M interface to NAV.

---

## Validation checklist

- [ ] **Current eÁFA M2M schema/interface version** used; technical user/token valid for the adószám
- [ ] adószám (11 digits), period, and return type (eredeti / önellenőrzés) correct
- [ ] Output VAT per current rates (27% / 18% / 5%); reverse-charge & intra-EU self-assessment handled
- [ ] Deductible input VAT categorised; non-deductible/pro-rata applied
- [ ] Overrides vs the NAV pre-populated draft justified and traceable to the ledger
- [ ] Net position = output − input ± carried-forward credit; payable/reclaimable correct
- [ ] HUF whole-forint amounts; deadline (typically 20th) met

---

*Last updated: 2026-06-04 — confirm the current schema/version, identifiers, rounding, and deadline against current authority (nav.gov.hu) guidance before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 9: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the Indirect Tax & E-Invoicing filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 10: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
