import { handleRiskScreen } from "../../../../src/lib/risk-screen-handler.ts";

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
  env: {
    RESEND_API_KEY?: string;
    CONTACT_TO?: string;
    DEEPSEEK_API_KEY?: string;
    DEEPSEEK_MODEL?: string;
  };
}): Promise<Response> => {
  if (request.method !== "POST") {
    return Promise.resolve(Response.json({ error: "Use POST." }, { status: 405, headers: STOP_HEADERS }));
  }
  return handleRiskScreen(request, env);
};
