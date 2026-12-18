// Cloudflare Pages answers a Range request for a static file with the whole file (200). iPhone and iPad
// Safari only play video that is served in byte ranges, so the slice is cut here.

const BASE_HEADERS = {
  "Accept-Ranges": "bytes",
  "X-Robots-Tag": "noindex, nofollow, noarchive", // _headers rules do not reach Function responses
  "X-Content-Type-Options": "nosniff",
};

/** [first, last] byte of a single range, "unsatisfiable", or null when the whole file should be sent. */
export function parseRange(header: string | null, size: number): [number, number] | "unsatisfiable" | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header?.trim() ?? "");
  if (!match || (!match[1] && !match[2])) return null;
  const [, from, to] = match;
  if (!from) return Number(to) > 0 && size > 0 ? [Math.max(0, size - Number(to)), size - 1] : "unsatisfiable";
  const first = Number(from);
  if (to && Number(to) < first) return null;
  if (first >= size) return "unsatisfiable";
  return [first, to ? Math.min(Number(to), size - 1) : size - 1];
}

export async function serveWithRanges(request: Request, fetchAsset: (req: Request) => Promise<Response>): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { ...BASE_HEADERS, Allow: "GET, HEAD" } });
  // Ask for the whole file, without the visitor's range or cache validators.
  const asset = await fetchAsset(new Request(request.url));
  const headers = new Headers(asset.headers);
  for (const [name, value] of Object.entries(BASE_HEADERS)) headers.set(name, value);
  headers.delete("Content-Encoding");
  if (asset.status !== 200) return new Response(asset.body, { status: asset.status, headers });

  const body = await asset.arrayBuffer();
  const range = parseRange(request.headers.get("Range"), body.byteLength);
  if (range === "unsatisfiable") {
    headers.set("Content-Range", `bytes */${body.byteLength}`);
    headers.set("Content-Length", "0");
    return new Response(null, { status: 416, headers });
  }
  const part = range ? body.slice(range[0], range[1] + 1) : body;
  if (range) headers.set("Content-Range", `bytes ${range[0]}-${range[1]}/${body.byteLength}`);
  headers.set("Content-Length", String(part.byteLength));
  return new Response(request.method === "HEAD" ? null : part, { status: range ? 206 : 200, headers });
}
