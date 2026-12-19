import {
  guardPublicFormRequest,
  isSpamTrapFilled,
  isValidEmail,
  readJsonBody,
} from "./form-guard-core.ts";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export interface ContactEnv {
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
}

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

  const apiKey = env.RESEND_API_KEY;
  const to = env.CONTACT_TO || "contact@sourcerating.com";
  if (!apiKey) {
    console.error(JSON.stringify({
      level: "error",
      event: "lead_delivery_unavailable",
      route: "/api/contact",
      requestId,
      reason: "email_not_configured",
    }));
    return Response.json({ error: "Email service is not configured." }, { status: 503 });
  }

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

  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Source Rating Website <contact@sourcerating.com>",
      to: [to],
      reply_to: email,
      subject: `New inquiry from ${name}`,
      text,
    }),
  });

  if (!response.ok) {
    console.error(JSON.stringify({
      level: "error",
      event: "lead_delivery_failed",
      route: "/api/contact",
      requestId,
      providerStatus: response.status,
      durationMs: Date.now() - startedAt,
    }));
    return Response.json({ error: "Unable to send message right now." }, { status: 502 });
  }

  console.log(JSON.stringify({
    level: "info",
    event: "lead_delivery_succeeded",
    route: "/api/contact",
    requestId,
    durationMs: Date.now() - startedAt,
  }));

  return Response.json({ ok: true });
}
