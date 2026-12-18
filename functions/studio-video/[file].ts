// GET /studio-video/<file>: the static file, with byte-range support for video playback.
import { serveWithRanges } from "../../src/lib/studio/byte-range.ts";

export const onRequest = ({ request, env }: { request: Request; env: { ASSETS: { fetch(req: Request): Promise<Response> } } }): Promise<Response> =>
  serveWithRanges(request, (req) => env.ASSETS.fetch(req));
