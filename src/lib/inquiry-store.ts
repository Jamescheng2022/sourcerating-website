// D1-backed inquiry store for Cloudflare production. The subscribers tables are
// untouched; this is an additive inbox table for contact, risk-screen and
// Studio enquiries so no lead is lost when mail delivery is delayed.

export interface D1RunResult {
  meta?: { changes?: number };
}

export interface D1StatementLike {
  bind(...values: unknown[]): D1StatementLike;
  run(): Promise<D1RunResult>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1StatementLike;
}

export interface MailRelayBinding {
  leadReport?(input: { kind: string; subject: string; text: string; replyTo?: string }): Promise<boolean>;
}

export interface InquiryDeliveryEnv {
  SUBSCRIBERS_DB?: D1DatabaseLike;
  MAILER?: MailRelayBinding;
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
}

export type InquiryKind = "contact" | "risk-screen" | "studio-enquiry";

export interface InquiryInput {
  kind: InquiryKind;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  subject: string;
  message: string;
  payload: unknown;
  sourcePath?: string;
}

interface StoredInquiryPatch {
  subject?: string;
  message?: string;
  payload?: unknown;
  emailStatus?: "pending" | "sent" | "failed";
  emailProvider?: string;
  emailError?: string;
}

function newInquiryId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return `inq-${crypto.randomUUID()}`;
  } catch {
    // fall through to the timestamp identifier
  }
  return `inq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function saveInquiry(
  db: D1DatabaseLike,
  input: InquiryInput,
): Promise<{ ok: true; id: string } | { ok: false }> {
  const id = newInquiryId();
  const now = new Date().toISOString();
  const payload = JSON.stringify(input.payload ?? {}).slice(0, 60_000);
  try {
    await db
      .prepare(
        "INSERT INTO inquiries " +
          "(id, kind, created_at, name, email, company, phone, subject, message, payload_json, source_path, status, email_status, email_provider, email_error) " +
          "VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 'new', 'pending', '', '')",
      )
      .bind(
        id,
        input.kind,
        now,
        cleanText(input.name, 200),
        cleanText(input.email, 254),
        cleanText(input.company, 200),
        cleanText(input.phone, 80),
        cleanText(input.subject, 300),
        cleanText(input.message, 12_000),
        payload,
        cleanText(input.sourcePath || "/", 200),
      )
      .run();
    return { ok: true, id };
  } catch (error) {
    console.error(`inquiry-store: insert failed (${(error as { name?: string })?.name ?? "error"})`);
    return { ok: false };
  }
}

function applyPatchFields(patch: StoredInquiryPatch): [string, unknown][] {
  const fields: [string, unknown][] = [];
  if (patch.subject !== undefined) fields.push(["subject", cleanText(patch.subject, 300)]);
  if (patch.message !== undefined) fields.push(["message", cleanText(patch.message, 12_000)]);
  if (patch.payload !== undefined) fields.push(["payload_json", JSON.stringify(patch.payload ?? {}).slice(0, 60_000)]);
  if (patch.emailStatus !== undefined) fields.push(["email_status", patch.emailStatus]);
  if (patch.emailProvider !== undefined) fields.push(["email_provider", cleanText(patch.emailProvider, 40)]);
  if (patch.emailError !== undefined) fields.push(["email_error", cleanText(patch.emailError, 300)]);
  return fields;
}

export async function updateInquiry(
  db: D1DatabaseLike,
  id: string,
  patch: StoredInquiryPatch,
): Promise<void> {
  const fields = applyPatchFields(patch);
  if (!fields.length) return;
  const assignments = fields.map(([column], index) => `${column} = ?${index + 1}`).join(", ");
  const sql = `UPDATE inquiries SET ${assignments} WHERE id = ?${fields.length + 1}`;
  try {
    await db.prepare(sql).bind(...fields.map(([, value]) => value), id).run();
  } catch (error) {
    console.error(`inquiry-store: update failed (${(error as { name?: string })?.name ?? "error"})`);
  }
}

export async function updateInquiryMailStatus(
  db: D1DatabaseLike,
  id: string,
  status: "pending" | "sent" | "failed",
  provider: string,
  error = "",
): Promise<void> {
  await updateInquiry(db, id, {
    emailStatus: status,
    emailProvider: provider,
    emailError: error,
  });
}
