import type { BlogPost } from "@/data/blog";

export const ddpImporterOfRecordPost: BlogPost = {
  slug: "ddp-importer-of-record-customs-clearance-buyer-guide",
  title: "Your Supplier Offered DDP. Why the Factory Still May Not Be the Importer of Record.",
  seoTitle: "DDP Quotes and Importer of Record: Who Really Clears Your Import?",
  excerpt:
    "A DDP price can purport to cover duties without giving the seller the legal right to clear them. Use this buyer guide to verify the importer of record, bond, entry evidence, valuation and customs responsibility before award.",
  date: "2026-11-30",
  category: "Policy & Customs",
  layout: "editorial",
  readTime: "13 min read",
  sections: [],
  directAnswer:
    "DDP allocates delivery cost and risk, including import clearance where the seller can lawfully perform it. It does not itself appoint an importer of record, create an import bond, authorize a broker or override destination customs law. Before accepting a DDP quote, identify the legal importer, the bond securing the entry, the broker's written authority and the records the buyer will receive.",
  coverImage: {
    src: "/images/blog/ddp-importer-record-port-crane-desktop.jpg",
    mobileSrc: "/images/blog/ddp-importer-record-port-crane-mobile.jpg",
    width: 1200,
    height: 800,
    mobileWidth: 600,
    mobileHeight: 400,
    alt: "White container gantry cranes and stacked containers at the Port of Oakland",
    caption:
      "Container gantry cranes and stacked shipping containers at the Port of Oakland, California. Photo: Jim Heaphy (Cullen328) / [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Container_crane_at_the_Oakland_Seaport.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); cropped and resized for web. Documentary illustration only; not a specific project, supplier, or customs inspection discussed in this article."
  },
  articleBody: [
    {
      type: "paragraph",
      text:
        "A factory can quote a delivered price, arrange the ocean freight and tell the buyer that duties are included. None of those actions answers the question customs will ask when the vessel arrives: which legal person is making entry, under what bond, with what authority, and on whose customs record?"
    },
    {
      type: "paragraph",
      text:
        "That gap matters because a DDP quotation is often compared as if it were a complete landed-cost offer. It may be one. But a delivered-price label is not evidence that the seller has an importer number, a resident agent, an import bond, a customs broker power of attorney, a product permit or an operational plan for an examination. For overseas industrial equipment, components, electrical assemblies and regulated materials, those missing facts can turn a lower DDP price into a cargo hold."
    },
    {
      type: "heading",
      text: "DDP allocates an obligation; customs law decides who may perform it"
    },
    {
      type: "paragraph",
      text:
        "Incoterms 2020 is a set of contractual rules for allocating costs, risks and delivery obligations. Under DDP, the seller is expected to carry out and pay for the destination import formalities, duties and taxes, then place the goods at the buyer's disposal ready for unloading. The [official ICC explanation](https://iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/) describes the rules as a clear allocation of those responsibilities. It is not a customs licence and it does not create a global importer identity."
    },
    {
      type: "paragraph",
      text:
        "Destination law remains decisive. Where the seller cannot lawfully clear the goods, the parties should not assume that writing DDP into the purchase order cures the problem. A more honest structure may be DAP with import clearance and duty reimbursement handled separately, or DDP performed through a disclosed importer of record that both parties have verified before shipment."
    },
    {
      type: "paragraph",
      text:
        "This distinction is especially important when the buyer is trying to compare an ex-works factory with a local distributor. The distributor may already hold the importer number, bonded facilities, product registrations and after-sales tax treatment. The factory may be offering a lower number without owning the same import infrastructure."
    },
    {
      type: "heading",
      text: "Four names can sit behind one import"
    },
    {
      type: "table",
      headers: ["Party", "What it normally does", "What it does not prove"],
      rows: [
        [
          "Seller or exporter",
          "Sells the goods, arranges export and may contract for freight or import services.",
          "It is not automatically the importer of record merely because it pays freight or invoices on DDP terms."
        ],
        [
          "Importer of record",
          "Is responsible for the customs entry, duty and tax liability, and required declarations and records under destination law.",
          "The phrase does not tell the buyer who controls the broker, owns the goods after release or will disclose the entry file."
        ],
        [
          "Ultimate consignee",
          "Is the party receiving the goods or the final purchaser identified in the entry data.",
          "The ultimate consignee may have no authority to file the entry and may not be the person liable to customs."
        ],
        [
          "Customs broker",
          "Files and transmits entry information under the principal's written authorisation and applicable licensing rules.",
          "A broker is not automatically the importer simply because its name appears in the filing system."
        ]
      ]
    },
    {
      type: "paragraph",
      text:
        "The U.S. rules illustrate why the label alone is inadequate. [19 CFR 141.11](https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.11) identifies evidence of the right to make entry, including a properly endorsed bill of lading, a carrier's certificate or a blanket release order. Paying the freight does not give a seller unlimited rights over a buyer's bill of lading. A nonresident consignee may have the right to enter goods, but [19 CFR 141.17](https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.17) requires an approved resident corporate surety. A nonresident corporation seeking to enter for consumption must satisfy the resident-agent and resident-surety conditions in [19 CFR 141.18](https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.18)."
    },
    {
      type: "paragraph",
      text:
        "Those requirements are jurisdiction-specific, so a Chinese or European factory should not be expected to know every destination's filing mechanics from memory. That is precisely why the buyer should ask for a named structure rather than accepting a sales phrase such as \"we do DDP.\" The right follow-up is: through which legal importer, using what resident bond, and under whose power of attorney?"
    },
    {
      type: "heading",
      text: "Three workable structures, with three different control problems"
    },
    {
      type: "table",
      headers: ["DDP structure", "Operational benefit", "Risk the buyer must price and govern"],
      rows: [
        [
          "Buyer's local entity is the importer of record; seller reimburses import charges.",
          "The buyer holds the entry record, controls its broker relationship and can see classification, value, duty and post-entry adjustments.",
          "The buyer's bond and statutory exposure remain with the buyer. A supplier reimbursement promise is a contract claim; it does not replace a customs obligation."
        ],
        [
          "Seller's local affiliate or distributor is the importer of record.",
          "The foreign factory may be able to deliver a genuine landed price through an existing local import operation.",
          "The buyer may receive goods without receiving the entry summary, refund rights or a clear view of customs value. The identity of the seller, importer and warranty obligor can also diverge."
        ],
        [
          "Foreign seller is the importer of record.",
          "One contract counterparty controls the complete delivery chain and can be accountable for promised import costs.",
          "The seller needs local filing authority, resident-agent compliance, an acceptable bond and broker arrangements. Without those, the DDP promise is not operationally complete."
        ]
      ]
    },
    {
      type: "paragraph",
      text:
        "The first structure usually gives procurement the best evidence. It also makes one uncomfortable fact visible: as importer of record, the buyer can remain liable to customs even when the seller agreed to pay. The second structure protects the buyer from that statutory debt but can reduce visibility. The third depends on infrastructure that cannot be inferred from a bank account, export licence or factory tour."
    },
    {
      type: "paragraph",
      text:
        "There is no universally best structure. There is only a structure whose legal importer, bond, broker authority, invoicing chain and data rights have been documented before the goods move. The PO should also state which party owns the entry data after release, who may amend the entry and who receives a duty refund or bears an additional assessment."
    },
    {
      type: "heading",
      text: "Why a DDP shipment still stops at the port"
    },
    {
      type: "paragraph",
      text:
        "A shipment can arrive with a fully paid invoice and still lack the evidence customs or the broker needs. The failure is usually mundane rather than dramatic: the importer number does not match the corporate entity, the broker has no current power of attorney, the bond is too small, the bill of lading names a party that cannot endorse it, or the commercial invoice does not separate the goods from services. A product-specific permit or classification question can then surface at the same time."
    },
    {
      type: "list",
      ordered: false,
      items: [
        "**Entity mismatch:** the quotation comes from a factory, the invoice from a Hong Kong trading company and the entry from a U.S. affiliate. Before award, write down which entity is seller, which entity is importer and which entity is the contractual warranty obligor.",
        "**Bond mismatch:** an import bond secures obligations to the customs authority. It is not the same as cargo insurance, a performance guarantee or a payment guarantee. Ask for the bond type, principal and coverage relevant to the entry, not merely the words \"we are bonded.\"",
        "**Authority mismatch:** the broker may be able to see a shipment but not file or release it without a valid power of attorney. Confirm the authorising party, broker licence and filing system access in writing.",
        "**Document mismatch:** the consignee on the house bill, master bill, commercial invoice and entry should form a coherent chain. Where they do not, ask for the release instruction and endorsement route before the vessel sails.",
        "**Product compliance:** an importer may also need a partner-government-agency approval or registration for the specific commodity. The [CBP basic import page](https://www.cbp.gov/trade/basic-import-export) expressly points importers to commodity-specific requirements from partner agencies.",
        "**Cost mismatch:** the DDP number may exclude customs examination, terminal storage, demurrage, chassis detention, destination-lab testing, broker disbursement fees or local sales and use taxes. These are not interchangeable with customs duty."
      ]
    },
    {
      type: "illustration",
      src: "/images/blog/ddp-importer-record-container-seal-desktop.jpg",
      mobileSrc: "/images/blog/ddp-importer-record-container-seal-mobile.jpg",
      width: 1200,
      height: 800,
      mobileWidth: 600,
      mobileHeight: 400,
      alt: "Yellow security seal through the locking rod handle of a closed shipping container door",
      caption:
        "A numbered security seal fitted through the locking-rod handle of a closed shipping container. Photo: YWAM Orlando / [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Container_sealed.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/); cropped and resized for web. Documentary illustration of container security hardware; not a specific project, supplier, or customs inspection discussed in this article."
    },
    {
      type: "heading",
      text: "Read the DDP quote as a stack of liabilities, not a single number"
    },
    {
      type: "paragraph",
      text:
        "For budgeting, the commercial price can be broken into goods, packaging, export handling, main carriage, insurance, import brokerage, duties, import taxes, local delivery and compliance overhead. The exact lines vary by route and product. The point of the breakdown is not to demand a fixed formula; it is to make every assumption visible and testable."
    },
    {
      type: "paragraph",
      text:
        "A customs duty estimate can start with the declared customs value multiplied by the applicable rate, but that is a planning model, not a binding answer: classification, origin, valuation adjustments and product-specific measures can change the result. The supplier should identify who will make the classification decision and what evidence supports it. A DDP price that silently assumes an HS code or country of origin is not a complete commercial offer."
    },
    {
      type: "paragraph",
      text:
        "There is also a valuation trap. In the United States, the customs value is not simply whatever total appears on a delivered invoice. Under [19 CFR 152.103](https://www.ecfr.gov/current/title-19/chapter-I/part-152/section-152.103), transaction value starts with the price actually paid or payable for the merchandise and then applies specified additions and exclusions. CBP's own illustrative example excludes separately identified ocean freight and insurance from transaction value. A DDP invoice that bundles goods, freight, duty and local services without a defensible allocation can obscure the customs value and make post-entry review harder."
    },
    {
      type: "paragraph",
      text:
        "The practical requirement is not a clever formula. It is an invoice pack that the importer's broker can reconcile: the commercial price of the goods, separately identified international transport and insurance where relevant, the import charges, the basis for classification and origin, and the documentary evidence for any adjustment. The importer should not instruct a broker to treat the DDP invoice total as dutiable value without checking the valuation treatment."
    },
    {
      type: "heading",
      text: "The pre-award verification matrix"
    },
    {
      type: "paragraph",
      text:
        "Use the following request list before comparing a DDP offer with FOB, CFR or DAP alternatives. A supplier may redact commercially sensitive information; it should still be able to identify the responsible person and provide enough evidence for the buyer's customs adviser to accept the route."
    },
    {
      type: "table",
      headers: ["Request", "Acceptable evidence", "Why it matters"],
      rows: [
        [
          "Legal importer of record",
          "Registered legal name, address and importer number, or written confirmation that the buyer will be the importer.",
          "The entry must be made by an authorised person, not by the phrase DDP."
        ],
        [
          "Import bond",
          "Bond type, principal, surety and confirmation that the intended entry is covered.",
          "A bond secures duties and entry obligations; cargo insurance does not."
        ],
        [
          "Broker authority",
          "Broker name and written power of attorney or equivalent local authorisation.",
          "Visibility in a portal is not the same as authority to file or release."
        ],
        [
          "Classification and origin",
          "Proposed HS code, product description, origin evidence and any ruling or prior-entry reference.",
          "A delivered price cannot cure an unresolved tariff classification or origin claim."
        ],
        [
          "Product permits",
          "Commodity-specific registration, permit or regulator approval required at destination.",
          "Industrial goods can be subject to requirements beyond customs duty."
        ],
        [
          "Entry and valuation pack",
          "Entry number, entry summary, commercial invoice, freight allocation, duty and tax evidence, broker invoice and release documents.",
          "These records support audit, refund, warranty recovery and future purchase comparisons."
        ],
        [
          "Exception costs",
          "Written allocation of examination, storage, demurrage, detention, testing and additional assessment costs.",
          "The cheapest ordinary-case quote may be the most expensive exception case."
        ],
        [
          "Data rights",
          "Contractual right to receive relevant entry extracts, notices, amendments and refund information.",
          "If the seller or its affiliate is importer, the buyer may otherwise lose visibility."
        ]
      ]
    },
    {
      type: "heading",
      text: "A contract clause that makes DDP auditable"
    },
    {
      type: "paragraph",
      text:
        "The clause below is an editorial starting point, not legal advice. It should be adapted to the destination, product, Incoterms version, tax treatment and the parties' actual control of the entry."
    },
    {
      type: "paragraph",
      text:
        "**Importer of Record, Entry Costs and Records / 进口商记录、申报费用与单证条款.** The Parties shall identify in Schedule [__] the legal entity that will act as importer of record for each destination. Where Buyer is designated as importer of record, Seller shall remain responsible for the import duties, taxes, brokerage and other import charges included in the DDP Price and shall reimburse Buyer within [__] business days against a compliant invoice and entry evidence. Buyer's statutory liability to the customs authority is not transferred by this reimbursement obligation. Where Seller or its affiliate acts as importer of record, Seller shall disclose that entity before shipment, maintain all required authorisations and bonds, and provide Buyer with the entry number, entry summary or authorised extract, duty and tax evidence, commercial invoice, transport document, classification and origin basis, and broker invoice within [__] business days after release. Seller shall not change the importer of record, broker or customs value basis without Buyer's prior written consent. Each Party shall promptly provide accurate information within its control and shall indemnify the other for losses caused by its own inaccurate declaration, unauthorised filing or failure to provide agreed records. / 双方应在附件[__]中明确各目的国实际申报的进口商记录主体。若指定买方为进口商记录，卖方仍应承担DDP价格中包含的进口关税、税费、报关费及其他进口费用，并在收到合规发票和申报证据后[__]个工作日内向买方偿付。该偿付义务不免除买方对海关依法承担的申报责任。若卖方或其关联方担任进口商记录，卖方应在发运前披露该主体，维持所需授权和担保，并在放行后[__]个工作日内向买方提供报关单号、申报摘要或经授权的摘要、税费凭证、商业发票、运输单据、归类与原产地依据以及报关行发票。未经买方事先书面同意，卖方不得变更进口商记录、报关行或完税价格基础。双方应及时提供其控制范围内的准确信息，并赔偿因自身错误申报、无权申报或未按约提供单证给对方造成的损失。"
    },
    {
      type: "paragraph",
      text:
        "The clause separates two things that DDP language often collapses: the seller's contractual promise to bear import costs, and the legally recognised importer's responsibility to the customs authority. It also makes the post-release evidence pack deliverable rather than optional. Where the buyer is legally the importer, the supplier's reimbursement promise is useful but cannot make the customs authority look only to the supplier."
    },
    {
      type: "illustration",
      src: "/images/blog/ddp-importer-record-cargo-scan-desktop.jpg",
      mobileSrc: "/images/blog/ddp-importer-record-cargo-scan-mobile.jpg",
      width: 800,
      height: 1067,
      mobileWidth: 480,
      mobileHeight: 640,
      alt: "CBP federal agent guiding a truck through a mobile vehicle and cargo inspection system",
      caption:
        "A U.S. Customs and Border Protection agent directing trucks through a mobile vehicle and cargo inspection system. Photo: CBP Photography / [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:U_S_Customs_and_Border_Protection_Conducts_Cargo_Scanning_Though_the_Use_of_Non-Intrusive_Inspection_Technology_(6808219323).jpg), [Public domain](https://commons.wikimedia.org/wiki/Template:PD-USGov); cropped and resized for web. Documentary illustration only; not a specific project, supplier, or inspection discussed in this article."
    },
    {
      type: "heading",
      text: "The question that makes the quote comparable"
    },
    {
      type: "paragraph",
      text:
        "Before accepting the lower DDP number, ask one compound question: \"Which legal entity will be the importer of record, what bond secures this entry, and what entry and valuation documents will we receive after release?\" If the answer is a brochure, a screenshot of a portal or a promise that customs is simply included, the quote is not yet a complete offer."
    },
    {
      type: "paragraph",
      text:
        "A credible seller will be able to name its importer, show the authority of its broker, explain the duty and tax basis, and identify the documents that survive the shipment. A credible buyer will compare those facts with its own bond, tax position and audit rights. DDP is useful when it describes an organisation that can actually perform the destination legal work. It is dangerous when it is used as a euphemism for a factory that has never held the customs entry."
    }
  ],
  referencesHeading: "Sources and limits",
  referencesIntro:
    "Official rules and current regulatory text were consulted on 30 November 2026. The analysis is a buyer's operational framework, not legal, customs or tax advice. Filing eligibility, bonds, valuation and product requirements vary by destination and transaction.",
  references: [
    {
      title: "Incoterms 2020: the official rules of global trade",
      publisher: "International Chamber of Commerce",
      href: "https://iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/",
      note:
        "Primary source for the role of Incoterms 2020 in allocating cost, risk and obligations; consult the official rule text for the exact A9/B9 wording applicable to the contract."
    },
    {
      title: "19 CFR 101.1: Definitions",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-101/section-101.1",
      note:
        "Defines the importer by reference to primary liability for duties and identifies consignee, importer of record, actual owner and bonded-warehouse transferee categories."
    },
    {
      title: "19 CFR 141.11: Evidence of right to make entry for importations by common carrier",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.11",
      note:
        "Sets out bills of lading, carrier certificates, release orders and related evidence used in the U.S. entry process."
    },
    {
      title: "19 CFR 141.17: Entry by nonresident consignee",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.17",
      note:
        "Confirms the right of a nonresident consignee to enter goods and the resident corporate surety condition."
    },
    {
      title: "19 CFR 141.18: Entry by nonresident corporation",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.18",
      note:
        "Specifies U.S. resident-agent and resident-surety requirements for a nonresident corporation entering merchandise for consumption."
    },
    {
      title: "19 CFR 141.61: Completion of entry and entry summary",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.61",
      note:
        "Addresses entry and entry-summary documentation, certification by the importer of record or authorised broker, and importer-number reporting."
    },
    {
      title: "19 CFR 113.62: Basic importation and entry bond conditions",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-113/section-113.62",
      note:
        "Lists duties, entry completion, document production, conditional release, redelivery and Importer Security Filing conditions for a U.S. import bond."
    },
    {
      title: "19 CFR 152.103: Transaction value",
      publisher: "Electronic Code of Federal Regulations",
      href: "https://www.ecfr.gov/current/title-19/chapter-I/part-152/section-152.103",
      note:
        "Explains the U.S. transaction-value method, specified additions and treatment of separately identified international freight and insurance."
    },
    {
      title: "Basic Importing and Exporting",
      publisher: "U.S. Customs and Border Protection",
      href: "https://www.cbp.gov/trade/basic-import-export",
      note:
        "Official overview of the shared compliance responsibility and commodity-specific requirements from partner government agencies."
    }
  ],
  relatedLinks: [
    {
      title: "The $300 CIF Shipping Quote That Invoiced $4,200 at the Port",
      href: "/blog/cif-shipping-quote-destination-cisf-fee-trap-icc-cargo-insurance",
      description:
        "How CIF cost allocation, destination charges and cargo-insurance assumptions can differ from a delivered-cost quote."
    },
    {
      title: "Your Supplier's HS Code Is a Starting Point, Not the Import Decision",
      href: "/blog/supplier-hs-code-destination-import-classification",
      description:
        "Why the manufacturer's classification is evidence to review, not a substitute for the importer's customs analysis."
    },
    {
      title: "The PO Names a Factory. The Invoice Names a Trader. Who Is the Seller?",
      href: "/blog/purchase-order-factory-invoice-trader-seller-entity-check",
      description:
        "A practical entity chain for separating the seller, factory, invoice issuer and party responsible for performance."
    }
  ]
};
