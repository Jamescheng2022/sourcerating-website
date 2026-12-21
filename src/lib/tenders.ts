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
