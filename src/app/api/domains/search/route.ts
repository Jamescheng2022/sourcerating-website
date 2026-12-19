import { onRequestGet } from "../../../../../functions/api/domains/search.ts";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const READ_ONLY_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
};

function methodNotAllowed(): Response {
  return new Response(JSON.stringify({ error: "Use GET." }), {
    status: 405,
    headers: { ...READ_ONLY_HEADERS, Allow: "GET" },
  });
}

export function GET(request: Request): Promise<Response> {
  return onRequestGet({
    request,
    env: {
      CF_ACCOUNT_ID: process.env.CF_ACCOUNT_ID,
      CF_REGISTRAR_READ_TOKEN: process.env.CF_REGISTRAR_READ_TOKEN,
    },
  });
}

export function OPTIONS() {
  return methodNotAllowed();
}

export function POST() {
  return methodNotAllowed();
}

export function PUT() {
  return methodNotAllowed();
}

export function PATCH() {
  return methodNotAllowed();
}

export function DELETE() {
  return methodNotAllowed();
}
