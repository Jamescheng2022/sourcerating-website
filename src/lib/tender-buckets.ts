import { effectiveTenderStatus, type TenderStatus } from "./tenders.ts";

export const TENDER_DEADLINE_WINDOWS = ["all", "30d", "60d", "90d"] as const;
export type TenderDeadlineWindow = (typeof TENDER_DEADLINE_WINDOWS)[number];
export const TENDER_DIGEST_FREQUENCY = "weekly" as const;

export interface TenderBucketPreferences {
  country: string;
  category: string;
  deadline: TenderDeadlineWindow;
  frequency: typeof TENDER_DIGEST_FREQUENCY;
}

export interface TenderBucketOptions {
  countries: string[];
  categories: string[];
}

type TenderOptionSource = {
  kind?: string;
  tender?: { country: string; category: string };
};

type TenderBucketTarget = {
  country: string;
  category: string;
  deadline: string;
  status: TenderStatus;
};

const COUNTRY = /^[\p{L}\p{N}][\p{L}\p{N} .&()_-]{0,47}$/u;
const CATEGORY = /^[\p{L}\p{N}][\p{L}\p{N} .&()_-]{0,63}$/u;

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function sortedUnique(values: readonly string[]): string[] {
  const unique = new Map<string, string>();
  for (const value of values) {
    const raw = value.replace(/\s+/g, " ").trim();
    if (raw && !unique.has(raw.toLowerCase())) unique.set(raw.toLowerCase(), raw);
  }
  return [...unique.values()].sort((a, b) => a.localeCompare(b, "en"));
}

/** The public Tenders view and subscription buckets share these exact option lists. */
export function tenderBucketOptions(posts: readonly TenderOptionSource[]): TenderBucketOptions {
  const tenders = posts.filter((post) => post.kind === "tender" && post.tender);
  return {
    countries: sortedUnique(tenders.map((post) => post.tender?.country ?? "")),
    categories: sortedUnique(tenders.map((post) => post.tender?.category ?? "")),
  };
}

/**
 * Strict server-side normalizer. Omitted optional values become the default
 * "all countries / all categories / all deadlines / weekly" bucket.
 */
export function normalizeTenderBucketPreferences(value: unknown): TenderBucketPreferences | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const country = cleanText(raw.country, 48);
  const category = cleanText(raw.category, 64);
  const deadline = raw.deadline === undefined || raw.deadline === null || raw.deadline === "" ? "all" : raw.deadline;
  const frequency = raw.frequency === undefined || raw.frequency === null || raw.frequency === "" ? "weekly" : raw.frequency;
  if (country && !COUNTRY.test(country)) return null;
  if (category && !CATEGORY.test(category)) return null;
  if (!TENDER_DEADLINE_WINDOWS.includes(deadline as TenderDeadlineWindow)) return null;
  if (frequency !== TENDER_DIGEST_FREQUENCY) return null;
  return {
    country,
    category,
    deadline: deadline as TenderDeadlineWindow,
    frequency: TENDER_DIGEST_FREQUENCY,
  };
}

function encodePathSegment(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
}

/**
 * Preferences are persisted in the existing source_path column, so this needs
 * no D1 migration. The shape is canonical and parseable by future digest jobs.
 */
export function tenderDigestSourcePath(preferences: TenderBucketPreferences): string {
  const country = preferences.country ? encodePathSegment(preferences.country) : "all";
  const category = preferences.category ? encodePathSegment(preferences.category) : "all";
  return `/tenders/radar/${preferences.frequency}/${country}/${category}/${preferences.deadline}`;
}

/**
 * Digest eligibility mirrors public Tenders rules: closed and archived notices
 * never enter a digest, regardless of how broad the selected buckets are.
 */
export function tenderMatchesBucket(
  tender: TenderBucketTarget,
  preferences: TenderBucketPreferences,
  now = new Date(),
): boolean {
  if (effectiveTenderStatus(tender, now) !== "open") return false;
  if (preferences.country && tender.country.toLowerCase() !== preferences.country.toLowerCase()) return false;
  if (preferences.category && tender.category.toLowerCase() !== preferences.category.toLowerCase()) return false;
  if (preferences.deadline === "all") return true;
  const deadline = Date.parse(`${tender.deadline}T23:59:59.999Z`);
  const days = Number(preferences.deadline.slice(0, -1));
  return Number.isFinite(deadline) && deadline >= now.getTime() && deadline - now.getTime() <= days * 86_400_000;
}
