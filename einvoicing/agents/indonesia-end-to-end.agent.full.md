# Agent: Indonesia End-to-End Compliance Agent

Complex, multi-step End-to-End Compliance process for Indonesia: the whole-of-entity compliance calendar — every mandated filing the market requires, run as one coordinated, cross-checked process. Orchestrates 5 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Indonesia  
**Process:** End-to-End Compliance  
**Skill steps:** 5  
**Agent ID:** `dc15228f-0282-5e69-b088-cccb21d99e8c`

This is the complete, self-contained agent: every skill step below includes the skill's full instructions inline, so you can paste this whole document into Claude or ChatGPT, add your data, and run the process end to end.

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Indonesia End-to-End Compliance cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: Build e-Faktur (Faktur Pajak elektronik) XML; Build e-Bupot Unifikasi (bukti potong) XML; Build SPT Tahunan PPh Badan (Formulir 1771); Build SPT Masa PPN (Formulir 1111); Build BPJS Contribution File (Ketenagakerjaan & Kesehatan).

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: Build e-Faktur (Faktur Pajak elektronik) XML

**Type:** Skill  
**Region:** indonesia  
**Skill ID:** `2e80580b-b41c-40cf-944e-5e8c3b0428f3`

Convert a PKP's taxable sale into the Faktur Pajak elektronik (e-Faktur) record uploaded via DJP e-Faktur / Coretax DJP — seller/buyer NPWP and NITKU, kode dan nomor seri faktur pajak, DPP and PPN under the current 12% statutory / 11-12 DPP-base rate mechanism, PPnBM, header reconciliation, and the approval code and QR returned on validation.

**Full skill instructions — Build e-Faktur (Faktur Pajak elektronik) XML:**

# Build e-Faktur (Faktur Pajak elektronik) XML

## Skill: Convert a taxable sale into the e-Faktur Pajak record submitted via DJP e-Faktur / Coretax

**Region:** Indonesia (Indonesia)
**Category:** E-Invoicing — Faktur Pajak elektronik
**Does:** Takes ordinary sales data from a Pengusaha Kena Pajak (PKP) and produces the **Faktur Pajak elektronik (e-Faktur)** record — seller/buyer NPWP and NITKU, kode dan nomor seri faktur pajak, DPP and PPN — uploaded to the **DJP e-Faktur** application (now migrating into **Coretax DJP**) where it receives an approval code and QR.
**System:** e-Faktur (Direktorat Jenderal Pajak) / Coretax DJP

> A Faktur Pajak is only valid once the DJP system returns an **approval/persetujuan code** — a locally built XML/CSV is a draft until then. With the move to **Coretax DJP** (rolled out from 2025) the upload channel, document format, and the use of **NITKU** (Nomor Identitas Tempat Kegiatan Usaha) alongside the 16-digit NPWP changed; always confirm the active Coretax import schema before generating files.

---

## When this applies

- You are a **PKP** issuing a Faktur Pajak for a delivery of taxable goods (BKP) or services (JKP).
- Each faktur carries a **Nomor Seri Faktur Pajak (NSFP)** obtained in advance from DJP, plus a 2-digit **kode transaksi** (e.g. `01` standard, `04` other-base DPP, `07` PPN not collected, `08` PPN exempt) and a status digit (`0` normal, `1` replacement).
- Output fakturs feed the **SPT Masa PPN (1111)** as faktur keluaran.

---

## Input data required

| Group | Fields |
|---|---|
| Seller (penjual) | name, **NPWP** (16-digit), **NITKU** of the place of business, address |
| Buyer (pembeli) | name, NPWP/NIK, NITKU (if any), address |
| Faktur header | kode transaksi + status + **Nomor Seri Faktur Pajak**, tanggal faktur |
| Line items (detail barang/jasa) | name, kode, quantity, harga satuan, total harga, discount |
| Tax base | **DPP** (Dasar Pengenaan Pajak) per line and total |
| Output tax | **PPN** and, where relevant, **PPnBM** (luxury goods) |

---

## Field mapping (e-Faktur import structure)

The e-Faktur desktop import uses `FK` (header), `FAPR` / buyer, `OF` (item) record groups; the Coretax import uses an XML/JSON equivalent. Core fields:

