import { TENDER_STATUSES, tenderStatusLabel, type TenderStatus } from "@/lib/tenders";

export const TENDER_VIEWS_STORAGE_KEY = "sr-insight-tender-views-v1";
export const MAX_SAVED_TENDER_VIEWS = 6;

export interface SavedTenderView {
  id: string;
  name: string;
  country: string;
  status: TenderStatus | "";
  query: string;
}

type SavedTenderViewInput = Omit<SavedTenderView, "name"> & { name?: string };

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function cleanStatus(value: unknown): TenderStatus | "" {
  return TENDER_STATUSES.includes(value as TenderStatus) ? value as TenderStatus : "";
}

export function savedTenderViewName(view: Pick<SavedTenderView, "country" | "status" | "query">): string {
  const parts = [
    view.country || "All countries",
    view.status ? tenderStatusLabel(view.status) : "All statuses",
    view.query ? `"${view.query}"` : "",
  ].filter(Boolean);
  return parts.join(" · ").slice(0, 60);
}

export function normalizeSavedTenderViews(value: unknown): SavedTenderView[] {
  if (!Array.isArray(value)) return [];
  const output: SavedTenderView[] = [];
  const ids = new Set<string>();
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const raw = item as Record<string, unknown>;
    const id = cleanText(raw.id, 64);
    if (!id || ids.has(id)) continue;
    const country = cleanText(raw.country, 80);
    const status = cleanStatus(raw.status);
    const query = cleanText(raw.query, 120);
    const name = cleanText(raw.name, 60) || savedTenderViewName({ country, status, query });
    ids.add(id);
    output.push({ id, name, country, status, query });
    if (output.length >= MAX_SAVED_TENDER_VIEWS) break;
  }
  return output;
}

export function upsertSavedTenderView(views: readonly SavedTenderView[], candidate: SavedTenderViewInput): SavedTenderView[] {
  const cleaned = normalizeSavedTenderViews(views);
  const next: SavedTenderView = {
    id: cleanText(candidate.id, 64),
    country: cleanText(candidate.country, 80),
    status: cleanStatus(candidate.status),
    query: cleanText(candidate.query, 120),
    name: "",
  };
  next.name = cleanText(candidate.name, 60) || savedTenderViewName(next);
  const sameView = (view: SavedTenderView) =>
    view.country.toLowerCase() === next.country.toLowerCase() &&
    view.status === next.status &&
    view.query === next.query;
  return [next, ...cleaned.filter((view) => !sameView(view) && view.id !== next.id)].slice(0, MAX_SAVED_TENDER_VIEWS);
}

export function removeSavedTenderView(views: readonly SavedTenderView[], id: string): SavedTenderView[] {
  return normalizeSavedTenderViews(views).filter((view) => view.id !== id);
}
