// SourceRating Studio - pure, deterministic core logic.
// No I/O, no network, no model calls in this module. Emails and files are
// treated strictly as untrusted data: nothing here executes, evaluates, or
// generates executable code from customer input. The renderer consumes only
// the structured, verified facts produced below.

export type StudioLanguage = "en" | "es" | "th" | "zh" | "ar";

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
    image: "/images/blog/seller-invoice-port-desktop.jpg",
    imageCredit: "AgainErick, CC BY-SA 4.0",
    accent: "#1d4ed8",
  },
  {
    slug: "construction-steel",
    industryEn: "Construction & steel",
    industryEs: "Construcción y acero",
    demoCompany: "Vertex Steel Structures (demo)",
    demoTaglineEn: "Fabricated steel, traceable from heat number to site.",
    demoTaglineEs: "Acero fabricado, trazable del número de colada a la obra.",
    demoProducts: ["Structural steel sections", "PEB frames", "Connection assemblies"],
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
    image: "/images/precast-inspection.png",
    imageCredit: "SourceRating own asset",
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

export interface AttachmentInput {
  name: string;
  sizeBytes: number;
  // Hex of the first bytes of the file (at least 12 bytes when available).
  headHex?: string;
}

export interface AttachmentDecision {
  accepted: AttachmentInput[];
  quarantined: { name: string; reason: string }[];
}

function extensionOf(name: string): string {
  const parts = name.toLowerCase().split(".");
  return parts.length > 1 ? parts[parts.length - 1] : "";
}

export function validateAttachments(inputs: AttachmentInput[]): AttachmentDecision {
  const accepted: AttachmentInput[] = [];
  const quarantined: { name: string; reason: string }[] = [];
  let total = 0;

  for (const file of inputs) {
    const ext = extensionOf(file.name);
    if (!["pdf", "png", "jpg", "jpeg", "webp", "txt"].includes(ext)) {
      quarantined.push({ name: file.name, reason: `File type .${ext || "?"} is not accepted. Send PDF or photos.` });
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
    if (ext === "webp") {
      if (head && !(head.startsWith("52494646") && head.slice(16, 24) === "57454250")) {
        quarantined.push({ name: file.name, reason: "File content does not match its extension." });
        continue;
      }
    } else if (ext !== "txt" && head) {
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

export function extractFacts(subject: string, bodyText: string): ExtractedFacts {
  const text = `${subject}\n${bodyText}`;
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
    language: detectLanguage(text),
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
  const lang: StudioLanguage = facts.language === "en" || facts.language === "es" ? facts.language : "en";
  const t = (en: string, es: string) => (lang === "es" ? es : en);

  const approvalReasons: string[] = [];
  if (facts.missingFields.length > 0) approvalReasons.push(`Missing: ${facts.missingFields.join(", ")}`);
  if (facts.sensitiveClaims.length > 0) approvalReasons.push(`Unverified claims need approval: ${facts.sensitiveClaims.join("; ")}`);
  if (facts.injectionDetected) approvalReasons.push("Instruction-like content in submission was ignored as untrusted data.");

  const sections: RenderSection[] = [
    {
      key: "products",
      title: t("Products", "Productos"),
      items: facts.products.length ? facts.products : [t("To be confirmed with the company.", "Por confirmar con la empresa.")],
    },
    {
      key: "services",
      title: t("Services", "Servicios"),
      items: facts.services.length ? facts.services : [t("To be confirmed with the company.", "Por confirmar con la empresa.")],
    },
  ];

  return {
    templateSlug: template.slug,
    companyName: facts.companyName || `${template.demoCompany} - draft`,
    tagline: template.demoTaglineEn,
    language: lang,
    sections,
    contactLine: facts.contactPhone || facts.contactEmail || t("Contact details to be confirmed.", "Datos de contacto por confirmar."),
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
  status: "queued" | "awaiting-approval" | "preview-ready";
  revision: number;
  createdAt: string;
  previewExpiresAt: string;
  deleteAfter: string;
  consent: boolean;
}

export const PREVIEW_TTL_DAYS = 14;
export const RETENTION_DAYS = 90;

export function stableJobId(messageId: string): string {
  let h = 5381;
  for (let i = 0; i < messageId.length; i++) h = ((h << 5) + h + messageId.charCodeAt(i)) >>> 0;
  return `job-${h.toString(16).padStart(8, "0")}`;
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