| Field | Meaning |
|---|---|
| `KD_JENIS_TRANSAKSI` | 2-digit kode transaksi (01, 04, 07, 08, ...) |
| `FG_PENGGANTI` | 0 normal / 1 faktur pengganti |
| `NOMOR_FAKTUR` | 13-digit Nomor Seri Faktur Pajak |
| `TANGGAL_FAKTUR` | dd/mm/yyyy |
| `NPWP` / `NITKU` | buyer NPWP and place-of-business identity |
| `HARGA_SATUAN`, `JUMLAH_BARANG`, `HARGA_TOTAL`, `DISKON` | per line |
| `DPP`, `PPN`, `PPNBM` | tax base and taxes per line |

---

## Calculation rules

- **Line DPP** = (harga satuan × jumlah barang) − diskon.
- **PPN rate:** the statutory rate is **12%** under UU HPP, but for most goods/services the effective rate is applied via a **DPP nilai lain = 11/12 of the selling price**, giving an effective **11%** charge; PPN = DPP × 12% where DPP already uses the 11/12 base. Confirm the current rate mechanism, as it has changed.
- **PPN** is rounded per the e-Faktur convention (whole rupiah).
- For **kode 07** (PPN tidak dipungut) and **08** (dibebaskan), record DPP but PPN = 0 with the relevant facility (fasilitas) code.
- **PPnBM** applies only to designated luxury goods, computed on the same DPP at the goods' tariff.
- Totals across lines must equal the header `JUMLAH_DPP` / `JUMLAH_PPN`.

---

## Worked example (one standard sale, kode 01)

```
FK,01,0,0000000123456789,,07/05/2026,...
  Penjual : PT Sumber Makmur, NPWP 0012345678901000, NITKU 0012345678901000000000
  Pembeli : PT Cahaya Abadi,  NPWP 0098765432109000

OF,Jasa konsultansi,1,50000000,0,50000000          ; harga total Rp 50.000.000
   DPP  = 50.000.000 × 11/12 = 45.833.333
   PPN  = 45.833.333 × 12%   =  5.500.000           ; effective 11% of 50.000.000
   PPnBM = 0

Header totals:  JUMLAH_DPP 45.833.333   JUMLAH_PPN 5.500.000
```

After upload to e-Faktur / Coretax DJP the document is approved and returns the **kode persetujuan (approval code)** and the printable **QR code** that links to the DJP validation page.

---

## Validation checklist

- [ ] Seller is a registered **PKP**; NPWP is the 16-digit form and **NITKU** present where required by Coretax
- [ ] **Nomor Seri Faktur Pajak** is a valid, unused number issued by DJP; kode transaksi and status digit correct
- [ ] Buyer NPWP/NIK and NITKU correct; address complete
- [ ] Each line: harga satuan, jumlah, diskon, DPP, PPN (and PPnBM if luxury)
- [ ] PPN uses the **current** rate mechanism (12% statutory / 11/12 DPP base); kode 07/08 carry the right fasilitas code
- [ ] Header `JUMLAH_DPP` / `JUMLAH_PPN` reconcile with the line totals
- [ ] Uploaded via e-Faktur / **Coretax DJP**; **approval code** and **QR** received before the faktur is treated as valid
- [ ] Faktur flows into the period's **SPT Masa PPN (1111)** as faktur keluaran

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and DJP/Coretax requirements against the current Direktorat Jenderal Pajak specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: Build e-Bupot Unifikasi (bukti potong) XML

**Type:** Skill  
**Region:** indonesia  
**Skill ID:** `51d1406e-c3d4-4b11-80f6-4eefbcf913d9`

Convert withholding-tax data into e-Bupot Unifikasi electronic bukti potong for PPh Pasal 23, 26, 4 ayat (2) and 15 and roll them into the consolidated SPT Masa PPh Unifikasi filed via DJP / Coretax — kode objek pajak, penghasilan bruto, tarif, PPh dipotong, the higher non-NPWP rate, P3B treaty handling, and SKB/DTP facilities.

**Full skill instructions — Build e-Bupot Unifikasi (bukti potong) XML:**

