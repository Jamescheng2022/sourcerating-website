import type { BlogPost } from "@/data/blog";

export const thirdCountryAssemblyOriginPost: BlogPost = {
  slug: "third-country-assembly-certificate-of-origin-eapa-substantial-transformation-guide",
  title:
    'The Supplier Sent a "Made in Vietnam" Certificate of Origin. Why Customs Still Charged China Antidumping Duties.',
  seoTitle:
    "Third-Country Assembly, Substantial Transformation & EAPA: Why a Local CO Fails Origin Audits",
  excerpt:
    "A preferential Form E, RCEP proof of origin, or chamber certificate from Vietnam, Thailand, or Malaysia does not establish non-preferential origin under U.S. substantial transformation or EU UCC Article 60. Use this buyer guide to audit factory-floor transformation, CBP EAPA 19 CFR Part 165 risk, and origin evidence before award.",
  date: "2026-12-06",
  category: "Policy & Customs",
  layout: "editorial",
  readTime: "15 min read",
  sections: [],
  directAnswer:
    "Preferential free-trade certificates such as RCEP proofs of origin or ASEAN-China Form E apply regional value content or tariff-shift rules between treaty members; they do not satisfy non-preferential origin tests in the United States or European Union. When third-country operations consist of screw-together assembly, coating, cutting to length, or repacking of Chinese subassemblies, the finished goods can still be treated as Chinese origin—exposing the importer to antidumping and countervailing duties (including through EAPA, 19 CFR Part 165), Section 301 duties, and penalties in the U.S., or to post-clearance duty recovery in the EU under UCC Article 60 origin rules.",
  coverImage: {
    src: "/images/blog/origin-transformation-cnc-machining-desktop.jpg",
    mobileSrc: "/images/blog/origin-transformation-cnc-machining-mobile.webp",
    width: 1200,
    height: 800,
    mobileWidth: 600,
    mobileHeight: 400,
    alt: "Two enclosed Hermle 5-axis CNC machining centers lined up on an industrial manufacturing shop floor",
    caption:
      "Multi-axis CNC machining centers installed in a precision metalworking facility. Photo: Jokkx / [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:5_axis_cnc_machining.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); cropped and resized for web. Documentary illustration only; not a specific project, supplier, or origin audit discussed in this article."
  },
  articleBody: [
    {
      type: "paragraph",
      text:
        'Overseas buyers evaluating a "China+1" supplier in Vietnam, Thailand, Malaysia, or Mexico often receive a reassuring commercial pitch: final assembly has moved across the border, a local factory will invoice the order, and an official Certificate of Origin will accompany the bill of lading. On paper, the unit price sits within a few percent of the Chinese baseline while the quoted import duty drops to zero.'
    },
    {
      type: "paragraph",
      text:
        "Months after the containers clear, the importer of record learns that the paper certificate protected nothing. Under U.S. Customs and Border Protection (CBP) Enforce and Protect Act (EAPA) proceedings or European Union non-preferential origin verifications, a certificate issued by an exporting chamber of commerce or under a regional trade pact does not bind the importing customs authority. If the third-country plant only bolted together Chinese subassemblies, painted imported castings, or flashed firmware onto populated boards, the goods can still carry Chinese origin for antidumping (AD), countervailing duty (CVD), and Section 301 purposes."
    },
    {
      type: "heading",
      text: "Preferential origin (RCEP / Form E) and non-preferential origin answer different legal questions"
    },
    {
      type: "paragraph",
      text:
        "The most expensive sourcing mistake in third-country manufacturing is treating all Certificates of Origin as interchangeable. Exporting factories and freight forwarders routinely conflate preferential origin rules designed for intra-regional tariff preferences with non-preferential origin rules used by the United States and European Union to administer MFN tariffs, country-of-origin marking, Section 301 duties, and trade remedies."
    },
    {
      type: "paragraph",
      text:
        "Under preferential frameworks such as [RCEP Chapter 3](https://rcepsec.org/rules-of-origin/) and the [consolidated RCEP legal text](https://www.asean.org/wp-content/uploads/2024/10/Regional-Comprehensive-Economic-Partnership-RCEP-Agreement-Full-Text.pdf), goods produced with non-originating inputs can qualify as originating between treaty parties if they satisfy Product-Specific Rules in Annex 3A—often a 40 percent Regional Value Content (RVC) threshold or a specified change in tariff classification. That treaty status governs duty preferences among RCEP members. It has no legal force when determining non-preferential origin for a shipment entering Los Angeles or Rotterdam."
    },
    {
      type: "paragraph",
      text:
        "In the United States, non-preferential origin outside special preference programs turns on substantial transformation. Under [19 CFR 134.1(b)](https://www.ecfr.gov/current/title-19/chapter-I/part-134/section-134.1) on country-of-origin marking, together with CBP rulings and judicial precedent (alongside the parallel government-procurement definition in [19 CFR 177.22](https://www.ecfr.gov/current/title-19/chapter-I/part-177/section-177.22)), further work in an intermediate country must convert imported inputs into a new and different article of commerce with a distinct name, character, or use. In the European Union, Article 60(2) of the [Union Customs Code, Regulation (EU) No 952/2013](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32013R0952), assigns origin to the country where goods underwent their last, substantial, economically justified processing or working in an equipped undertaking, resulting in a new product or representing an important stage of manufacture. Under [Commission Delegated Regulation (EU) 2015/2446](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32015R2446), goods listed in Annex 22-01—which covers broad ranges of HS Chapters 84 and 85 machinery and electrical equipment—follow product-specific rules under Article 32; Article 33 strips origin from operations carried out to avoid trade defense measures (with distinct fallback rules inside and outside Annex 22-01), and Article 34 disqualifies minimal operations such as preservation, dust removal, sifting, sorting, washing, cutting up, packing changes, affixing labels, and simple assembly. As the [WTO Rules of Origin overview](https://www.wto.org/english/tratop_e/roi_e/roi_e.htm) notes, non-preferential rules remain unharmonized globally, which means an export certificate accepted in Southeast Asia carries no presumption of validity at destination."
    },
    {
      type: "table",
      headers: [
        "Origin regime",
        "Legal standard applied",
        "Treatment of simple assembly or local overhead",
        "Common buyer misreading"
      ],
      rows: [
        [
          "Preferential FTA (e.g., RCEP / ASEAN Form E)",
          "Treaty Product-Specific Rules: Regional Value Content (build-up / build-down) or Change in Tariff Classification between signatories.",
          "Can sometimes reach a 40% RVC threshold using local labor, overhead, and packaging even when core functional subassemblies are imported.",
          "Assuming a local Form E or chamber CO guarantees non-Chinese origin in the U.S. or EU."
        ],
        [
          "U.S. Non-Preferential Origin & Marking (19 CFR 134.1 / CBP Rulings)",
          "Substantial transformation: processing must create a new and different article with a distinct name, character, or use.",
          "Bolt-together SKD/CKD assembly, testing, firmware flashing, and coating rarely shift origin when the essential character is already fixed in China.",
          "Relying on an HS heading shift or value-added percentage alone when the core component dictates identity."
        ],
        [
          "EU Non-Preferential Origin (UCC Art. 60 & Reg. 2015/2446 Art. 32–34)",
          "Last substantial, economically justified processing in an equipped undertaking; Annex 22-01 product-specific rules (Art. 32) and anti-avoidance override (Art. 33).",
          "Article 34 explicitly excludes preservation, washing, cutting up, packing changes, affixing labels, and simple assembly.",
          "Assuming an industrial warehouse lease and local business license constitute an economically justified manufacturing stage."
        ]
      ]
    },
    {
      type: "heading",
      text: "EAPA evasion and Commerce anti-circumvention are two separate traps"
    },
    {
      type: "paragraph",
      text:
        "Even when procurement teams look past the local Certificate of Origin, they frequently underestimate how U.S. trade enforcement divides jurisdiction between CBP and the Department of Commerce. Passing one test does not clear the other."
    },
    {
      type: "paragraph",
      text:
        "Under the Enforce and Protect Act, codified at [19 U.S.C. 1517](https://www.law.cornell.edu/uscode/text/19/1517) and implemented in [19 CFR Part 165](https://www.ecfr.gov/current/title-19/chapter-I/part-165), CBP investigates allegations that covered merchandise entered the United States through materially false statements or omissions—whether intentional or negligent—that evade existing AD/CVD orders. Once CBP finds reasonable suspicion of evasion, [19 CFR 165.24](https://www.ecfr.gov/current/title-19/chapter-I/part-165/section-165.24) requires CBP, not later than 90 calendar days after initiation, to impose interim measures: suspending liquidation of covered entries made on or after initiation, extending the liquidation period for earlier unliquidated entries, and requiring a single transaction bond or additional security or the posting of a cash deposit. If any party fails to cooperate to the best of its ability during verification, CBP may apply adverse inferences under 19 U.S.C. 1517(c)(3), which can result in an evasion finding against the importer."
    },
    {
      type: "paragraph",
      text:
        "Separately, the Department of Commerce conducts formal anti-circumvention inquiries under [19 CFR 351.226](https://www.ecfr.gov/current/title-19/chapter-II/part-351/section-351.226) implementing 19 U.S.C. 1677j(b). Here, general substantial-transformation arguments do not rescue an importer if Commerce determines that the process of assembly or completion in the third country is minor or insignificant and that the value of merchandise produced in the country subject to the AD/CVD order represents a significant portion of the total value of the exported goods. When an AD/CVD order is expanded through a circumvention ruling, third-country plants that were commercially viable under a local CO can overnight face retroactive or prospective AD/CVD margins."
    },
    {
      type: "illustration",
      src: "/images/blog/origin-transformation-stator-winding-desktop.webp",
      mobileSrc: "/images/blog/origin-transformation-stator-winding-mobile.webp",
      width: 1200,
      height: 800,
      mobileWidth: 600,
      mobileHeight: 400,
      alt: "Technicians installing and securing insulated stator coil windings inside a large industrial generator core",
      caption:
        "Technicians installing insulated stator coil windings into a generator stator frame. Photo: Astronomyinertia / [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stator_winding_at_WPS.JPG), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/); cropped and resized for web. Documentary illustration of multi-stage electromechanical manufacturing; not a specific supplier or origin ruling discussed in this article."
    },
    {
      type: "heading",
      text: "The factory-floor transformation audit: operations that pass vs. operations that collapse"
    },
    {
      type: "paragraph",
      text:
        "Customs officers do not evaluate origin from a sales brochure; they evaluate it from bill-of-materials lineage and capital-equipment physics. When auditing a third-country plant across motors, machined components, power electronics, fabricated steel, or molded assemblies, procurement engineers must ask one blunt question: did the local plant alter the fundamental metallurgical, electrical, or functional character of the Chinese inputs, or did those inputs already possess their essential identity when they crossed the border?"
    },
    {
      type: "table",
      headers: [
        "Product category",
        "Operations likely to support transformation (verify with binding ruling)",
        "Operations that routinely fail customs origin audits",
        "Physical evidence an auditor checks on the floor"
      ],
      rows: [
        [
          "Electric motors, pumps & gearboxes",
          "Laminating silicon steel cores, winding copper stators, vacuum pressure impregnation (VPI), machining shafts/housings from raw castings, and balancing rotors locally.",
          "Importing a pre-wound Chinese stator, finished rotor, and machined housing as an SKD kit, then bolting end-bells, attaching a nameplate, and hipotting.",
          "Coil-winding machines, VPI varnish tanks, balancing rigs, copper magnet wire purchase invoices, and varnish drum consumption."
        ],
        [
          "Precision machined valves, manifolds & flanges",
          "Forging or casting raw billet/ingot locally, or multi-axis CNC machining rough unworked forgings plus heat treatment and pressure seating.",
          "Deburring, drilling bolt holes, threading, shot blasting, or epoxy coating semi-finished valves already machined to dimension in China.",
          "5-axis CNC centers, chip/swarf scrap disposal weights, coolant usage, heat-treatment furnace logs, and raw forging mill receipts."
        ],
        [
          "Power electronics, inverters & industrial controls",
          "Bare-board SMT pick-and-place population, reflow soldering, transformer winding, conformal coating, calibration, and system integration.",
          "Snapping pre-populated Chinese PCBAs into an enclosure, plugging wiring harnesses, flashing customer firmware, and running burn-in.",
          "SMT placement lines, solder paste procurement, reflow oven thermal profiles, bare PCB vs. populated PCBA import customs entries."
        ],
        [
          "Flat-rolled steel, extrusions & wire products",
          "Melting/casting billet, hot rolling, or full cold-reduction and continuous galvanizing where metallurgical and dimensional properties change.",
          "Slitting wide Chinese master coils, cutting to length, bending, chamfering, or applying anti-rust oil and strapping.",
          "Rolling mill stands, pickling/annealing/zinc-pot lines vs. simple slitter knives and coil-handling cranes."
        ],
        [
          "Molded polymers & multi-part enclosures",
          "Injection molding or extrusion from virgin resin pellets, ultrasonic welding, and integrating locally sourced subsystems.",
          "Importing pre-molded Chinese shells, gluing gaskets, installing fasteners, and retail/export boxing.",
          "Injection molding presses, resin silo inventory, mold tooling maintenance logs, and kWh meter draw per shift."
        ]
      ]
    },
    {
      type: "paragraph",
      text:
        "Notice the engineering thread running through every row: customs authorities look at whether the essential character of the finished product was already locked in before arrival in the third country. Surface coating, calibration, functional testing, and firmware loading add commercial readiness, yet CBP rulings frequently—though fact-specifically, as established in judicial precedent such as Data General v. United States where complex programming transformed unprogrammed devices—treat post-assembly testing, minor finishing, or routine firmware flashing onto pre-populated boards as insufficient to confer non-preferential origin when the underlying subassembly already performs the core mechanical or electrical function. In the EU, simple assembly falls under minimal operations in Delegated Regulation (EU) 2015/2446 Article 34, while machinery and electrical goods listed in Annex 22-01 must satisfy the product-specific rules in Article 32 without triggering the Article 33 trade-defense avoidance override."
    },
    {
      type: "heading",
      text: "What an EAPA-ready buyer evidence pack actually contains"
    },
    {
      type: "paragraph",
      text:
        "If CBP issues a CF 28 Request for Information or initiates an EAPA proceeding, the burden of substantiating non-preferential origin falls squarely on the importer of record. Suppliers that vanish or turn unresponsive once cash deposits are demanded leave the buyer exposed to full retroactive duties and potential civil penalties. Collecting the production trail before the first shipment turns an unprovable claim into an auditable defense file."
    },
    {
      type: "table",
      headers: [
        "Evidence gate",
        "Specific record to obtain before first shipment",
        "What discrepancy exposes transshipment risk"
      ],
      rows: [
        [
          "1. Indented multi-tier BOM",
          "Component-level BOM listing part number, 6-digit HS code, material spec, supplier name, and country of origin for every input.",
          "Supplier provides only a top-level SKU list or refuses to disclose subassembly origins."
        ],
        [
          "2. Capital equipment registry",
          "Machine list with make, model, serial numbers, purchase/lease invoices, and floor-plan placement photos.",
          "Listed equipment is missing from the shop floor, unplugged, or lacks tooling compatible with the quoted part."
        ],
        [
          "3. Process routing & cycle-time log",
          "Traveler/routing sheet showing work centers, cycle minutes per operation, and scrap allowance.",
          "Quoted monthly output exceeds theoretical machine-hour capacity of installed presses, CNCs, or SMT lines."
        ],
        [
          "4. Third-country import-to-export ledger",
          "Third-country customs import entries for raw inputs matched against finished-goods export packing lists.",
          "Import declarations show finished or near-finished HS codes identical to the final exported product."
        ],
        [
          "5. Utility & consumable reconciliation",
          "Six months of industrial electricity (kWh) invoices, welding wire/solder/varnish purchases, and scrap metal sale receipts.",
          "Power draw and scrap generation match a warehousing/packing operation rather than energy-intensive machining or winding."
        ],
        [
          "6. Direct labor & shift roster",
          "Department headcount, payroll summary, and operator shift logs tied to daily production batch numbers.",
          "Output relies on 200+ units per day while payroll records show only a handful of warehouse and QC staff."
        ],
        [
          "7. Local conversion cost breakdown",
          "Auditable cost stack separating imported Chinese BOM cost from genuine third-country labor, tooling depreciation, and energy.",
          "Supplier claims 45% local value solely through distributor markup, management fees, or export packaging."
        ],
        [
          "8. Prospective binding ruling",
          "Written CBP ruling request under 19 CFR 177.2 (or EU Binding Origin Information) covering the exact BOM and routing.",
          "Supplier refuses to sign the factual manufacturing description needed for a binding customs ruling."
        ]
      ]
    },
    {
      type: "illustration",
      src: "/images/blog/origin-transformation-cbp-cargo-inspection-desktop.webp",
      mobileSrc: "/images/blog/origin-transformation-cbp-cargo-inspection-mobile.webp",
      width: 1200,
      height: 800,
      mobileWidth: 600,
      mobileHeight: 400,
      alt: "U.S. Customs and Border Protection officers beside a mobile gantry non-intrusive inspection system positioned over a cargo-terminal inspection lane at the Port of Savannah",
      caption:
        "U.S. Customs and Border Protection personnel beside a mobile non-intrusive inspection gantry positioned over a cargo-terminal inspection lane at the Port of Savannah. Photo: CBP Photography / [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Port_of_Savannah_Non-Intrusive_Inspections_(NII)_and_Cargo_Operations_(53068226732).jpg), [Public domain](https://commons.wikimedia.org/wiki/Template:PD-USGov); cropped and resized for web. Documentary illustration only; not a specific enforcement action or shipment discussed in this article."
    },
    {
      type: "heading",
      text: "Contract clauses that keep origin risk on the party controlling the factory"
    },
    {
      type: "paragraph",
      text:
        "The model clause below is an editorial starting point, not legal advice. Counsel should tailor statutory citations, governing law, and dispute venues to the importing jurisdiction, product AD/CVD scope orders, and whether the seller or a parent trading entity holds attachable assets."
    },
    {
      type: "paragraph",
      text:
        '**Non-Preferential Origin, Substantial Transformation and Anti-Transshipment Indemnity / 非优惠原产地、实质性改变与反非法转运赔偿条款.** Seller represents and warrants that all Goods shall undergo substantial, economically justified manufacturing and transformation physically at the named facility in [Country of Manufacture] sufficient to establish non-preferential origin in [Destination Country] under applicable customs law (including, for U.S. entries, 19 CFR Part 134, substantial-transformation rules, and applicable AD/CVD scope rules; and for EU entries, Regulation (EU) No 952/2013 Article 60 and Delegated Regulation (EU) 2015/2446 Articles 32–34). A preferential FTA certificate, Form E, RCEP proof of origin, or local chamber Certificate of Origin alone shall not satisfy this warranty. Seller shall not transship, relabel, substitute Chinese-origin subassemblies, or change Tier-1/Tier-2 input origins without Buyer\'s prior written consent. Within [5] business days of any customs Request for Information (such as CBP Form 28), audit, EAPA notice (19 CFR Part 165), or anti-circumvention inquiry (19 CFR 351.226), Seller shall deliver unredacted Tier-2 BOMs, machine asset records, third-country import entries, utility bills, and payroll logs directly supporting transformation. If Seller breaches this clause or fails to substantiate declared origin, Seller shall fully indemnify Buyer for all retroactive AD/CVD duties, Section 301 or safeguard tariffs, bond collateral increases, interest, customs penalties, legal defense costs, and demurrage, plus liquidated damages equal to [30]% of the affected Purchase Order value. / 卖方陈述并保证，全部货物均在[制造国]指定生产基地实际完成实质性、具备经济合理性的加工制造与转换，依法取得[目的国]海关法项下的非优惠原产地资格（包括美国进口项下的 19 CFR Part 134、实质性改变规则及适用反倾销/反补贴范围规则；以及欧盟进口项下的第 952/2013 号条例第 60 条及第 2015/2446 号授权条例第 32–34 条）。仅提供自贸协定优惠原产地证（如 Form E、RCEP 原产地证明）或当地商会原产地证不构成对本保证的履行。未经买方事先书面同意，卖方不得实施非法转运、更换标签、替换中国原产半成品/SKD套件或变更一级/二级物料原产地。在收到任何海关信息索取要求（如 CBP Form 28）、稽查、EAPA 调查通知（19 CFR Part 165）或反规避调查（19 CFR 351.226）后[5]个工作日内，卖方须直接提供完整二级BOM、设备资产台账、第三国进口报关单、水电能耗账单及生产考勤工资记录以佐证实质性改变。如卖方违反本条款或未能证实所申报原产地，卖方应全额赔偿买方因此遭受的追溯性反倾销/反补贴税、301关税或保障措施关税、海关担保金增额、利息、行政处罚、律师抗辩费用及滞港滞箱费，并按受影响订单金额的[30]%支付违约金。'
    },
    {
      type: "paragraph",
      text:
        "Where the third-country plant is a newly incorporated subsidiary with minimal local net worth, an indemnity signed solely by that local entity can prove uncollectible during an EAPA proceeding. Require the parent manufacturing group or trading principal—especially where Chinese parent ownership controls tooling and cash flow—to co-sign as joint and several obligor, backed by an appropriate performance guarantee or retention holdback where transaction size warrants."
    },
    {
      type: "heading",
      text: "The one test that replaces 'our agent handles the origin certificate'"
    },
    {
      type: "paragraph",
      text:
        "Before awarding a purchase order to a relocated Southeast Asian or nearshore plant, refuse to evaluate the quote solely against the supplier's promised tariff rate. Ask for the indented BOM, the import HS codes of the Chinese inputs entering the plant, and a written description of the physical machine operations performed locally—then ask your customs counsel whether those exact facts would survive a prospective binding ruling under [19 CFR 177.2](https://www.ecfr.gov/current/title-19/chapter-I/part-177/section-177.2) before a single container sails."
    },
    {
      type: "paragraph",
      text:
        "Genuine China+1 supply chains create real manufacturing depth—local casting, machining, stator winding, or bare-board SMT assembly—that can withstand years of customs audit scrutiny. Pseudo-relocation schemes create nothing except an invoice detour and a dormant contingent liability sitting on the buyer's customs bond."
    }
  ],
  referencesHeading: "Sources and limits",
  referencesIntro:
    "Official statutes, trade regulations, and multilateral origin texts were consulted on 6 December 2026. This article is an operational procurement and compliance framework, not legal or customs brokerage advice. Origin outcomes depend on product-specific AD/CVD orders, exact BOM lineage, and binding rulings in the importing jurisdiction.",
  references: [
    {
      title: "19 U.S.C. 1517: Procedures for investigating claims of evasion of antidumping and countervailing duty orders (EAPA)",
      publisher: "Legal Information Institute (Cornell Law School)",
      href: "https://www.law.cornell.edu/uscode/text/19/1517",
      note:
        "Statutory basis for CBP Enforce and Protect Act evasion investigations, timelines, interim measures, adverse inferences, and administrative/judicial review."
    },
    {
      title: "19 CFR Part 165: Investigation of Claims of Evasion of Antidumping and Countervailing Duties",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-165",
      note:
        "Implementing regulations for EAPA filings, CBP verification authority, and importer record obligations."
    },
    {
      title: "19 CFR 165.24: Interim measures",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-165/section-165.24",
      note:
        "Authorizes suspension of liquidation for post-initiation entries, extension of liquidation for earlier unliquidated entries, and single transaction bonds, additional security, or cash deposits upon reasonable suspicion of evasion."
    },
    {
      title: "19 CFR 351.226: Circumvention inquiries",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-II/part-351/section-351.226",
      note:
        "Department of Commerce regulations governing third-country completion or assembly anti-circumvention inquiries under 19 U.S.C. 1677j."
    },
    {
      title: "19 CFR 134.1: Definitions (Country of Origin Marking)",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-134/section-134.1",
      note:
        "Establishes that further work or material added in another country must effect a substantial transformation to change country of origin."
    },
    {
      title: "19 CFR 177.2: Submission of ruling requests",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-177/section-177.2",
      note:
        "Procedure for importers to obtain prospective binding CBP origin and classification rulings prior to shipment."
    },
    {
      title: "19 CFR 177.22: Definitions (Substantial Transformation)",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-177/section-177.22",
      note:
        "Defines substantial transformation (new and different article with a distinct name, character, or use) specifically for Subpart B Government Procurement country-of-origin determinations under the Trade Agreements Act."
    },
    {
      title: "Regulation (EU) No 952/2013 (Union Customs Code), Article 60",
      publisher: "EUR-Lex (European Union)",
      href: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32013R0952",
      note:
        "Primary EU legal rule assigning non-preferential origin based on the last, substantial, economically justified processing or working."
    },
    {
      title: "Commission Delegated Regulation (EU) 2015/2446, Articles 32–34 and Annex 22-01",
      publisher: "EUR-Lex (European Union)",
      href: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32015R2446",
      note:
        "Establishes product-specific non-preferential rules for Annex 22-01 goods (Art. 32), disqualifies processing designed to avoid trade defense measures with distinct fallback rules (Art. 33), and enumerates minimal operations such as washing, cutting up, packing changes, labeling, and simple assembly (Art. 34)."
    },
    {
      title: "RCEP Rules of Origin Portal & Chapter 3 Legal Text",
      publisher: "RCEP Secretariat / ASEAN",
      href: "https://rcepsec.org/rules-of-origin/",
      note:
        "Official overview of preferential RCEP origin rules (RVC and CTC criteria) illustrating why intra-bloc treaty origin differs from non-preferential customs law."
    },
    {
      title: "Regional Comprehensive Economic Partnership (RCEP) Agreement Full Text",
      publisher: "ASEAN Secretariat",
      href: "https://www.asean.org/wp-content/uploads/2024/10/Regional-Comprehensive-Economic-Partnership-RCEP-Agreement-Full-Text.pdf",
      note:
        "Consolidated RCEP legal text including Chapter 3 (Rules of Origin) and Annex 3A (Product-Specific Rules)."
    },
    {
      title: "Technical Information on Rules of Origin",
      publisher: "World Trade Organization (WTO)",
      href: "https://www.wto.org/english/tratop_e/roi_e/roi_e.htm",
      note:
        "Explains the global distinction between preferential and non-preferential rules of origin and the unharmonized status of non-preferential rules."
    }
  ],
  relatedLinks: [
    {
      title: "Your Supplier's HS Code Is a Starting Point, Not the Import Decision",
      href: "/blog/supplier-hs-code-destination-import-classification",
      description:
        "Why factory-supplied tariff numbers are only an input to destination classification analysis."
    },
    {
      title: "Your Supplier Offered DDP. Why the Factory Still May Not Be the Importer of Record.",
      href: "/blog/ddp-importer-of-record-customs-clearance-buyer-guide",
      description:
        "How DDP quotes interact with legal importer of record liability, customs bonds, and entry visibility."
    },
    {
      title: "The 50,000 m² Factory That Existed Only in the Showroom",
      href: "/blog/supplier-penetration-due-diligence-showroom-factory-guide",
      description:
        "How to verify real factory capacity, utility consumption, and workforce records against shell operations."
    }
  ]
};
