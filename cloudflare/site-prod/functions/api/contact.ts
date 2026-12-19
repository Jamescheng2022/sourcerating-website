import { handleContact, type ContactEnv } from "../../../../src/lib/contact-handler.ts";

const STOP_HEADERS = {
  Allow: "POST",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
};

export const onRequest = ({
  request,
  env,
}: {
  request: Request;
  env: ContactEnv;
}): Promise<Response> => {
  if (request.method !== "POST") {
    return Promise.resolve(Response.json({ error: "Use POST." }, { status: 405, headers: STOP_HEADERS }));
  }
  return handleContact(request, env);
};
