import type { InquiryDeliveryEnv, InquiryKind } from "./inquiry-store.ts";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export interface LeadDeliveryResult {
  sent: boolean;
  provider: "resend" | "cloudflare" | "none";
  error?: string;
}

export interface LeadMailInput {
  kind: InquiryKind;
  subject: string;
  text: string;
  resendFrom: string;
  replyTo?: string;
}

function cleanSubject(value: string): string {
  return value.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 180) || "New Source Rating form submission";
}

export async function deliverLead(
  env: InquiryDeliveryEnv,
  input: LeadMailInput,
): Promise<LeadDeliveryResult> {
  const subject = cleanSubject(input.subject);
  const text = input.text.slice(0, 30_000);
  if (!text.trim()) return { sent: false, provider: "none", error: "empty_body" };

  if (env.RESEND_API_KEY) {
    try {
      const response = await fetch(RESEND_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: input.resendFrom,
          to: [env.CONTACT_TO || "contact@sourcerating.com"],
          ...(input.replyTo ? { reply_to: input.replyTo } : {}),
          subject,
          text,
        }),
      });
      if (response.ok) return { sent: true, provider: "resend" };
      console.error(`mail-delivery: resend failed (status ${response.status})`);
    } catch (error) {
      console.error(`mail-delivery: resend error (${(error as { name?: string })?.name ?? "error"})`);
    }
  }

  if (env.MAILER?.leadReport) {
    try {
      const sent = await env.MAILER.leadReport({
        kind: input.kind,
        subject,
        text,
        ...(input.replyTo ? { replyTo: input.replyTo } : {}),
      });
      if (sent === true) return { sent: true, provider: "cloudflare" };
      console.error("mail-delivery: cloudflare relay did not send");
      return { sent: false, provider: "cloudflare", error: "relay_failed" };
    } catch (error) {
      console.error(`mail-delivery: cloudflare relay failed (${(error as { code?: string })?.code ?? "error"})`);
      return { sent: false, provider: "cloudflare", error: "relay_failed" };
    }
  }

  return { sent: false, provider: "none", error: "not_configured" };
}
