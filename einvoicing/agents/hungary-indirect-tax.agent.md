# Agent: Hungary Indirect Tax & E-Invoicing Agent

Complex, multi-step Indirect Tax & E-Invoicing process for Hungary: the recurring indirect-tax cycle — issue/convert structured e-invoices, build the VAT/sales-tax return and control statements, and file the related customs / trade-statistics declarations. Orchestrates 7 skills end to end with intake, cross-filing reconciliation and submission gates.

**Region:** Hungary  
**Process:** Indirect Tax & E-Invoicing  
**Skill steps:** 7  
**Agent ID:** `d1d4b9bf-f4ad-5005-b91d-efff05595b4a`

---

## Steps

### Step 1: Intake & scope

**Type:** Custom

Collect the source data for the Hungary Indirect Tax & E-Invoicing cycle (PDFs, CSVs, ledger/payroll exports, JSON). Confirm the legal entity, identifiers (tax / registration numbers) and the period in scope, then confirm which of these outputs are required this cycle: NAV Online Számla invoiceData XML létrehozása (OSA 3.0); EKÁER közúti áruforgalom-bejelentés XML létrehozása; Intrastat-jelentés létrehozása (KSH-ELEKTRA); NAV áfabevallás (2565A) XML létrehozása; NAV belföldi összesítő (M-lap / 2565M) XML létrehozása; Összesítő nyilatkozat létrehozása (NAV A60 XML); NAV eÁFA gép-gép (M2M) áfabevallás XML létrehozása.

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 2: NAV Online Számla invoiceData XML létrehozása (OSA 3.0)

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `3a9f96a7-e727-4d24-b1a3-7cce46acebf3`

Alakítsa át a szokásos számlaadatokat a NAV Online Számla rendszerén keresztül a NAV-hoz beküldött NAV Online Invoice 3.0 invoiceData XML-lé — névterek, az adószám felbontása (taxpayerId/vatCode/countyCode), tétel- és összegzésleképezés, tizedes tört áfakulcsok, számítási szabályok és egy kidolgozott példa, amely készen áll a validálásra, base64-kódolásra és beküldésre


[View skill details →](/ai-artifacts/einvoicing/skills/build-nav-online-invoice-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 3: EKÁER közúti áruforgalom-bejelentés XML létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `31fc63ae-1c5c-4245-847e-8e3e68f07105`

Alakítsa át a kockázatos termékek tervezett közúti szállítását EKÁER (Elektronikus Közúti Áruforgalom Ellenőrző Rendszer) bejelentés XML-jévé a NAV EKÁER rendszerébe — az adószám és az irány (Közösségen belüli beszerzés / értékesítés vagy első belföldi adóköteles értékesítés), a feladó és címzett, a fel- és lerakodási hely, a tételek VTSZ-kóddal, bruttó tömeggel és értékkel, a gépjármű rendszáma, valamint a 15 jegyű EKÁER szám kezelése, kidolgozott példával


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-ekaer-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 4: Intrastat-jelentés létrehozása (KSH-ELEKTRA)

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `5b60adc1-069c-45c7-a02d-f51e4b636a7a`

Alakítsa át az EU-n belüli árumozgásokat magyar Intrastat-jelentéssé (beérkezés és kiszállítás) a KSH-ELEKTRA portálra, CSV vagy dataXML formátumban — fejléc az időszakkal és iránnyal, tételek CN8 árukóddal, partnertagállammal és származási országgal, ügylettípus-kóddal, nettó tömeggel és kiegészítő mértékegységgel, számla- és statisztikai értékkel (részletes adatkör), Incoterms és szállítási mód, javítások és nulljelentés, példával


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-ksh-intrastat-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 5: NAV áfabevallás (2565A) XML létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `e88067a1-bab2-4ae7-98c4-d226956350e8`

Alakítsa át az időszak áfa-analitikáját a NAV 2565A áfabevallás XML-jévé (ÁNYK), illetve az eÁFA rendszerbe — adószám és időszak, fizetendő áfa kulcsonként (27% / 18% / 5%), levonható előzetes áfa, fordított adózás és Közösségen belüli ügyletek, elszámolás (befizetendő/visszaigényelhető), egyeztetés a 2565M melléklettel és az Online Számla adatokkal, kidolgozott példával


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-nav-2565a-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 6: NAV belföldi összesítő (M-lap / 2565M) XML létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `608c5ab5-82bd-40d5-8f8e-97d4896fe15d`

Alakítsa át a belföldi beszerzési számlákat — amelyeken előzetesen felszámított áfát von le — a 2565A áfabevalláshoz csatolt belföldi összesítő nyilatkozattá (M-lap / 2565M) az ÁNYK (→ eÁFA) beküldéshez — számlánként a partner adószáma, a számla sorszáma, az adóalap és az áthárított (levonható) adó, módosító számlák kezelése, egyeztetés a 2565A levonható áfa soraival és az Online Számla adataival, kidolgozott példával (értékhatár nélküli tételes adatszolgáltatás)


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-nav-2565m-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 7: Összesítő nyilatkozat létrehozása (NAV A60 XML)

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `0bfcc20b-2b9e-4567-9822-ee333e61f2f1`

Alakítsa át a Közösségen belüli termékértékesítés, -beszerzés és szolgáltatás adatait a magyar összesítő nyilatkozat (A60 nyomtatvány, EU áfa-összesítő) XML-lé (ÁNYK) a NAV-hoz történő benyújtáshoz — közösségi adószámok, ügyletkód, partnerenkénti összesítés, időszak, az áfabevallással való egyezőség, és egy kidolgozott példa


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-nav-a60-recap-xml.html)

> **Confirmation required:** Before proceeding to the next step, confirm with the user that they are ready to continue.

---

### Step 8: NAV eÁFA gép-gép (M2M) áfabevallás XML létrehozása

**Type:** Skill  
**Region:** hungary  
**Skill ID:** `cabcb800-5b49-45dc-8506-3375e0df190d`

Alakítsa át az időszak áfa-analitikáját az eÁFA gép-gép (M2M) interfészen a NAV-hoz beküldött áfabevallás XML-jévé — adószám és időszak, fizetendő áfa kulcsonként (27% / 18% / 5%), levonható előzetes áfa, fordított adózás és Közösségen belüli ügyletek, elszámolási egyenleg, a NAV által előtöltött tervezettel (Online Számla adatokból) való egyeztetés és felülírások, kidolgozott példával


[View skill details →](/ai-artifacts/indirect-tax-trade/skills/build-nav-eafa-m2m-xml.html)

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