# Build e-Bupot Unifikasi (Bukti Potong) XML

## Skill: Convert withholding data into e-Bupot Unifikasi evidence and the SPT Masa PPh Unifikasi

**Region:** Indonesia (Indonesia)
**Category:** Tax — Pemotongan/Pemungutan PPh (withholding)
**Does:** Takes withholding-tax data and produces the **e-Bupot Unifikasi** electronic withholding evidence (**bukti potong**) for **PPh Pasal 23, 26, 4 ayat (2) and 15**, plus the consolidated **SPT Masa PPh Unifikasi** filed via DJP.
**System:** e-Bupot Unifikasi (Direktorat Jenderal Pajak) / Coretax DJP

> e-Bupot Unifikasi replaced the separate per-article bukti potong applications: one application now issues all four article types and rolls them into a single monthly **SPT Masa PPh Unifikasi**. Each bukti potong is only valid once recorded in the DJP system, which assigns the **nomor bukti potong**. With **Coretax DJP** the import format and document numbering changed — confirm the active schema before generating files.

---

## When this applies

- You are a **pemotong/pemungut** (withholding agent) paying income subject to PPh 23 (services, royalties, rent of non-land), PPh 26 (payments to non-residents), PPh 4(2) (final tax — rent of land/building, construction, certain interest), or PPh 15 (deemed-profit, e.g. shipping/airlines).
- A **bukti potong** must be issued to the recipient and reported in the **SPT Masa PPh Unifikasi**, due by the **20th** of the following month (payment by the 10th).

---

## Input data required

| Group | Fields |
|---|---|
| Pemotong | name, **NPWP** (16-digit), NITKU, signatory |
| Penerima penghasilan | name, **NPWP/NIK**, address; country + ITKD/Tax Treaty status for PPh 26 |
| Income | objek pajak code (kode objek pajak), gross amount (**DPP/penghasilan bruto**), period (masa pajak) |
| Withholding | **tarif** (rate), **PPh dipotong** |
| Document | nomor bukti potong, tanggal, fasilitas (SKB/DTP/treaty) if any |

---

## Field mapping (bukti potong record)

| Field | Meaning |
|---|---|
| `MasaPajak` / `TahunPajak` | reporting month / year |
| `NomorBuktiPotong` | document number assigned by DJP |
| `NPWP`/`NIK` penerima | recipient identity |
| `KodeObjekPajak` | e.g. `24-104-01` (PPh 23 services), `28-...` (PPh 4(2)), `27-...` (PPh 26) |
| `JumlahPenghasilanBruto` | gross base |
| `TarifPajak` | applied rate (%) |
| `PPhDipotong` | base × rate |
| `KodeFasilitas` | N/A, SKB, DTP, or tax-treaty (P3B) |

---

## Calculation rules

- **PPh dipotong** = penghasilan bruto × tarif.
- **PPh 23:** typically **2%** (services, rent of non-land) or **15%** (dividends/royalties/interest); **without NPWP the rate is 100% higher** (e.g. 4%).
- **PPh 4(2):** final rates by object — e.g. rent of land/building **10%**, construction services by category.
- **PPh 26:** generally **20%** of gross, reduced where a **tax treaty (P3B)** applies and a valid **DGT form/Certificate of Domicile** is held.
- **PPh 15:** applies a deemed-profit norm to gross (e.g. domestic shipping 1.2% final).
- The SPT Masa total = sum of `PPhDipotong` across all bukti potong for the masa pajak, net of any DTP/SKB facility.

---

## Worked example (PPh 23 service fee)

```
SPT Masa PPh Unifikasi — Masa 05 / 2026
Pemotong: PT Sumber Makmur, NPWP 0012345678901000

Bukti Potong PPh 23
  Penerima        : PT Jasa Andal, NPWP 0076543210987000
  Kode Objek Pajak: 24-104-06 (imbalan jasa lain)
  Penghasilan bruto = 20.000.000
  Tarif             = 2%   (recipient has NPWP)
  PPh dipotong      = 20.000.000 × 2% = 400.000
  Nomor Bukti Potong: <assigned by DJP on recording>

Rekap SPT Masa Unifikasi:
  PPh 23 = 400.000   PPh 26 = 0   PPh 4(2) = 0   PPh 15 = 0
  Total PPh disetor = 400.000
```

