// A tiny web server for working on the site, with the same security headers as the real one.   npm start   then open http://localhost:8080
import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { extname, join, normalize } from "node:path"; import { fileURLToPath } from "node:url";
const headers = Object.fromEntries(JSON.parse(await readFile(new URL("../vercel.json", import.meta.url))).headers[0].headers.map((h) => [h.key, h.value]));
const root = fileURLToPath(new URL("../web/", import.meta.url)), port = +process.env.PORT || 8080;
const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".wasm": "application/wasm", ".json": "application/json", ".webmanifest": "application/manifest+json", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".mp4": "video/mp4" };
createServer(async (q, r) => {
  let p = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)); if (p.endsWith("/")) p += "index.html"; const f = join(root, p);
  try { if (!f.startsWith(root)) throw 0; const b = await readFile(f), part = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || ""); if (part) { const from = +part[1], to = Math.min(b.length - 1, part[2] ? +part[2] : b.length - 1); r.writeHead(206, { ...headers, "content-type": type[extname(f)] || "application/octet-stream", "content-range": `bytes ${from}-${to}/${b.length}`, "accept-ranges": "bytes", "cache-control": "no-store" }); return r.end(b.subarray(from, to + 1)); }
    r.writeHead(200, { ...headers, "accept-ranges": "bytes", "content-type": type[extname(f)] || "application/octet-stream", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404, { "content-type": "text/html" }); r.end(await readFile(join(root, "404.html"))); }
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
