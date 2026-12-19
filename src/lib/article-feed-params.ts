import { filterTopics } from "@/lib/topics";

export type QueryValue = string | string[] | undefined;
export type FeedSearchParams = { q?: QueryValue; topic?: QueryValue; page?: QueryValue };
export type FeedBasePath = "/" | "/blog";

// Match URLSearchParams.get: the first value wins, including an empty first value.
const first = (value: QueryValue) => (Array.isArray(value) ? value[0] : value) ?? "";

export function normalizeArticleFeedParams(params: FeedSearchParams) {
  const topic = first(params.topic);
  return {
    topic: filterTopics.includes(topic) ? topic : "All",
    query: first(params.q).trim(),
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

export function feedHref({ topic = "All", query = "", page = 1 }: { topic?: string; query?: string; page?: number }, basePath: FeedBasePath = "/blog"): string {
  const search = [
    query && `q=${encodeURIComponent(query)}`,
    topic !== "All" && `topic=${encodeURIComponent(topic)}`,
    page > 1 && `page=${page}`,
  ].filter(Boolean).join("&");
  return search ? `${basePath}?${search}` : basePath;
}