Recorded in e-Bupot Unifikasi / Coretax DJP, which issues the bukti potong number and posts it into the SPT Masa PPh Unifikasi for submission.

---

## Validation checklist

- [ ] Correct **kode objek pajak** per article (PPh 23 / 26 / 4(2) / 15)
- [ ] Recipient **NPWP/NIK** correct; **100% higher PPh 23 rate** applied where the recipient has no NPWP
- [ ] PPh 26 uses treaty (**P3B**) rate only with a valid **DGT form / SKD**
- [ ] **PPh dipotong** = bruto × tarif; final-tax (4(2)/15) objects flagged as final
- [ ] Any **SKB / DTP** facility carries the correct kode fasilitas
- [ ] Each bukti potong recorded so DJP assigns the **nomor bukti potong** and the recipient copy is issued
- [ ] **SPT Masa PPh Unifikasi** rekap = sum of bukti potong; payment by the 10th, report by the 20th
- [ ] Built/imported per the current e-Bupot Unifikasi / **Coretax DJP** schema

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and DJP/Coretax requirements against the current Direktorat Jenderal Pajak specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Build SPT Tahunan PPh Badan (Formulir 1771)

**Type:** Skill  
**Region:** indonesia  
**Skill ID:** `3e202405-62f0-4c7d-89a5-1d50d3400402`

Convert a company's annual financials and koreksi fiskal into the SPT Tahunan PPh Badan formulir 1771 corporate return filed as e-SPT / e-Form via DJP / Coretax — penghasilan neto fiskal, kompensasi kerugian, penghasilan kena pajak, PPh terutang at the 22% rate or Pasal 31E / 0,5% facility, kredit pajak PPh 22/23/24/25, and the PPh Pasal 29 / 28A settlement.

**Full skill instructions — Build SPT Tahunan PPh Badan (Formulir 1771):**

# Build SPT Tahunan PPh Badan (Formulir 1771)

## Skill: Convert annual financials into the SPT Tahunan PPh Badan 1771 corporate return

**Region:** Indonesia (Indonesia)
**Category:** Tax — PPh Badan (corporate income tax)
**Does:** Takes a company's annual financial statements and tax adjustments and maps them onto the **SPT Tahunan PPh Badan (formulir 1771)** — penghasilan kena pajak and PPh terutang — filed as **e-SPT / e-Form** via DJP (now migrating into **Coretax DJP**).
**System:** e-SPT / e-Form 1771 (Direktorat Jenderal Pajak) / Coretax DJP

> The 1771 is the **annual** corporate income-tax return, due by the **end of the fourth month** after the financial year (30 April for a calendar year). Commercial profit (laba komersial) is reconciled to fiscal profit via **koreksi fiskal**; credits (PPh 22/23/24/25) reduce the tax due. With **Coretax DJP** the e-Form layout, lampiran handling, and tariff facilities changed — confirm the active version before generating files.

---

## When this applies

- You are a resident **Wajib Pajak Badan** (corporate taxpayer) closing a tax year (tahun pajak).
- A complete return includes the **induk 1771** plus lampiran I–VI and the audited/management financial statements.
- Monthly **PPh 25** instalments and withheld **PPh 22/23** and foreign **PPh 24** credits are settled against the annual PPh terutang, leaving **PPh kurang/lebih bayar (PPh Pasal 29 / 28A)**.

---

## Input data required

| Group | Fields |
|---|---|
| Wajib Pajak | name, **NPWP** (16-digit), NITKU, KLU, tahun pajak |
| Laba komersial | net profit before tax from the income statement |
| Koreksi fiskal | positive/negative adjustments (non-deductibles, beda waktu, final-taxed income removed) |
| Peredaran bruto | gross turnover (drives the small-business facility) |
| Tax credits | **PPh 22, PPh 23, PPh 24 (luar negeri), PPh 25** instalments |
| Final income | income already subject to PPh final 4(2) (reported separately) |
| Settlement | **PPh Pasal 29** payable / **PPh Pasal 28A** overpaid |

