// The read-only domain lookup and its credentials live on the isolated Studio
// preview. This preview borrows the answer, so it holds no token of its own.
const UPSTREAM = "https://sr-studio-preview.pages.dev";

export async function proxyLookup(request: Request, path: "search" | "check"): Promise<Response> {
  const upstream = await fetch(`${UPSTREAM}/api/domains/${path}${new URL(request.url).search}`, {
    headers: { Accept: "application/json" },
  });
  const headers = new Headers(upstream.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(upstream.body, { status: upstream.status, headers });
}
