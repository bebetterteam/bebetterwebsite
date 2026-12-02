#!/usr/bin/env node
/* Preview dist/ locally the way Vercel serves it (clean URLs: /news → news.html).
   Usage: node tools/build.js && node tools/preview.js   → http://localhost:8080
   The /api functions aren't run here: the booking page falls back to plain slots. */
const http = require("http"), fs = require("fs"), path = require("path");
const DIST = path.resolve(__dirname, "..", "dist");
const PORT = +process.env.PORT || 8080;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };
http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/\/+$/, "") || "/";
  const tries = p === "/" ? ["index.html"] : [p.slice(1), p.slice(1) + ".html", path.join(p.slice(1), "index.html")];
  const file = tries.map((t) => path.join(DIST, t)).find((f) => f.startsWith(DIST) && fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("404"); }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, "127.0.0.1", () => console.log(`dist/ on http://localhost:${PORT}`));
