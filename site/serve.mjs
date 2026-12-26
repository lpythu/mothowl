import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const dist = join(import.meta.dirname, "dist");
const port = Number(process.env.PORT || 8788);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
};

createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  let file = join(dist, urlPath);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) {
    res.statusCode = 404;
    file = join(dist, "404.html");
  }
  res.setHeader("Content-Type", mime[extname(file)] || "application/octet-stream");
  res.end(readFileSync(file));
}).listen(port, "127.0.0.1", () => console.log(`mothowl site serving on http://127.0.0.1:${port}`));