---

## Form structure (1771)

| Part | Reports |
|---|---|
| **Induk 1771** | penghasilan neto fiskal, PKP, PPh terutang, kredit pajak, PPh kurang/lebih bayar (Ps 29/28A), angsuran PPh 25 |
| **Lampiran I** | penghitungan penghasilan neto fiskal (laba komersial ± koreksi fiskal) |
| **Lampiran II** | perincian harga pokok penjualan, biaya usaha, biaya luar usaha |
| **Lampiran III** | kredit pajak dalam negeri (PPh 22 / 23 / 26 dipungut) |
| **Lampiran IV** | PPh final dan penghasilan yang tidak termasuk objek pajak |
| **Lampiran V / VI** | daftar pemegang saham/pengurus; penyertaan modal / utang pemegang saham |

---

## Calculation rules

- **Penghasilan neto fiskal** = laba komersial + koreksi fiskal positif − koreksi fiskal negatif (remove final-taxed and non-objek income, add back non-deductible expense).
- **Penghasilan Kena Pajak (PKP)** = penghasilan neto fiskal − kompensasi kerugian (carried-forward losses, up to 5 years).
- **Tarif PPh Badan:** the general rate is **22%**. Companies with **peredaran bruto up to Rp 4,8 miliar** may use the **0,5% final (PP 23/PP 55)** regime; small enterprises with turnover up to Rp 50 miliar get a **50% reduction** on the part of PKP corresponding to the first Rp 4,8 miliar of turnover (Pasal 31E).
- **PPh terutang** = PKP × tarif (applying any Pasal 31E facility).
- **PPh kurang/lebih bayar** = PPh terutang − (PPh 22 + PPh 23 + PPh 24 + PPh 25). Positive → **PPh Pasal 29** payable before reporting; negative → **PPh Pasal 28A** lebih bayar.
- Next year's **angsuran PPh 25** is generally PPh terutang less creditable withholding, divided by 12.

---

## Worked example (general 22% rate, outline)

```
SPT Tahunan PPh Badan 1771 — Tahun Pajak 2025
Wajib Pajak: PT Sumber Makmur, NPWP 0012345678901000

Laba komersial sebelum pajak              10.000.000.000
  Koreksi fiskal positif (biaya non-deductible)   500.000.000
  Koreksi fiskal negatif (penghasilan final)     (800.000.000)
Penghasilan neto fiskal                    9.700.000.000
  Kompensasi kerugian                                  0
Penghasilan Kena Pajak (PKP)               9.700.000.000

PPh terutang = 22% × 9.700.000.000       = 2.134.000.000

Kredit pajak:
  PPh 22                100.000.000
  PPh 23                 50.000.000
  PPh 25 (12 bln)     1.800.000.000
  Jumlah kredit       1.950.000.000

PPh Pasal 29 (kurang bayar) = 2.134.000.000 − 1.950.000.000 = 184.000.000
```

Generated as the 1771 e-Form / e-SPT and submitted via DJP / Coretax DJP; the Pasal 29 kurang bayar is paid (kode billing / SSP) before the SPT is reported.

---

## Validation checklist

- [ ] Correct **tahun pajak**; filer NPWP (16-digit) and NITKU correct
- [ ] **Koreksi fiskal** complete: non-deductibles added back, final-taxed/non-objek income removed
- [ ] **Kompensasi kerugian** within the 5-year window; PKP correctly derived
- [ ] Correct **tarif** — 22% general, **Pasal 31E** reduction or **0,5% final** facility only where eligible by peredaran bruto
- [ ] All **kredit pajak** (PPh 22/23/24/25) supported by bukti potong / SSP and reconciled
- [ ] **PPh Pasal 29 / 28A** = PPh terutang − kredit pajak; next-year **PPh 25** instalment set
- [ ] Financial statements and lampiran I–VI attached; reported by the **end of the 4th month**
- [ ] Built per the current 1771 e-Form / **Coretax DJP** layout

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and DJP/Coretax requirements against the current Direktorat Jenderal Pajak specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: Build SPT Masa PPN (Formulir 1111)

