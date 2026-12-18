// Standard, read-only contracts for the two "living website" parts every Studio sample page carries:
//
//   1. an Updates section (renamed News when a company prefers that word), and
//   2. an AI assistant button in the bottom-end corner.
//
// The sample pages use the defaults below: static example data, no network request and no external
// script. A real customer site fills in the same objects (one line of configuration each) to switch
// to a public read-only source for the updates, or to a live assistant with a hand-over to the team.
// Nothing here talks to a server: it only describes what a site is configured to do, so it can be
// imported by the page, by the build and by `node --test` alike.

// ---- Updates ----------------------------------------------------------------

export type UpdatesMode = "static" | "remote";
export type UpdatesHeadingVariant = "updates" | "news";

export interface SiteUpdatesConfig {
  // static: the items are part of the page (the sample pages, and any site that publishes by hand).
  // remote: the items come from a public, read-only source at `endpointUrl`, fetched while the site
  // is built, so the pages are plain HTML that search engines can index.
  mode: UpdatesMode;
  // Short, lower-case id of the company the updates belong to.
  companySlug: string;
  // Public read-only address of the company's updates. Only used in remote mode; null for static.
  endpointUrl: string | null;
  // The section title: "Updates" (default) or "News", in the visitor's language.
  headingVariant: UpdatesHeadingVariant;
}

export type UpdateKind = "ship" | "project" | "cert" | "expo";
export const UPDATE_KINDS: readonly UpdateKind[] = ["ship", "project", "cert", "expo"];

export interface SiteUpdateItem {
  id: string;
  kind: UpdateKind;
  // ISO date, rendered as-is in the sample (yyyy-mm-dd).
  date: string;
  title: string;
  summary: string;
  // Optional photo of the update. Sample pages reuse the template's own photography.
  image?: string;
}

export interface SiteUpdatesSection {
  config: SiteUpdatesConfig;
  heading: string;
  items: SiteUpdateItem[];
}

export const DEFAULT_SITE_UPDATES_CONFIG: Omit<SiteUpdatesConfig, "companySlug"> = {
  mode: "static",
  endpointUrl: null,
  headingVariant: "updates",
};

export function resolveUpdatesConfig(companySlug: string, patch: Partial<SiteUpdatesConfig> = {}): SiteUpdatesConfig {
  const merged: SiteUpdatesConfig = { ...DEFAULT_SITE_UPDATES_CONFIG, companySlug, ...patch };
  // A static section never reads an address, and a remote one needs a secure public address.
  if (merged.mode === "static") return { ...merged, endpointUrl: null };
  return { ...merged, mode: isHttpsUrl(merged.endpointUrl) ? "remote" : "static", endpointUrl: isHttpsUrl(merged.endpointUrl) ? merged.endpointUrl : null };
}

/** The address the build reads the updates from, or null when the section is static (no request at all). */
export function updatesSourceUrl(config: SiteUpdatesConfig): string | null {
  return config.mode === "remote" && isHttpsUrl(config.endpointUrl) ? config.endpointUrl : null;
}

// ---- AI assistant -------------------------------------------------------------

export type AssistantMode = "preview" | "live";
export type AssistantPosition = "bottom-end" | "bottom-start";

export interface SiteAssistantConfig {
  enabled: boolean;
  // preview: a local, scripted demonstration (the sample pages). live: the company's own assistant.
  mode: AssistantMode;
  // Identifies the company's assistant once it is live. Empty in preview.
  siteKey: string;
  // The script that shows the live assistant, and the address that passes a conversation to the team.
  // Both are null in preview, so a sample page never loads or contacts anything outside itself.
  widgetUrl: string | null;
  handoffUrl: string | null;
  position: AssistantPosition;
}

export const DEFAULT_SITE_ASSISTANT_CONFIG: SiteAssistantConfig = {
  enabled: true,
  mode: "preview",
  siteKey: "",
  widgetUrl: null,
  handoffUrl: null,
  position: "bottom-end",
};

export function resolveAssistantConfig(patch: Partial<SiteAssistantConfig> = {}): SiteAssistantConfig {
  const merged: SiteAssistantConfig = { ...DEFAULT_SITE_ASSISTANT_CONFIG, ...patch };
  if (merged.mode === "preview") return { ...merged, siteKey: "", widgetUrl: null, handoffUrl: null };
  // Live needs a key and a secure script address; anything less falls back to the harmless preview.
  if (!merged.siteKey.trim() || !isHttpsUrl(merged.widgetUrl)) return { ...DEFAULT_SITE_ASSISTANT_CONFIG, enabled: merged.enabled, position: merged.position };
  return { ...merged, handoffUrl: isHttpsUrl(merged.handoffUrl) ? merged.handoffUrl : null };
}

/** The one external script a page may load for the assistant, or null (always null in preview). */
export function assistantScriptUrl(config: SiteAssistantConfig): string | null {
  const safe = resolveAssistantConfig(config);
  return safe.enabled && safe.mode === "live" ? safe.widgetUrl : null;
}

// ---- Shared ---------------------------------------------------------------------

export function isHttpsUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
