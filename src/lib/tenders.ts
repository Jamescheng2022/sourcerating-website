export const TENDER_STATUSES = ["open", "closed", "archived"] as const;
export type TenderStatus = (typeof TENDER_STATUSES)[number];

export interface TenderMeta {
  tender_id: string;
  source: string;
  title: string;
  buyer: string;
  country: string;
  category: string;
  publish_date: string;
  deadline: string;
  status: TenderStatus;
  source_url: string;
  dedup_hash: string;
}

const TENDER_ID = /^[A-Z0-9][A-Z0-9_-]{3,63}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const SOURCE_URL = /^https:\/\/[^\s]+$/;
const SHA256 = /^[a-f0-9]{64}$/i;

function requiredText(value: unknown, field: string, max: number): string {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${field} is required`);
  const text = value.trim();
  if (text.length > max) throw new Error(`${field} is too long`);
  return text;
}

function isoDate(value: unknown, field: string): string {
  if (typeof value !== "string" || !ISO_DATE.test(value)) throw new Error(`${field} must be YYYY-MM-DD`);
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`${field} is not a real calendar date`);
  }
  return value;
}

export function tenderDedupPreimage(tender: Pick<TenderMeta, "tender_id" | "source_url" | "buyer" | "deadline">): string {
  return [tender.tender_id, tender.source_url, tender.buyer, tender.deadline].join("\n");
}

export function validateTenderMeta(value: unknown): TenderMeta {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("tender metadata must be an object");
  const raw = value as Record<string, unknown>;
  const tender_id = requiredText(raw.tender_id, "tender_id", 64);
  if (!TENDER_ID.test(tender_id)) throw new Error("tender_id must use uppercase letters, digits, underscores or hyphens");
  const source = requiredText(raw.source, "source", 120);
  const title = requiredText(raw.title, "title", 200);
  const buyer = requiredText(raw.buyer, "buyer", 160);
  const country = requiredText(raw.country, "country", 80);
  const category = requiredText(raw.category, "category", 120);
  const publish_date = isoDate(raw.publish_date, "publish_date");
  const deadline = isoDate(raw.deadline, "deadline");
  if (deadline < publish_date) throw new Error("deadline must not precede publish_date");
  if (!TENDER_STATUSES.includes(raw.status as TenderStatus)) throw new Error("status must be open, closed or archived");
  const status = raw.status as TenderStatus;
  const source_url = requiredText(raw.source_url, "source_url", 500);
  if (!SOURCE_URL.test(source_url)) throw new Error("source_url must be an https URL");
  const dedup_hash = requiredText(raw.dedup_hash, "dedup_hash", 64);
  if (!SHA256.test(dedup_hash)) throw new Error("dedup_hash must be a SHA-256 hex digest");
  return {
    tender_id,
    source,
    title,
    buyer,
    country,
    category,
    publish_date,
    deadline,
    status,
    source_url,
    dedup_hash: dedup_hash.toLowerCase(),
  };
}

export function tenderStatusRank(status?: TenderStatus): number {
  if (status === "open") return 0;
  if (status === "closed") return 1;
  if (status === "archived") return 2;
  return 3;
}

export function effectiveTenderStatus(tender: Pick<TenderMeta, "status" | "deadline">, now: Date): TenderStatus {
  return tender.status === "open" && tender.deadline < now.toISOString().slice(0, 10)
    ? "closed"
    : tender.status;
}

export function tenderStatusLabel(status: TenderStatus): string {
  return `${status[0].toUpperCase()}${status.slice(1)}`;
}

export function tenderSourceShortLabel(tender: Pick<TenderMeta, "source" | "tender_id">): string {
  const source = tender.source.trim();
  const id = tender.tender_id.trim().toUpperCase();
  if (id.startsWith("TED-") || /\bTED\b|TED EUROPA/i.test(source)) return "TED-EU";
  if (id.startsWith("UNGM-") || /\bUNGM\b/i.test(source)) return "UNGM";
  if (id.startsWith("WORLDBANK-") || /WORLD BANK/i.test(source)) return "World Bank";
  if (/local static sample/i.test(source)) return "Local sample";
  return source;
}

export function tenderSourceKey(tender: Pick<TenderMeta, "source" | "tender_id">): string {
  const label = tenderSourceShortLabel(tender);
  if (label === "TED-EU") return "ted-eu";
  if (label === "UNGM") return "ungm";
  if (label === "World Bank") return "world-bank";
  if (label === "Local sample") return "sample";
  return "other";
}

export function isExternalTenderSource(sourceUrl: string, canonicalUrl?: string): boolean {
  if (!/^https:\/\//i.test(sourceUrl)) return false;
  try {
    const parsed = new URL(sourceUrl);
    if (canonicalUrl) {
      try {
        if (parsed.href === new URL(canonicalUrl).href) return false;
      } catch {
        if (sourceUrl === canonicalUrl) return false;
      }
    }
    if ((parsed.hostname === "www.sourcerating.com" || parsed.hostname === "sourcerating.com") && parsed.pathname.startsWith("/blog/")) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function tenderDaysRemaining(deadline: string, now: Date): number {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const [year, month, day] = deadline.split("-").map(Number);
  const due = Date.UTC(year, month - 1, day);
  return Math.round((due - today) / 86_400_000);
}

export function tenderDeadlineLabel(tender: Pick<TenderMeta, "status" | "deadline">, now: Date): string {
  const status = effectiveTenderStatus(tender, now);
  const days = tenderDaysRemaining(tender.deadline, now);
  if (days < 0) return `Deadline passed (${Math.abs(days)}d ago)`;
  if (status !== "open") return tenderStatusLabel(status);
  if (days === 0) return "Closes today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

export const TENDER_ICON_KEYS = [
  "fire-rescue",
  "medical-lab",
  "water-flood",
  "power-grid",
  "electrical-install",
  "port-logistics",
  "structural-steel",
  "materials-road",
  "inspection-audit",
  "architecture-design",
  "education-facility",
  "bridge-civil",
  "building-construction",
  "equipment-vehicles",
  "consulting-procurement",
] as const;

export type TenderIconKey = (typeof TENDER_ICON_KEYS)[number];

export type TenderIconTone =
  | "safety"
  | "medical"
  | "water"
  | "energy"
  | "port"
  | "materials"
  | "civil"
  | "advisory";

export interface TenderIconMeta {
  key: TenderIconKey;
  tone: TenderIconTone;
  label: string;
}

const TENDER_ICON_RULES: Array<{ pattern: RegExp; meta: TenderIconMeta }> = [
  {
    pattern: /(firefight|fire\s+service|rescue\s+(?:and\s+)?fire|fire\s+truck|emergency\s+vehicle|ambulance)/,
    meta: { key: "fire-rescue", tone: "safety", label: "Fire & rescue equipment" },
  },
  {
    pattern: /(diagnostic|laboratory|\blab\b|medical|health|clinic|hospital|vaccine|epidemic|\btb\b|ncdc|pharma)/,
    meta: { key: "medical-lab", tone: "medical", label: "Medical & laboratory" },
  },
  {
    pattern: /(flood|\bdam\b|water|wastewater|sewage|pump|hydraulic|drainage|irrigation|desalination|environmental|sanitation)/,
    meta: { key: "water-flood", tone: "water", label: "Water & environmental" },
  },
  {
    pattern: /(power\s+infra|electricity|distribution\s+network|transmission|substation|transformer|\bgrid\b|solar|wind\s+power|renewable|generator|energy\s*&\s*power)/,
    meta: { key: "power-grid", tone: "energy", label: "Power & energy infrastructure" },
  },
  {
    pattern: /(electrical|wiring|lighting|switchgear|cabling|\bplc\b)/,
    meta: { key: "electrical-install", tone: "energy", label: "Electrical systems" },
  },
  {
    pattern: /(\bport\b|crane|cargo|terminal|marine|maritime|harbou?r|freight|logistics|container|vessel)/,
    meta: { key: "port-logistics", tone: "port", label: "Port & logistics equipment" },
  },
  {
    pattern: /(structural\s+steel|\bsteel\b|rebar|galvaniz|fabrication|welding|metalwork)/,
    meta: { key: "structural-steel", tone: "materials", label: "Structural steel & metalwork" },
  },
  {
    pattern: /(bitumin|asphalt|cement|concrete|aggregate|building\s+material|road-construction\s+material|timber|brick|\bglass\b)/,
    meta: { key: "materials-road", tone: "materials", label: "Building materials" },
  },
  {
    pattern: /(inspection|\baudit\b|pre-shipment|quality\s+control|testing|calibration|verification|certification)/,
    meta: { key: "inspection-audit", tone: "advisory", label: "Inspection & audit" },
  },
  {
    pattern: /(architect|blueprint|\bcad\b|drawing|masterplan|design\s+and\s+technical|feasibility)/,
    meta: { key: "architecture-design", tone: "civil", label: "Architectural & design" },
  },
  {
    pattern: /(school|university|campus|classroom|education(?:al)?\s+facilit)/,
    meta: { key: "education-facility", tone: "civil", label: "Education facilities" },
  },
  {
    pattern: /(bridge|highway|\broad\b|\brail\b|tunnel|civil\s+works|airport|infrastructure)/,
    meta: { key: "bridge-civil", tone: "civil", label: "Civil & infrastructure" },
  },
  {
    pattern: /(construction|building|rehab|renovat|office|hall|facility|housing|warehouse|learning\s+space)/,
    meta: { key: "building-construction", tone: "civil", label: "Building construction" },
  },
  {
    pattern: /(vehicle|truck|fleet|machinery|excavator|forklift|heavy\s+equipment)/,
    meta: { key: "equipment-vehicles", tone: "safety", label: "Equipment & vehicles" },
  },
];

const DEFAULT_TENDER_ICON: TenderIconMeta = {
  key: "consulting-procurement",
  tone: "advisory",
  label: "Procurement & advisory",
};

export function resolveTenderIcon(tender: Pick<TenderMeta, "category" | "title">): TenderIconMeta {
  const hay = `${tender.category} ${tender.title}`.toLowerCase();
  for (const rule of TENDER_ICON_RULES) {
    if (rule.pattern.test(hay)) return rule.meta;
  }
  return DEFAULT_TENDER_ICON;
}
