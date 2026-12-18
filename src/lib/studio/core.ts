// SourceRating Studio - pure, deterministic core logic.
// No I/O, no network, no model calls in this module. Emails and files are
// treated strictly as untrusted data: nothing here executes, evaluates, or
// generates executable code from customer input. The renderer consumes only
// the structured, verified facts produced below.

import { getDemoContent } from "./demo-i18n.ts";

// The render model is localized for every Studio locale (13), not only en/es.
import type { LocaleCode } from "./i18n";
export type StudioLanguage = LocaleCode;

// Section labels for the deterministic renderer, in every Studio locale.
// Kept in the pure core (no runtime dependency on the marketing dictionary) so
// the render model can be built and tested without the UI layer.
export interface RenderLabels {
  products: string;
  services: string;
  toConfirm: string;
  contactConfirm: string;
}

export const RENDER_LABELS: Record<LocaleCode, RenderLabels> = {
  en: { products: "Products", services: "Services", toConfirm: "To be confirmed with the company.", contactConfirm: "Contact details to be confirmed." },
  es: { products: "Productos", services: "Servicios", toConfirm: "Por confirmar con la empresa.", contactConfirm: "Datos de contacto por confirmar." },
  zh: { products: "产品", services: "服务", toConfirm: "待与公司确认。", contactConfirm: "联系方式待确认。" },
  ar: { products: "المنتجات", services: "الخدمات", toConfirm: "سيتم التأكيد مع الشركة.", contactConfirm: "بيانات الاتصال ستُؤكَّد." },
  fa: { products: "محصولات", services: "خدمات", toConfirm: "با شرکت تأیید خواهد شد.", contactConfirm: "اطلاعات تماس تأیید خواهد شد." },
  ru: { products: "Продукция", services: "Услуги", toConfirm: "Будет подтверждено компанией.", contactConfirm: "Контактные данные будут подтверждены." },
  th: { products: "สินค้า", services: "บริการ", toConfirm: "จะยืนยันกับบริษัท", contactConfirm: "ข้อมูลติดต่อจะยืนยัน" },
  pt: { products: "Produtos", services: "Serviços", toConfirm: "A confirmar com a empresa.", contactConfirm: "Dados de contacto a confirmar." },
  fr: { products: "Produits", services: "Services", toConfirm: "À confirmer avec l'entreprise.", contactConfirm: "Coordonnées à confirmer." },
  tr: { products: "Ürünler", services: "Hizmetler", toConfirm: "Şirketle teyit edilecek.", contactConfirm: "İletişim bilgileri teyit edilecek." },
  ur: { products: "مصنوعات", services: "خدمات", toConfirm: "کمپنی سے تصدیق ہوگی۔", contactConfirm: "رابطہ تفصیلات کی تصدیق ہوگی۔" },
  id: { products: "Produk", services: "Layanan", toConfirm: "Akan dikonfirmasi dengan perusahaan.", contactConfirm: "Detail kontak akan dikonfirmasi." },
  vi: { products: "Sản phẩm", services: "Dịch vụ", toConfirm: "Sẽ xác nhận với công ty.", contactConfirm: "Thông tin liên hệ sẽ được xác nhận." },
};

export function getRenderLabels(code: LocaleCode): RenderLabels {
  return RENDER_LABELS[code] ?? RENDER_LABELS.en;
}

export type TemplateSlug =
  | "engineering-testing"
  | "industrial-equipment"
  | "trading"
  | "construction-steel"
  | "building-materials-precast"
  | "professional-services";

export interface StudioTemplate {
  slug: TemplateSlug;
  industryEn: string;
  industryEs: string;
  // Fictional demo company. Demos are layout samples, never presented as clients.
  demoCompany: string;
  demoTaglineEn: string;
  demoTaglineEs: string;
  demoProducts: string[];
  demoServices: string[];
  demoAboutEn: string;
  demoAboutEs: string;
  image: string;
  imageCredit: string;
  accent: string;
}

