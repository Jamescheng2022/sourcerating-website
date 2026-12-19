import {
  guardPublicFormRequest,
  isSpamTrapFilled,
  isValidEmail,
  readJsonBody,
} from "./form-guard-core.ts";
import { saveInquiry, updateInquiryMailStatus, type InquiryDeliveryEnv } from "./inquiry-store.ts";
import { deliverLead } from "./mail-delivery.ts";

export type ContactEnv = InquiryDeliveryEnv;

function clean(value: unknown) {
  return typeof value === "string" ? value.trim().slice(0, 4000) : "";
}

export async function handleContact(request: Request, env: ContactEnv): Promise<Response> {
  const startedAt = Date.now();
  const requestId = request.headers.get("x-vercel-id") || request.headers.get("cf-ray") || undefined;
  const guardFailure = guardPublicFormRequest(request, "contact");

  if (guardFailure) {
    console.warn(JSON.stringify({
      level: "warn",
      event: "form_request_rejected",
      route: "/api/contact",
      requestId,
      reason: guardFailure.reason,
    }));
    return Response.json({ error: guardFailure.error }, { status: guardFailure.status });
  }

  const parsed = await readJsonBody(request);
  if (parsed.tooLarge) return Response.json({ error: "The submitted form is too large." }, { status: 413 });
  const body = parsed.body as Record<string, unknown> | null;
  if (isSpamTrapFilled(body)) {
    console.warn(JSON.stringify({
      level: "warn",
      event: "form_request_rejected",
      route: "/api/contact",
      requestId,
      reason: "spam_trap",
    }));
    return Response.json({ ok: true });
  }

  const name = clean(body?.name);
  const email = clean(body?.email);
  const company = clean(body?.company);
  const targetCountry = clean(body?.targetCountry);
  const projectType = clean(body?.projectType);
  const materialCategory = clean(body?.materialCategory);
  const supplier = clean(body?.supplier);
  const orderStage = clean(body?.orderStage);
  const drawingStatus = clean(body?.drawingStatus);
  const message = clean(body?.message);

  if (!name || !isValidEmail(email) || !message) {
    console.warn(JSON.stringify({
      level: "warn",
      event: "form_validation_failed",
      route: "/api/contact",
      requestId,
    }));
    return Response.json({ error: "Name, email, and message are required." }, { status: 400 });
  }

  const subject = `New inquiry from ${name}`;
  const text = [
    "New Source Rating inquiry",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Company / Country: ${company || "Not provided"}`,
    `Target country / project location: ${targetCountry || "Not provided"}`,
    `Project type: ${projectType || "Not selected"}`,
    `Material / component category: ${materialCategory || "Not selected"}`,
    `Supplier name / link: ${supplier || "Not provided"}`,
    `Order stage: ${orderStage || "Not selected"}`,
    `Drawings/specifications: ${drawingStatus || "Not selected"}`,
    "",
    "Message:",
    message,
  ].join("\n");

  let inquiryId = "";
  if (env.SUBSCRIBERS_DB) {
    const saved = await saveInquiry(env.SUBSCRIBERS_DB, {
      kind: "contact",
      name,
      email,
      company,
      subject,
      message,
      payload: { name, email, company, targetCountry, projectType, materialCategory, supplier, orderStage, drawingStatus, message },
      sourcePath: "/contact",
    });
    if (!saved.ok) {
      console.error(JSON.stringify({
        level: "error",
        event: "lead_storage_failed",
        route: "/api/contact",
        requestId,
      }));
      return Response.json({ error: "Could not save your request. Please try again shortly." }, { status: 503 });
    }
    inquiryId = saved.id;
  }

  const delivery = await deliverLead(env, {
    kind: "contact",
    subject,
    text,
    resendFrom: "Source Rating Website <contact@sourcerating.com>",
    replyTo: email,
  });
  if (inquiryId) {
    await updateInquiryMailStatus(
      env.SUBSCRIBERS_DB!,
      inquiryId,
      delivery.sent ? "sent" : delivery.provider === "none" ? "pending" : "failed",
      delivery.provider,
      delivery.error || "",
    );
  }

  if (!delivery.sent && !inquiryId) {
    console.error(JSON.stringify({
      level: "error",
      event: "lead_delivery_unavailable",
      route: "/api/contact",
      requestId,
      reason: delivery.error || "email_not_configured",
    }));
    return Response.json({ error: "Email service is not configured." }, { status: 503 });
  }

  console.log(JSON.stringify({
    level: "info",
    event: "lead_processed",
    route: "/api/contact",
    requestId,
    stored: Boolean(inquiryId),
    emailSent: delivery.sent,
    provider: delivery.provider,
    durationMs: Date.now() - startedAt,
  }));

  return Response.json({ ok: true });
}
