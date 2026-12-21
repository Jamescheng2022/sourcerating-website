"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { feedHref, type FeedBasePath, type TenderStatusFilter } from "@/lib/article-feed-params";
import { TENDER_STATUSES, tenderStatusLabel } from "@/lib/tenders";
import {
  normalizeSavedTenderViews,
  removeSavedTenderView,
  savedTenderViewName,
  TENDER_VIEWS_STORAGE_KEY,
  upsertSavedTenderView,
  type SavedTenderView,
} from "@/lib/tender-views";
import { TENDERS_TOPIC } from "@/lib/topics";

let clientViewsRaw: string | null = null;
let clientViewsRead = false;
const clientViewListeners = new Set<() => void>();

function readClientViewsRaw(): string {
  if (typeof window === "undefined") return "";
  if (!clientViewsRead) {
    try {
      clientViewsRaw = window.localStorage.getItem(TENDER_VIEWS_STORAGE_KEY);
    } catch {
      clientViewsRaw = "";
    }
    clientViewsRead = true;
  }
  return clientViewsRaw ?? "";
}

function subscribeClientViews(callback: () => void): () => void {
  clientViewListeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== TENDER_VIEWS_STORAGE_KEY) return;
    clientViewsRaw = event.newValue ?? "";
    clientViewsRead = true;
    callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    clientViewListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function writeClientViews(views: readonly SavedTenderView[]): boolean {
  const raw = JSON.stringify(views);
  clientViewsRaw = raw;
  clientViewsRead = true;
  let stored = true;
  try {
    window.localStorage.setItem(TENDER_VIEWS_STORAGE_KEY, raw);
  } catch {
    stored = false;
  }
  for (const listener of clientViewListeners) listener();
  return stored;
}

function newViewId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function TenderFilterBar({
  countries,
  country,
  status,
  query,
  basePath,
}: {
  countries: string[];
  country: string;
  status: TenderStatusFilter;
  query: string;
  basePath: FeedBasePath;
}) {
  const storedRaw = useSyncExternalStore(subscribeClientViews, readClientViewsRaw, () => "");
  const saved = useMemo(() => {
    if (!storedRaw) return [];
    try {
      return normalizeSavedTenderViews(JSON.parse(storedRaw));
    } catch {
      return [];
    }
  }, [storedRaw]);
  const [viewName, setViewName] = useState("");
  const [message, setMessage] = useState("");

  const hrefFor = (nextCountry: string, nextStatus: TenderStatusFilter) =>
    feedHref({ topic: TENDERS_TOPIC, query, country: nextCountry, status: nextStatus }, basePath);

  const saveView = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = viewName.trim() || savedTenderViewName({ country, status, query });
    const next = upsertSavedTenderView(saved, {
      id: newViewId(),
      name,
      country,
      status,
      query,
    });
    const stored = writeClientViews(next);
    setViewName("");
    setMessage(stored ? `Saved view “${name}”.` : "Saved for this session only.");
  };

  const copyRadarLink = async () => {
    const link = new URL(hrefFor(country, status), window.location.origin).href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(link);
      } else {
        const field = document.createElement("textarea");
        field.value = link;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("copy failed");
      }
      setMessage("Radar link copied.");
    } catch {
      setMessage("Copy failed — use the address bar.");
    }
  };

  return (
    <section className="ins-tender-radar" aria-label="Public tender filters and personal saved views" data-tender-radar>
      <div className="ins-tender-filters" role="group" aria-label="Public tender filters">
        <div className="ins-tender-group" data-tender-group="country">
          <span className="ins-tender-label" id="tender-country-label">Country</span>
          <nav className="ins-tender-options" aria-labelledby="tender-country-label">
            <Link
              href={hrefFor("", status)}
              aria-current={!country ? "page" : undefined}
              data-country-option="All"
            >
              All
            </Link>
            {countries.map((option) => (
              <Link
                key={option}
                href={hrefFor(option, status)}
                aria-current={country === option ? "page" : undefined}
                data-country-option={option}
              >
                {option}
              </Link>
            ))}
          </nav>
        </div>
        <div className="ins-tender-group ins-tender-status-group" data-tender-group="status">
          <span className="ins-tender-label" id="tender-status-label">Status</span>
          <nav className="ins-tender-options" aria-labelledby="tender-status-label">
            <Link
              href={hrefFor(country, "")}
              aria-current={!status ? "page" : undefined}
              data-status-option="All"
            >
              All
            </Link>
            {TENDER_STATUSES.map((option) => (
              <Link
                key={option}
                href={hrefFor(country, option)}
                aria-current={status === option ? "page" : undefined}
                data-status-option={option}
              >
                {tenderStatusLabel(option)}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="ins-tender-radar-foot">
        <span className="ins-tender-personal-label">Your radar · this browser</span>
        <form className="ins-tender-save" onSubmit={saveView}>
          <label className="sr-only" htmlFor="tender-saved-view-name">Saved view name</label>
          <input
            id="tender-saved-view-name"
            name="viewName"
            type="text"
            value={viewName}
            onChange={(event) => setViewName(event.target.value)}
            maxLength={60}
            placeholder="Name this view"
          />
          <button type="submit" className="ins-tender-btn ins-tender-btn-primary">Save view</button>
        </form>
        <button type="button" className="ins-tender-btn" onClick={copyRadarLink}>Copy radar link</button>
        {message && <span className="ins-tender-message" role="status" aria-live="polite">{message}</span>}
        {saved.length > 0 && (
          <ul className="ins-tender-presets" aria-label="Saved tender views">
            {saved.map((view) => {
              const active = view.country.toLowerCase() === country.toLowerCase() &&
                view.status === status &&
                view.query === query;
              return (
                <li key={view.id} className="ins-tender-preset" data-active={active || undefined}>
                  <Link
                    href={feedHref({
                      topic: TENDERS_TOPIC,
                      query: view.query,
                      country: view.country,
                      status: view.status,
                    }, basePath)}
                    aria-label={`Apply saved view ${view.name}`}
                  >
                    {view.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      const stored = writeClientViews(removeSavedTenderView(saved, view.id));
                      setMessage(stored ? "Saved view removed." : "Removed for this session only.");
                    }}
                    aria-label={`Delete saved view ${view.name}`}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
