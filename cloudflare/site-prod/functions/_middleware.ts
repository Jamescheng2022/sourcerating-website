// Production Cloudflare Pages middleware. The same static export serves both
// the candidate pages.dev host and, after DNS cutover, the custom domains.
// pages.dev stays noindex; the production hosts keep the build's indexable
// HTML and canonical URLs.

const PRODUCTION_HOSTS = new Set(["www.sourcerating.com", "sourcerating.com"]);
const BASELINE_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "frame-ancestors 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
};

interface MiddlewareContext {
  request: Request;
  next: () => Promise<Response>;
}

function withBaseline(headers: Headers, productionHost: boolean): Headers {
  for (const [name, value] of Object.entries(BASELINE_HEADERS)) {
    if (!headers.has(name)) headers.set(name, value);
  }
  if (!productionHost) headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return headers;
}

export async function onRequest({ request, next }: MiddlewareContext): Promise<Response> {
  const url = new URL(request.url);
  const productionHost = PRODUCTION_HOSTS.has(url.hostname.toLowerCase());

  if (url.pathname === "/robots.txt" && !productionHost) {
    return new Response("User-agent: *\nDisallow: /\n", {
      status: 200,
      headers: withBaseline(new Headers({
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      }), false),
    });
  }

  const response = await next();
  const headers = new Headers(response.headers);
  withBaseline(headers, productionHost);

  // Static / and /blog are indexable; filter/search variants stay out of the index.
  if (productionHost && (url.pathname === "/" || url.pathname === "/blog")) {
    const q = url.searchParams.get("q")?.trim() ?? "";
    const topic = url.searchParams.get("topic")?.trim() ?? "";
    if (q || (topic && topic !== "All")) headers.set("X-Robots-Tag", "noindex, follow");
  }

  if (response.status === 204 || response.status === 304 || request.method === "HEAD") {
    return new Response(null, { status: response.status, statusText: response.statusText, headers });
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
