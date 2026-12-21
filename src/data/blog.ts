import { aqlPurchaseOrderPost } from "@/content/blog/aql-pre-shipment-inspection-sampling-guide";
import { thirdCountryAssemblyOriginPost } from "@/content/blog/third-country-assembly-certificate-of-origin-eapa-substantial-transformation-guide";
import { cargoRejectionRepairGoodsPost } from "@/content/blog/cross-border-cargo-rejection-customs-repair-goods-bonded-zone-rework";
import { ddpImporterOfRecordPost } from "@/content/blog/ddp-importer-of-record-customs-clearance-buyer-guide";
import { flatRackOogLashingGuidePost } from "@/content/blog/flat-rack-oog-sea-freight-lashing-imo-css-code-package-limitation";
import { businessEmailCompromiseGuidePost } from "@/content/blog/business-email-compromise-bec-wire-fraud-cross-border-procurement";
import { letterOfCreditSoftClausesGuidePost } from "@/content/blog/letter-of-credit-soft-clauses-ucp-600-discrepancy-risk-guide";
import { industrialMachineryFatSatGuidePost } from "@/content/blog/industrial-machinery-fat-sat-electrical-safety-buyer-guide";
import { steelFabricatedGalvanizerRejectionPost } from "@/content/blog/the-steel-is-fabricated-why-wont-the-galvanizer-accept-it";
import { supplierDueDiligenceGuidePost } from "@/content/blog/supplier-penetration-due-diligence-showroom-factory-guide";
import { chinaSteelBoltedJointPost } from "@/content/blog/china-steel-structures-bolted-joint-requirements";
import { nnnAgreementToolingBailmentPost } from "@/content/blog/nnn-agreement-china-manufacturing-tooling-bailment-ip-guide";
import { cifCisfDestinationFeePost } from "@/content/blog/cif-shipping-quote-destination-cisf-fee-trap-icc-cargo-insurance";
import { aiSteelFabricatorDecisionPost } from "@/content/blog/ai-found-chinese-steel-fabricator-do-you-need-agent";
import { advancePaymentGuaranteeUrdgPost } from "@/content/blog/advance-payment-guarantee-performance-bond-urdg-758-buyer-guide";
import { valveForgingItpInspectionPost } from "@/content/blog/overseas-valves-forgings-itp-en10204-inspection-guide";
import { crossBorderProcurementGuidePost } from "@/content/blog/cross-border-procurement-supply-chain-full-spectrum-guide";
import { cocMillSheetTraceabilityPost } from "@/content/blog/certificate-of-conformance-mill-sheet-traceability-port-rejection";
import { sellerInvoiceEntityPost } from "@/content/blog/purchase-order-factory-invoice-trader-seller-entity-check";
import { euForcedLabourIndustrialPost } from "@/content/blog/eu-forced-labour-regulation-industrial-supplier-evidence-2027";
import { maerskMediterraneanHeavyLoadPost } from "@/content/blog/maersk-mediterranean-pss-heavy-load-vgm-november-2026";
import { maerskAsiaMiddleEastPssPost } from "@/content/blog/maersk-asia-middle-east-peak-season-surcharge-buyer-guide";
import { electronicBillOfLadingPost } from "@/content/blog/electronic-bill-of-lading-cargo-release-buyer-checklist";
import { cbamSteelEmissionsPost } from "@/content/blog/eu-cbam-steel-supplier-emissions-data-2026";
import newEditorialPosts from "@/content/blog/editorial-expansion-20261104.json";
import dailyEditorialPosts from "@/content/blog/daily-editorial.json";
import { applyEditorialMedia } from "@/lib/editorial-media";
import { applyInsightsSchema, type InsightPost } from "@/lib/insights-schema";
import { blogPosts as existingPosts } from "@/content/blog/legacy-posts";
import type { BlogPost } from "@/content/blog/legacy-posts";
import { acceptanceSamplingPost } from "@/content/blog/accepted-sampling-lot-not-zero-defects";
import { isoScopePost } from "@/content/blog/iso-9001-certificate-factory-scope";
import { calibrationPost } from "@/content/blog/calibration-sticker-measurement-tolerance";
import { saltSprayPost } from "@/content/blog/salt-spray-hours-not-service-life";
import { laboratoryScopePost } from "@/content/blog/accredited-laboratory-specific-test-scope";
import { stainlessCarbonPost } from "@/content/blog/xrf-316l-carbon-verification";
import { plywoodPackingPost } from "@/content/blog/plywood-crate-solid-wood-skids-ispm15";
import { containerMassPost } from "@/content/blog/packing-list-weight-container-vgm";
import { tariffCodePost } from "@/content/blog/supplier-hs-code-destination-import-classification";
import { epdComparisonPost } from "@/content/blog/epd-carbon-comparison-functional-unit-boundary";
import { weldEvidencePost } from "@/content/blog/weld-photo-not-joint-release-evidence";
import { sampleTenderPosts } from "@/content/tenders/sample-tenders";
import dailyTenderPosts from "@/content/tenders/daily-tenders.json";

export type { BlogPost } from "@/content/blog/legacy-posts";
export type { InsightPost } from "@/lib/insights-schema";

// Existing articles retain their original records and relative order; the
// Insights adapter normalizes metadata, topics, cover fallbacks and body blocks.
export const blogPosts: InsightPost[] = ([
  aqlPurchaseOrderPost,
  thirdCountryAssemblyOriginPost,
  ddpImporterOfRecordPost,
  cargoRejectionRepairGoodsPost,
  flatRackOogLashingGuidePost,
  businessEmailCompromiseGuidePost,
  letterOfCreditSoftClausesGuidePost,
  industrialMachineryFatSatGuidePost,
  steelFabricatedGalvanizerRejectionPost,
  supplierDueDiligenceGuidePost,
  chinaSteelBoltedJointPost,
  nnnAgreementToolingBailmentPost,
  cifCisfDestinationFeePost,
  aiSteelFabricatorDecisionPost,
  advancePaymentGuaranteeUrdgPost,
  valveForgingItpInspectionPost,
  crossBorderProcurementGuidePost,
  cocMillSheetTraceabilityPost,
  sellerInvoiceEntityPost,
  euForcedLabourIndustrialPost,
  maerskMediterraneanHeavyLoadPost,
  maerskAsiaMiddleEastPssPost,
  electronicBillOfLadingPost,
  cbamSteelEmissionsPost,
  ...(newEditorialPosts as BlogPost[]),
  ...(dailyEditorialPosts as BlogPost[]),
  weldEvidencePost,
  isoScopePost,
  calibrationPost,
  saltSprayPost,
  laboratoryScopePost,
  stainlessCarbonPost,
  plywoodPackingPost,
  containerMassPost,
  tariffCodePost,
  epdComparisonPost,
  acceptanceSamplingPost,
  ...existingPosts,
  ...sampleTenderPosts,
  ...(dailyTenderPosts as BlogPost[]),
] as BlogPost[]).map(applyEditorialMedia).map(applyInsightsSchema).sort((a, b) => b.date.localeCompare(a.date));

// Only indexable A/B articles appear in the library and sitemap. C-tier posts
// remain reachable at their original /blog/<slug> URLs with noindex metadata.
export const indexableBlogPosts = blogPosts.filter((post) => post.inFeed && post.inSitemap);
// The feed keeps demoted tenders available only under the dedicated Tenders
// filter; closed/archived tenders never enter the unfiltered feed.
export const feedLibraryPosts = blogPosts.filter((post) => post.inFeed || post.kind === "tender");

export function getBlogPost(slug: string): InsightPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}