**Type:** Skill  
**Region:** indonesia  
**Skill ID:** `b3689f11-136b-43e5-a841-8b7647436894`

Convert a PKP's monthly output and input VAT into the SPT Masa PPN formulir 1111 return filed via DJP / Coretax — faktur keluaran (PPN keluaran) in A1/A2, creditable and non-creditable faktur masukan (PPN masukan) in B1/B2/B3, the induk 1111 kurang/lebih bayar settlement, and kompensasi or restitusi handling.

**Full skill instructions — Build SPT Masa PPN (Formulir 1111):**

# Build SPT Masa PPN (Formulir 1111)

## Skill: Convert a period's VAT data into the SPT Masa PPN 1111 return filed via DJP / Coretax

**Region:** Indonesia (Indonesia)
**Category:** Tax — Pajak Pertambahan Nilai (VAT)
**Does:** Takes a PKP's monthly output and input VAT and maps it onto the **SPT Masa PPN (formulir 1111)** — faktur keluaran (PPN keluaran) and faktur masukan (PPN masukan) — filed via **DJP / Coretax DJP**.
**System:** e-Faktur / Coretax DJP — SPT Masa PPN 1111

> The SPT Masa PPN 1111 consolidates the period's e-Faktur output and input documents; in e-Faktur/Coretax it is largely **prepopulated** from the recorded fakturs rather than keyed by hand. It is filed **monthly**, due by the **end of the following month**. With **Coretax DJP** the form layout and induk/lampiran handling changed — confirm the active version before generating files.

---

## When this applies

- You are a **PKP** and must report output and input VAT for each masa pajak (month).
- The return nets **PPN keluaran** (from faktur keluaran issued) against creditable **PPN masukan** (from valid faktur masukan received), producing **kurang/lebih bayar** (payable / overpaid).

---

## Input data required

| Group | Fields |
|---|---|
| PKP | name, **NPWP** (16-digit), NITKU, masa & tahun pajak |
| Penyerahan (output) | deliveries: terutang PPN, dengan fasilitas, tidak terutang; per-faktur DPP & PPN |
| PPN keluaran | output VAT from faktur keluaran (incl. kode 07/08 facilities) |
| Perolehan (input) | faktur masukan, import PIB, retur |
| PPN masukan | creditable input VAT (pajak masukan yang dapat dikreditkan) |
| Settlement | PPN kurang/(lebih) bayar; compensated (dikompensasikan) or refund |

---

## Form structure (1111)

| Part | Reports |
|---|---|
| **Lampiran AB** | recap of penyerahan and perolehan |
| **A1 / A2** | export deliveries / domestic deliveries with faktur keluaran |
| **B1 / B2 / B3** | import & domestic acquisitions with creditable / non-creditable faktur masukan |
| **Induk 1111** | totals: PPN keluaran, PPN masukan, kurang/lebih bayar (PPN yang harus disetor) |

---

## Calculation rules

- **PPN keluaran** = sum of PPN on faktur keluaran for the masa (effective rate via the 11/12 DPP base under the current mechanism — see the e-Faktur skill).
- **PPN masukan dapat dikreditkan** = sum of creditable input VAT on valid faktur masukan; input VAT on non-business/blocked items is not creditable.
- **PPN kurang/(lebih) bayar** = PPN keluaran − PPN masukan dapat dikreditkan.
  - Positive → **PPN harus disetor** (pay by the 15th-area deadline before reporting; confirm current due dates).
  - Negative → **lebih bayar**, either **dikompensasikan** to the next masa or claimed as **restitusi** (refund).
- Late faktur masukan may be credited within the window allowed (generally up to 3 months) if not yet expensed.

---

## Worked example (one month, outline)

```
SPT Masa PPN 1111 — Masa 05 / 2026
PKP: PT Sumber Makmur, NPWP 0012345678901000

Penyerahan terutang PPN (faktur keluaran):
  Total DPP        = 500.000.000
  PPN keluaran     =  55.000.000     ; effective 11% (12% × 11/12 DPP base)

Perolehan (faktur masukan dapat dikreditkan):
  Total DPP        = 300.000.000
  PPN masukan      =  33.000.000

Induk 1111:
  PPN keluaran                 55.000.000
  PPN masukan dikreditkan    (-33.000.000)
  PPN kurang bayar (disetor)   22.000.000
```

