import http from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";
const root = process.argv[2]; const port = Number(process.argv[3] || 4173);
const types = { ".html":"text/html; charset=utf-8", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".png":"image/png", ".webp":"image/webp", ".svg":"image/svg+xml", ".txt":"text/plain", ".woff2":"font/woff2", ".ico":"image/x-icon", ".xml":"application/xml" };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  p = normalize(p).replace(/^(\.\.[\/\\])+/, "");
  const cands = [p, p + ".html", join(p, "index.html")];
  for (const c of cands) { const f = join(root, c); if (existsSync(f) && statSync(f).isFile()) { res.writeHead(200, { "content-type": types[extname(f)] || "application/octet-stream" }); return res.end(readFileSync(f)); } }
  const nf = join(root, "404.html"); res.writeHead(404, { "content-type": "text/html" }); res.end(existsSync(nf) ? readFileSync(nf) : "404");
}).listen(port, () => console.log("serving", root, port));
