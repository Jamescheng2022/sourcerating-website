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
  let failures = 0;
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
      // Claim before sending. A transport timeout requires reconciliation, never automatic replay.
      const claim = await db.prepare(
        "INSERT INTO settings(key,value) SELECT 'tender-week:' || rowid, ?1 FROM subscribers " +
        "WHERE email=?2 AND status='active' AND source_path=?3 AND unsubscribe_token=?4 " +
        "ON CONFLICT(key) DO UPDATE SET value=excluded.value WHERE settings.value < excluded.value RETURNING key"
      ).bind(week, row.email, row.source_path, row.unsubscribe_token).first();
      if (!claim) continue;
      const url = "https://www.sourcerating.com/api/unsubscribe?token=" + row.unsubscribe_token;
      try {
        await env.EMAIL.send({
          from: env.MAIL_FROM, to: row.email, subject: message.subject,
          text: message.text + "\n\nUnsubscribe: " + url,
          headers: { "List-Unsubscribe": "<" + url + ">", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
        });
      } catch {
        failures++;
      }
    }
    if (results.length < 50) break;
  }
  if (failures) throw new Error("Digest attempts requiring delivery review: " + failures);
}
