// When sr-home-prod has no Registrar token, reuse the same-account read-only
// lookup already configured on sr-studio-preview. The client contract stays
// identical and a transient upstream failure degrades to configured:false.
const UPSTREAM = "https://sr-studio-preview.pages.dev";

export async function proxyDomainLookup(request: Request, path: "search" | "check"): Promise<Response> {
  const target = new URL(`/api/domains/${path}${new URL(request.url).search}`, UPSTREAM);
  try {
    const upstream = await fetch(target, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(7000),
    });
    const headers = new Headers(upstream.headers);
    headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.set("X-Content-Type-Options", "nosniff");
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch (error) {
    console.error(`domain-fallback: upstream unavailable (${(error as { name?: string })?.name ?? "error"})`);
    return Response.json({ configured: false, domains: [] }, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
}