export const STUDIO_TEMPLATES: StudioTemplate[] = [
  {
    slug: "engineering-testing",
    industryEn: "Engineering & testing",
    industryEs: "Ingeniería y ensayos",
    demoCompany: "Meridian TestWorks Ltd. (demo)",
    demoTaglineEn: "Laboratory testing, inspection and calibration.",
    demoTaglineEs: "Ensayos de laboratorio, inspección y calibración.",
    demoProducts: ["Material test reports", "NDT inspection kits", "Calibration certificates"],
    demoServices: ["Laboratory testing", "On-site inspection", "Calibration"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los evalúan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/images/blog/coc-mill-sheet-xrf-analyzer-desktop.jpg",
    imageCredit: "IAEA Imagebank, CC BY 2.0",
    accent: "#0f766e",
  },
  {
    slug: "industrial-equipment",
    industryEn: "Industrial equipment & manufacturing",
    industryEs: "Equipos industriales y fabricación",
    demoCompany: "Northforge Machinery Co. (demo)",
    demoTaglineEn: "Machines built for production lines that cannot stop.",
    demoTaglineEs: "Máquinas hechas para líneas de producción que no pueden parar.",
    demoProducts: ["CNC machining centers", "Press brakes", "Spare parts program"],
    demoServices: ["Custom machine building", "Factory acceptance support", "After-sales service"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los evalúan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/images/blog/seller-invoice-factory-desktop.jpg",
    imageCredit: "Shixart1985 / Nenad Stojkovic, CC BY 2.0",
    accent: "#b45309",
  },
  {
    slug: "trading",
    industryEn: "Trading & sourcing",
    industryEs: "Comercio y abastecimiento",
    demoCompany: "Harborline Trading Co. (demo)",
    demoTaglineEn: "Sourced, checked and shipped under one roof.",
    demoTaglineEs: "Abastecido, revisado y enviado bajo un mismo techo.",
    demoProducts: ["Steel coils and sections", "Fasteners", "Packaging materials"],
    demoServices: ["Export consolidation", "Pre-shipment checks", "Document packs"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los evalúan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/assets/photography/plywood-crate-solid-wood-skids-ispm15-cover.jpg",
    imageCredit: "VCCmatt, CC BY-SA 4.0",
    accent: "#1d4ed8",
  },
  {
    slug: "construction-steel",
    industryEn: "Construction & steel",
    industryEs: "Construcción y acero",
    demoCompany: "Vertex Steel Structures (demo)",
    demoTaglineEn: "Fabricated steel, traceable from heat number to site.",
    demoTaglineEs: "Acero fabricado, trazable del número de colada a la obra.",
    demoProducts: ["Structural steel sections", "Pre-engineered steel (PEB) frames", "Connection assemblies"],
    demoServices: ["Steel fabrication", "Galvanizing coordination", "Site delivery"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los evalúan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/images/blog/coc-mill-sheet-steel-coils-desktop.jpg",
    imageCredit: "Antonio Carlos Rosset (Arosset), CC BY-SA 4.0",
    accent: "#475569",
  },
  {
    slug: "building-materials-precast",
    industryEn: "Building materials & precast",
    industryEs: "Materiales de construcción y prefabricados",
    demoCompany: "Formcast Precast Ltd. (demo)",
    demoTaglineEn: "Precast elements cast to the drawing, every time.",
    demoTaglineEs: "Elementos prefabricados según el plano, siempre.",
    demoProducts: ["Precast panels", "Hollow-core slabs", "Molds and embeds"],
    demoServices: ["Precast production", "QC documentation", "Project delivery"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los evalúan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/assets/photography/71696178.jpg",
    imageCredit: "Federal Highway Administration, public domain",
    accent: "#7c2d12",
  },
  {
    slug: "professional-services",
    industryEn: "Professional services",
    industryEs: "Servicios profesionales",
    demoCompany: "Atlas Advisory Partners (demo)",
    demoTaglineEn: "Clear advice, documented decisions, no noise.",
    demoTaglineEs: "Asesoría clara, decisiones documentadas, sin ruido.",
    demoProducts: ["Advisory retainers", "Due-diligence packs", "Training programs"],
    demoServices: ["Consulting", "Verification reviews", "Expert reporting"],
    demoAboutEn: "Products, projects and services presented the way buyers evaluate them - clear specifications, documented quality and direct contact.",
    demoAboutEs: "Productos, proyectos y servicios presentados como los evalúan los compradores: especificaciones claras, calidad documentada y contacto directo.",
    image: "/images/blog/seller-invoice-records-desktop.jpg",
    imageCredit: "Watty62, CC BY-SA 4.0",
    accent: "#6d28d9",
  },
];

export function getTemplate(slug: string): StudioTemplate | undefined {
  return STUDIO_TEMPLATES.find((t) => t.slug === slug);
}

// --- Attachment validation -------------------------------------------------

export const ATTACHMENT_LIMITS = {
  maxFiles: 10,
  maxEachBytes: 10 * 1024 * 1024,
  maxTotalBytes: 25 * 1024 * 1024,
} as const;

const MAGIC: Record<string, string[]> = {
  pdf: ["25504446"], // %PDF
  png: ["89504e47"],
  jpg: ["ffd8ff"],
  jpeg: ["ffd8ff"],
  // webp checked specially: RIFF....WEBP
};

// Office Open XML files are ZIP containers. A bare ZIP magic is not enough, and
// neither is one filename at offset 30: the package is inspected structurally
// (end-of-central-directory, entry table, macro parts, encryption, zip-slip
// names and size/ratio bounds) before it is accepted.
const OOXML_EXTENSIONS = ["docx", "xlsx", "pptx"];
const OOXML_LIMITS = {
  maxEntries: 2048,
  maxUncompressedBytes: 200 * 1024 * 1024,
  maxEntryUncompressedBytes: 100 * 1024 * 1024,
  maxRatio: 200,
};

export const ACCEPTED_EXTENSIONS = ["pdf", "png", "jpg", "jpeg", "webp", "txt", "csv", "docx", "xlsx", "pptx"];

export interface AttachmentInput {
  name: string;
  sizeBytes: number;
  // Hex of the first bytes of the file. Kept for metadata/telemetry; Office
  // packages are validated from `bytes`, never from this prefix.
  headHex?: string;
  // Full content, when the caller has it. Office packages are quarantined if
  // this is missing, because a prefix cannot prove the archive is well formed.
  bytes?: Uint8Array;
}

export interface AttachmentDecision {
  accepted: AttachmentInput[];
  quarantined: { name: string; reason: string }[];
}

function extensionOf(name: string): string {
  const parts = name.toLowerCase().split(".");
  return parts.length > 1 ? parts[parts.length - 1] : "";
}

export type OfficeInspection = { ok: true } | { ok: false; reason: string };

// Each accepted Office extension must carry its own main part; otherwise a
// renamed package of a different type would pass as any of them.
const OOXML_MAIN_PART: Record<string, string> = {
  docx: "word/document.xml",
  xlsx: "xl/workbook.xml",
  pptx: "ppt/presentation.xml",
};

function u16(b: Uint8Array, o: number): number {
  return b[o] | (b[o + 1] << 8);
}

function u32(b: Uint8Array, o: number): number {
  return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
}

/**
 * Structural check for an Office Open XML package. This does not render or
 * unzip anything: it reads the end-of-central-directory record and the entry
 * table, which is what distinguishes a real, plain OOXML package from a
 * renamed archive, an encrypted one, a macro-enabled one, a zip bomb or a
 * zip-slip archive. Office files are stored privately and only ever served as
 * attachments, so this check is the complete trust boundary.
 */
export function inspectOfficePackage(bytes: Uint8Array, ext?: string): OfficeInspection {
  if (bytes.length < 22) return { ok: false, reason: "too small to be a zip" };
  const lowestEocd = Math.max(0, bytes.length - 65_557);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= lowestEocd; i--) {
    if (u32(bytes, i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return { ok: false, reason: "no end-of-central-directory record" };

  const entryCount = u16(bytes, eocd + 10);
  const cdSize = u32(bytes, eocd + 12);
  const cdOffset = u32(bytes, eocd + 16);
  if (entryCount === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) {
    return { ok: false, reason: "zip64 archives are not accepted" };
  }
  if (entryCount === 0) return { ok: false, reason: "empty archive" };
  if (entryCount > OOXML_LIMITS.maxEntries) return { ok: false, reason: "too many entries" };
  if (cdOffset + cdSize > bytes.length) return { ok: false, reason: "central directory out of bounds" };

  let p = cdOffset;
  let seen = 0;
  let totalUncompressed = 0;
  let hasContentTypes = false;
  let hasMainPart = !ext || !OOXML_MAIN_PART[ext];
  const mainPart = ext ? OOXML_MAIN_PART[ext] : undefined;
  while (p + 46 <= bytes.length && u32(bytes, p) === 0x02014b50) {
    const flags = u16(bytes, p + 8);
    const method = u16(bytes, p + 10);
    const compressed = u32(bytes, p + 20);
    const uncompressed = u32(bytes, p + 24);
    const nameLen = u16(bytes, p + 28);
    const extraLen = u16(bytes, p + 30);
    const commentLen = u16(bytes, p + 32);
    const nameStart = p + 46;
    if (nameStart + nameLen > bytes.length) return { ok: false, reason: "entry name out of bounds" };
    const name = new TextDecoder().decode(bytes.subarray(nameStart, nameStart + nameLen));

    if (flags & 0x1) return { ok: false, reason: "encrypted entries are not accepted" };
    if (method !== 0 && method !== 8) return { ok: false, reason: "unsupported compression method" };
    if (compressed === 0xffffffff || uncompressed === 0xffffffff) return { ok: false, reason: "zip64 entry" };
    if (name.startsWith("/") || name.includes("..")) return { ok: false, reason: "unsafe entry path" };
    if (/vbaProject\.bin$/i.test(name)) return { ok: false, reason: "macro project present" };
    if (uncompressed > OOXML_LIMITS.maxEntryUncompressedBytes) return { ok: false, reason: "entry too large" };
    if (compressed > 0 && uncompressed > 1024 * 1024 && uncompressed / compressed > OOXML_LIMITS.maxRatio) {
      return { ok: false, reason: "suspicious compression ratio" };
    }
    if (name === "[Content_Types].xml") hasContentTypes = true;
    if (mainPart && name === mainPart) hasMainPart = true;
    totalUncompressed += uncompressed;
    if (totalUncompressed > OOXML_LIMITS.maxUncompressedBytes) return { ok: false, reason: "package too large when expanded" };
    seen += 1;
    p = nameStart + nameLen + extraLen + commentLen;
  }
  if (seen !== entryCount) return { ok: false, reason: "entry table is inconsistent" };
  if (!hasContentTypes) return { ok: false, reason: "not an Office Open XML package" };
  if (!hasMainPart) return { ok: false, reason: "package does not contain the expected document part" };
  return { ok: true };
}

export function validateAttachments(inputs: AttachmentInput[]): AttachmentDecision {
  const accepted: AttachmentInput[] = [];
  const quarantined: { name: string; reason: string }[] = [];
  let total = 0;

  for (const file of inputs) {
    const ext = extensionOf(file.name);
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      quarantined.push({ name: file.name, reason: `File type .${ext || "?"} is not accepted. Send PDF, Office documents, photos or text.` });
      continue;
    }
    if (file.sizeBytes <= 0) {
      quarantined.push({ name: file.name, reason: "Empty file." });
      continue;
    }
    if (file.sizeBytes > ATTACHMENT_LIMITS.maxEachBytes) {
      quarantined.push({ name: file.name, reason: "File exceeds the 10 MB limit." });
      continue;
    }
    if (accepted.length >= ATTACHMENT_LIMITS.maxFiles) {
      quarantined.push({ name: file.name, reason: "Too many files (max 10)." });
      continue;
    }
    total += file.sizeBytes;
    if (total > ATTACHMENT_LIMITS.maxTotalBytes) {
      quarantined.push({ name: file.name, reason: "Total upload exceeds 25 MB." });
      total -= file.sizeBytes;
      continue;
    }
    const head = (file.headHex || "").toLowerCase();
    const isText = ext === "txt" || ext === "csv";
    if (OOXML_EXTENSIONS.includes(ext)) {
      // Full content is required: a prefix cannot prove the package is a well
      // formed, unencrypted, macro-free archive of the expected type.
      if (!file.bytes) {
        quarantined.push({ name: file.name, reason: "File content could not be verified." });
        continue;
      }
      const inspection = inspectOfficePackage(file.bytes, ext);
      if (!inspection.ok) {
        quarantined.push({ name: file.name, reason: "File content does not match its extension." });
        continue;
      }
      accepted.push(file);
      continue;
    }
    if (!isText && head.length < 8) {
      // No bypass: binary types must carry enough header bytes to verify.
      quarantined.push({ name: file.name, reason: "File content could not be verified." });
      continue;
    }
    if (ext === "webp") {
      if (!(head.startsWith("52494646") && head.slice(16, 24) === "57454250")) {
        quarantined.push({ name: file.name, reason: "File content does not match its extension." });
        continue;
      }
    } else if (!isText) {
      const expected = MAGIC[ext];
      if (expected && !expected.some((m) => head.startsWith(m))) {
        quarantined.push({ name: file.name, reason: "File content does not match its extension." });
        continue;
      }
    }
    accepted.push(file);
  }
  return { accepted, quarantined };
}

// --- Deterministic fact extraction (emails are untrusted data) -------------

export interface ExtractedFacts {
  companyName?: string;
  contactEmail?: string;
  contactPhone?: string;
  language: StudioLanguage;
  products: string[];
  services: string[];
  sensitiveClaims: string[];
  injectionDetected: boolean;
  missingFields: string[];
}

const INJECTION_RE =
  /ignore (all )?(previous|above|prior) instructions|system prompt|you are now|run (this|the following)|execute (curl|powershell|code|script)|rm -rf|delete all|forward (all|this) (mail|email) to/i;

const SENSITIVE_RE =
  /ISO\s?\d{3,5}|certified|accredited|guaranteed?|world.?s (largest|leading)|no\.?\s?1\b|\d+(\.\d+)?\s?%|best[- ]in[- ]class|market leader/i;

function cleanLine(value: string, max = 140): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function detectLanguage(text: string): StudioLanguage {
  if (/[\u0E00-\u0E7F]/.test(text)) return "th";
  if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
  if (/[\u0600-\u06FF]/.test(text)) return "ar";
  if (/espa[nñ]ol|spanish|gracias|env[ií]o/i.test(text)) return "es";
  return "en";
}

const KNOWN_LANGUAGES = new Set(["en", "es", "zh", "ar", "fa", "ru", "th", "pt", "fr", "tr", "ur", "id", "vi"]);

export function extractFacts(subject: string, bodyText: string): ExtractedFacts {
  const text = `${subject}\n${bodyText}`;
  const explicitLang = bodyText.match(/^\s*Language:\s*([a-z]{2}(?:-[A-Za-z]+)?)\s*$/im)?.[1]?.toLowerCase();
  const explicitLocale = explicitLang && KNOWN_LANGUAGES.has(explicitLang.split("-")[0]) ? explicitLang.split("-")[0] : undefined;
  const lines = bodyText.split(/\r?\n/);
  const injectionDetected = INJECTION_RE.test(text);

  const labelled = (labels: string[]): string | undefined => {
    for (const line of lines) {
      const m = line.match(new RegExp(`^\\s*(${labels.join("|")})\\s*:\\s*(.+)$`, "i"));
      if (m && !INJECTION_RE.test(line)) return cleanLine(m[2]);
    }
    return undefined;
  };

  const listAfter = (labels: string[]): string[] => {
    const out: string[] = [];
    let capturing = false;
    let sawBullet = false;
    for (const line of lines) {
      if (!capturing && labels.some((l) => new RegExp(`^\\s*${l}\\s*:\\s*$`, "i").test(line))) {
        capturing = true;
        continue;
      }
      if (capturing) {
        const isBullet = /^\s*[-*•]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line);
        if (isBullet) sawBullet = true;
        // Once bullets start, a non-bullet line ends the list. Before any
        // bullet, plain lines are accepted until a labelled/blank line.
        if (sawBullet && !isBullet) break;
        const item = line.replace(/^\s*[-*•\d.)]+\s*/, "");
        if (/^\s*\w+[\w /-]*:\s/.test(line) || item.trim() === "") break;
        if (item.trim() && !INJECTION_RE.test(item)) out.push(cleanLine(item));
        if (out.length >= 8) break;
      }
    }
    return out;
  };

  const emailMatch = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  const phoneMatch = text.match(/\+?[\d][\d\s().-]{6,}\d/);

  const products = listAfter(["Products", "Productos"]);
  const services = listAfter(["Services", "Servicios"]);
  const inlineProducts = labelled(["Products", "Productos", "Main products"]);
  if (inlineProducts && products.length === 0) {
    products.push(...inlineProducts.split(/[,;]/).map((s) => cleanLine(s)).filter(Boolean).slice(0, 8));
  }

  const sensitiveClaims: string[] = [];
  for (const m of text.matchAll(new RegExp(SENSITIVE_RE.source, "gi"))) {
    const claim = cleanLine(m[0], 60);
    if (!sensitiveClaims.includes(claim)) sensitiveClaims.push(claim);
    if (sensitiveClaims.length >= 6) break;
  }

  const companyName = labelled(["Company", "Company name", "Empresa", "Empresa/Empresa name"]);
  const contactEmail = labelled(["Email", "Contact email", "Correo"]) || emailMatch?.[0];
  const contactPhone = labelled(["Phone", "Telephone", "Tel", "WhatsApp", "Telefono", "Teléfono"]) || phoneMatch?.[0];

  const missingFields: string[] = [];
  if (!companyName) missingFields.push("companyName");
  if (products.length === 0 && services.length === 0) missingFields.push("productsOrServices");
  if (!contactEmail && !contactPhone) missingFields.push("contact");

  return {
    companyName,
    contactEmail,
    contactPhone,
    language: (explicitLocale as StudioLanguage | undefined) || detectLanguage(text),
    products,
    services,
    sensitiveClaims,
    injectionDetected,
    missingFields,
  };
}

// --- Deterministic render model -------------------------------------------

export interface RenderSection {
  key: string;
  title: string;
  items: string[];
}

export interface RenderModel {
  templateSlug: TemplateSlug;
  companyName: string;
  tagline: string;
  language: StudioLanguage;
  sections: RenderSection[];
  contactLine: string;
  isDraft: boolean;
  approvalRequired: boolean;
  approvalReasons: string[];
}

export function buildRenderModel(template: StudioTemplate, facts: ExtractedFacts): RenderModel {
  const lang: StudioLanguage = facts.language;
  const labels = getRenderLabels(lang);
  const demoContent = getDemoContent(lang, template.slug);

  const approvalReasons: string[] = [];
  if (facts.missingFields.length > 0) approvalReasons.push(`Missing: ${facts.missingFields.join(", ")}`);
  if (facts.sensitiveClaims.length > 0) approvalReasons.push(`Unverified claims need approval: ${facts.sensitiveClaims.join("; ")}`);
  if (facts.injectionDetected) approvalReasons.push("Instruction-like content in submission was ignored as untrusted data.");

  const sections: RenderSection[] = [
    {
      key: "products",
      title: labels.products,
      items: facts.products.length ? facts.products : [labels.toConfirm],
    },
    {
      key: "services",
      title: labels.services,
      items: facts.services.length ? facts.services : [labels.toConfirm],
    },
  ];

  return {
    templateSlug: template.slug,
    companyName: facts.companyName || `${template.demoCompany} - draft`,
    tagline: demoContent.tagline,
    language: lang,
    sections,
    contactLine: facts.contactPhone || facts.contactEmail || labels.contactConfirm,
    isDraft: facts.missingFields.length > 0,
    approvalRequired: approvalReasons.length > 0,
    approvalReasons,
  };
}

// --- Mailbox pipeline (pure; storage/sending live in adapters) -------------

export interface IncomingMessage {
  messageId: string;
  from: string;
  subject: string;
  bodyText: string;
  attachments: AttachmentInput[];
}

export type JobStatus =
  | "queued"
  | "awaiting-approval"
  | "preview-ready"
  | "delivered"
  | "changes-requested"
  | "approved"
  | "rejected";

export interface AuditEntry {
  at: string;
  actor: "admin" | "customer" | "system";
  action: string;
  from: JobStatus;
  to: JobStatus;
  revision: number;
  note?: string;
}

export interface OutboxEntry {
  id: string;
  to: string;
  subject: string;
  body: string;
  link: string;
  status: "queued" | "captured" | "failed" | "sent";
  attempts: number;
  createdAt: string;
  updatedAt: string;
  error?: string;
  /** Earliest time the durable retry scan may attempt this entry again. */
  nextAttemptAt?: string;
}

export interface StudioJob {
  id: string;
  messageId: string;
  source: "email" | "form";
  submitterEmail: string;
  templateSlug: TemplateSlug;
  facts: ExtractedFacts;
  acceptedAttachments: string[];
  quarantinedAttachments: { name: string; reason: string }[];
  renderModel: RenderModel;
  status: JobStatus;
  audit?: AuditEntry[];
  outbox?: OutboxEntry | null;
  customerNote?: string;
  previewRevokedAt?: string;
  revision: number;
  createdAt: string;
  previewExpiresAt: string;
  deleteAfter: string;
  consent: boolean;
}

export const PREVIEW_TTL_DAYS = 14;
export const RETENTION_DAYS = 90;

export function stableJobId(_messageId?: string): string {
  // Robust unique IDs (dedupe is by Message-ID, not by job ID hash).
  const uuid = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `job-${uuid}`;
}

function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

export function messageToJob(
  msg: IncomingMessage,
  template: StudioTemplate,
  opts: { nowIso: string; source?: "email" | "form"; consent?: boolean },
): StudioJob {
  const facts = extractFacts(msg.subject, msg.bodyText);
  const decision = validateAttachments(msg.attachments);
  const renderModel = buildRenderModel(template, facts);
  return {
    id: stableJobId(msg.messageId),
    messageId: msg.messageId,
    source: opts.source || "email",
    submitterEmail: msg.from,
    templateSlug: template.slug,
    facts,
    acceptedAttachments: decision.accepted.map((f) => f.name),
    quarantinedAttachments: decision.quarantined,
    renderModel,
    status: renderModel.approvalRequired ? "awaiting-approval" : "queued",
    revision: 1,
    createdAt: opts.nowIso,
    previewExpiresAt: addDays(opts.nowIso, PREVIEW_TTL_DAYS),
    deleteAfter: addDays(opts.nowIso, RETENTION_DAYS),
    consent: opts.consent ?? false,
  };
}

export interface ProcessResult {
  jobs: StudioJob[];
  duplicates: string[];
  seenIds: string[];
}

/** Idempotent: a Message-ID already in seenIds (or repeated in this batch) is skipped. */
export function processMailbox(
  messages: IncomingMessage[],
  seenIds: Set<string>,
  template: StudioTemplate,
  nowIso: string,
): ProcessResult {
  const jobs: StudioJob[] = [];
  const duplicates: string[] = [];
  const seen = new Set(seenIds);
  for (const msg of messages) {
    if (!msg.messageId || seen.has(msg.messageId)) {
      duplicates.push(msg.messageId || "(missing Message-ID)");
      continue;
    }
    seen.add(msg.messageId);
    jobs.push(messageToJob(msg, template, { nowIso }));
  }
  return { jobs, duplicates, seenIds: [...seen] };
}

export function isPreviewExpired(job: StudioJob, nowIso: string): boolean {
  return new Date(nowIso).getTime() >= new Date(job.previewExpiresAt).getTime();
}

export function isPastRetention(job: StudioJob, nowIso: string): boolean {
  return new Date(nowIso).getTime() >= new Date(job.deleteAfter).getTime();
}

/**
 * A preview token is usable only for the current revision of a job that has
 * not been revoked, rejected or otherwise closed. Regenerating a job clears
 * the revocation flag and increments the revision, so old tokens stay dead
 * while newly issued tokens become valid again.
 */
export function isPreviewTokenStale(
  job: Pick<StudioJob, "revision" | "previewRevokedAt" | "status">,
  verified: { revision?: number },
): boolean {
  if (job.previewRevokedAt) return true;
  if (job.status === "rejected") return true;
  return verified.revision !== job.revision;
}

// --- Workflow transitions (pure; persistence/sending live in adapters) -----

export type JobAction =
  | "approve"
  | "reject"
  | "regenerate"
  | "deliver"
  | "retry-email"
  | "revoke-preview"
  | "customer-approve"
  | "customer-revision";

export const MAX_OUTBOX_ATTEMPTS = 5;

export interface TransitionResult {
  job: StudioJob;
  applied: boolean;
  outbox?: OutboxEntry;
  error?: string;
}

export function applyTransition(
  job: StudioJob,
  action: JobAction,
  opts: { nowIso: string; actor: "admin" | "customer"; note?: string; previewLink?: string; mailMode?: "sandbox" | "resend" | "none"; subject?: string; body?: string },
): TransitionResult {
  const from = job.status;
  const audit: AuditEntry[] = [...(job.audit ?? [])];
  const push = (to: JobStatus, revision = job.revision) => {
    audit.push({ at: opts.nowIso, actor: opts.actor, action, from, to, revision, note: opts.note });
  };
  const done = (patch: Partial<StudioJob>, applied = true, outbox?: OutboxEntry): TransitionResult => ({
    job: { ...job, ...patch, audit },
    applied,
    outbox,
  });
  const invalid = (msg: string): TransitionResult => ({ job, applied: false, error: msg });

  switch (action) {
    case "approve": {
      if (from === "preview-ready" || from === "delivered") return done({}, false);
      if (from === "awaiting-approval" || from === "queued") { push("preview-ready"); return done({ status: "preview-ready" }); }
      return invalid(`Cannot approve a job in status ${from}.`);
    }
    case "reject": {
      if (from === "rejected") return done({}, false);
      if (from === "approved") return invalid("An approved job cannot be rejected; create a new revision instead.");
      push("rejected"); return done({ status: "rejected" });
    }
    case "regenerate": {
      if (from === "rejected" || from === "approved") return invalid(`Cannot regenerate a job in status ${from}.`);
      const revision = job.revision + 1;
      push("preview-ready", revision);
      // A new revision is a deliberate re-issue: clear an earlier revocation so
      // the freshly generated link is usable, while the revision bump keeps
      // every older token invalid.
      return done({
        status: "preview-ready",
        revision,
        previewRevokedAt: undefined,
        previewExpiresAt: addDays(opts.nowIso, PREVIEW_TTL_DAYS),
      });
    }
    case "deliver": {
      if (from === "delivered") return done({}, false, job.outbox ?? undefined);
      if (from !== "preview-ready") return invalid(`Cannot deliver a job in status ${from}; approve or regenerate first.`);
      const mode = opts.mailMode ?? "sandbox";
      const outbox: OutboxEntry = {
        id: `${job.id}-r${job.revision}`,
        to: job.submitterEmail,
        subject: opts.subject ?? `Your SourceRating Studio preview — ${job.renderModel.companyName}`,
        body: opts.body ?? `Hello,\n\nYour private website preview (revision ${job.revision}) is ready:\n${opts.previewLink ?? ""}\n\nThis link is private and expires on ${job.previewExpiresAt}. Please reply to this email to request changes or approve the design.\n\n— SourceRating Studio`,
        link: opts.previewLink ?? "",
        status: mode === "sandbox" ? "captured" : "queued",
        attempts: mode === "sandbox" ? 1 : 0,
        createdAt: opts.nowIso,
        updatedAt: opts.nowIso,
      };
      push("delivered");
      return done({ status: "delivered", outbox }, true, outbox);
    }
    case "revoke-preview": {
      if (job.previewRevokedAt) return done({}, false);
      push(from);
      return done({ previewRevokedAt: opts.nowIso });
    }
    case "retry-email": {
      const ob = job.outbox;
      if (!ob) return invalid("No delivery email exists for this job yet.");
      if (ob.attempts >= MAX_OUTBOX_ATTEMPTS) return invalid("Delivery attempts exhausted; create a new revision to deliver again.");
      if (ob.status === "captured" || ob.status === "sent") return done({}, false, ob);
      // Re-queue only. The attempt counter increments exactly once, inside the
      // delivery path, so a retry cannot consume two attempts.
      const updated: OutboxEntry = { ...ob, status: "queued", updatedAt: opts.nowIso, error: undefined, nextAttemptAt: undefined };
      push(from);
      return done({ outbox: updated }, true, updated);
    }
    case "customer-approve": {
      if (from === "approved") return done({}, false);
      if (from === "delivered" || from === "preview-ready") { push("approved"); return done({ status: "approved" }); }
      return invalid(`Cannot approve a preview in status ${from}.`);
    }
    case "customer-revision": {
      if (from === "changes-requested") return done({}, false);
      if (from === "delivered" || from === "preview-ready" || from === "approved") {
        push("changes-requested");
        return done({ status: "changes-requested", customerNote: opts.note });
      }
      return invalid(`Cannot request a revision in status ${from}.`);
    }
    default:
      return invalid(`Unknown action.`);
  }
}