Prepopulated and filed through e-Faktur / Coretax DJP; the kurang bayar is paid (kode billing / SSP) before the SPT is reported.

---

## Validation checklist

- [ ] Correct **masa & tahun pajak**; filer is a registered **PKP** (16-digit NPWP, NITKU)
- [ ] All **faktur keluaran** (incl. kode 07/08 facilities and replacements) captured in A1/A2
- [ ] **Faktur masukan** classified creditable (B2) vs non-creditable (B3); only valid, approved fakturs credited
- [ ] **PPN keluaran** uses the current rate mechanism; per-faktur DPP/PPN reconcile to the recaps
- [ ] **Kurang/(lebih) bayar** = PPN keluaran − PPN masukan dikreditkan
- [ ] Lebih bayar correctly marked **dikompensasikan** or **restitusi**
- [ ] Payment (kode billing) settled and SPT reported by the **end of the following month**
- [ ] Built per the current SPT Masa PPN 1111 layout in e-Faktur / **Coretax DJP**

---

*Last updated: 2026-06-04 — confirm the active schema version, field codes, and DJP/Coretax requirements against the current Direktorat Jenderal Pajak specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: Build BPJS Contribution File (Ketenagakerjaan & Kesehatan)

**Type:** Skill  
**Region:** indonesia  
**Skill ID:** `06e404ac-7796-4260-94cb-228360983a86`

Convert monthly payroll into the BPJS contribution file for BPJS Ketenagakerjaan (JHT, JP, JKK, JKM) and BPJS Kesehatan submitted via SIPP Online and e-Dabu — reported upah with JP and Kesehatan wage ceilings, JKK risk-class rates, and the iuran split between tenaga kerja and pemberi kerja reconciled to the virtual-account total.

**Full skill instructions — Build BPJS Contribution File (Ketenagakerjaan & Kesehatan):**

# Build BPJS Contribution File (BPJS Ketenagakerjaan & Kesehatan)

## Skill: Convert payroll into the BPJS contribution file for Ketenagakerjaan and Kesehatan

**Region:** Indonesia (Indonesia)
**Category:** Payroll — Jaminan Sosial (social security)
**Does:** Takes monthly payroll and produces the **BPJS contribution file** — the iuran upload for **BPJS Ketenagakerjaan** (JHT, JP, JKK, JKM) and **BPJS Kesehatan** — splitting iuran between tenaga kerja (employee) and pemberi kerja (employer) on each worker's upah.
**System:** BPJS Ketenagakerjaan (SIPP Online) & BPJS Kesehatan (e-Dabu / EDABU)

> BPJS contributions are reported and paid **monthly** through the BPJS portals (SIPP Online for Ketenagakerjaan, e-Dabu for Kesehatan), not via DJP. Contribution rates, the **upah** ceilings (batas atas upah), and the JKK risk-class rates are set by regulation and change periodically — always confirm the current rates and the active upload layout before generating files.

---

## When this applies

- You are an **employer (pemberi kerja)** with workers (tenaga kerja) enrolled in BPJS.
- Each month you submit the **iuran** based on each worker's reported **upah** (basic wage + fixed allowances), split into employer and employee shares.
- Employee shares (JHT 2%, JP 1%, BPJS Kesehatan 1%) are deducted from net pay; employer shares are an additional cost.

---

## Input data required

| Group | Fields |
|---|---|
| Pemberi kerja | company name, **NPP** (Nomor Pendaftaran Perusahaan) BPJS TK, kode perusahaan Kesehatan |
| Tenaga kerja | name, **NIK**, nomor kepesertaan BPJS TK & Kesehatan, tanggal lahir |
| Upah | **upah** bulanan (basic + tunjangan tetap); status (kawin/anak) for Kesehatan family |
| Program flags | JHT, JP, JKK (risk class), JKM, BPJS Kesehatan participation |
| Period | masa iuran (month / year) |

---

## Program and rate mapping

