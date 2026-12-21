import { normalizeTenderBucketPreferences, tenderDigestSourcePath, tenderMatchesBucket } from "../../src/lib/tender-buckets.ts";
import type { TenderMeta } from "../../src/lib/tenders.ts";
import type { MailEnv } from "./messages.ts";

type Notice = { slug: string; tender?: TenderMeta };
type Recipient = { email: string; source_path: string; unsubscribe_token: string };
interface Statement {
  bind(...values: string[]): Statement;
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
}
export interface DigestEnv extends MailEnv {
  DIGEST_ENABLED?: string;
  SUBSCRIBERS_DB?: { prepare(sql: string): Statement };
}

/** Pure threshold calculation; it does not establish authoritative account usage. */
export function digestQuotaState(used: number, limit: number): "ok" | "warn" | "stop" {
  if (!Number.isSafeInteger(used) || !Number.isSafeInteger(limit) || used < 0 || limit <= 0 || used > Number.MAX_SAFE_INTEGER / 10 || limit > Number.MAX_SAFE_INTEGER / 10) return "stop";
  if (used * 10 >= limit * 9) return "stop";
  if (used * 10 >= limit * 8) return "warn";
  return "ok";
}

export function weeklyMessage(path: string, notices: Notice[], now: Date, test = false) {
  const parts = path.split("/");
  if (parts.length !== 7 || !path.startsWith("/tenders/radar/weekly/")) return null;
  const decode = (value: string) => value === "all" ? "" : decodeURIComponent(value);
  let prefs;
  try {
    prefs = normalizeTenderBucketPreferences({
      country: decode(parts[4]), category: decode(parts[5]), deadline: parts[6],
    });
  } catch {
    return null;
  }
  if (!prefs || tenderDigestSourcePath(prefs) !== path) return null;
  const items = [];
  for (const { slug, tender } of notices) {
    if (!tender || !tenderMatchesBucket(tender, prefs, now)) continue;
    if (!test && (slug.startsWith("sample-") || tender.source === "SR Insight local static sample")) continue;
    items.push([tender.title, tender.country + " · " + tender.category + " · Closes " + tender.deadline,
      "https://www.sourcerating.com/blog/" + slug].join("\n"));
  }
  if (!items.length) return null;
  const window = prefs.deadline === "all" ? "All deadlines" : "Next " + prefs.deadline.slice(0, -1) + " days";
  return {
    subject: (test ? "[TEST] " : "") + "SR Insight weekly tenders · " + now.toISOString().slice(0, 10),
    text: [
      test ? "Internal delivery test. Sample data only. No action required." : "Open tenders matching your weekly preferences",
      [prefs.country || "All countries", prefs.category || "All categories", window].join(" · "),
      ...items,
    ].join("\n\n"),
  };
}

export async function runWeeklyDigest(env: DigestEnv, notices: Notice[], now: Date) {
  if (env.DIGEST_ENABLED !== "on") return;
  const db = env.SUBSCRIBERS_DB;
  if (!db || !env.MAIL_FROM) throw new Error("Missing digest configuration");
  const monday = new Date(now);
  monday.setUTCDate(now.getUTCDate() - (now.getUTCDay() + 6) % 7);
  const week = monday.toISOString().slice(0, 10);
  let cursor = "";
  for (;;) {
    const { results } = await db.prepare(
      "SELECT email, source_path, unsubscribe_token FROM subscribers WHERE status='active' " +
      "AND source_path LIKE '/tenders/radar/weekly/%' AND email > ?1 ORDER BY email LIMIT 50"
    ).bind(cursor).all<Recipient>();
    if (!results.length) break;
    for (const row of results) {
      cursor = row.email;
      const message = weeklyMessage(row.source_path, notices, now);
      if (!message || !/^[a-f0-9]{48}$/.test(row.unsubscribe_token)) continue;
      // Immutable first snapshot for a bucket/week. Replays and concurrent runs
      // converge without overwriting a snapshot already being processed.
      await db.prepare(
        "INSERT INTO tender_digest_buckets(week,bucket_key,subject,body) VALUES(?1,?2,?3,?4) " +
        "ON CONFLICT(week,bucket_key) DO NOTHING RETURNING week"
      ).bind(week, row.source_path, message.subject, message.text).first();
    }
    if (results.length < 50) break;
  }
  // There is no authoritative, atomic all-account usage counter, including
  // other senders. Never send until that dependency and delivery claims exist.
  throw new Error("Digest delivery blocked: authoritative account quota unavailable");
}
