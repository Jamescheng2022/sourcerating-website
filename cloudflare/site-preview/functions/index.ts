// The article feed used to live on "/": keep its search and topic links working.
// (next.config.ts redirects do not exist in a static export.)
export const onRequest = async ({ request, next }: { request: Request; next: () => Promise<Response> }): Promise<Response> => {
  const url = new URL(request.url);
  if (url.searchParams.has("q") || url.searchParams.has("topic")) {
    return Response.redirect(new URL(`/blog${url.search}`, url).href, 307);
  }
  const response = await next();
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return new Response(response.body, { status: response.status, headers });
};