| Program | Iuran (typical) | Borne by |
|---|---|---|
| **JHT** (Jaminan Hari Tua) | **5.7%** of upah → **3.7%** employer + **2%** employee | both |
| **JP** (Jaminan Pensiun) | **3%** of upah (capped) → **2%** employer + **1%** employee | both |
| **JKK** (Jaminan Kecelakaan Kerja) | **0.24%–1.74%** by risk class | employer |
| **JKM** (Jaminan Kematian) | **0.3%** of upah | employer |
| **BPJS Kesehatan** | **5%** of upah (capped) → **4%** employer + **1%** employee | both |

---

## Calculation rules

- **Iuran per program** = dasar upah × tariff, split per the table into pemberi kerja and tenaga kerja shares.
- **Ceilings (batas atas upah):** **JP** has a wage ceiling (reviewed yearly); **BPJS Kesehatan** is capped at a maximum upah; **JHT/JKK/JKM** use full reported upah. Confirm the current ceilings.
- **JKK** uses the company's **risk class (tingkat risiko)** rate (0.24%–1.74%).
- **BPJS Kesehatan** covers up to 5 family members on the 5% base; additional family members carry a separate per-head iuran.
- File totals = sum of all worker iuran per program; the **kode iuran / virtual account** amount must equal the upload total before payment.

---

## Worked example (one worker, monthly)

```
Masa Iuran 05/2026
Pemberi Kerja: PT Sumber Makmur, NPP 1234567 (JKK risk class II = 0.54%)
Tenaga Kerja : Budi Santoso, NIK 3201..., upah Rp 10.000.000

BPJS Ketenagakerjaan:
  JHT 5.7%  = 570.000   (employer 370.000 + employee 200.000)
  JP  3.0%  = 300.000   (employer 200.000 + employee 100.000)   ; subject to JP wage ceiling
  JKK 0.54% =  54.000   (employer)
  JKM 0.3%  =  30.000   (employer)
  Subtotal  = 954.000   (employer 654.000 + employee 300.000)

BPJS Kesehatan 5% = 500.000   (employer 400.000 + employee 100.000)   ; subject to upah cap

Employee deduction this month = 200.000 + 100.000 + 100.000 = 400.000
Employer cost this month      = 654.000 + 400.000 = 1.054.000
```

Uploaded as the monthly iuran file in **SIPP Online** (Ketenagakerjaan) and **e-Dabu** (Kesehatan); iuran is paid against the virtual account before the deadline.

---

## Validation checklist

- [ ] Correct **NPP** / kode perusahaan and **masa iuran**; each worker has valid nomor kepesertaan and NIK
- [ ] Reported **upah** = basic + tunjangan tetap; **JP** and **Kesehatan** ceilings applied; JHT/JKK/JKM on full upah
- [ ] **JKK** rate matches the company's risk class; JKM 0.3%
- [ ] Employer vs employee split correct (JHT 3.7/2, JP 2/1, Kesehatan 4/1); JKK/JKM employer-only
- [ ] BPJS Kesehatan family members within the 5-person base; extra members billed separately
- [ ] File totals per program reconcile; **virtual account** amount matches the upload
- [ ] Submitted via **SIPP Online** / **e-Dabu** and paid before the monthly deadline
- [ ] Built per the **current** BPJS rates, ceilings, and upload layout

---

*Last updated: 2026-09-27 — confirm the active contribution rates, wage ceilings, JKK risk-class table, and upload layout against the current BPJS Ketenagakerjaan (SIPP Online) and BPJS Kesehatan (e-Dabu) specifications before use.*

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Cross-filing reconciliation

**Type:** Custom

Reconcile shared figures and identifiers across every output produced above so the End-to-End Compliance filings agree with one another (e.g. invoice totals vs. the VAT return, gross pay vs. social-security bases, ledger vs. statutory accounts). Recompute every derived total — never trust a printed figure. Surface any discrepancy to the user before continuing.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: Validate & submit

**Type:** Custom

Run each output through its skill's own validation checklist. For each filing, state the submission channel and statutory deadline, list the pre-submission checks the user must perform in the official portal, and confirm with the user before they file.

---

*Generated by FinchContext Regional Agent Builder · Schema version 1*
