import type { BlogPost } from "@/data/blog";

export const aqlPurchaseOrderPost: BlogPost = {
  "slug": "aql-pre-shipment-inspection-sampling-guide",
  "title": "What to Put in a Purchase Order Before an AQL Inspection",
  "seoTitle": "AQL Purchase Order Checklist: Sampling, Rejection and Reinspection",
  "excerpt": "A practical purchase-order checklist for agreeing the inspection lot, defect classes, acceptance rules and what happens after a failed pre-shipment inspection.",
  "date": "2026-12-11",
  "category": "Buyer's Field Notes",
  "layout": "editorial",
  "readTime": "5 min read",
  "sections": [],
  "directAnswer": "Do not write only ‘AQL inspection required’. Attach the approved sampling plan, define the lot and defect classes, and name who can hold or release the shipment. Agree what happens after rejection before the factory receives the order.",
  "articleBody": [
    {
      "type": "paragraph",
      "text": "When an inspection sample fails, a supplier may offer to replace the rejected pieces and load the shipment anyway. If the purchase order says only “AQL inspection required,” it leaves the practical decision unresolved: who can release the goods, and what evidence do they need?"
    },
    {
      "type": "paragraph",
      "text": "This guide is about instructions to agree before production, not how sampling works statistically. For that distinction, see [what a passed sampling inspection means](https://www.sourcerating.com/blog/accepted-sampling-lot-not-zero-defects). For checks beyond sampling, see [the engineering-materials pre-shipment checklist](https://www.sourcerating.com/blog/pre-shipment-inspection-engineering-materials)."
    },
    {
      "type": "heading",
      "text": "Put four decisions in the purchase order"
    },
    {
      "type": "list",
      "ordered": true,
      "items": [
        "Define the lot. Specify the SKU, drawing revision, batch or other traceable boundaries, and the quantity ready to inspect. Tell the inspector what to do if the goods offered do not match the packing list.",
        "Attach the approved sampling plan. Name the exact standard and edition, applicable inspection regime and level, sampling method and how to obtain the sample size and acceptance and rejection numbers. State whether the plan counts nonconforming units or nonconformities. Have the responsible quality team confirm it before inspection.",
        "Give examples for each defect class. Tie dimensions to a drawing and cosmetic judgments to agreed samples or photographs. Identify safety or regulatory checks separately; do not rely on a general AQL label to release those items.",
        "Assign release authority. Name who receives the report, who can approve a written exception and whether loading or payment is held while the result is unresolved. Have the inspector select the sample independently and record which cartons or units were checked."
      ]
    },
    {
      "type": "illustration",
      "src": "/images/blog/aql-po-digital-caliper-desktop.jpg",
      "mobileSrc": "/images/blog/aql-po-digital-caliper-mobile.webp",
      "width": 1200,
      "height": 800,
      "mobileWidth": 600,
      "mobileHeight": 400,
      "alt": "Digital caliper showing its jaws, scale and display",
      "caption": "A digital caliper. Photo: [Jacek Halicki](https://commons.wikimedia.org/wiki/File:2020_Suwmiarka_cyfrowa.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); cropped and resized."
    },
    {
      "type": "heading",
      "text": "Write a separate rule for a failed lot"
    },
    {
      "type": "paragraph",
      "text": "Require the supplier to identify and segregate the rejected lot, report the cause and document sorting or corrective work. Agree who pays for reinspection and when it can take place. The responsible quality team should confirm the plan that applies to the reoffered lot. Replacing the visibly defective items in the original sample is not a substitute for that decision."
    },
    {
      "type": "illustration",
      "src": "/images/blog/aql-po-rotterdam-containers-desktop.jpg",
      "mobileSrc": "/images/blog/aql-po-rotterdam-containers-mobile.webp",
      "width": 1200,
      "height": 800,
      "mobileWidth": 600,
      "mobileHeight": 400,
      "alt": "Stacked shipping containers at the Port of Rotterdam",
      "caption": "Container stacks at the Port of Rotterdam. Photo: [AgainErick](https://commons.wikimedia.org/wiki/File:Shipping_container_stacks_-_Port_of_Rotterdam_-_2017_-_3.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); cropped and resized."
    },
    {
      "type": "heading",
      "text": "Sample wording to adapt"
    },
    {
      "type": "paragraph",
      "text": "‘Inspect the lot identified in the packing list using the sampling plan and defect definitions in Annex A. Record the lot identity, units sampled, observations and lot verdict. Do not load a rejected or unresolved lot without the buyer’s written release. After corrective work, reoffer the traceable lot for reinspection under the approved plan.’ This is illustrative wording, not a quotation from a standard."
    },
    {
      "type": "heading",
      "text": "Before the inspector travels"
    },
    {
      "type": "list",
      "ordered": false,
      "items": [
        "Confirm the lot is ready under the agreed terms and the sampling plan is signed off.",
        "Send the current drawings, defect examples and supplementary test requirements.",
        "Verify the hold, escalation and reinspection instructions are included in the inspection brief."
      ]
    },
    {
      "type": "paragraph",
      "text": "[ISO 2859-1](https://www.iso.org/standard/2859-1) covers lot-by-lot acceptance sampling by attributes. [ASQ describes the Z1.4 and Z1.9 standards separately](https://asq.org/quality-resources/z14-z19). Use the edition in your contract and do not substitute numerical values between standards without verification. Sampling is not a replacement for acceptance tests separately required by the contract or product specification."
    }
  ],
  "coverImage": {
    "src": "/images/blog/aql-po-warehouse-racks-desktop.jpg",
    "mobileSrc": "/images/blog/aql-po-warehouse-racks-mobile.webp",
    "width": 1200,
    "height": 800,
    "mobileWidth": 600,
    "mobileHeight": 400,
    "alt": "Pallet storage racks fitted with frame protectors in a warehouse",
    "caption": "Warehouse pallet racks. Photo: [Holland Storage Solutions](https://commons.wikimedia.org/wiki/File:Palletstellingen_in_een_warehouse_met_framebescherming.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); cropped and resized."
  }
};
