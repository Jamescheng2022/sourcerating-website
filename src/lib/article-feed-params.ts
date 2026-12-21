import { TENDER_STATUSES, type TenderStatus } from "@/lib/tenders";
import { filterTopics, TENDERS_TOPIC } from "@/lib/topics";

export type QueryValue = string | string[] | undefined;
export type FeedSearchParams = {
  q?: QueryValue;
  topic?: QueryValue;
  country?: QueryValue;
  status?: QueryValue;
  page?: QueryValue;
};
export type FeedBasePath = "/" | "/blog";
export type TenderStatusFilter = TenderStatus | "";

// Match URLSearchParams.get: the first value wins, including an empty first value.
const first = (value: QueryValue) => (Array.isArray(value) ? value[0] : value) ?? "";

export function normalizeArticleFeedParams(params: FeedSearchParams): { topic: string; query: string; country: string; status: TenderStatusFilter } {
  const topic = first(params.topic);
  const tenders = topic === TENDERS_TOPIC;
  const rawCountry = tenders ? first(params.country).trim().slice(0, 80) : "";
  const country = rawCountry.toLowerCase() === "all" ? "" : rawCountry;
  const rawStatus = tenders ? first(params.status).trim().toLowerCase() : "";
  const status: TenderStatusFilter = TENDER_STATUSES.includes(rawStatus as TenderStatus) ? rawStatus as TenderStatus : "";
  return {
    topic: filterTopics.includes(topic) ? topic : "All",
    query: first(params.q).trim(),
    country,
    status,
  };
}

// Page 1 is one lead article plus a page of cards; later pages are cards only.
export const PAGE_SIZE = 9;
export const feedPageCount = (total: number) => Math.max(1, 1 + Math.ceil((total - PAGE_SIZE - 1) / PAGE_SIZE));

/** A whole page number within range; anything else is the first page. */
export function normalizeFeedPage(value: QueryValue, pages: number): number {
  const raw = first(value);
  return /^[1-9]\d{0,3}$/.test(raw) ? Math.min(Number(raw), pages) : 1;
}

export function feedPageSlice<T>(items: T[], page: number): T[] {
  if (page <= 1) return items.slice(0, PAGE_SIZE + 1);
  const start = PAGE_SIZE + 1 + (page - 2) * PAGE_SIZE;
  return items.slice(start, start + PAGE_SIZE);
}

export function feedHref({
  topic = "All",
  query = "",
  country = "",
  status = "",
  page = 1,
}: {
  topic?: string;
  query?: string;
  country?: string;
  status?: TenderStatusFilter;
  page?: number;
}, basePath: FeedBasePath = "/blog"): string {
  const tenders = topic === TENDERS_TOPIC;
  const search = [
    query && `q=${encodeURIComponent(query)}`,
    topic !== "All" && `topic=${encodeURIComponent(topic)}`,
    tenders && country && `country=${encodeURIComponent(country)}`,
    tenders && status && `status=${encodeURIComponent(status)}`,
    page > 1 && `page=${page}`,
  ].filter(Boolean).join("&");
  return search ? `${basePath}?${search}` : basePath;
}
